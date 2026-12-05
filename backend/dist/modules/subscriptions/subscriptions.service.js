"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SubscriptionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const pagination_1 = require("../../common/utils/pagination");
const database_tokens_1 = require("../../database/database.tokens");
const plans_service_1 = require("../plans/plans.service");
const word_search_1 = require("../../common/utils/word-search");
const settings_service_1 = require("../settings/settings.service");
const apple_iap_service_1 = require("./apple-iap.service");
const admin_counters_1 = require("../../common/utils/admin-counters");
const analytics_daily_1 = require("../../common/utils/analytics-daily");
const SUBSCRIPTION_LIST_COLUMNS = `
  us.id,
  us.user_id,
  us.plan_id,
  us.assigned_by,
  us.notes,
  us.status,
  us.payment_status,
  us.amount_paid,
  us.payment_method,
  us.payment_reference,
  us.payment_date,
  us.receipt_url,
  us.access_scope,
  us.course_ids_json,
  us.lesson_ids_json,
  us.start_date,
  us.end_date,
  us.access_expires_at,
  -- Evaluated by MySQL, deliberately, rather than parsed in JS.
  --
  -- access_expires_at is stored in UTC, but mysql2 has no dateStrings option
  -- here, so it hands back a JS Date built by reading that value as LOCAL
  -- time. Every attempt to re-derive the instant in JS was wrong: stringifying
  -- the Date gives "Tue Oct 14 2026 20:00:00 GMT+0300 (...)", which no amount
  -- of massaging parses back correctly, and the failures were silent — an
  -- Invalid Date read as "not lapsed", so a finished subscription kept showing
  -- as active with Change plan and Manage buttons.
  --
  -- MySQL compares two UTC values with no timezone round-trip at all.
  (us.access_expires_at IS NOT NULL AND us.access_expires_at <= UTC_TIMESTAMP()) AS access_lapsed,
  us.created_at,
  us.updated_at
`;
let SubscriptionsService = SubscriptionsService_1 = class SubscriptionsService {
    constructor(db, plansService, settingsService, configService, appleIapService) {
        this.db = db;
        this.plansService = plansService;
        this.settingsService = settingsService;
        this.configService = configService;
        this.appleIapService = appleIapService;
        this.unlimitedFreePlanEndDate = '9999-12-31';
        this.logger = new common_1.Logger(SubscriptionsService_1.name);
    }
    async getAdminMeta() {
        const [studentRows] = await this.db.execute(`SELECT id, full_name, email, status
       FROM users
       WHERE role = 'student'
       ORDER BY FIELD(status, 'active', 'inactive'), full_name ASC`);
        const plans = await this.plansService.findAll();
        const featureCatalog = await this.plansService.getFeatureCatalog();
        const [courseRows] = await this.db.execute(`SELECT id, course_title
       FROM courses
       WHERE status = 'active'
       ORDER BY course_title ASC`);
        const [lessonRows] = await this.db.execute(`SELECT l.id, l.lesson_title, l.course_id, c.course_title
       FROM lessons l
       INNER JOIN courses c ON c.id = l.course_id
       WHERE l.status = 'active' AND c.status = 'active'
       ORDER BY c.course_title ASC, l.lesson_title ASC`);
        return {
            students: studentRows.map((row) => ({
                id: Number(row.id),
                fullName: String(row.full_name || ''),
                email: String(row.email || ''),
                status: String(row.status || 'inactive'),
            })),
            plans,
            courses: courseRows.map((row) => ({
                id: Number(row.id),
                courseTitle: String(row.course_title || ''),
            })),
            lessons: lessonRows.map((row) => ({
                id: Number(row.id),
                lessonTitle: String(row.lesson_title || ''),
                courseId: Number(row.course_id),
                courseTitle: String(row.course_title || ''),
            })),
            featureCategories: featureCatalog.categories,
            features: featureCatalog.features,
        };
    }
    notePlansOpened(userId) {
        return (0, analytics_daily_1.markPlansOpened)(this.db, Number(userId) || 0);
    }
    async adminDashboardFinance(db, day) {
        const serverToday = this.toDateOnly(new Date());
        const today = day || serverToday;
        const slimPlans = await this.loadSlimPlans(db);
        const freePlanIds = [...slimPlans.values()].filter((p) => this.isListedFree('', p)).map((p) => p.id);
        const PAID = new Set(['manual', 'paid', 'unpaid']);
        const activeCount = (await (0, admin_counters_1.readSubscriptionGroups)(db))
            .filter((g) => g.status === 'active' && PAID.has(g.paymentStatus) && !freePlanIds.includes(g.planId))
            .reduce((sum, g) => sum + g.n, 0);
        const activeRow = { n: activeCount };
        const [expiringRows] = await db.query(`SELECT us.plan_id, us.payment_status,
         (us.access_expires_at IS NOT NULL AND us.access_expires_at <= UTC_TIMESTAMP()) AS access_lapsed
       FROM user_subscriptions us FORCE INDEX (idx_user_subscriptions_status_end)
       INNER JOIN users student ON student.id = us.user_id
       WHERE us.status = 'active' AND us.end_date BETWEEN ? AND ?`, [serverToday, this.addDays(serverToday, 6)]);
        const [recentRows] = await db.query(`SELECT us.id, us.plan_id, us.payment_status, us.amount_paid, us.payment_date, us.updated_at,
         student.full_name AS student_name, COALESCE(us.payer_email, student.email) AS student_email
       FROM user_subscriptions us FORCE INDEX (idx_user_subscriptions_collected)
       INNER JOIN users student ON student.id = us.user_id
       WHERE us.is_collected = 1
       ORDER BY us.created_at DESC, us.id DESC
       LIMIT 4`);
        const [todayRows] = await db.query(`SELECT us.amount_paid
       FROM user_subscriptions us FORCE INDEX (idx_user_subscriptions_collected_day)
       INNER JOIN users student ON student.id = us.user_id
       WHERE us.is_collected = 1
         AND (us.payment_date = ? OR (us.payment_date IS NULL AND us.updated_at >= ? AND us.updated_at < CAST(? AS DATE) + INTERVAL 1 DAY))`, [today, today, today]);
        const [pendingRows] = await db.query(`SELECT sr.id, sr.plan_id, sr.invoice_id, sr.payment_amount, sr.payment_currency, sr.requested_at,
         (sr.payment_proof_data_url IS NOT NULL AND sr.payment_proof_data_url <> '') AS has_proof,
         student.full_name AS student_name, COALESCE(sr.payer_email, student.email) AS student_email
       FROM subscription_requests sr FORCE INDEX (idx_subscription_requests_visible)
       INNER JOIN users student ON student.id = sr.user_id
       WHERE sr.admin_visible = 1 AND sr.status = 'pending'
       ORDER BY sr.requested_at DESC, sr.id DESC`);
        const queueRows = pendingRows.slice(0, 5);
        const pendingPaidRows = pendingRows.filter((r) => Number(r.payment_amount || 0) > 0).slice(0, 3);
        const shown = [...recentRows, ...queueRows, ...pendingPaidRows];
        const planIds = [...new Set([...expiringRows, ...shown].map((r) => Number(r.plan_id)).filter((v) => v > 0))];
        const [planRows] = planIds.length
            ? await db.query('SELECT id, name, slug, price, regular_price, offer_price, offer_enabled FROM plans WHERE id IN (?)', [planIds])
            : [[]];
        const plans = new Map(planRows.map((p) => {
            const regularPrice = Number(p.regular_price ?? p.price ?? 0);
            const offerPrice = p.offer_price === null || p.offer_price === undefined ? null : Number(p.offer_price);
            const effectivePrice = Number(p.offer_enabled) === 1 && offerPrice !== null ? offerPrice : regularPrice;
            return [Number(p.id), { name: String(p.name || ''), slug: String(p.slug || ''), effectivePrice }];
        }));
        const who = (r) => ({ studentName: String(r.student_name || ''), studentEmail: String(r.student_email || '') });
        const request = (r) => ({
            id: Number(r.id),
            ...who(r),
            planName: plans.get(Number(r.plan_id))?.name || '',
            invoiceId: r.invoice_id ? String(r.invoice_id) : null,
            paymentAmount: r.payment_amount === null || r.payment_amount === undefined ? null : Number(r.payment_amount),
            paymentCurrency: String(r.payment_currency || ''),
            planCurrency: this.normalizePaymentCurrency(null),
            hasProof: Number(r.has_proof) === 1,
            requestedAt: this.timestampValueToText(r.requested_at),
        });
        return {
            currency: this.normalizePaymentCurrency(null),
            activeSubscriptions: Number(activeRow?.n || 0),
            expiringSoon: expiringRows.filter((r) => Number(r.access_lapsed) !== 1
                && !this.isFreePlanAssignment(r.payment_status, plans.get(Number(r.plan_id)) || {})).length,
            todayRevenue: todayRows.reduce((t, r) => t + Number(r.amount_paid || 0), 0),
            pendingRequests: pendingRows.length,
            pendingAmount: pendingRows.reduce((t, r) => t + Number(r.payment_amount || 0), 0),
            approvalQueue: queueRows.map(request),
            pendingPayments: pendingPaidRows.map(request),
            recentPayments: recentRows.map((r) => ({
                id: Number(r.id),
                ...who(r),
                planName: plans.get(Number(r.plan_id))?.name || '',
                amountPaid: Number(r.amount_paid || 0),
                planCurrency: this.normalizePaymentCurrency(null),
                paymentStatus: String(r.payment_status || ''),
                collectedAt: r.payment_date ? this.dateValueToText(r.payment_date) : this.timestampValueToText(r.updated_at),
            })),
        };
    }
    isListedFree(paymentStatus, plan) {
        return String(paymentStatus || '') === 'free_plan'
            || (String(plan?.name || '').trim().toLowerCase() === 'free' && Number(plan?.effectivePrice || 0) <= 0);
    }
    async loadSlimPlans(db) {
        const [rows] = await db.query('SELECT id, name, slug, price, regular_price, offer_price, offer_enabled, currency, duration_days, recommended FROM plans');
        return new Map(rows.map((p) => {
            const regularPrice = Number(p.regular_price ?? p.price ?? 0);
            const offerPrice = p.offer_price === null || p.offer_price === undefined ? null : Number(p.offer_price);
            const offerEnabled = Number(p.offer_enabled) === 1;
            return [Number(p.id), {
                    id: Number(p.id), name: String(p.name || ''), slug: String(p.slug || ''), currency: String(p.currency || 'LKR'),
                    regularPrice, offerPrice, offerEnabled, effectivePrice: offerEnabled && offerPrice !== null ? offerPrice : regularPrice,
                    durationDays: Number(p.duration_days || 0), recommended: Number(p.recommended) === 1,
                    features: [], enabledFeatures: [], featureKeys: [],
                }];
        }));
    }
    async adminSubscriptionsOverview() {
        const conn = await this.db.getConnection();
        try {
            const serverToday = this.toDateOnly(new Date());
            const plans = await this.loadSlimPlans(conn);
            const freePlanIds = [...plans.values()].filter((p) => this.isListedFree('', p)).map((p) => p.id);
            const expiringFreeIds = [...plans.values()].filter((p) => this.isFreePlan(p)).map((p) => p.id);
            const userCounters = await (0, admin_counters_1.readCounters)(conn, 'users:student:');
            const students = { n: [...userCounters.values()].reduce((sum, n) => sum + n, 0) };
            const [[pending]] = await conn.query(`SELECT COUNT(*) AS n FROM subscription_requests sr FORCE INDEX (idx_subscription_requests_visible)
         INNER JOIN users student ON student.id = sr.user_id
         WHERE sr.admin_visible = 1 AND sr.status = 'pending'`);
            const PAID = new Set(['manual', 'paid', 'unpaid']);
            const paidGroups = (await (0, admin_counters_1.readSubscriptionGroups)(conn))
                .filter((g) => PAID.has(g.paymentStatus) && !freePlanIds.includes(g.planId));
            const [expiringRows] = await conn.query(`SELECT us.plan_id, us.payment_status, us.access_expires_at <= UTC_TIMESTAMP() AS lapsed
         FROM user_subscriptions us FORCE INDEX (idx_user_subscriptions_status_end)
         INNER JOIN users student ON student.id = us.user_id
         WHERE us.status = 'active' AND us.end_date BETWEEN ? AND ?`, [serverToday, this.addDays(serverToday, 6)]);
            const paid = {
                total: paidGroups.reduce((sum, g) => sum + g.n, 0),
                active: paidGroups.filter((g) => g.status === 'active').reduce((sum, g) => sum + g.n, 0),
                expiring: expiringRows.filter((r) => PAID.has(String(r.payment_status))
                    && !freePlanIds.includes(Number(r.plan_id))
                    && !expiringFreeIds.includes(Number(r.plan_id))
                    && Number(r.lapsed) !== 1).length,
            };
            const [courses] = await conn.query('SELECT id, course_title FROM courses');
            return {
                students: Number(students?.n || 0),
                pendingRequests: Number(pending?.n || 0),
                paidTotal: Number(paid?.total || 0),
                activePaid: Number(paid?.active || 0),
                expiringSoon: Number(paid?.expiring || 0),
                courses: courses.map((c) => ({ id: Number(c.id), courseTitle: String(c.course_title || '') })),
            };
        }
        finally {
            conn.release();
        }
    }
    async findAdminPaidList() {
        const conn = await this.db.getConnection();
        try {
            const plans = await this.loadSlimPlans(conn);
            const [rows] = await conn.query(`SELECT ${SUBSCRIPTION_LIST_COLUMNS}, us.payer_email
         FROM user_subscriptions us FORCE INDEX (idx_user_subscriptions_payment_status)
         -- The three non-free values (the index is not used for "<> 'free_plan'").
         WHERE us.payment_status IN ('manual', 'paid', 'unpaid')`);
            const time = (v) => (v instanceof Date ? v.getTime() : new Date(String(v || 0)).getTime()) || 0;
            const listed = rows
                .filter((row) => !this.isListedFree(row.payment_status, plans.get(Number(row.plan_id))))
                .sort((a, b) => time(b.created_at) - time(a.created_at) || Number(b.id) - Number(a.id));
            const userIds = [...new Set(listed.flatMap((row) => [Number(row.user_id), Number(row.assigned_by || 0)]).filter((v) => v > 0))];
            const [userRows] = userIds.length
                ? await conn.query('SELECT id, full_name, email FROM users FORCE INDEX (PRIMARY) WHERE id IN (?)', [userIds])
                : [[]];
            const users = new Map(userRows.map((u) => [Number(u.id), u]));
            const result = [];
            for (const row of listed) {
                const student = users.get(Number(row.user_id));
                if (!student)
                    continue;
                const plan = plans.get(Number(row.plan_id));
                if (!plan)
                    continue;
                const admin = row.assigned_by ? users.get(Number(row.assigned_by)) : undefined;
                const mapped = await this.mapSubscription({
                    ...row,
                    student_name: student.full_name,
                    student_email: row.payer_email || student.email,
                    assigned_by_name: admin?.full_name || '',
                    assigned_by_email: admin?.email || '',
                    plan_name: plan.name,
                    plan_regular_price: plan.regularPrice,
                    plan_offer_price: plan.offerPrice,
                    plan_offer_enabled: plan.offerEnabled ? 1 : 0,
                    plan_currency: plan.currency,
                    plan_duration_days: plan.durationDays,
                    plan_recommended: plan.recommended ? 1 : 0,
                }, plan);
                delete mapped.planFeatures;
                delete mapped.enabledFeatures;
                delete mapped.featureKeys;
                result.push(mapped);
            }
            return result;
        }
        finally {
            conn.release();
        }
    }
    async paymentTotals() {
        const [rows] = await this.db.query(`SELECT status, COUNT(*) AS count_value, SUM(amount) AS amount_total
       FROM payment_transactions GROUP BY status`);
        return rows.map((row) => ({
            status: String(row.status || 'unknown'),
            currency: 'LKR',
            count: Number(row.count_value || 0),
            amount: Number(row.amount_total || 0),
        }));
    }
    async searchStudentsForAssign(query) {
        const filter = (0, word_search_1.wordSearchFilter)(['full_name', 'email'], (0, word_search_1.searchWords)(String(query || '')));
        if (!filter)
            return [];
        const [rows] = await this.db.query(`SELECT id, full_name, email, status FROM users WHERE ${filter.sql} AND role = 'student' AND deleted_at IS NULL LIMIT 20`, filter.params);
        return rows.map((r) => ({ id: Number(r.id), fullName: String(r.full_name || ''), email: String(r.email || ''), status: String(r.status || '') }));
    }
    async findLessonTitles(ids) {
        const clean = (ids || []).filter((v) => Number.isInteger(v) && v > 0).slice(0, 500);
        const [rows] = await this.db.query(`SELECT l.id, l.lesson_title, l.course_id, c.course_title
       FROM lessons l INNER JOIN courses c ON c.id = l.course_id
       WHERE l.is_public = 1 AND l.engine_key = 'gemini' ${ids ? 'AND l.id IN (?)' : ''}`, ids ? [clean.length ? clean : [0]] : []);
        return rows.map((r) => ({ id: Number(r.id), lessonTitle: String(r.lesson_title || ''), courseId: Number(r.course_id), courseTitle: String(r.course_title || '') }));
    }
    async findAdminList(pagination = {}) {
        const { limit, offset } = (0, pagination_1.normalizePagination)(pagination, { defaultLimit: 50, maxLimit: 100 });
        const [rows] = await this.db.execute(`SELECT
         ${SUBSCRIPTION_LIST_COLUMNS},
         student.full_name AS student_name,
         COALESCE(us.payer_email, student.email) AS student_email,
         admin.full_name AS assigned_by_name,
         admin.email AS assigned_by_email,
         plans.name AS plan_name,
         plans.regular_price AS plan_regular_price,
         plans.offer_price AS plan_offer_price,
         plans.offer_enabled AS plan_offer_enabled,
         plans.currency AS plan_currency,
         plans.duration_days AS plan_duration_days,
         plans.recommended AS plan_recommended
       FROM user_subscriptions us
       INNER JOIN users student ON student.id = us.user_id
       INNER JOIN plans ON plans.id = us.plan_id
       LEFT JOIN users admin ON admin.id = us.assigned_by
       ORDER BY us.created_at DESC, us.id DESC
       LIMIT ? OFFSET ?`, [limit, offset]);
        const planMap = await this.loadSubscriptionPlanMap(rows);
        return Promise.all(rows.map((row) => this.mapSubscription(row, planMap.get(Number(row.plan_id)))));
    }
    async assign(dto, assignedBy) {
        const student = await this.getStudentOrThrow(dto.userId);
        const plan = await this.plansService.findById(dto.planId);
        const startDate = this.normalizeDate(dto.startDate) || this.toDateOnly(new Date());
        const status = dto.status || 'active';
        const paymentStatus = this.isFreePlan(plan) ? 'free_plan' : dto.paymentStatus || 'manual';
        const endDate = this.isFreePlanAssignment(paymentStatus, plan)
            ? this.unlimitedFreePlanEndDate
            : this.normalizeDate(dto.endDate) || this.addDays(startDate, Math.max(1, plan.durationDays) - 1);
        const scope = this.normalizeAccessScope(dto.accessScope, dto.courseIds, dto.lessonIds);
        if (endDate < startDate) {
            throw new common_1.BadRequestException('End date cannot be earlier than start date');
        }
        const subscriptionId = await this.createSubscription({
            userId: student.id,
            planId: plan.id,
            assignedBy,
            notes: dto.notes,
            status,
            paymentStatus,
            startDate,
            endDate,
            amountPaid: dto.amountPaid,
            paymentMethod: dto.paymentMethod,
            paymentReference: dto.paymentReference,
            paymentDate: dto.paymentDate,
            receiptUrl: dto.receiptUrl,
            accessScope: scope.accessScope,
            courseIds: scope.courseIds,
            lessonIds: scope.lessonIds,
            cancelExisting: true,
        });
        await this.logAudit({
            subscriptionId,
            userId: student.id,
            actorId: assignedBy,
            eventType: 'assigned',
            summary: `Assigned ${plan.name} to ${student.email}`,
            details: { planId: plan.id, startDate, endDate, paymentStatus, ...scope },
        });
        return { ok: true, id: subscriptionId };
    }
    async requestUpgrade(userId, dto) {
        const student = await this.getStudentOrThrow(userId);
        const plan = await this.plansService.findById(dto.planId);
        const scope = this.normalizeAccessScope(dto.accessScope, dto.courseIds, dto.lessonIds);
        const [existingRows] = await this.db.execute(`SELECT id FROM subscription_requests WHERE user_id = ? AND plan_id = ? AND status = 'pending' LIMIT 1`, [student.id, plan.id]);
        if (existingRows[0]) {
            throw new common_1.BadRequestException('You already have a pending request for this plan');
        }
        const [result] = await this.db.execute(`INSERT INTO subscription_requests (
         user_id, plan_id, message, access_scope, course_ids_json, lesson_ids_json, status
       ) VALUES (?, ?, ?, ?, ?, ?, 'pending')`, [
            student.id,
            plan.id,
            String(dto.message || '').trim(),
            scope.accessScope,
            JSON.stringify(scope.courseIds),
            JSON.stringify(scope.lessonIds),
        ]);
        await this.logAudit({
            requestId: result.insertId,
            userId: student.id,
            actorId: student.id,
            eventType: 'request_created',
            summary: `${student.email} requested ${plan.name}`,
            details: { planId: plan.id, ...scope },
        });
        return { ok: true, id: result.insertId };
    }
    async previewCheckoutCoupon(userId, dto) {
        await this.getStudentOrThrow(userId);
        const plan = await this.plansService.findById(dto.planId);
        this.normalizeAccessScope(dto.accessScope, dto.courseIds, dto.lessonIds);
        return this.buildCheckoutCouponQuote(plan, dto.couponCode, true);
    }
    async requestCouponApproval(userId, dto) {
        const student = await this.getStudentOrThrow(userId);
        const plan = await this.plansService.findById(dto.planId);
        const scope = this.normalizeAccessScope(dto.accessScope, dto.courseIds, dto.lessonIds);
        const quote = await this.buildCheckoutCouponQuote(plan, dto.couponCode, true);
        if (!quote.requiresApproval) {
            throw new common_1.BadRequestException('This coupon still requires payment. Choose bank transfer or Card / PayHere to continue.');
        }
        const [existingRows] = await this.db.execute(`SELECT id FROM subscription_requests WHERE user_id = ? AND plan_id = ? AND status = 'pending' LIMIT 1`, [student.id, plan.id]);
        if (existingRows[0]) {
            throw new common_1.BadRequestException('You already have a pending request for this plan');
        }
        const messageParts = [
            String(dto.message || '').trim(),
            `Coupon approval requested: ${quote.couponCode}`,
        ].filter(Boolean);
        const [result] = await this.db.execute(`INSERT INTO subscription_requests (
         user_id, plan_id, message, payment_method, payment_reference, payment_amount, payment_currency,
         coupon_code, discount_amount, access_scope, course_ids_json, lesson_ids_json, status
       ) VALUES (?, ?, ?, 'coupon', ?, 0.00, ?, ?, ?, ?, ?, ?, 'pending')`, [
            student.id,
            plan.id,
            messageParts.join('\n'),
            quote.couponCode,
            quote.currency,
            quote.couponCode,
            Number(quote.discountAmount),
            scope.accessScope,
            JSON.stringify(scope.courseIds),
            JSON.stringify(scope.lessonIds),
        ]);
        await this.logAudit({
            requestId: result.insertId,
            userId: student.id,
            actorId: student.id,
            eventType: 'coupon_approval_requested',
            summary: `${student.email} requested coupon approval for ${plan.name}`,
            details: { planId: plan.id, originalAmount: quote.originalAmount, discountAmount: quote.discountAmount, couponCode: quote.couponCode, currency: quote.currency, ...scope },
        });
        return {
            ok: true,
            id: result.insertId,
            ...quote,
        };
    }
    async requestManualPayment(userId, dto, known) {
        const student = known && Number(known.id) === Number(userId)
            ? { id: Number(known.id), fullName: String(known.fullName || ''), email: String(known.email || ''), status: String(known.status || 'active') }
            : await this.getStudentOrThrow(userId);
        const plan = await this.plansService.findById(dto.planId);
        const scope = this.normalizeAccessScope(dto.accessScope, dto.courseIds, dto.lessonIds);
        const proofDataUrl = String(dto.proofDataUrl || '').trim();
        const [existingRows] = await this.db.execute(`SELECT id, invoice_id, payment_proof_data_url
       FROM subscription_requests
       WHERE user_id = ? AND plan_id = ? AND status = 'pending'
         AND (payment_method = 'bank_transfer' OR payment_method IS NULL)
       ORDER BY id DESC
       LIMIT 1`, [student.id, plan.id]);
        const existing = existingRows[0] || null;
        if (existing?.payment_proof_data_url) {
            throw new common_1.BadRequestException('You already uploaded payment proof for this plan');
        }
        const proofFile = proofDataUrl ? this.parsePaymentProofDataUrl(proofDataUrl) : null;
        const messageParts = [
            String(dto.message || '').trim(),
            dto.billingName ? `Billing name: ${String(dto.billingName).trim()}` : '',
            dto.billingEmail ? `Billing email: ${String(dto.billingEmail).trim()}` : '',
            dto.phone ? `Phone: ${String(dto.phone).trim()}` : '',
            dto.couponCode ? `Coupon: ${String(dto.couponCode).trim().toUpperCase()}` : '',
        ].filter(Boolean);
        const amount = Number(plan.effectivePrice || 0);
        const coupon = await this.resolveCouponForCheckout(dto.couponCode, amount, plan.id);
        const discountAmount = coupon ? coupon.discountAmount : 0;
        const payableAmount = Number(this.formatAmount(Math.max(0, amount - discountAmount)));
        if (coupon && payableAmount <= 0) {
            throw new common_1.BadRequestException('This coupon covers the full amount. Request admin approval instead of uploading a bank transfer proof.');
        }
        const currency = String(plan.currency || 'LKR').toUpperCase();
        const invoiceId = String(existing?.invoice_id || '') || await this.generateInvoiceId();
        const message = messageParts.join('\n');
        let requestId = existing ? Number(existing.id) : 0;
        if (!existing) {
            const [result] = await this.db.execute(`INSERT INTO subscription_requests (
           user_id, plan_id, invoice_id, message, payment_method, payment_reference, payment_amount, payment_currency,
           coupon_code, discount_amount, access_scope, course_ids_json, lesson_ids_json, status
         ) VALUES (?, ?, ?, ?, 'bank_transfer', ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`, [
                student.id,
                plan.id,
                invoiceId,
                message,
                String(dto.paymentReference || '').trim() || null,
                payableAmount,
                currency,
                coupon?.code || null,
                discountAmount,
                scope.accessScope,
                JSON.stringify(scope.courseIds),
                JSON.stringify(scope.lessonIds),
            ]);
            requestId = result.insertId;
            await this.logAudit({
                requestId,
                userId: student.id,
                actorId: student.id,
                eventType: 'bank_transfer_invoice_created',
                summary: `${student.email} created bank transfer invoice ${invoiceId} for ${plan.name}`,
                details: { planId: plan.id, amount: payableAmount, originalAmount: amount, discountAmount, couponCode: coupon?.code || '', currency, invoiceId, ...scope },
            });
        }
        else {
            await this.db.execute(`UPDATE subscription_requests
         SET invoice_id = ?, payment_method = 'bank_transfer',
             message = ?, payment_reference = ?, payment_amount = ?, payment_currency = ?,
             coupon_code = ?, discount_amount = ?, access_scope = ?, course_ids_json = ?, lesson_ids_json = ?
         WHERE id = ?`, [
                invoiceId,
                message,
                String(dto.paymentReference || '').trim() || null,
                payableAmount,
                currency,
                coupon?.code || null,
                discountAmount,
                scope.accessScope,
                JSON.stringify(scope.courseIds),
                JSON.stringify(scope.lessonIds),
                requestId,
            ]);
        }
        if (proofDataUrl) {
            const savedProof = await this.savePaymentProofFile(invoiceId, proofFile);
            await this.db.execute(`UPDATE subscription_requests
         SET payment_proof_name = ?, payment_proof_mime = ?, payment_proof_data_url = ?
         WHERE id = ?`, [savedProof.fileName, savedProof.mimeType, savedProof.publicPath, requestId]);
            await this.logAudit({
                requestId,
                userId: student.id,
                actorId: student.id,
                eventType: 'bank_transfer_uploaded',
                summary: `${student.email} uploaded bank transfer proof for ${plan.name}`,
                details: { planId: plan.id, amount: payableAmount, originalAmount: amount, discountAmount, couponCode: coupon?.code || '', currency, invoiceId, paymentReference: dto.paymentReference || '', proofFileName: savedProof.fileName, ...scope },
            });
        }
        return {
            ok: true,
            id: requestId,
            invoiceId,
            amount: this.formatAmount(payableAmount),
            originalAmount: this.formatAmount(amount),
            discountAmount: this.formatAmount(discountAmount),
            couponCode: coupon?.code || '',
            couponMode: coupon?.couponMode || '',
            currency,
            proofUploaded: Boolean(proofDataUrl),
        };
    }
    async cancelStudentPendingInvoice(userId, requestId) {
        const request = await this.findRequestById(requestId);
        if (request.userId !== userId) {
            throw new common_1.NotFoundException('Pending invoice not found');
        }
        if (request.status !== 'pending') {
            throw new common_1.BadRequestException('Only pending invoices can be removed');
        }
        if (!request.invoiceId || !['bank_transfer', 'payhere'].includes(request.paymentMethod)) {
            throw new common_1.BadRequestException('Only pending invoices can be removed');
        }
        if (request.paymentProofDataUrl) {
            throw new common_1.BadRequestException('Payment proof is already uploaded. Please wait for admin approval.');
        }
        const [result] = await this.db.execute(`UPDATE subscription_requests
       SET status = 'cancelled',
           admin_note = 'Cancelled by student before payment proof upload.',
           resolved_at = NOW(),
           resolved_by = NULL
       WHERE id = ? AND user_id = ? AND status = 'pending' AND payment_proof_data_url IS NULL`, [requestId, userId]);
        if (result.affectedRows !== 1) {
            throw new common_1.BadRequestException('Unable to remove this pending invoice');
        }
        if (request.paymentMethod === 'payhere') {
            await this.db.execute(`UPDATE payment_transactions
         SET status = 'cancelled'
         WHERE user_id = ?
           AND (order_id = ? OR invoice_id = ?)
           AND status IN ('initiated', 'pending')`, [userId, request.invoiceId, request.invoiceId]);
        }
        await this.logAudit({
            requestId,
            userId,
            actorId: userId,
            eventType: 'student_invoice_cancelled',
            summary: `Student removed pending invoice ${request.invoiceId}`,
            details: {
                planId: request.planId,
                planName: request.planName,
                invoiceId: request.invoiceId,
                paymentMethod: request.paymentMethod,
            },
        });
        return { ok: true, id: requestId, invoiceId: request.invoiceId };
    }
    parsePaymentProofDataUrl(proofDataUrl) {
        if (!/^data:(image\/(png|jpe?g|webp)|application\/pdf);base64,/i.test(proofDataUrl)) {
            throw new common_1.BadRequestException('Payment proof must be a PNG, JPG, WEBP, or PDF file');
        }
        if (proofDataUrl.length > 4_500_000) {
            throw new common_1.BadRequestException('Payment proof is too large. Please upload a smaller screenshot or PDF');
        }
        const match = proofDataUrl.match(/^data:(image\/(png|jpe?g|webp)|application\/pdf);base64,(.+)$/i);
        if (!match) {
            throw new common_1.BadRequestException('Payment proof must be a PNG, JPG, WEBP, or PDF file');
        }
        const mimeType = match[1].toLowerCase();
        const extension = mimeType.includes('pdf')
            ? 'pdf'
            : mimeType.includes('png')
                ? 'png'
                : mimeType.includes('webp')
                    ? 'webp'
                    : 'jpg';
        const buffer = Buffer.from(match[3], 'base64');
        if (!buffer.length || buffer.length > 3_500_000) {
            throw new common_1.BadRequestException('Payment proof is too large. Please upload a smaller screenshot or PDF');
        }
        if (!this.hasValidPaymentProofSignature(buffer, mimeType)) {
            throw new common_1.BadRequestException('Payment proof file contents do not match the selected file type');
        }
        return { mimeType, extension, buffer };
    }
    async savePaymentProofFile(invoiceId, proofFile) {
        if (!proofFile) {
            throw new common_1.BadRequestException('Payment proof must be a PNG, JPG, WEBP, or PDF file');
        }
        const uploadDir = (0, path_1.join)(process.cwd(), 'uploads', 'payment-proofs');
        await (0, promises_1.mkdir)(uploadDir, { recursive: true });
        const fileName = `${invoiceId}.${proofFile.extension}`;
        await (0, promises_1.writeFile)((0, path_1.join)(uploadDir, fileName), proofFile.buffer);
        return {
            fileName,
            mimeType: proofFile.mimeType,
            publicPath: `/uploads/payment-proofs/${fileName}`,
        };
    }
    async getPaymentProofFile(invoiceId) {
        const normalizedInvoiceId = String(invoiceId || '').trim();
        if (!normalizedInvoiceId || !/^[A-Za-z0-9_-]+$/.test(normalizedInvoiceId)) {
            throw new common_1.BadRequestException('Invalid invoice ID');
        }
        const [rows] = await this.db.execute(`SELECT invoice_id, payment_proof_name, payment_proof_mime, payment_proof_data_url
       FROM subscription_requests
       WHERE invoice_id = ?
       LIMIT 1`, [normalizedInvoiceId]);
        const request = rows[0];
        if (!request?.payment_proof_data_url) {
            throw new common_1.NotFoundException('Payment proof was not uploaded');
        }
        const storedProof = String(request.payment_proof_data_url || '').trim();
        const dataUrlMatch = storedProof.match(/^data:(image\/(?:png|jpe?g|webp)|application\/pdf);base64,(.+)$/i);
        if (dataUrlMatch) {
            const mimeType = dataUrlMatch[1].toLowerCase();
            const buffer = Buffer.from(dataUrlMatch[2], 'base64');
            if (!buffer.length || !this.hasValidPaymentProofSignature(buffer, mimeType)) {
                throw new common_1.NotFoundException('Payment proof file is unavailable');
            }
            return {
                buffer,
                mimeType,
                fileName: this.safeDownloadFileName(request.payment_proof_name, `payment-proof-${normalizedInvoiceId}.${this.extensionForMimeType(mimeType)}`),
            };
        }
        if (!storedProof.startsWith('/uploads/payment-proofs/')) {
            throw new common_1.NotFoundException('Payment proof file is unavailable');
        }
        const storedFileName = (0, path_1.basename)(storedProof);
        const filePath = (0, path_1.join)(process.cwd(), 'uploads', 'payment-proofs', storedFileName);
        const buffer = await (0, promises_1.readFile)(filePath).catch(() => null);
        if (!buffer?.length) {
            throw new common_1.NotFoundException('Payment proof file is unavailable');
        }
        const mimeType = String(request.payment_proof_mime || this.mimeTypeForFileName(storedFileName)).toLowerCase();
        return {
            buffer,
            mimeType,
            fileName: this.safeDownloadFileName(request.payment_proof_name, storedFileName),
        };
    }
    extensionForMimeType(mimeType) {
        if (mimeType.includes('pdf'))
            return 'pdf';
        if (mimeType.includes('png'))
            return 'png';
        if (mimeType.includes('webp'))
            return 'webp';
        return 'jpg';
    }
    mimeTypeForFileName(fileName) {
        const lower = String(fileName || '').toLowerCase();
        if (lower.endsWith('.pdf'))
            return 'application/pdf';
        if (lower.endsWith('.png'))
            return 'image/png';
        if (lower.endsWith('.webp'))
            return 'image/webp';
        return 'image/jpeg';
    }
    safeDownloadFileName(preferredName, fallbackName) {
        const safeName = String(preferredName || fallbackName || 'payment-proof')
            .replace(/[^\w.\- ]+/g, '_')
            .replace(/\s+/g, ' ')
            .trim();
        return safeName || fallbackName || 'payment-proof';
    }
    hasValidPaymentProofSignature(buffer, mimeType) {
        if (mimeType === 'application/pdf') {
            return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
        }
        if (mimeType === 'image/png') {
            return buffer.length >= 8 &&
                buffer[0] === 0x89 &&
                buffer[1] === 0x50 &&
                buffer[2] === 0x4e &&
                buffer[3] === 0x47 &&
                buffer[4] === 0x0d &&
                buffer[5] === 0x0a &&
                buffer[6] === 0x1a &&
                buffer[7] === 0x0a;
        }
        if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
            return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
        }
        if (mimeType === 'image/webp') {
            return buffer.length >= 12 &&
                buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
                buffer.subarray(8, 12).toString('ascii') === 'WEBP';
        }
        return false;
    }
    async generateInvoiceId() {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
            const lockCounter = () => connection.execute(`SELECT setting_value FROM system_settings WHERE setting_key = 'subscription_invoice_next' FOR UPDATE`);
            let [rows] = await lockCounter();
            if (!rows.length) {
                await connection.execute(`INSERT IGNORE INTO system_settings (setting_key, setting_value) VALUES ('subscription_invoice_next', '1122')`);
                [rows] = await lockCounter();
            }
            const current = Math.max(1122, Number(rows[0]?.setting_value || 1122));
            const next = current + 1;
            await connection.execute(`UPDATE system_settings SET setting_value = ? WHERE setting_key = 'subscription_invoice_next'`, [String(next)]);
            await connection.commit();
            return String(current);
        }
        catch (error) {
            await connection.rollback();
            throw error;
        }
        finally {
            connection.release();
        }
    }
    async findAdminRequests() {
        const [rows] = await this.db.execute(`SELECT
         sr.id,
         sr.user_id,
         sr.plan_id,
         sr.invoice_id,
         sr.status,
         sr.message,
         sr.admin_note,
         sr.requested_at,
         sr.resolved_at,
         sr.resolved_by,
         sr.subscription_id,
         sr.payment_method,
         sr.payment_reference,
         sr.payment_amount,
         sr.payment_currency,
         sr.coupon_code,
         sr.discount_amount,
         sr.payment_proof_name,
         sr.payment_proof_mime,
         CASE
           WHEN sr.payment_proof_data_url LIKE 'data:%' AND sr.invoice_id IS NOT NULL THEN CONCAT('/uploads/payment-proofs/', sr.invoice_id)
           ELSE sr.payment_proof_data_url
         END AS payment_proof_data_url,
         sr.access_scope,
         sr.course_ids_json,
         sr.lesson_ids_json,
         student.full_name AS student_name,
         COALESCE(sr.payer_email, student.email) AS student_email,
         plans.name AS plan_name,
         plans.regular_price AS plan_regular_price,
         plans.offer_price AS plan_offer_price,
         plans.offer_enabled AS plan_offer_enabled,
         plans.currency AS plan_currency,
         admin.full_name AS resolved_by_name,
         admin.email AS resolved_by_email
       FROM subscription_requests sr FORCE INDEX (idx_subscription_requests_visible)
       INNER JOIN users student ON student.id = sr.user_id
       INNER JOIN plans ON plans.id = sr.plan_id
       LEFT JOIN users admin ON admin.id = sr.resolved_by
       -- admin_visible = not an abandoned online checkout (same rule as
       -- before, as an indexed VIRTUAL column), so abandoned ones aren't read.
       WHERE sr.admin_visible = 1
       ORDER BY FIELD(sr.status, 'pending', 'approved', 'rejected', 'cancelled'), sr.requested_at DESC, sr.id DESC`);
        return rows.map((row) => this.mapRequest(row));
    }
    async resolveRequest(requestId, status, adminNote, adminId) {
        const request = await this.findRequestById(requestId);
        if (request.status !== 'pending') {
            throw new common_1.BadRequestException('Only pending subscription requests can be resolved');
        }
        let subscriptionId = null;
        if (status === 'approved') {
            const plan = await this.plansService.findById(request.planId);
            const startDate = this.toDateOnly(new Date());
            const endDate = this.addDays(startDate, Math.max(1, plan.durationDays) - 1);
            subscriptionId = await this.createSubscription({
                userId: request.userId,
                planId: request.planId,
                assignedBy: adminId,
                notes: adminNote || `Approved upgrade request #${requestId}`,
                status: 'active',
                paymentStatus: this.isPaidSubscriptionRequest(request) ? 'paid' : 'manual',
                amountPaid: request.paymentAmount ?? undefined,
                paymentMethod: request.paymentMethod || undefined,
                paymentReference: request.paymentReference || undefined,
                paymentDate: this.isPaidSubscriptionRequest(request) ? startDate : undefined,
                startDate,
                endDate,
                accessScope: request.accessScope,
                courseIds: request.courseIds,
                lessonIds: request.lessonIds,
                cancelExisting: true,
            });
            if (request.couponCode) {
                await this.db.execute('UPDATE subscription_coupons SET redemption_count = redemption_count + 1 WHERE code = ?', [request.couponCode]);
            }
            await this.logAudit({
                subscriptionId,
                requestId,
                userId: request.userId,
                actorId: adminId,
                eventType: 'request_approved',
                summary: `Approved request for ${plan.name}`,
                details: { planId: request.planId, startDate, endDate, paymentMethod: request.paymentMethod || '', paymentReference: request.paymentReference || '', couponCode: request.couponCode || '', discountAmount: request.discountAmount || 0, accessScope: request.accessScope, courseIds: request.courseIds, lessonIds: request.lessonIds },
            });
        }
        else {
            await this.logAudit({
                requestId,
                userId: request.userId,
                actorId: adminId,
                eventType: status === 'rejected' ? 'request_rejected' : 'request_cancelled',
                summary: status === 'rejected' ? 'Rejected subscription request' : 'Cancelled subscription request',
                details: { planId: request.planId },
            });
        }
        await this.db.execute(`UPDATE subscription_requests
       SET status = ?, admin_note = ?, resolved_at = NOW(), resolved_by = ?, subscription_id = ?
       WHERE id = ?`, [status, String(adminNote || '').trim(), adminId, subscriptionId, requestId]);
        return { ok: true, id: requestId, subscriptionId };
    }
    async getStudentCurrentPlanForApp(userId) {
        const [raw] = await this.db.execute(`SELECT ${SUBSCRIPTION_LIST_COLUMNS}
       FROM user_subscriptions us
       WHERE us.user_id = ?
       ORDER BY FIELD(us.status, 'active', 'pending', 'expired', 'cancelled'), us.end_date DESC, us.id DESC
       LIMIT 1`, [userId]);
        const plans = await this.plansService.findByIds(raw.map((row) => Number(row.plan_id)));
        const row = this.withPlanColumns(raw, plans)[0];
        if (!row)
            return { currentSubscription: null };
        const s = await this.mapSubscription(row, plans.get(Number(row.plan_id)));
        return {
            currentSubscription: {
                planName: s.planName,
                status: s.status,
                computedStatus: s.computedStatus,
                isFreePlan: s.isFreePlan,
                isUnlimitedAccess: s.isUnlimitedAccess,
                startDate: s.startDate,
                endDate: s.endDate,
                daysRemaining: s.daysRemaining,
                isExpiringSoon: s.isExpiringSoon,
            },
        };
    }
    async getStudentBilling(userId) {
        const [rawHistoryRows] = await this.db.execute(`SELECT ${SUBSCRIPTION_LIST_COLUMNS}
       FROM user_subscriptions us
       WHERE us.user_id = ?
       ORDER BY us.id DESC
       LIMIT 13`, [userId]);
        const historyRows = this.withPlanColumns(rawHistoryRows, await this.plansService.findByIds(rawHistoryRows.map((row) => Number(row.plan_id))));
        let currentRows;
        if (historyRows.length > 12) {
            historyRows.length = 12;
            const [rawCurrent] = await this.db.execute(`SELECT ${SUBSCRIPTION_LIST_COLUMNS}
         FROM user_subscriptions us
         WHERE us.user_id = ?
         ORDER BY FIELD(us.status, 'active', 'pending', 'expired', 'cancelled'), us.end_date DESC, us.id DESC
         LIMIT 1`, [userId]);
            currentRows = this.withPlanColumns(rawCurrent, await this.plansService.findByIds(rawCurrent.map((row) => Number(row.plan_id))));
        }
        else {
            const rank = (status) => ['active', 'pending', 'expired', 'cancelled'].indexOf(String(status)) + 1;
            const endOf = (row) => {
                const t = new Date(row.end_date).getTime();
                return Number.isFinite(t) ? t : -Infinity;
            };
            const best = [...historyRows].sort((a, b) => rank(a.status) - rank(b.status) || endOf(b) - endOf(a) || Number(b.id) - Number(a.id))[0];
            currentRows = best ? [best] : [];
        }
        const availablePlans = await this.plansService.findActive();
        const planMap = await this.loadSubscriptionPlanMap([...currentRows, ...historyRows]);
        const paymentSettings = await this.settingsService.getPayHereCheckoutSettings();
        return {
            currentSubscription: currentRows[0] ? await this.mapSubscription(currentRows[0], planMap.get(Number(currentRows[0].plan_id))) : null,
            history: (await Promise.all(historyRows.map((row) => this.mapSubscription(row, planMap.get(Number(row.plan_id))))))
                .filter((subscription) => !subscription.isFreePlan),
            availablePlans,
            requests: await this.findStudentRequests(userId),
            payment: this.settingsService.studentPaymentSettingsFrom(paymentSettings),
            appCheckoutMode: paymentSettings.appCheckoutMode,
        };
    }
    async findCoupons() {
        const [rows] = await this.db.execute(`SELECT
         id, code, label, coupon_mode, discount_type, discount_value, plan_ids_json,
         status, starts_at, expires_at, max_redemptions, redemption_count, created_at, updated_at
       FROM subscription_coupons
       ORDER BY status ASC, updated_at DESC, id DESC`);
        return rows.map((row) => this.mapCoupon(row));
    }
    async findInvoice(invoiceIdInput) {
        const invoiceId = String(invoiceIdInput || '').trim();
        if (!/^\d{3,20}$/.test(invoiceId)) {
            throw new common_1.BadRequestException('Enter a valid invoice ID');
        }
        const [transactionRows] = await this.db.execute(`SELECT
         pt.id,
         pt.provider,
         pt.invoice_id,
         pt.order_id,
         pt.status,
         pt.amount,
         pt.currency,
         pt.coupon_code,
         pt.discount_amount,
         pt.order_note,
         pt.payhere_payment_id,
         pt.payment_method,
         pt.created_at,
         pt.updated_at,
         student.full_name AS student_name,
         COALESCE(pt.payer_email, student.email) AS student_email,
         plans.name AS plan_name
       FROM payment_transactions pt
       INNER JOIN users student ON student.id = pt.user_id
       INNER JOIN plans ON plans.id = pt.plan_id
       WHERE pt.invoice_id = ? OR pt.order_id = ?
       LIMIT 1`, [invoiceId, invoiceId]);
        if (transactionRows[0]) {
            const row = transactionRows[0];
            return {
                found: true,
                type: 'card',
                provider: String(row.provider || 'payhere'),
                invoiceId: String(row.invoice_id || row.order_id || ''),
                orderId: String(row.order_id || ''),
                status: String(row.status || ''),
                studentName: String(row.student_name || ''),
                studentEmail: String(row.student_email || ''),
                planName: String(row.plan_name || ''),
                amount: Number(row.amount || 0),
                currency: this.normalizePaymentCurrency(row.currency),
                couponCode: String(row.coupon_code || ''),
                discountAmount: Number(row.discount_amount || 0),
                orderNote: String(row.order_note || ''),
                payherePaymentId: String(row.payhere_payment_id || ''),
                paymentMethod: String(row.payment_method || ''),
                createdAt: this.timestampValueToText(row.created_at),
                updatedAt: this.timestampValueToText(row.updated_at),
            };
        }
        const [requestRows] = await this.db.execute(`SELECT
         sr.id,
         sr.user_id,
         sr.plan_id,
         sr.invoice_id,
         sr.status,
         sr.message,
         sr.admin_note,
         sr.requested_at,
         sr.resolved_at,
         sr.resolved_by,
         sr.subscription_id,
         sr.payment_method,
         sr.payment_reference,
         sr.payment_amount,
         sr.payment_currency,
         sr.coupon_code,
         sr.discount_amount,
         sr.payment_proof_name,
         sr.payment_proof_mime,
         sr.payment_proof_data_url,
         sr.access_scope,
         sr.course_ids_json,
         sr.lesson_ids_json,
         student.full_name AS student_name,
         COALESCE(sr.payer_email, student.email) AS student_email,
         plans.name AS plan_name
       FROM subscription_requests sr
       INNER JOIN users student ON student.id = sr.user_id
       INNER JOIN plans ON plans.id = sr.plan_id
       WHERE sr.invoice_id = ?
       LIMIT 1`, [invoiceId]);
        if (requestRows[0]) {
            const row = requestRows[0];
            return {
                found: true,
                type: 'bank_transfer',
                invoiceId: String(row.invoice_id || ''),
                status: String(row.status || ''),
                studentName: String(row.student_name || ''),
                studentEmail: String(row.student_email || ''),
                planName: String(row.plan_name || ''),
                amount: row.payment_amount === null || row.payment_amount === undefined ? null : Number(row.payment_amount),
                currency: this.normalizePaymentCurrency(row.payment_currency),
                couponCode: String(row.coupon_code || ''),
                discountAmount: Number(row.discount_amount || 0),
                paymentReference: String(row.payment_reference || ''),
                paymentProofName: String(row.payment_proof_name || ''),
                paymentProofMime: String(row.payment_proof_mime || ''),
                paymentProofDataUrl: String(row.payment_proof_data_url || ''),
                requestedAt: this.timestampValueToText(row.requested_at),
                resolvedAt: this.timestampValueToText(row.resolved_at),
                adminNote: String(row.admin_note || ''),
            };
        }
        return { found: false, invoiceId };
    }
    async createCoupon(dto, adminId) {
        const payload = this.normalizeCouponPayload(dto);
        const [result] = await this.db.execute(`
        INSERT INTO subscription_coupons (
          code, label, coupon_mode, discount_type, discount_value, plan_ids_json, status, starts_at, expires_at, max_redemptions
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
            payload.code,
            payload.label,
            payload.couponMode,
            payload.discountType,
            payload.discountValue,
            JSON.stringify(payload.planIds),
            payload.status,
            payload.startsAt || null,
            payload.expiresAt || null,
            payload.maxRedemptions,
        ]);
        await this.logAudit({
            actorId: adminId,
            eventType: 'coupon_created',
            summary: `Created coupon ${payload.code}`,
            details: payload,
        });
        return { ok: true, id: result.insertId };
    }
    async updateCoupon(id, dto, adminId) {
        await this.getCouponRowOrThrow(id);
        const payload = this.normalizeCouponPayload(dto);
        await this.db.execute(`
        UPDATE subscription_coupons
        SET code = ?,
            label = ?,
            coupon_mode = ?,
            discount_type = ?,
            discount_value = ?,
            plan_ids_json = ?,
            status = ?,
            starts_at = ?,
            expires_at = ?,
            max_redemptions = ?
        WHERE id = ?
      `, [
            payload.code,
            payload.label,
            payload.couponMode,
            payload.discountType,
            payload.discountValue,
            JSON.stringify(payload.planIds),
            payload.status,
            payload.startsAt || null,
            payload.expiresAt || null,
            payload.maxRedemptions,
            id,
        ]);
        await this.logAudit({
            actorId: adminId,
            eventType: 'coupon_updated',
            summary: `Updated coupon ${payload.code}`,
            details: { id, ...payload },
        });
        return { ok: true, id };
    }
    async deleteCoupon(id, adminId) {
        const coupon = await this.getCouponRowOrThrow(id);
        await this.db.execute('DELETE FROM subscription_coupons WHERE id = ?', [id]);
        await this.logAudit({
            actorId: adminId,
            eventType: 'coupon_deleted',
            summary: `Deleted coupon ${coupon.code}`,
            details: { id, code: coupon.code },
        });
        return { ok: true, id };
    }
    async initiatePayHereCheckout(userId, planId, checkoutInput = {}) {
        const student = await this.getStudentOrThrow(userId);
        const plan = await this.plansService.findById(planId);
        const settings = await this.settingsService.getPayHereCheckoutSettings();
        if (!settings.enabled) {
            throw new common_1.BadRequestException('Online payments are not enabled yet.');
        }
        if (!settings.merchantId || !settings.merchantSecret) {
            throw new common_1.BadRequestException('PayHere merchant details are not configured yet.');
        }
        const amount = Number(plan.effectivePrice || 0);
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new common_1.BadRequestException('This plan does not have a payable amount.');
        }
        const scope = this.normalizeAccessScope(checkoutInput.accessScope, checkoutInput.courseIds, checkoutInput.lessonIds);
        const coupon = await this.resolveCouponForCheckout(checkoutInput.couponCode, amount, plan.id);
        const discountAmount = coupon ? coupon.discountAmount : 0;
        const payableAmount = Number(this.formatAmount(Math.max(0, amount - discountAmount)));
        if (coupon && payableAmount <= 0) {
            throw new common_1.BadRequestException('This coupon covers the full amount. Request admin approval instead of starting Card / PayHere checkout.');
        }
        const currency = settings.currency || String(plan.currency || 'LKR').toUpperCase();
        const invoiceId = await this.generateInvoiceId();
        const orderId = invoiceId;
        const amountFormatted = this.formatAmount(payableAmount);
        const baseFrontendUrl = this.resolveFrontendUrl();
        const returnUrl = settings.returnUrl || `${baseFrontendUrl}/#/subscriptions?payment=return&order_id=${encodeURIComponent(orderId)}`;
        const cancelUrl = settings.cancelUrl || `${baseFrontendUrl}/#/subscriptions?payment=cancel&order_id=${encodeURIComponent(orderId)}`;
        const notifyUrl = this.resolvePayHereNotifyUrl(settings.notifyUrl);
        const billingName = String(checkoutInput.billingName || student.fullName || '').trim() || student.fullName;
        const billingEmail = String(checkoutInput.billingEmail || student.email || '').trim() || student.email;
        const nameParts = this.splitName(billingName);
        const phone = String(checkoutInput.phone || '').trim() || '0770000000';
        const address = String(checkoutInput.address || '').trim() || 'Student account';
        const city = String(checkoutInput.city || '').trim() || 'Colombo';
        const country = String(checkoutInput.country || '').trim() || 'Sri Lanka';
        const requestId = await this.createPayHerePendingRequest({
            userId: student.id,
            planId: plan.id,
            invoiceId,
            orderId,
            message: checkoutInput.message,
            amount: payableAmount,
            currency,
            couponCode: coupon?.code || null,
            discountAmount,
            accessScope: scope.accessScope,
            courseIds: scope.courseIds,
            lessonIds: scope.lessonIds,
        });
        await this.db.execute(`
        INSERT INTO payment_transactions (
          provider, order_id, invoice_id, user_id, plan_id, amount, currency, coupon_code, discount_amount, order_note,
          access_scope, course_ids_json, lesson_ids_json, status
        ) VALUES ('payhere', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'initiated')
      `, [
            orderId,
            invoiceId,
            student.id,
            plan.id,
            payableAmount,
            currency,
            coupon?.code || null,
            discountAmount,
            String(checkoutInput.message || '').trim() || null,
            scope.accessScope,
            JSON.stringify(scope.courseIds),
            JSON.stringify(scope.lessonIds),
        ]);
        await this.logAudit({
            requestId,
            userId: student.id,
            actorId: student.id,
            eventType: 'payhere_checkout_initiated',
            summary: `Started PayHere checkout for ${plan.name}`,
            details: { planId: plan.id, invoiceId, orderId, amount: amountFormatted, originalAmount: this.formatAmount(amount), discountAmount, couponCode: coupon?.code || '', currency, sandboxMode: settings.sandboxMode, billingName, billingEmail, orderNote: checkoutInput.message || '', ...scope },
        });
        return {
            ok: true,
            provider: 'payhere',
            sandboxMode: settings.sandboxMode,
            appMerchantSecret: settings.appMerchantSecret || '',
            actionUrl: settings.sandboxMode ? 'https://sandbox.payhere.lk/pay/checkout' : 'https://www.payhere.lk/pay/checkout',
            invoiceId,
            orderId,
            requestId,
            amount: amountFormatted,
            originalAmount: this.formatAmount(amount),
            discountAmount: this.formatAmount(discountAmount),
            couponCode: coupon?.code || '',
            couponMode: coupon?.couponMode || '',
            currency,
            fields: {
                merchant_id: settings.merchantId,
                return_url: returnUrl,
                cancel_url: cancelUrl,
                notify_url: notifyUrl,
                first_name: nameParts.firstName,
                last_name: nameParts.lastName,
                email: billingEmail,
                phone,
                address,
                city,
                country,
                order_id: orderId,
                items: [
                    `${settings.checkoutTitle || 'xyndrome subscription'} - ${plan.name}`,
                    checkoutInput.message ? `- ${String(checkoutInput.message).slice(0, 80)}` : '',
                ].filter(Boolean).join(' '),
                currency,
                amount: amountFormatted,
                custom_1: String(student.id),
                custom_2: String(plan.id),
                platform: 'xyndrome',
                hash: this.generateCheckoutHash(settings.merchantId, orderId, amountFormatted, currency, settings.merchantSecret),
            },
        };
    }
    async handlePayHereNotification(body) {
        const settings = await this.settingsService.getPayHereCheckoutSettings();
        const merchantId = String(body.merchant_id || '').trim();
        const orderId = String(body.order_id || '').trim();
        const payhereAmount = String(body.payhere_amount || '').trim();
        const payhereCurrency = String(body.payhere_currency || '').trim();
        const statusCode = String(body.status_code || '').trim();
        const md5sig = String(body.md5sig || '').trim().toUpperCase();
        this.assertPayHereNotificationPayload({ merchantId, orderId, payhereAmount, payhereCurrency, statusCode, md5sig });
        if (!settings.merchantId || !settings.merchantSecret) {
            throw new common_1.BadRequestException('PayHere is not configured');
        }
        const localSig = this.generateNotificationHash(merchantId, orderId, payhereAmount, payhereCurrency, statusCode, settings.merchantSecret);
        const transaction = await this.findPaymentTransaction(orderId);
        if (!transaction ||
            merchantId !== settings.merchantId ||
            transaction.currency !== payhereCurrency ||
            this.formatAmount(Number(transaction.amount)) !== this.formatAmount(Number(payhereAmount)) ||
            !this.signaturesMatch(localSig, md5sig)) {
            throw new common_1.BadRequestException('PayHere notification verification failed');
        }
        const nextStatus = this.mapPayHereStatus(statusCode);
        if (nextStatus === 'paid' && (transaction.status === 'paid' || transaction.subscription_id)) {
            throw new common_1.BadRequestException('PayHere notification was already processed');
        }
        let subscriptionId = transaction?.subscription_id ? Number(transaction.subscription_id) : null;
        if (nextStatus === 'paid') {
            const [claim] = await this.db.execute(`UPDATE payment_transactions SET status = 'paid' WHERE id = ? AND status <> 'paid' AND subscription_id IS NULL`, [transaction.id]);
            if (!claim.affectedRows) {
                throw new common_1.BadRequestException('PayHere notification was already processed');
            }
        }
        const cardRequest = await this.findPayHereRequest(String(transaction.invoice_id || orderId), Number(transaction.user_id), Number(transaction.plan_id));
        const paymentReference = String(body.payment_id || orderId).trim();
        await this.db.execute(`
        UPDATE payment_transactions
        SET status = ?,
            payhere_payment_id = ?,
            payment_method = ?,
            md5sig = ?,
            raw_notify_json = ?
        WHERE id = ?
      `, [
            nextStatus,
            String(body.payment_id || '').trim() || null,
            String(body.method || '').trim() || null,
            md5sig || null,
            JSON.stringify(body || {}),
            transaction.id,
        ]);
        if (nextStatus === 'paid' && !subscriptionId && settings.autoActivatePaidSubscriptions) {
            const plan = await this.plansService.findById(Number(transaction.plan_id));
            const startDate = this.toDateOnly(new Date());
            const endDate = this.addDays(startDate, Math.max(1, plan.durationDays) - 1);
            subscriptionId = await this.createSubscription({
                userId: Number(transaction.user_id),
                planId: Number(transaction.plan_id),
                assignedBy: null,
                notes: `Activated by verified PayHere payment ${String(body.payment_id || orderId).trim()}.`,
                status: 'active',
                paymentStatus: 'paid',
                startDate,
                endDate,
                amountPaid: Number(transaction.amount),
                paymentMethod: String(body.method || 'PayHere').trim() || 'PayHere',
                paymentReference: String(body.payment_id || orderId).trim(),
                paymentDate: startDate,
                accessScope: transaction.access_scope || 'all',
                courseIds: this.parseIdList(transaction.course_ids_json),
                lessonIds: this.parseIdList(transaction.lesson_ids_json),
                cancelExisting: true,
            });
            await this.db.execute('UPDATE payment_transactions SET subscription_id = ? WHERE id = ?', [subscriptionId, transaction.id]);
            if (cardRequest?.id) {
                await this.markPayHereRequestVerified({
                    requestId: cardRequest.id,
                    subscriptionId,
                    paymentReference,
                    adminNote: `PayHere payment verified automatically. Payment ID: ${paymentReference}.`,
                });
            }
            if (transaction.coupon_code) {
                await this.db.execute('UPDATE subscription_coupons SET redemption_count = redemption_count + 1 WHERE code = ?', [transaction.coupon_code]);
            }
            await this.logAudit({
                subscriptionId,
                userId: Number(transaction.user_id),
                eventType: 'payhere_payment_paid',
                summary: `Verified PayHere payment for ${plan.name}`,
                requestId: cardRequest?.id || null,
                details: { orderId, paymentId: body.payment_id || '', amount: payhereAmount, currency: payhereCurrency, couponCode: transaction.coupon_code || '', discountAmount: transaction.discount_amount || 0, accessScope: transaction.access_scope || 'all', courseIds: this.parseIdList(transaction.course_ids_json), lessonIds: this.parseIdList(transaction.lesson_ids_json) },
            });
        }
        else {
            if (cardRequest?.id) {
                await this.updatePayHereRequestAfterNotification({
                    requestId: cardRequest.id,
                    nextStatus,
                    paymentReference,
                    adminNote: `PayHere payment marked ${nextStatus}. Status code: ${statusCode}.`,
                });
            }
            await this.logAudit({
                userId: Number(transaction.user_id),
                requestId: cardRequest?.id || null,
                eventType: `payhere_payment_${nextStatus}`,
                summary: `PayHere payment marked ${nextStatus}`,
                details: { orderId, statusCode, paymentId: body.payment_id || '', amount: payhereAmount, currency: payhereCurrency },
            });
        }
        return { ok: true };
    }
    async extendSubscription(id, days, notes, adminId) {
        const subscription = await this.getSubscriptionOrThrow(id);
        const cleanDays = Math.max(1, Number(days || 0));
        await (0, admin_counters_1.trackSubscriptionChange)(this.db, 'id = ?', [id], () => this.db.execute(`UPDATE user_subscriptions
       SET end_date = DATE_ADD(GREATEST(end_date, CURDATE()), INTERVAL ? DAY),
           status = 'active',
           notes = CONCAT(COALESCE(notes, ''), ?)
       WHERE id = ?`, [cleanDays, notes ? `\nExtended ${cleanDays} day(s): ${notes.trim()}` : `\nExtended ${cleanDays} day(s).`, id]));
        await this.logAudit({
            subscriptionId: id,
            userId: subscription.user_id,
            actorId: adminId,
            eventType: 'extended',
            summary: `Extended subscription by ${cleanDays} day(s)`,
            details: { days: cleanDays, notes: notes || '' },
        });
        return { ok: true, id };
    }
    async renewSubscription(id, dto, adminId) {
        const existing = await this.getSubscriptionOrThrow(id);
        const plan = await this.plansService.findById(dto.planId);
        const existingEnd = this.dateValueToText(existing.end_date);
        const today = this.toDateOnly(new Date());
        const stillActive = existing.status === 'active'
            && existingEnd >= today
            && Number(existing.access_lapsed) !== 1;
        if (stillActive) {
            throw new common_1.BadRequestException('This subscription is still active, so it cannot be renewed yet. Use Extend to add more days instead.');
        }
        const startBase = this.normalizeDate(dto.startDate) || this.addDays(existingEnd, 1);
        const startDate = startBase < today ? today : startBase;
        const paymentStatus = this.isFreePlan(plan) ? 'free_plan' : dto.paymentStatus || 'manual';
        const endDate = this.isFreePlanAssignment(paymentStatus, plan)
            ? this.unlimitedFreePlanEndDate
            : this.normalizeDate(dto.endDate) || this.addDays(startDate, Math.max(1, plan.durationDays) - 1);
        if (endDate < startDate) {
            throw new common_1.BadRequestException('End date cannot be earlier than start date');
        }
        const subscriptionId = await this.createSubscription({
            userId: Number(existing.user_id),
            planId: plan.id,
            assignedBy: adminId,
            notes: dto.notes || `Renewed from subscription #${id}`,
            status: 'active',
            paymentStatus,
            startDate,
            endDate,
            cancelExisting: true,
        });
        await this.logAudit({
            subscriptionId,
            userId: Number(existing.user_id),
            actorId: adminId,
            eventType: 'renewed',
            summary: `Renewed subscription with ${plan.name}`,
            details: { previousSubscriptionId: id, planId: plan.id, startDate, endDate },
        });
        return { ok: true, id: subscriptionId };
    }
    async cancelSubscription(id, notes, adminId) {
        const subscription = await this.getSubscriptionOrThrow(id);
        await (0, admin_counters_1.trackSubscriptionChange)(this.db, 'id = ?', [id], () => this.db.execute(`UPDATE user_subscriptions
       SET status = 'cancelled',
           notes = CONCAT(COALESCE(notes, ''), ?)
       WHERE id = ?`, [notes ? `\nCancelled: ${notes.trim()}` : '\nCancelled by admin.', id]));
        await this.logAudit({
            subscriptionId: id,
            userId: subscription.user_id,
            actorId: adminId,
            eventType: 'cancelled',
            summary: 'Cancelled subscription',
            details: { notes: notes || '' },
        });
        return { ok: true, id };
    }
    async updatePayment(id, dto, adminId) {
        const subscription = await this.getSubscriptionOrThrow(id);
        const paymentDate = this.normalizeDate(dto.paymentDate);
        await (0, admin_counters_1.trackSubscriptionChange)(this.db, 'id = ?', [id], () => this.db.execute(`UPDATE user_subscriptions
       SET payment_status = COALESCE(?, payment_status),
           amount_paid = ?,
           payment_method = ?,
           payment_reference = ?,
           payment_date = ?,
           receipt_url = ?
       WHERE id = ?`, [
            dto.paymentStatus || null,
            dto.amountPaid === undefined || dto.amountPaid === null ? null : Number(dto.amountPaid),
            String(dto.paymentMethod || '').trim() || null,
            String(dto.paymentReference || '').trim() || null,
            paymentDate || null,
            String(dto.receiptUrl || '').trim() || null,
            id,
        ]));
        await this.logAudit({
            subscriptionId: id,
            userId: subscription.user_id,
            actorId: adminId,
            eventType: 'payment_updated',
            summary: 'Updated payment details',
            details: dto,
        });
        return { ok: true, id };
    }
    async findAuditEvents(limit = 80) {
        const take = Math.min(200, Math.max(1, Math.trunc(Number(limit) || 80)));
        const [rows] = await this.db.execute(`SELECT
         sae.id,
         sae.subscription_id,
         sae.request_id,
         sae.user_id,
         sae.actor_id,
         sae.event_type,
         sae.summary,
         sae.details_json,
         sae.created_at,
         actor.full_name AS actor_name,
         actor.email AS actor_email,
         student.full_name AS student_name,
         COALESCE(sae.payer_email, student.email) AS student_email
       FROM subscription_audit_events sae
       LEFT JOIN users actor ON actor.id = sae.actor_id
       LEFT JOIN users student ON student.id = sae.user_id
       -- Newest first by id (same order as by time: ids only grow), so only
       -- the rows shown are read.
       ORDER BY sae.id DESC
       LIMIT ${take}`);
        return rows.map((row) => ({
            id: Number(row.id),
            subscriptionId: row.subscription_id ? Number(row.subscription_id) : null,
            requestId: row.request_id ? Number(row.request_id) : null,
            userId: row.user_id ? Number(row.user_id) : null,
            actorId: row.actor_id ? Number(row.actor_id) : null,
            eventType: String(row.event_type || ''),
            summary: String(row.summary || ''),
            actorName: String(row.actor_name || ''),
            actorEmail: String(row.actor_email || ''),
            studentName: String(row.student_name || ''),
            studentEmail: String(row.student_email || ''),
            details: this.parseDetails(row.details_json),
            createdAt: this.timestampValueToText(row.created_at),
        }));
    }
    async createSubscription(input) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
            if (input.cancelExisting) {
                await (0, admin_counters_1.trackSubscriptionChange)(connection, "user_id = ? AND status IN ('active', 'pending')", [input.userId], () => connection.execute(`UPDATE user_subscriptions
             SET status = CASE
               WHEN end_date < CURDATE() THEN 'expired'
               ELSE 'cancelled'
             END
             WHERE user_id = ? AND status IN ('active', 'pending')`, [input.userId]));
            }
            const [result] = await connection.execute(`INSERT INTO user_subscriptions (
           user_id, plan_id, assigned_by, notes, status, payment_status,
           amount_paid, payment_method, payment_reference, payment_date, receipt_url,
           access_scope, course_ids_json, lesson_ids_json, start_date, end_date, access_expires_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                input.userId,
                input.planId,
                input.assignedBy,
                String(input.notes || '').trim(),
                input.status,
                input.paymentStatus,
                input.amountPaid === undefined || input.amountPaid === null ? null : Number(input.amountPaid),
                String(input.paymentMethod || '').trim() || null,
                String(input.paymentReference || '').trim() || null,
                this.normalizeDate(input.paymentDate) || null,
                String(input.receiptUrl || '').trim() || null,
                input.accessScope || 'all',
                JSON.stringify(input.courseIds || []),
                JSON.stringify(input.lessonIds || []),
                input.startDate,
                this.isFreePlanPaymentStatus(input.paymentStatus) ? this.unlimitedFreePlanEndDate : input.endDate,
                this.isFreePlanPaymentStatus(input.paymentStatus) ? null : (input.accessExpiresAt ?? null),
            ]);
            await (0, admin_counters_1.countNewSubscription)(connection, { plan_id: input.planId, payment_status: input.paymentStatus, status: input.status });
            await connection.commit();
            return result.insertId;
        }
        catch (error) {
            await connection.rollback();
            throw error;
        }
        finally {
            connection.release();
        }
    }
    async redeemAppleTransaction(userId, signedTransaction) {
        const transaction = this.appleIapService.verifyTransaction(signedTransaction);
        const [planRows] = await this.db.execute('SELECT id, duration_days FROM plans WHERE apple_product_id = ? LIMIT 1', [transaction.productId]);
        const plan = planRows[0];
        if (!plan) {
            throw new common_1.BadRequestException('This purchase does not match a known plan.');
        }
        const [ownerRows] = await this.db.execute(`SELECT t.user_id
       FROM iap_transactions t
       INNER JOIN users u ON u.id = t.user_id
       WHERE t.original_transaction_id = ? AND u.deleted_at IS NULL
       ORDER BY t.id ASC
       LIMIT 1`, [transaction.originalTransactionId]);
        if (ownerRows[0] && Number(ownerRows[0].user_id) !== userId) {
            this.logger.warn(`Apple transaction ${transaction.originalTransactionId} replayed by user ${userId}; owned by ${ownerRows[0].user_id}.`);
            throw new common_1.ConflictException('This purchase is already linked to another account.');
        }
        const [priorRows] = await this.db.execute('SELECT user_id FROM iap_transactions WHERE original_transaction_id = ? ORDER BY id ASC LIMIT 1', [transaction.originalTransactionId]);
        if (priorRows[0] && Number(priorRows[0].user_id) !== userId) {
            this.logger.log(`Apple transaction ${transaction.originalTransactionId} reclaimed by user ${userId}; `
                + `previous owner ${priorRows[0].user_id} is deleted.`);
        }
        const entitled = this.appleIapService.isEntitled(transaction);
        await this.db.execute(`INSERT INTO iap_transactions (
         user_id, platform, product_id, transaction_id, original_transaction_id,
         environment, purchase_date, expires_date, revocation_date, raw_payload
       ) VALUES (?, 'apple', ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         expires_date = VALUES(expires_date),
         revocation_date = VALUES(revocation_date),
         updated_at = CURRENT_TIMESTAMP`, [
            userId,
            transaction.productId,
            transaction.transactionId,
            transaction.originalTransactionId,
            transaction.environment,
            this.epochToSqlTimestamp(transaction.purchaseDate),
            this.epochToSqlTimestamp(transaction.expiresDate),
            this.epochToSqlTimestamp(transaction.revocationDate),
            JSON.stringify({
                productId: transaction.productId,
                type: transaction.type,
                environment: transaction.environment,
                expiresDate: transaction.expiresDate,
                revocationReason: transaction.revocationReason,
            }),
        ]);
        if (!entitled) {
            if (transaction.revocationDate !== null) {
                await this.expireAppleSubscription(transaction.originalTransactionId, true);
            }
            return this.getStudentBilling(userId);
        }
        const startDate = this.toDateOnly(new Date());
        const endDate = transaction.expiresDate
            ? this.toDateOnly(new Date(transaction.expiresDate))
            : this.addDays(startDate, Number(plan.duration_days) || 30);
        const accessExpiresAt = this.epochToSqlTimestamp(transaction.expiresDate);
        const [activeRows] = accessExpiresAt
            ? await this.db.execute(`SELECT id FROM user_subscriptions
           WHERE user_id = ? AND payment_method = 'apple_iap' AND payment_reference = ?
             AND plan_id = ? AND status = 'active'
             AND access_expires_at IS NOT NULL AND access_expires_at >= ?
           LIMIT 1`, [userId, transaction.originalTransactionId, Number(plan.id), accessExpiresAt])
            : await this.db.execute(`SELECT id FROM user_subscriptions
           WHERE user_id = ? AND payment_method = 'apple_iap' AND payment_reference = ?
             AND plan_id = ? AND status = 'active' AND end_date >= ?
           LIMIT 1`, [userId, transaction.originalTransactionId, Number(plan.id), endDate]);
        if (!activeRows[0]) {
            const subscriptionId = await this.createSubscription({
                userId,
                planId: Number(plan.id),
                assignedBy: null,
                notes: `Apple in-app purchase (${transaction.productId})`,
                status: 'active',
                paymentStatus: 'paid',
                startDate,
                endDate,
                paymentMethod: 'apple_iap',
                paymentReference: transaction.originalTransactionId,
                accessExpiresAt,
                paymentDate: startDate,
                accessScope: 'all',
                cancelExisting: true,
            });
            await this.db.execute('UPDATE iap_transactions SET subscription_id = ? WHERE transaction_id = ?', [
                subscriptionId,
                transaction.transactionId,
            ]);
        }
        return this.getStudentBilling(userId);
    }
    async listAppleTransactions(params = {}) {
        const limit = Math.min(Math.max(Number(params.limit) || 100, 1), 500);
        const filters = ["t.platform = 'apple'"];
        const values = [];
        const environment = String(params.environment || '').trim();
        if (environment) {
            filters.push('t.environment = ?');
            values.push(environment);
        }
        const search = String(params.search || '').trim();
        if (search) {
            filters.push('(u.full_name LIKE ? OR u.email LIKE ? OR t.product_id LIKE ? OR t.original_transaction_id LIKE ?)');
            const like = `%${search}%`;
            values.push(like, like, like, like);
        }
        const [rows] = await this.db.execute(`SELECT
         t.id, t.user_id, t.subscription_id, t.product_id, t.transaction_id,
         t.original_transaction_id, t.environment, t.purchase_date, t.expires_date,
         t.revocation_date, t.created_at,
         u.full_name AS user_name, u.email AS user_email,
         p.name AS plan_name,
         s.status AS subscription_status, s.end_date AS subscription_end_date
       -- Newest first by primary key, so only the rows shown are read (it
       -- scanned and sorted the whole table before).
       FROM iap_transactions t FORCE INDEX (PRIMARY)
       LEFT JOIN users u ON u.id = t.user_id
       LEFT JOIN plans p FORCE INDEX (idx_plans_apple_product) ON p.apple_product_id = t.product_id
       LEFT JOIN user_subscriptions s ON s.id = t.subscription_id
       WHERE ${filters.join(' AND ')}
       ORDER BY t.id DESC
       LIMIT ${limit}`, values);
        return {
            items: rows.map((row) => ({
                id: Number(row.id),
                userId: Number(row.user_id),
                userName: row.user_name ? String(row.user_name) : '',
                userEmail: row.user_email ? String(row.user_email) : '',
                productId: String(row.product_id || ''),
                transactionId: String(row.transaction_id || ''),
                originalTransactionId: String(row.original_transaction_id || ''),
                environment: String(row.environment || ''),
                planName: row.plan_name ? String(row.plan_name) : null,
                subscriptionId: row.subscription_id ? Number(row.subscription_id) : null,
                subscriptionStatus: row.subscription_status ? String(row.subscription_status) : null,
                subscriptionEndDate: row.subscription_end_date ? String(row.subscription_end_date) : null,
                purchaseDate: row.purchase_date ? String(row.purchase_date) : null,
                expiresDate: row.expires_date ? String(row.expires_date) : null,
                revocationDate: row.revocation_date ? String(row.revocation_date) : null,
                createdAt: row.created_at ? String(row.created_at) : null,
            })),
        };
    }
    async handleAppleNotification(signedPayload) {
        const notification = this.appleIapService.verifyNotification(signedPayload);
        if (!notification.signedTransactionInfo) {
            return { handled: false, notificationType: notification.notificationType };
        }
        const transaction = this.appleIapService.verifyTransaction(notification.signedTransactionInfo);
        const [ownerRows] = await this.db.execute('SELECT user_id FROM iap_transactions WHERE original_transaction_id = ? ORDER BY id ASC LIMIT 1', [transaction.originalTransactionId]);
        const userId = ownerRows[0] ? Number(ownerRows[0].user_id) : 0;
        if (!userId) {
            this.logger.warn(`Apple notification for unknown transaction ${transaction.originalTransactionId}.`);
            return { handled: false, notificationType: notification.notificationType };
        }
        await this.db.execute(`INSERT INTO iap_transactions (
         user_id, platform, product_id, transaction_id, original_transaction_id,
         environment, purchase_date, expires_date, revocation_date, raw_payload
       ) VALUES (?, 'apple', ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         expires_date = VALUES(expires_date),
         revocation_date = VALUES(revocation_date),
         updated_at = CURRENT_TIMESTAMP`, [
            userId,
            transaction.productId,
            transaction.transactionId,
            transaction.originalTransactionId,
            transaction.environment,
            this.epochToSqlTimestamp(transaction.purchaseDate),
            this.epochToSqlTimestamp(transaction.expiresDate),
            this.epochToSqlTimestamp(transaction.revocationDate),
            JSON.stringify({ notificationType: notification.notificationType, subtype: notification.subtype }),
        ]);
        switch (notification.notificationType) {
            case 'SUBSCRIBED':
            case 'DID_RENEW':
            case 'OFFER_REDEEMED':
            case 'DID_CHANGE_RENEWAL_PREF':
                if (this.appleIapService.isEntitled(transaction)) {
                    await this.applyAppleRenewal(userId, transaction);
                }
                break;
            case 'EXPIRED':
                await this.expireAppleSubscription(transaction.originalTransactionId, false);
                break;
            case 'REFUND':
            case 'REVOKE':
                await this.expireAppleSubscription(transaction.originalTransactionId, true);
                break;
            case 'DID_FAIL_TO_RENEW': {
                const grace = this.readGracePeriodExpiry(notification.signedRenewalInfo);
                if (grace) {
                    await (0, admin_counters_1.trackSubscriptionChange)(this.db, "payment_method = 'apple_iap' AND payment_reference = ? AND status IN ('active', 'pending')", [transaction.originalTransactionId], () => this.db.execute(`UPDATE user_subscriptions
               SET status = 'active', end_date = GREATEST(end_date, ?), access_expires_at = ?
               WHERE payment_method = 'apple_iap' AND payment_reference = ?
                 AND status IN ('active', 'pending')`, [this.toDateOnly(new Date(grace)), this.epochToSqlTimestamp(grace), transaction.originalTransactionId]));
                }
                break;
            }
            default:
                break;
        }
        return { handled: true, notificationType: notification.notificationType };
    }
    readGracePeriodExpiry(signedRenewalInfo) {
        if (!signedRenewalInfo)
            return null;
        try {
            const info = this.appleIapService.verifyRenewalInfo(signedRenewalInfo);
            if (!info.gracePeriodExpiresDate)
                return null;
            return info.gracePeriodExpiresDate > Date.now() ? info.gracePeriodExpiresDate : null;
        }
        catch (error) {
            this.logger.warn(`Could not read Apple renewal info: ${error.message}`);
            return null;
        }
    }
    async applyAppleRenewal(userId, transaction) {
        const endDate = transaction.expiresDate ? this.toDateOnly(new Date(transaction.expiresDate)) : '';
        if (!endDate)
            return;
        const [rows] = await this.db.execute(`SELECT id FROM user_subscriptions
       WHERE user_id = ? AND payment_method = 'apple_iap' AND payment_reference = ?
       ORDER BY id DESC LIMIT 1`, [userId, transaction.originalTransactionId]);
        if (rows[0]) {
            await (0, admin_counters_1.trackSubscriptionChange)(this.db, 'id = ?', [Number(rows[0].id)], () => this.db.execute("UPDATE user_subscriptions SET status = 'active', end_date = ?, access_expires_at = ? WHERE id = ?", [endDate, this.epochToSqlTimestamp(transaction.expiresDate), Number(rows[0].id)]));
            return;
        }
        const [planRows] = await this.db.execute('SELECT id FROM plans WHERE apple_product_id = ? LIMIT 1', [transaction.productId]);
        if (!planRows[0])
            return;
        await this.createSubscription({
            userId,
            planId: Number(planRows[0].id),
            assignedBy: null,
            notes: `Apple in-app purchase renewal (${transaction.productId})`,
            status: 'active',
            paymentStatus: 'paid',
            startDate: this.toDateOnly(new Date()),
            endDate,
            accessExpiresAt: this.epochToSqlTimestamp(transaction.expiresDate),
            paymentMethod: 'apple_iap',
            paymentReference: transaction.originalTransactionId,
            paymentDate: this.toDateOnly(new Date()),
            accessScope: 'all',
            cancelExisting: true,
        });
    }
    async expireAppleSubscription(originalTransactionId, revoked) {
        await (0, admin_counters_1.trackSubscriptionChange)(this.db, "payment_method = 'apple_iap' AND payment_reference = ? AND status IN ('active', 'pending')", [originalTransactionId], () => this.db.execute(`UPDATE user_subscriptions
         SET status = ?, end_date = LEAST(end_date, CURDATE()), access_expires_at = UTC_TIMESTAMP()
         WHERE payment_method = 'apple_iap' AND payment_reference = ? AND status IN ('active', 'pending')`, [revoked ? 'cancelled' : 'expired', originalTransactionId]));
    }
    epochToSqlTimestamp(value) {
        if (!value)
            return null;
        const date = new Date(value);
        if (Number.isNaN(date.getTime()))
            return null;
        return date.toISOString().slice(0, 19).replace('T', ' ');
    }
    async findStudentRequests(userId) {
        const [rows] = await this.db.execute(`SELECT
         sr.id,
         sr.user_id,
         sr.plan_id,
         sr.invoice_id,
         sr.status,
         sr.message,
         sr.admin_note,
         sr.requested_at,
         sr.resolved_at,
         sr.resolved_by,
         sr.subscription_id,
         sr.payment_method,
         sr.payment_reference,
         sr.payment_amount,
         sr.payment_currency,
         sr.coupon_code,
         sr.discount_amount,
         sr.payment_proof_name,
         sr.payment_proof_mime,
         sr.payment_proof_data_url,
         sr.access_scope,
         sr.course_ids_json,
         sr.lesson_ids_json
       FROM subscription_requests sr
       WHERE sr.user_id = ?
       ORDER BY sr.id DESC
       LIMIT 12`, [userId]);
        const rank = (status) => ['pending', 'approved', 'rejected', 'cancelled'].indexOf(String(status)) + 1;
        rows.sort((a, b) => rank(a.status) - rank(b.status) || Number(b.id) - Number(a.id));
        const withPlans = this.withPlanColumns(rows, await this.plansService.findByIds(rows.map((row) => Number(row.plan_id))));
        return withPlans.map((row) => this.mapRequest(row));
    }
    withPlanColumns(rows, plans) {
        return rows
            .filter((row) => plans.has(Number(row.plan_id)))
            .map((row) => {
            const plan = plans.get(Number(row.plan_id));
            return {
                ...row,
                plan_name: plan.name,
                plan_regular_price: plan.regularPrice,
                plan_offer_price: plan.offerPrice,
                plan_offer_enabled: plan.offerEnabled ? 1 : 0,
                plan_currency: plan.currency,
                plan_duration_days: plan.durationDays,
                plan_recommended: plan.recommended ? 1 : 0,
            };
        });
    }
    async findPaymentTransaction(orderId) {
        const [rows] = await this.db.execute(`SELECT
         id, order_id, invoice_id, user_id, plan_id, subscription_id, amount, currency,
         coupon_code, discount_amount, order_note, access_scope, course_ids_json, lesson_ids_json, status
       FROM payment_transactions
       WHERE order_id = ?
       LIMIT 1`, [orderId]);
        return rows[0] || null;
    }
    async createPayHerePendingRequest(input) {
        const [result] = await this.db.execute(`INSERT INTO subscription_requests (
         user_id, plan_id, invoice_id, message, payment_method, payment_reference, payment_amount, payment_currency,
         coupon_code, discount_amount, access_scope, course_ids_json, lesson_ids_json, status
       ) VALUES (?, ?, ?, ?, 'payhere', ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`, [
            input.userId,
            input.planId,
            input.invoiceId,
            String(input.message || '').trim(),
            input.orderId,
            input.amount,
            this.normalizePaymentCurrency(input.currency),
            input.couponCode || null,
            input.discountAmount,
            input.accessScope,
            JSON.stringify(input.courseIds),
            JSON.stringify(input.lessonIds),
        ]);
        return result.insertId;
    }
    async findPayHereRequest(invoiceId, userId, planId) {
        const [rows] = await this.db.execute(`SELECT id, status, subscription_id
       FROM subscription_requests
       WHERE invoice_id = ?
         AND user_id = ?
         AND plan_id = ?
         AND payment_method = 'payhere'
       ORDER BY id DESC
       LIMIT 1`, [invoiceId, userId, planId]);
        const row = rows[0];
        if (!row)
            return null;
        return {
            id: Number(row.id),
            status: String(row.status || 'pending'),
            subscriptionId: row.subscription_id ? Number(row.subscription_id) : null,
        };
    }
    async markPayHereRequestVerified(input) {
        await this.db.execute(`UPDATE subscription_requests
       SET status = 'approved',
           admin_note = ?,
           resolved_at = NOW(),
           resolved_by = NULL,
           subscription_id = ?,
           payment_reference = ?
       WHERE id = ?`, [input.adminNote, input.subscriptionId, input.paymentReference, input.requestId]);
    }
    async updatePayHereRequestAfterNotification(input) {
        if (input.nextStatus === 'paid') {
            await this.db.execute(`UPDATE subscription_requests
         SET admin_note = ?,
             payment_reference = ?
         WHERE id = ? AND status = 'pending'`, [input.adminNote, input.paymentReference, input.requestId]);
            return;
        }
        if (['cancelled', 'failed', 'chargedback'].includes(input.nextStatus)) {
            await this.db.execute(`UPDATE subscription_requests
         SET status = 'cancelled',
             admin_note = ?,
             resolved_at = NOW(),
             resolved_by = NULL,
             payment_reference = ?
         WHERE id = ? AND status = 'pending'`, [input.adminNote, input.paymentReference, input.requestId]);
            return;
        }
        await this.db.execute(`UPDATE subscription_requests
       SET admin_note = ?,
           payment_reference = ?
       WHERE id = ? AND status = 'pending'`, [input.adminNote, input.paymentReference, input.requestId]);
    }
    async getCouponRowOrThrow(id) {
        const [rows] = await this.db.execute(`SELECT
         id, code, label, coupon_mode, discount_type, discount_value, plan_ids_json,
         status, starts_at, expires_at, max_redemptions, redemption_count, created_at, updated_at
       FROM subscription_coupons
       WHERE id = ?
       LIMIT 1`, [id]);
        const row = rows[0];
        if (!row) {
            throw new common_1.NotFoundException('Coupon not found');
        }
        return row;
    }
    async findCouponByCode(code) {
        const normalized = this.normalizeCouponCode(code);
        if (!normalized)
            return null;
        const [rows] = await this.db.execute(`SELECT
         id, code, label, coupon_mode, discount_type, discount_value, plan_ids_json,
         status, starts_at, expires_at, max_redemptions, redemption_count, created_at, updated_at
       FROM subscription_coupons
       WHERE code = ?
       LIMIT 1`, [normalized]);
        return rows[0] || null;
    }
    async findRequestById(id) {
        const [rows] = await this.db.execute(`SELECT
         sr.id,
         sr.user_id,
         sr.plan_id,
         sr.invoice_id,
         sr.status,
         sr.message,
         sr.admin_note,
         sr.requested_at,
         sr.resolved_at,
         sr.resolved_by,
         sr.subscription_id,
         sr.payment_method,
         sr.payment_reference,
         sr.payment_amount,
         sr.payment_currency,
         sr.coupon_code,
         sr.discount_amount,
         sr.payment_proof_name,
         sr.payment_proof_mime,
         sr.payment_proof_data_url,
         sr.access_scope,
         sr.course_ids_json,
         sr.lesson_ids_json,
         student.full_name AS student_name,
         COALESCE(sr.payer_email, student.email) AS student_email,
         plans.name AS plan_name
       FROM subscription_requests sr
       INNER JOIN users student ON student.id = sr.user_id
       INNER JOIN plans ON plans.id = sr.plan_id
       WHERE sr.id = ?
       LIMIT 1`, [id]);
        const row = rows[0];
        if (!row) {
            throw new common_1.NotFoundException('Subscription request not found');
        }
        return this.mapRequest(row);
    }
    async getSubscriptionOrThrow(id) {
        const [rows] = await this.db.execute(`SELECT
         ${SUBSCRIPTION_LIST_COLUMNS}
       FROM user_subscriptions us
       WHERE us.id = ?
       LIMIT 1`, [id]);
        const row = rows[0];
        if (!row) {
            throw new common_1.NotFoundException('Subscription not found');
        }
        return row;
    }
    async logAudit(input) {
        await this.db.execute(`INSERT INTO subscription_audit_events (
        subscription_id, request_id, user_id, actor_id, event_type, summary, details_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`, [
            input.subscriptionId || null,
            input.requestId || null,
            input.userId || null,
            input.actorId || null,
            input.eventType,
            input.summary,
            JSON.stringify(input.details || {}),
        ]);
    }
    parseDetails(raw) {
        try {
            return raw ? JSON.parse(raw) : {};
        }
        catch {
            return {};
        }
    }
    mapRequest(row) {
        const regularPrice = Number(row.plan_regular_price || 0);
        const offerPrice = row.plan_offer_price === null || row.plan_offer_price === undefined ? null : Number(row.plan_offer_price);
        const offerEnabled = Number(row.plan_offer_enabled || 0) === 1;
        return {
            id: Number(row.id),
            userId: Number(row.user_id),
            planId: Number(row.plan_id),
            status: row.status,
            message: String(row.message || ''),
            adminNote: String(row.admin_note || ''),
            requestedAt: this.timestampValueToText(row.requested_at),
            resolvedAt: this.timestampValueToText(row.resolved_at),
            resolvedBy: row.resolved_by ? Number(row.resolved_by) : null,
            resolvedByName: String(row.resolved_by_name || ''),
            resolvedByEmail: String(row.resolved_by_email || ''),
            subscriptionId: row.subscription_id ? Number(row.subscription_id) : null,
            paymentMethod: String(row.payment_method || ''),
            paymentReference: String(row.payment_reference || ''),
            paymentAmount: row.payment_amount === null || row.payment_amount === undefined ? null : Number(row.payment_amount),
            paymentCurrency: String(row.payment_currency || ''),
            couponCode: String(row.coupon_code || ''),
            discountAmount: Number(row.discount_amount || 0),
            paymentProofName: String(row.payment_proof_name || ''),
            paymentProofMime: String(row.payment_proof_mime || ''),
            paymentProofDataUrl: String(row.payment_proof_data_url || ''),
            accessScope: row.access_scope || 'all',
            courseIds: this.parseIdList(row.course_ids_json),
            lessonIds: this.parseIdList(row.lesson_ids_json),
            invoiceId: String(row.invoice_id || ''),
            studentName: String(row.student_name || ''),
            studentEmail: String(row.student_email || ''),
            planName: String(row.plan_name || ''),
            planCurrency: this.normalizePaymentCurrency(row.plan_currency),
            planRegularPrice: regularPrice,
            planOfferPrice: offerPrice,
            planOfferEnabled: offerEnabled,
            planEffectivePrice: offerEnabled && offerPrice !== null ? offerPrice : regularPrice,
        };
    }
    async getStudentOrThrow(userId) {
        const [rows] = await this.db.execute(`SELECT id, full_name, email, status
       FROM users
       WHERE id = ? AND role = 'student'
       LIMIT 1`, [userId]);
        const row = rows[0];
        if (!row) {
            throw new common_1.NotFoundException('Student not found');
        }
        return {
            id: Number(row.id),
            fullName: String(row.full_name || ''),
            email: String(row.email || ''),
            status: String(row.status || 'inactive'),
        };
    }
    normalizeDate(value) {
        const input = String(value || '').trim();
        if (!input) {
            return '';
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) {
            throw new common_1.BadRequestException('Invalid date provided');
        }
        const date = new Date(`${input}T00:00:00`);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid date provided');
        }
        return input;
    }
    toDateOnly(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    addDays(dateText, days) {
        const date = new Date(`${dateText}T00:00:00`);
        date.setDate(date.getDate() + days);
        return this.toDateOnly(date);
    }
    dateValueToText(value) {
        if (value instanceof Date) {
            return this.toDateOnly(value);
        }
        return String(value || '').slice(0, 10);
    }
    timestampValueToText(value) {
        if (!value)
            return null;
        if (value instanceof Date) {
            if (Number.isNaN(value.getTime()))
                return null;
            const year = value.getFullYear();
            const month = String(value.getMonth() + 1).padStart(2, '0');
            const day = String(value.getDate()).padStart(2, '0');
            const hours = String(value.getHours()).padStart(2, '0');
            const minutes = String(value.getMinutes()).padStart(2, '0');
            const seconds = String(value.getSeconds()).padStart(2, '0');
            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }
        const text = String(value).trim();
        return text || null;
    }
    normalizeAccessScope(accessScope, courseIds = [], lessonIds = []) {
        const scope = accessScope || 'all';
        const cleanCourseIds = this.cleanIdList(courseIds);
        const cleanLessonIds = this.cleanIdList(lessonIds);
        if (scope === 'courses' && cleanCourseIds.length === 0) {
            throw new common_1.BadRequestException('Choose at least one course for course-scoped access');
        }
        if (scope === 'lessons' && cleanLessonIds.length === 0) {
            throw new common_1.BadRequestException('Choose at least one lesson for lesson-scoped access');
        }
        return {
            accessScope: scope,
            courseIds: scope === 'courses' ? cleanCourseIds : [],
            lessonIds: scope === 'lessons' ? cleanLessonIds : [],
        };
    }
    cleanIdList(values) {
        return Array.from(new Set(values
            .map((value) => Number(value))
            .filter((value) => Number.isInteger(value) && value > 0)));
    }
    parseIdList(raw) {
        try {
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? this.cleanIdList(parsed) : [];
        }
        catch {
            return [];
        }
    }
    async loadSubscriptionPlanMap(rows) {
        const planIds = Array.from(new Set(rows
            .map((row) => Number(row.plan_id))
            .filter((planId) => Number.isInteger(planId) && planId > 0)));
        return this.plansService.findByIds(planIds);
    }
    async mapSubscription(row, planOverride) {
        const plan = planOverride || await this.plansService.findById(Number(row.plan_id));
        const startDate = this.dateValueToText(row.start_date);
        const endDate = this.dateValueToText(row.end_date);
        const end = new Date(`${endDate}T00:00:00`);
        const today = new Date(`${this.toDateOnly(new Date())}T00:00:00`);
        const rawDaysRemaining = Math.floor((end.getTime() - today.getTime()) / 86400000) + 1;
        const isFreePlan = this.isFreePlanAssignment(row.payment_status, plan);
        const daysRemaining = isFreePlan ? null : rawDaysRemaining;
        const lapsedByTimestamp = Number(row.access_lapsed) === 1;
        const computedStatus = row.status === 'active' && !isFreePlan && (rawDaysRemaining <= 0 || lapsedByTimestamp)
            ? 'expired'
            : row.status;
        return {
            id: Number(row.id),
            userId: Number(row.user_id),
            planId: Number(row.plan_id),
            assignedBy: row.assigned_by ? Number(row.assigned_by) : null,
            notes: String(row.notes || ''),
            status: row.status,
            computedStatus,
            paymentStatus: row.payment_status,
            isFreePlan,
            isUnlimitedAccess: isFreePlan,
            amountPaid: row.amount_paid === null || row.amount_paid === undefined ? null : Number(row.amount_paid),
            paymentMethod: String(row.payment_method || ''),
            paymentReference: String(row.payment_reference || ''),
            paymentDate: row.payment_date ? this.dateValueToText(row.payment_date) : null,
            receiptUrl: String(row.receipt_url || ''),
            accessScope: row.access_scope || 'all',
            courseIds: this.parseIdList(row.course_ids_json),
            lessonIds: this.parseIdList(row.lesson_ids_json),
            startDate,
            endDate,
            daysRemaining,
            isExpiringSoon: !isFreePlan && computedStatus === 'active' && Number(daysRemaining) > 0 && Number(daysRemaining) <= 7,
            createdAt: this.timestampValueToText(row.created_at),
            updatedAt: this.timestampValueToText(row.updated_at),
            studentName: String(row.student_name || ''),
            studentEmail: String(row.student_email || ''),
            assignedByName: String(row.assigned_by_name || ''),
            assignedByEmail: String(row.assigned_by_email || ''),
            planName: String(row.plan_name || plan.name),
            planPrice: Number(row.plan_regular_price ?? plan.regularPrice ?? 0),
            planRegularPrice: Number(row.plan_regular_price ?? plan.regularPrice ?? 0),
            planOfferPrice: row.plan_offer_price === null || row.plan_offer_price === undefined ? plan.offerPrice : Number(row.plan_offer_price),
            planOfferEnabled: row.plan_offer_enabled === null || row.plan_offer_enabled === undefined ? plan.offerEnabled : Number(row.plan_offer_enabled) === 1,
            planEffectivePrice: plan.effectivePrice,
            planCurrency: this.normalizePaymentCurrency(row.plan_currency || plan.currency),
            planDurationDays: Number(row.plan_duration_days || plan.durationDays || 0),
            planRecommended: row.plan_recommended === null || row.plan_recommended === undefined ? plan.recommended : Number(row.plan_recommended) === 1,
            planFeatures: plan.features,
            enabledFeatures: plan.enabledFeatures,
            featureKeys: plan.featureKeys,
        };
    }
    normalizePaymentCurrency(value) {
        void value;
        return 'LKR';
    }
    isFreePlanPaymentStatus(value) {
        const status = String(value || '').trim().toLowerCase();
        return status === 'free_plan' || status === 'free' || status === 'waived';
    }
    isFreePlan(plan) {
        return String(plan?.slug || '').toLowerCase() === 'free'
            || (String(plan?.name || '').trim().toLowerCase() === 'free' && Number(plan?.effectivePrice || 0) <= 0);
    }
    isFreePlanAssignment(paymentStatus, plan) {
        return this.isFreePlanPaymentStatus(paymentStatus) || this.isFreePlan(plan);
    }
    isPaidSubscriptionRequest(request) {
        const paymentMethod = String(request.paymentMethod || '').trim().toLowerCase();
        return Boolean(request.paymentProofDataUrl) || paymentMethod === 'payhere' || paymentMethod === 'coupon';
    }
    generateCheckoutHash(merchantId, orderId, amount, currency, merchantSecret) {
        return this.md5(`${merchantId}${orderId}${amount}${currency}${this.md5(merchantSecret)}`);
    }
    signaturesMatch(expected, received) {
        const a = Buffer.from(String(expected || ''));
        const b = Buffer.from(String(received || ''));
        return a.length === b.length && a.length > 0 && (0, crypto_1.timingSafeEqual)(a, b);
    }
    generateNotificationHash(merchantId, orderId, amount, currency, statusCode, merchantSecret) {
        return this.md5(`${merchantId}${orderId}${amount}${currency}${statusCode}${this.md5(merchantSecret)}`);
    }
    md5(value) {
        return (0, crypto_1.createHash)('md5').update(value).digest('hex').toUpperCase();
    }
    formatAmount(value) {
        return Number(value || 0).toFixed(2);
    }
    normalizeCouponPayload(dto) {
        const code = this.normalizeCouponCode(dto.code);
        if (!code) {
            throw new common_1.BadRequestException('Coupon code is required');
        }
        const couponMode = dto.couponMode === 'package' ? 'package' : 'discount';
        const discountType = dto.discountType === 'fixed' ? 'fixed' : 'percent';
        const discountValue = Number(dto.discountValue || 0);
        if (!Number.isFinite(discountValue) || discountValue <= 0) {
            throw new common_1.BadRequestException('Coupon discount must be greater than zero');
        }
        if (discountType === 'percent' && discountValue > 100) {
            throw new common_1.BadRequestException('Percent coupon cannot exceed 100%');
        }
        const planIds = this.cleanIdList(Array.isArray(dto.planIds) ? dto.planIds : []);
        if (couponMode === 'package' && planIds.length === 0) {
            throw new common_1.BadRequestException('Select at least one package for a package coupon');
        }
        const startsAt = this.normalizeDate(dto.startsAt);
        const expiresAt = this.normalizeDate(dto.expiresAt);
        if (startsAt && expiresAt && expiresAt < startsAt) {
            throw new common_1.BadRequestException('Coupon expiry cannot be earlier than the start date');
        }
        return {
            code,
            label: String(dto.label || '').trim() || null,
            couponMode,
            discountType,
            discountValue,
            planIds: couponMode === 'package' ? planIds : [],
            status: dto.status === 'inactive' ? 'inactive' : 'active',
            startsAt,
            expiresAt,
            maxRedemptions: dto.maxRedemptions === undefined || dto.maxRedemptions === null ? null : Number(dto.maxRedemptions),
        };
    }
    normalizeCouponCode(value) {
        return String(value || '')
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9_-]/g, '');
    }
    async buildCheckoutCouponQuote(plan, couponCode, requireCoupon) {
        const amount = Number(plan.effectivePrice || 0);
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new common_1.BadRequestException('This plan does not have a payable amount.');
        }
        if (requireCoupon && !this.normalizeCouponCode(couponCode)) {
            throw new common_1.BadRequestException('Enter a coupon code');
        }
        const coupon = await this.resolveCouponForCheckout(couponCode, amount, plan.id);
        const discountAmount = coupon ? coupon.discountAmount : 0;
        const payableAmount = Number(this.formatAmount(Math.max(0, amount - discountAmount)));
        return {
            couponCode: coupon?.code || '',
            couponMode: coupon?.couponMode || '',
            originalAmount: this.formatAmount(amount),
            discountAmount: this.formatAmount(discountAmount),
            amount: this.formatAmount(payableAmount),
            currency: String(plan.currency || 'LKR').toUpperCase(),
            requiresApproval: Boolean(coupon && payableAmount <= 0),
        };
    }
    async resolveCouponForCheckout(code, amount, planId) {
        const normalizedCode = this.normalizeCouponCode(code);
        if (!normalizedCode)
            return null;
        const coupon = await this.findCouponByCode(normalizedCode);
        if (!coupon) {
            throw new common_1.BadRequestException('Coupon code was not found');
        }
        if (coupon.status !== 'active') {
            throw new common_1.BadRequestException('Coupon code is not active');
        }
        const today = this.toDateOnly(new Date());
        const startsAt = coupon.starts_at ? this.toDateOnly(new Date(coupon.starts_at)) : '';
        const expiresAt = coupon.expires_at ? this.toDateOnly(new Date(coupon.expires_at)) : '';
        if (startsAt && today < startsAt) {
            throw new common_1.BadRequestException('Coupon code is not active yet');
        }
        if (expiresAt && today > expiresAt) {
            throw new common_1.BadRequestException('Coupon code has expired');
        }
        if (coupon.max_redemptions && Number(coupon.redemption_count || 0) >= Number(coupon.max_redemptions)) {
            throw new common_1.BadRequestException('Coupon code has reached its usage limit');
        }
        const couponMode = coupon.coupon_mode === 'package' ? 'package' : 'discount';
        const planIds = this.parseIdList(coupon.plan_ids_json);
        if (couponMode === 'package' && !planIds.includes(Number(planId))) {
            throw new common_1.BadRequestException('Coupon code is not valid for this package');
        }
        const value = Number(coupon.discount_value || 0);
        const discountAmount = coupon.discount_type === 'fixed'
            ? Math.min(amount, value)
            : Math.min(amount, amount * (value / 100));
        return {
            code: String(coupon.code || '').trim(),
            couponMode,
            discountAmount: Number(this.formatAmount(discountAmount)),
            planIds,
        };
    }
    mapCoupon(row) {
        return {
            id: Number(row.id),
            code: String(row.code || ''),
            label: String(row.label || ''),
            couponMode: row.coupon_mode === 'package' ? 'package' : 'discount',
            discountType: row.discount_type,
            discountValue: Number(row.discount_value || 0),
            planIds: this.parseIdList(row.plan_ids_json),
            status: row.status,
            startsAt: row.starts_at || '',
            expiresAt: row.expires_at || '',
            maxRedemptions: row.max_redemptions === null || row.max_redemptions === undefined ? null : Number(row.max_redemptions),
            redemptionCount: Number(row.redemption_count || 0),
            createdAt: row.created_at || null,
            updatedAt: row.updated_at || null,
        };
    }
    mapPayHereStatus(statusCode) {
        if (statusCode === '2')
            return 'paid';
        if (statusCode === '0')
            return 'pending';
        if (statusCode === '-1')
            return 'cancelled';
        if (statusCode === '-3')
            return 'chargedback';
        return 'failed';
    }
    assertPayHereNotificationPayload(input) {
        if (!input.merchantId || !input.orderId || !input.payhereAmount || !input.payhereCurrency || !input.statusCode || !input.md5sig) {
            throw new common_1.BadRequestException('PayHere notification payload is incomplete');
        }
        if (!/^\d+(?:\.\d{1,2})?$/.test(input.payhereAmount)) {
            throw new common_1.BadRequestException('PayHere notification amount is invalid');
        }
        if (!/^[A-Z]{3}$/.test(input.payhereCurrency)) {
            throw new common_1.BadRequestException('PayHere notification currency is invalid');
        }
        if (!['2', '0', '-1', '-2', '-3'].includes(input.statusCode)) {
            throw new common_1.BadRequestException('PayHere notification status is invalid');
        }
        if (!/^[a-f0-9]{32}$/i.test(input.md5sig)) {
            throw new common_1.BadRequestException('PayHere notification signature is invalid');
        }
    }
    splitName(fullName) {
        const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
        return {
            firstName: parts[0] || 'Student',
            lastName: parts.slice(1).join(' ') || 'LMS',
        };
    }
    resolveFrontendUrl() {
        return String(this.configService.get('frontendUrl') || 'http://localhost:5174').replace(/\/+$/, '');
    }
    resolvePayHereNotifyUrl(configuredNotifyUrl) {
        const explicitNotifyUrl = this.normalizePublicPayHereUrl(configuredNotifyUrl);
        if (explicitNotifyUrl) {
            return explicitNotifyUrl;
        }
        const apiPublicUrl = this.resolveApiPublicUrl();
        if (!apiPublicUrl) {
            throw new common_1.BadRequestException('PayHere notify URL must be a public HTTPS API URL before card checkout can start.');
        }
        return `${apiPublicUrl}/subscriptions/payhere/notify`;
    }
    resolveApiPublicUrl() {
        const candidates = [
            this.configService.get('PAYHERE_PUBLIC_API_URL'),
            this.configService.get('API_PUBLIC_URL'),
            this.configService.get('frontendUrl'),
            this.configService.get('FRONTEND_URL'),
            this.configService.get('APP_PUBLIC_URL'),
        ];
        for (const candidate of candidates) {
            const publicUrl = this.normalizePublicPayHereUrl(candidate);
            if (!publicUrl)
                continue;
            return /\/api$/i.test(publicUrl) ? publicUrl : `${publicUrl}/api`;
        }
        return '';
    }
    normalizePublicPayHereUrl(value) {
        const input = String(value || '').trim();
        if (!input)
            return '';
        let url;
        try {
            url = new URL(input);
        }
        catch {
            return '';
        }
        if (url.protocol !== 'https:') {
            return '';
        }
        if (this.isBlockedPaymentCallbackHost(url.hostname)) {
            return '';
        }
        const path = url.pathname.replace(/\/+$/, '');
        return `${url.origin}${path}${url.search}`;
    }
    isBlockedPaymentCallbackHost(hostname) {
        const host = String(hostname || '').trim().toLowerCase();
        return !host ||
            host === 'localhost' ||
            host === '127.0.0.1' ||
            host === '0.0.0.0' ||
            host === '::1' ||
            host.includes('your-public-domain') ||
            host.includes('your-domain') ||
            host === 'example.com' ||
            host.endsWith('.example.com') ||
            /^10\./.test(host) ||
            /^192\.168\./.test(host) ||
            /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = SubscriptionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_tokens_1.DATABASE_CONNECTION)),
    __metadata("design:paramtypes", [Object, plans_service_1.PlansService,
        settings_service_1.SettingsService,
        config_1.ConfigService,
        apple_iap_service_1.AppleIapService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map