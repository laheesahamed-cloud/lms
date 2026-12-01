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
exports.EcgLearnService = void 0;
const common_1 = require("@nestjs/common");
const database_tokens_1 = require("../../database/database.tokens");
const content_version_1 = require("../../common/utils/content-version");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const path = require("path");
const signed_media_util_1 = require("../../common/utils/signed-media.util");
const HOME_KEY = 'ecg_learn_home';
const SLUG_RE = /^[a-z0-9-]{2,40}$/;
const SLOT_RE = /^[a-z0-9-]{2,40}$/;
const MAX_DOC_BYTES = 256 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ECG_UPLOAD_DIR = 'ecg';
const FILE_RE = /^ecg\/[A-Za-z0-9._-]+$/;
let EcgLearnService = class EcgLearnService {
    constructor(db) {
        this.db = db;
        this.current = null;
        this.building = null;
        this.pool = null;
        this.poolBuilding = null;
    }
    onApplicationBootstrap() {
        (0, content_version_1.onContentVersionChange)(() => { this.current = null; this.pool = null; });
    }
    async bundle() {
        const version = await (0, content_version_1.getContentVersion)(this.db);
        if (this.current && this.current.version === version)
            return this.current;
        if (!this.building) {
            this.building = this.load(version)
                .then((b) => { this.current = b; return b; })
                .finally(() => { this.building = null; });
        }
        return this.building;
    }
    async load(version) {
        const [lessonRows] = await this.db.query(`SELECT slug, position, title, short_text, icon, tone, doc_json
         FROM ecg_learn_lessons WHERE is_active = 1 ORDER BY position ASC, id ASC`);
        const [homeRows] = await this.db.query(`SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`, [HOME_KEY]);
        const [imageRows] = await this.db.query(`SELECT slot, file_path, UNIX_TIMESTAMP(updated_at) AS ts FROM ecg_learn_images`);
        return {
            version,
            home: parseJson(homeRows[0]?.setting_value) ?? {},
            lessons: lessonRows.map((r) => ({
                slug: String(r.slug),
                position: Number(r.position),
                title: String(r.title),
                short: String(r.short_text || ''),
                icon: String(r.icon || 'pulse'),
                tone: String(r.tone || 'blue'),
                content: parseJson(r.doc_json) ?? {},
            })),
            imageStamps: Object.fromEntries(imageRows.map((r) => [String(r.slot), { ts: Number(r.ts) || 0, file: FILE_RE.test(String(r.file_path || '')) ? String(r.file_path) : null }])),
        };
    }
    imageUrls(root, stamps) {
        const base = root.replace(/\/+$/, '');
        return Object.fromEntries(Object.entries(stamps).map(([slot, m]) => [
            slot,
            m.file
                ? `${base}/api/uploads/${m.file}?s=${(0, signed_media_util_1.signMedia)((0, signed_media_util_1.uploadResource)(`/uploads/${m.file}`))}`
                : `${base}/api/ecg/learn/image/${slot}?s=${(0, signed_media_util_1.signMedia)(`ecg-learn:${slot}`)}&v=${m.ts}`,
        ]));
    }
    async resolveCardMedia(root, cards) {
        const needs = cards.some((c) => String(c.image_url || '').startsWith('ecg-learn:') || c.annotations?.realEcg?.slot);
        if (!needs)
            return cards;
        const urls = this.imageUrls(root, (await this.bundle()).imageStamps);
        return cards.map((c) => {
            const img = String(c.image_url || '');
            const slot = c.annotations?.realEcg?.slot;
            return {
                ...c,
                image_url: img.startsWith('ecg-learn:') ? (urls[img.slice(10)] ?? null) : c.image_url,
                ...(slot && urls[slot] ? { real_ecg_url: urls[slot] } : {}),
            };
        });
    }
    async practicePool() {
        const version = await (0, content_version_1.getContentVersion)(this.db);
        if (this.pool && this.pool.version === version)
            return this.pool;
        if (!this.poolBuilding) {
            this.poolBuilding = (async () => {
                const [rows] = await this.db.query(`SELECT c.id, c.topic_id, t.title AS topic, c.title, c.explanation, c.image_url, c.annotations_json, c.source_credit
             FROM ecg_cards c JOIN ecg_topics t ON t.id = c.topic_id
            WHERE c.is_active = 1 AND t.is_active = 1 AND c.image_url LIKE 'ecg-learn:real-%'
            ORDER BY t.position ASC, c.position ASC, c.id ASC`);
                const cards = rows.map((r) => ({
                    id: Number(r.id), topic_id: Number(r.topic_id), topic: String(r.topic), title: String(r.title),
                    explanation: r.explanation ?? null, image_url: r.image_url ?? null,
                    annotations: parseJson(r.annotations_json), source_credit: r.source_credit ?? null,
                })).filter((c) => c.annotations?.realEcg?.slot);
                return { version, cards };
            })().then((p) => { this.pool = p; return p; }).finally(() => { this.poolBuilding = null; });
        }
        return this.poolBuilding;
    }
    async imageBytes(slot) {
        if (!SLOT_RE.test(slot))
            return null;
        const [rows] = await this.db.execute('SELECT mime, data FROM ecg_learn_images WHERE slot = ? LIMIT 1', [slot]);
        if (!rows.length)
            return null;
        return { mime: String(rows[0].mime), buffer: rows[0].data };
    }
    async listAdmin() {
        const [rows] = await this.db.query(`SELECT slug, position, is_active, title, short_text, icon, tone, CHAR_LENGTH(doc_json) AS doc_chars, updated_at
         FROM ecg_learn_lessons ORDER BY position ASC, id ASC`);
        const [homeRows] = await this.db.query(`SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`, [HOME_KEY]);
        const [imageRows] = await this.db.query(`SELECT slot, mime, byte_size, file_path, UNIX_TIMESTAMP(updated_at) AS ts FROM ecg_learn_images ORDER BY slot`);
        return {
            lessons: rows.map((r) => ({
                slug: r.slug, position: Number(r.position), is_active: !!r.is_active, title: r.title,
                short: r.short_text, icon: r.icon, tone: r.tone, docChars: Number(r.doc_chars || 0), updated_at: r.updated_at,
            })),
            home: parseJson(homeRows[0]?.setting_value) ?? null,
            images: imageRows.map((r) => ({
                slot: r.slot, mime: r.mime, bytes: Number(r.byte_size || 0), stamp: Number(r.ts || 0),
                file: FILE_RE.test(String(r.file_path || '')) ? String(r.file_path) : null,
            })),
        };
    }
    async getAdmin(slug) {
        if (!SLUG_RE.test(slug))
            throw new common_1.BadRequestException('Bad lesson id');
        const [rows] = await this.db.execute(`SELECT slug, position, is_active, title, short_text, icon, tone, doc_json, updated_at
         FROM ecg_learn_lessons WHERE slug = ? LIMIT 1`, [slug]);
        const r = rows[0];
        if (!r)
            throw new common_1.NotFoundException('Lesson not found');
        return {
            slug: r.slug, position: Number(r.position), is_active: !!r.is_active, title: r.title, short: r.short_text,
            icon: r.icon, tone: r.tone, content: parseJson(r.doc_json) ?? {}, updated_at: r.updated_at,
        };
    }
    async saveLesson(slug, input) {
        const clean = cleanLesson(slug, input);
        await this.db.execute(`INSERT INTO ecg_learn_lessons (slug, position, is_active, title, short_text, icon, tone, doc_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), short_text = VALUES(short_text), icon = VALUES(icon),
         tone = VALUES(tone), doc_json = VALUES(doc_json),
         position = IF(? IS NULL, position, VALUES(position)),
         is_active = IF(? IS NULL, is_active, VALUES(is_active))`, [clean.slug, clean.position ?? 0, clean.is_active === false ? 0 : 1, clean.title, clean.short,
            clean.icon, clean.tone, clean.doc, clean.position ?? null, clean.is_active ?? null]);
        return { ok: true, slug: clean.slug };
    }
    async setActive(slug, active) {
        if (!SLUG_RE.test(slug))
            throw new common_1.BadRequestException('Bad lesson id');
        const [res] = await this.db.execute('UPDATE ecg_learn_lessons SET is_active = ? WHERE slug = ?', [active ? 1 : 0, slug]);
        if (!res.affectedRows)
            throw new common_1.NotFoundException('Lesson not found');
        return { ok: true, is_active: active };
    }
    async reorder(slugs) {
        if (!Array.isArray(slugs) || !slugs.length || slugs.length > 200)
            throw new common_1.BadRequestException('slugs required');
        const list = slugs.map(String);
        if (list.some((s) => !SLUG_RE.test(s)))
            throw new common_1.BadRequestException('Bad lesson id');
        const cases = list.map(() => 'WHEN ? THEN ?').join(' ');
        const params = [];
        list.forEach((s, i) => params.push(s, i + 1));
        await this.db.execute(`UPDATE ecg_learn_lessons SET position = CASE slug ${cases} ELSE position END
        WHERE slug IN (${list.map(() => '?').join(',')})`, [...params, ...list]);
        return { ok: true };
    }
    async saveHome(home) {
        if (!home || typeof home !== 'object' || Array.isArray(home))
            throw new common_1.BadRequestException('home must be an object');
        const text = JSON.stringify(home);
        if (Buffer.byteLength(text) > 60 * 1024)
            throw new common_1.BadRequestException('home is too large');
        await this.db.execute(`INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`, [HOME_KEY, text]);
        return { ok: true };
    }
    async saveImage(slot, dataUrl) {
        if (!SLOT_RE.test(slot))
            throw new common_1.BadRequestException('Bad image slot');
        const match = String(dataUrl || '').match(/^data:([^;,]+);base64,(.+)$/s);
        if (!match || !IMAGE_MIMES.has(match[1]))
            throw new common_1.BadRequestException('Send a PNG, JPEG or WebP data URL');
        const buffer = Buffer.from(match[2], 'base64');
        if (!buffer.length || buffer.length > MAX_IMAGE_BYTES)
            throw new common_1.BadRequestException('Image must be under 4 MB');
        const ext = match[1] === 'image/png' ? 'png' : match[1] === 'image/jpeg' ? 'jpg' : 'webp';
        const file = `${ECG_UPLOAD_DIR}/${slot}-${(0, crypto_1.createHash)('sha256').update(buffer).digest('hex').slice(0, 12)}.${ext}`;
        const dir = path.join(process.cwd(), 'uploads', ECG_UPLOAD_DIR);
        await fs_1.promises.mkdir(dir, { recursive: true });
        await fs_1.promises.writeFile(path.join(process.cwd(), 'uploads', file), buffer);
        await this.db.execute(`INSERT INTO ecg_learn_images (slot, mime, data, byte_size, file_path) VALUES (?, ?, '', ?, ?)
       ON DUPLICATE KEY UPDATE mime = VALUES(mime), data = '', byte_size = VALUES(byte_size), file_path = VALUES(file_path)`, [slot, match[1], buffer.length, file]);
        return { ok: true, slot, bytes: buffer.length, file };
    }
    async importAll(body) {
        const lessons = Array.isArray(body?.lessons) ? body.lessons : [];
        if (!lessons.length && !body?.home)
            throw new common_1.BadRequestException('Nothing to import');
        const cleaned = lessons.map((l) => cleanLesson(String(l?.slug || ''), l));
        const conn = await this.db.getConnection();
        try {
            await conn.beginTransaction();
            for (const c of cleaned) {
                await conn.execute(`INSERT INTO ecg_learn_lessons (slug, position, is_active, title, short_text, icon, tone, doc_json)
           VALUES (?, ?, 1, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE position = VALUES(position), title = VALUES(title), short_text = VALUES(short_text),
             icon = VALUES(icon), tone = VALUES(tone), doc_json = VALUES(doc_json)`, [c.slug, c.position ?? 0, c.title, c.short, c.icon, c.tone, c.doc]);
            }
            if (body?.home) {
                if (typeof body.home !== 'object' || Array.isArray(body.home))
                    throw new common_1.BadRequestException('home must be an object');
                await conn.execute(`INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`, [HOME_KEY, JSON.stringify(body.home)]);
            }
            await conn.commit();
        }
        catch (e) {
            await conn.rollback().catch(() => { });
            throw e;
        }
        finally {
            conn.release();
        }
        return { ok: true, lessons: cleaned.length, home: !!body?.home };
    }
};
exports.EcgLearnService = EcgLearnService;
exports.EcgLearnService = EcgLearnService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_tokens_1.DATABASE_CONNECTION)),
    __metadata("design:paramtypes", [Object])
], EcgLearnService);
function parseJson(raw) {
    if (raw == null)
        return null;
    if (typeof raw === 'object')
        return raw;
    try {
        return JSON.parse(String(raw));
    }
    catch {
        return null;
    }
}
function shortString(value, max, fallback = '') {
    const s = String(value ?? '').trim();
    return (s || fallback).slice(0, max);
}
function cleanLesson(slug, input) {
    const s = String(slug || input?.slug || '').trim();
    if (!SLUG_RE.test(s))
        throw new common_1.BadRequestException('Lesson id must be 2–40 lowercase letters, digits or dashes');
    const title = shortString(input?.title, 120);
    if (!title)
        throw new common_1.BadRequestException('Title is required');
    const content = input?.content;
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
        throw new common_1.BadRequestException('content must be a JSON object');
    }
    const doc = JSON.stringify(content);
    if (Buffer.byteLength(doc) > MAX_DOC_BYTES)
        throw new common_1.BadRequestException('Lesson content is too large (256 KB max)');
    const position = input?.position == null ? undefined : Math.max(0, Math.floor(Number(input.position) || 0));
    return {
        slug: s,
        title,
        short: shortString(input?.short, 255),
        icon: shortString(input?.icon, 30, 'pulse'),
        tone: shortString(input?.tone, 20, 'blue'),
        doc,
        position,
        is_active: input?.is_active == null ? undefined : !!input.is_active,
    };
}
//# sourceMappingURL=ecg-learn.service.js.map