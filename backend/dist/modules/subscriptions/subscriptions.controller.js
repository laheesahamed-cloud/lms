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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("../auth/auth.service");
const permissions_decorator_1 = require("../auth/permissions.decorator");
const role_permissions_1 = require("../auth/role-permissions");
const apple_iap_dto_1 = require("./dto/apple-iap.dto");
const assign_subscription_dto_1 = require("./dto/assign-subscription.dto");
const manual_payment_request_dto_1 = require("./dto/manual-payment-request.dto");
const request_subscription_dto_1 = require("./dto/request-subscription.dto");
const resolve_subscription_request_dto_1 = require("./dto/resolve-subscription-request.dto");
const subscription_action_dto_1 = require("./dto/subscription-action.dto");
const subscription_coupon_dto_1 = require("./dto/subscription-coupon.dto");
const subscriptions_service_1 = require("./subscriptions.service");
let SubscriptionsController = class SubscriptionsController {
    constructor(subscriptionsService, authService) {
        this.subscriptionsService = subscriptionsService;
        this.authService = authService;
    }
    async getAdminMeta(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.getAdminMeta();
    }
    async defaultList(authorization, limit, page, offset) {
        const user = await this.authService.requireFreshUser(authorization);
        if ((0, role_permissions_1.isStaffRole)(user.role)) {
            if (user.status !== 'active') {
                throw new common_1.UnauthorizedException('Admin access is required');
            }
            if (!(0, role_permissions_1.roleHasPermission)(user.role, 'subscriptions.manage')) {
                throw new common_1.ForbiddenException('Your role does not have permission for this action');
            }
            return this.subscriptionsService.findAdminList({
                limit: this.parsePositiveNumber(limit),
                page: this.parsePositiveNumber(page),
                offset: this.parseNonNegativeNumber(offset),
            });
        }
        return this.subscriptionsService.getStudentBilling(user.id);
    }
    async findAdminList(authorization, limit, page, offset) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findAdminList({
            limit: this.parsePositiveNumber(limit),
            page: this.parsePositiveNumber(page),
            offset: this.parseNonNegativeNumber(offset),
        });
    }
    async adminOverview(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.adminSubscriptionsOverview();
    }
    async findAdminPaidList(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findAdminPaidList();
    }
    async paymentTotals(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.paymentTotals();
    }
    async searchStudents(authorization, q) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.searchStudentsForAssign(q);
    }
    async findLessonTitles(authorization, ids) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findLessonTitles(ids === undefined ? undefined : String(ids).split(',').map((v) => Number(v)).filter((v) => Number.isInteger(v) && v > 0));
    }
    async findAdminRequests(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findAdminRequests();
    }
    async findAuditEvents(authorization, limit) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findAuditEvents(limit ? Number(limit) : undefined);
    }
    async findCoupons(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findCoupons();
    }
    async findInvoice(authorization, invoiceId) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.findInvoice(invoiceId);
    }
    async downloadPaymentProof(authorization, invoiceId, response) {
        await this.authService.requireAdmin(authorization);
        const proof = await this.subscriptionsService.getPaymentProofFile(invoiceId);
        const safeFileName = String(proof.fileName || 'payment-proof').replace(/["\r\n]+/g, '_');
        response.setHeader('Content-Type', proof.mimeType || 'application/octet-stream');
        response.setHeader('Content-Disposition', `inline; filename="${safeFileName}"`);
        response.setHeader('Cache-Control', 'private, max-age=60');
        response.send(proof.buffer);
    }
    async createCoupon(authorization, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.createCoupon(dto, admin.id);
    }
    async updateCoupon(authorization, id, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.updateCoupon(id, dto, admin.id);
    }
    async deleteCoupon(authorization, id) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.deleteCoupon(id, admin.id);
    }
    async assign(authorization, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.assign(dto, admin.id);
    }
    async requestUpgrade(authorization, dto) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.requestUpgrade(student.id, dto);
    }
    async previewCheckoutCoupon(authorization, dto) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.previewCheckoutCoupon(student.id, dto);
    }
    async requestCouponApproval(authorization, dto) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.requestCouponApproval(student.id, dto);
    }
    async initiatePayHereCheckout(authorization, dto) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.initiatePayHereCheckout(student.id, dto.planId, dto);
    }
    async requestManualPayment(authorization, dto) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.requestManualPayment(student.id, dto, student);
    }
    async cancelStudentPendingInvoice(authorization, id) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.cancelStudentPendingInvoice(student.id, id);
    }
    async handlePayHereNotify(body) {
        return this.subscriptionsService.handlePayHereNotification(body);
    }
    async redeemAppleTransaction(authorization, dto) {
        const student = await this.authService.requireFreshStudent(authorization);
        return this.subscriptionsService.redeemAppleTransaction(student.id, dto.signedTransaction);
    }
    async listAppleTransactions(authorization, limit, environment, search) {
        await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.listAppleTransactions({
            limit: limit ? Number(limit) : undefined,
            environment,
            search,
        });
    }
    async handleAppleNotification(body) {
        const signedPayload = typeof body?.signedPayload === 'string' ? body.signedPayload : '';
        if (!signedPayload) {
            throw new common_1.BadRequestException('Missing signedPayload.');
        }
        return this.subscriptionsService.handleAppleNotification(signedPayload);
    }
    async resolveRequest(authorization, id, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.resolveRequest(id, dto.status, dto.adminNote, admin.id);
    }
    async extend(authorization, id, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.extendSubscription(id, dto.days, dto.notes, admin.id);
    }
    async renew(authorization, id, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.renewSubscription(id, dto, admin.id);
    }
    async cancel(authorization, id, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.cancelSubscription(id, dto.notes, admin.id);
    }
    async updatePayment(authorization, id, dto) {
        const admin = await this.authService.requireAdmin(authorization);
        return this.subscriptionsService.updatePayment(id, dto, admin.id);
    }
    async getMine(authorization, view) {
        if (view === 'app') {
            const student = await this.authService.requireStudent(authorization);
            await this.subscriptionsService.notePlansOpened(Number(student.id));
            return this.subscriptionsService.getStudentCurrentPlanForApp(Number(student.id));
        }
        const student = await this.authService.requireFreshStudent(authorization);
        await this.subscriptionsService.notePlansOpened(Number(student.id));
        return this.subscriptionsService.getStudentBilling(student.id);
    }
    parsePositiveNumber(raw) {
        const value = Number(raw);
        if (!Number.isFinite(value) || value <= 0) {
            return undefined;
        }
        return Math.trunc(value);
    }
    parseNonNegativeNumber(raw) {
        const value = Number(raw);
        if (!Number.isFinite(value) || value < 0) {
            return undefined;
        }
        return Math.trunc(value);
    }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate([
    (0, common_1.Get)('admin/meta'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getAdminMeta", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "defaultList", null);
__decorate([
    (0, common_1.Get)('admin'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findAdminList", null);
__decorate([
    (0, common_1.Get)('admin/overview'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "adminOverview", null);
__decorate([
    (0, common_1.Get)('admin/paid'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findAdminPaidList", null);
__decorate([
    (0, common_1.Get)('admin/payment-totals'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "paymentTotals", null);
__decorate([
    (0, common_1.Get)('admin/students'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "searchStudents", null);
__decorate([
    (0, common_1.Get)('admin/lessons'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('ids')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findLessonTitles", null);
__decorate([
    (0, common_1.Get)('admin/requests'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findAdminRequests", null);
__decorate([
    (0, common_1.Get)('admin/audit'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findAuditEvents", null);
__decorate([
    (0, common_1.Get)('admin/coupons'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findCoupons", null);
__decorate([
    (0, common_1.Get)('admin/invoices/:invoiceId'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('invoiceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "findInvoice", null);
__decorate([
    (0, common_1.Get)('admin/payment-proofs/:invoiceId'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('invoiceId')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "downloadPaymentProof", null);
__decorate([
    (0, common_1.Post)('admin/coupons'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, subscription_coupon_dto_1.SubscriptionCouponDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "createCoupon", null);
__decorate([
    (0, common_1.Put)('admin/coupons/:id'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, subscription_coupon_dto_1.SubscriptionCouponDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "updateCoupon", null);
__decorate([
    (0, common_1.Delete)('admin/coupons/:id'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "deleteCoupon", null);
__decorate([
    (0, common_1.Post)('assign'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, assign_subscription_dto_1.AssignSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "assign", null);
__decorate([
    (0, common_1.Post)('request'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, request_subscription_dto_1.RequestSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "requestUpgrade", null);
__decorate([
    (0, common_1.Post)('checkout/coupon-preview'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, request_subscription_dto_1.RequestSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "previewCheckoutCoupon", null);
__decorate([
    (0, common_1.Post)('coupon-approval/request'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, request_subscription_dto_1.RequestSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "requestCouponApproval", null);
__decorate([
    (0, common_1.Post)('payhere/initiate'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, request_subscription_dto_1.RequestSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "initiatePayHereCheckout", null);
__decorate([
    (0, common_1.Post)('manual-payment/request'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, manual_payment_request_dto_1.ManualPaymentRequestDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "requestManualPayment", null);
__decorate([
    (0, common_1.Delete)('requests/:id'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "cancelStudentPendingInvoice", null);
__decorate([
    (0, common_1.Post)('payhere/notify'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "handlePayHereNotify", null);
__decorate([
    (0, common_1.Post)('apple/verify'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, apple_iap_dto_1.RedeemAppleTransactionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "redeemAppleTransaction", null);
__decorate([
    (0, common_1.Get)('apple/transactions'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('environment')),
    __param(3, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "listAppleTransactions", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('apple/notifications'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "handleAppleNotification", null);
__decorate([
    (0, common_1.Patch)('requests/:id/resolve'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, resolve_subscription_request_dto_1.ResolveSubscriptionRequestDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "resolveRequest", null);
__decorate([
    (0, common_1.Patch)(':id/extend'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, subscription_action_dto_1.ExtendSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "extend", null);
__decorate([
    (0, common_1.Patch)(':id/renew'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, subscription_action_dto_1.RenewSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "renew", null);
__decorate([
    (0, common_1.Patch)(':id/cancel'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, subscription_action_dto_1.CancelSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "cancel", null);
__decorate([
    (0, common_1.Patch)(':id/payment'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, subscription_action_dto_1.UpdateSubscriptionPaymentDto]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "updatePayment", null);
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('view')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getMine", null);
exports.SubscriptionsController = SubscriptionsController = __decorate([
    (0, common_1.Controller)(['subscriptions', 'subscritions']),
    __metadata("design:paramtypes", [subscriptions_service_1.SubscriptionsService,
        auth_service_1.AuthService])
], SubscriptionsController);
//# sourceMappingURL=subscriptions.controller.js.map