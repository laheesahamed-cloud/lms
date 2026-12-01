import { BadRequestException, Inject, Injectable, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { Pool, RowDataPacket } from 'mysql2/promise';
import { DATABASE_CONNECTION } from '../../database/database.tokens';
import { getContentVersion, onContentVersionChange } from '../../common/utils/content-version';
import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import * as path from 'path';
import { signMedia, uploadResource } from '../../common/utils/signed-media.util';

/**
 * ECG Learn — the 14 interactive lessons (docs/ecg/ECG_LEARN_PLAN.md).
 *
 * One row per lesson in ecg_learn_lessons; doc_json holds the lesson's text
 * and strip settings, the app draws everything. The Learn list header lives in
 * one system_settings row (ecg_learn_home). Images are slot-keyed binaries in
 * ecg_learn_images.
 *
 * Students: the whole bundle (home + every active lesson + image stamps) is
 * built once per content version and kept in memory, so a student request
 * reads 0 rows. An admin save goes through /api/admin/..., which raises the
 * content version (main.ts), which drops the bundle; the next request rebuilds
 * it with 3 small statements.
 */

const HOME_KEY = 'ecg_learn_home';
const SLUG_RE = /^[a-z0-9-]{2,40}$/;
const SLOT_RE = /^[a-z0-9-]{2,40}$/;
const MAX_DOC_BYTES = 256 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export interface EcgLearnLessonInput {
  slug?: string;
  position?: number;
  is_active?: boolean;
  title?: string;
  short?: string;
  icon?: string;
  tone?: string;
  content?: unknown;
}

/** A media slot: its stamp, and its file under uploads/ (null = bytes kept in the row, older rows). */
export interface MediaStamp { ts: number; file: string | null }

/** ECG media files live in uploads/ecg (served by the uploads route, no database per view). */
const ECG_UPLOAD_DIR = 'ecg';
const FILE_RE = /^ecg\/[A-Za-z0-9._-]+$/;

/** One real-ECG card for Practice Cases and Quick Quiz (EcgCard shape + topic + quiz answer). */
export interface PoolCard {
  id: number; topic_id: number; topic: string; title: string; explanation: string | null;
  image_url: string | null; annotations: any; source_credit: string | null;
}

interface Bundle {
  version: number;
  home: any;
  lessons: Array<{ slug: string; position: number; title: string; short: string; icon: string; tone: string; content: any }>;
  /** slot -> stamp (ms); the URL is made per request (host-dependent). */
  imageStamps: Record<string, MediaStamp>;
}

@Injectable()
export class EcgLearnService implements OnApplicationBootstrap {
  private current: Bundle | null = null;
  private building: Promise<Bundle> | null = null;
  /** Practice/Quiz pool (every active real-ECG card), one build per content version. */
  private pool: { version: number; cards: PoolCard[] } | null = null;
  private poolBuilding: Promise<{ version: number; cards: PoolCard[] }> | null = null;

  constructor(@Inject(DATABASE_CONNECTION) private readonly db: Pool) {}

  onApplicationBootstrap() {
    onContentVersionChange(() => { this.current = null; this.pool = null; });
  }

  // ════════════════════════════ STUDENT ════════════════════════════

  async bundle(): Promise<Bundle> {
    const version = await getContentVersion(this.db);
    if (this.current && this.current.version === version) return this.current;
    if (!this.building) {
      this.building = this.load(version)
        .then((b) => { this.current = b; return b; })
        .finally(() => { this.building = null; });
    }
    return this.building;
  }

  private async load(version: number): Promise<Bundle> {
    const [lessonRows] = await this.db.query<RowDataPacket[]>(
      `SELECT slug, position, title, short_text, icon, tone, doc_json
         FROM ecg_learn_lessons WHERE is_active = 1 ORDER BY position ASC, id ASC`,
    );
    const [homeRows] = await this.db.query<RowDataPacket[]>(
      `SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`, [HOME_KEY],
    );
    const [imageRows] = await this.db.query<RowDataPacket[]>(
      `SELECT slot, file_path, UNIX_TIMESTAMP(updated_at) AS ts FROM ecg_learn_images`,
    );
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

  /**
   * Signed, cache-safe media URLs for this host. A slot with a file is served
   * from uploads (/api/uploads/ecg/<content-hashed name>, same signature as
   * lesson PDFs): no database read per view. Older rows keep their bytes and
   * go through /api/ecg/learn/image/:slot.
   */
  imageUrls(root: string, stamps: Record<string, MediaStamp>) {
    const base = root.replace(/\/+$/, '');
    return Object.fromEntries(Object.entries(stamps).map(([slot, m]) => [
      slot,
      m.file
        ? `${base}/api/uploads/${m.file}?s=${signMedia(uploadResource(`/uploads/${m.file}`))}`
        : `${base}/api/ecg/learn/image/${slot}?s=${signMedia(`ecg-learn:${slot}`)}&v=${m.ts}`,
    ]));
  }

  /**
   * ECG Library cards that point at learn media: image_url "ecg-learn:<slot>"
   * becomes a signed URL, and a card with annotations.realEcg gets
   * real_ecg_url (the ECG1 tracing the app's viewer draws). Stamps come from
   * the in-memory bundle, so this adds no SQL once warm.
   */
  async resolveCardMedia<T extends { image_url?: any; annotations?: any }>(root: string, cards: T[]): Promise<Array<T & { real_ecg_url?: string }>> {
    const needs = cards.some((c) => String(c.image_url || '').startsWith('ecg-learn:') || c.annotations?.realEcg?.slot);
    if (!needs) return cards;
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

  /**
   * Every active real-ECG card with its topic (Practice Cases "All topics" and
   * Quick Quiz). Built once per content version from one indexed join over the
   * ECG tables (about 155 rows), then served from memory: 0 rows when warm.
   */
  async practicePool(): Promise<{ version: number; cards: PoolCard[] }> {
    const version = await getContentVersion(this.db);
    if (this.pool && this.pool.version === version) return this.pool;
    if (!this.poolBuilding) {
      this.poolBuilding = (async () => {
        const [rows] = await this.db.query<RowDataPacket[]>(
          `SELECT c.id, c.topic_id, t.title AS topic, c.title, c.explanation, c.image_url, c.annotations_json, c.source_credit
             FROM ecg_cards c JOIN ecg_topics t ON t.id = c.topic_id
            WHERE c.is_active = 1 AND t.is_active = 1 AND c.image_url LIKE 'ecg-learn:real-%'
            ORDER BY t.position ASC, c.position ASC, c.id ASC`,
        );
        const cards: PoolCard[] = rows.map((r) => ({
          id: Number(r.id), topic_id: Number(r.topic_id), topic: String(r.topic), title: String(r.title),
          explanation: r.explanation ?? null, image_url: r.image_url ?? null,
          annotations: parseJson(r.annotations_json), source_credit: r.source_credit ?? null,
        })).filter((c) => c.annotations?.realEcg?.slot);
        return { version, cards };
      })().then((p) => { this.pool = p; return p; }).finally(() => { this.poolBuilding = null; });
    }
    return this.poolBuilding;
  }

  async imageBytes(slot: string) {
    if (!SLOT_RE.test(slot)) return null;
    const [rows] = await this.db.execute<RowDataPacket[]>(
      'SELECT mime, data FROM ecg_learn_images WHERE slot = ? LIMIT 1', [slot],
    );
    if (!rows.length) return null;
    return { mime: String(rows[0].mime), buffer: rows[0].data as Buffer };
  }

  // ════════════════════════════ ADMIN ════════════════════════════

  async listAdmin() {
    const [rows] = await this.db.query<RowDataPacket[]>(
      `SELECT slug, position, is_active, title, short_text, icon, tone, CHAR_LENGTH(doc_json) AS doc_chars, updated_at
         FROM ecg_learn_lessons ORDER BY position ASC, id ASC`,
    );
    const [homeRows] = await this.db.query<RowDataPacket[]>(
      `SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`, [HOME_KEY],
    );
    const [imageRows] = await this.db.query<RowDataPacket[]>(
      `SELECT slot, mime, byte_size, file_path, UNIX_TIMESTAMP(updated_at) AS ts FROM ecg_learn_images ORDER BY slot`,
    );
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

  async getAdmin(slug: string) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Bad lesson id');
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT slug, position, is_active, title, short_text, icon, tone, doc_json, updated_at
         FROM ecg_learn_lessons WHERE slug = ? LIMIT 1`, [slug],
    );
    const r = rows[0];
    if (!r) throw new NotFoundException('Lesson not found');
    return {
      slug: r.slug, position: Number(r.position), is_active: !!r.is_active, title: r.title, short: r.short_text,
      icon: r.icon, tone: r.tone, content: parseJson(r.doc_json) ?? {}, updated_at: r.updated_at,
    };
  }

  /** Insert or update one lesson by slug (1 statement). Never deletes. */
  async saveLesson(slug: string, input: EcgLearnLessonInput) {
    const clean = cleanLesson(slug, input);
    await this.db.execute(
      `INSERT INTO ecg_learn_lessons (slug, position, is_active, title, short_text, icon, tone, doc_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), short_text = VALUES(short_text), icon = VALUES(icon),
         tone = VALUES(tone), doc_json = VALUES(doc_json),
         position = IF(? IS NULL, position, VALUES(position)),
         is_active = IF(? IS NULL, is_active, VALUES(is_active))`,
      [clean.slug, clean.position ?? 0, clean.is_active === false ? 0 : 1, clean.title, clean.short,
        clean.icon, clean.tone, clean.doc, clean.position ?? null, clean.is_active ?? null],
    );
    return { ok: true, slug: clean.slug };
  }

  async setActive(slug: string, active: boolean) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Bad lesson id');
    const [res]: any = await this.db.execute(
      'UPDATE ecg_learn_lessons SET is_active = ? WHERE slug = ?', [active ? 1 : 0, slug],
    );
    if (!res.affectedRows) throw new NotFoundException('Lesson not found');
    return { ok: true, is_active: active };
  }

  /** New order = list of slugs, first = 1 (1 statement). */
  async reorder(slugs: unknown) {
    if (!Array.isArray(slugs) || !slugs.length || slugs.length > 200) throw new BadRequestException('slugs required');
    const list = slugs.map(String);
    if (list.some((s) => !SLUG_RE.test(s))) throw new BadRequestException('Bad lesson id');
    const cases = list.map(() => 'WHEN ? THEN ?').join(' ');
    const params: any[] = [];
    list.forEach((s, i) => params.push(s, i + 1));
    await this.db.execute(
      `UPDATE ecg_learn_lessons SET position = CASE slug ${cases} ELSE position END
        WHERE slug IN (${list.map(() => '?').join(',')})`,
      [...params, ...list],
    );
    return { ok: true };
  }

  async saveHome(home: unknown) {
    if (!home || typeof home !== 'object' || Array.isArray(home)) throw new BadRequestException('home must be an object');
    const text = JSON.stringify(home);
    if (Buffer.byteLength(text) > 60 * 1024) throw new BadRequestException('home is too large');
    await this.db.execute(
      `INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`, [HOME_KEY, text],
    );
    return { ok: true };
  }

  /** dataUrl = "data:image/webp;base64,..." (the admin optimises it first). */
  async saveImage(slot: string, dataUrl: unknown) {
    if (!SLOT_RE.test(slot)) throw new BadRequestException('Bad image slot');
    const match = String(dataUrl || '').match(/^data:([^;,]+);base64,(.+)$/s);
    if (!match || !IMAGE_MIMES.has(match[1])) throw new BadRequestException('Send a PNG, JPEG or WebP data URL');
    const buffer = Buffer.from(match[2], 'base64');
    if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) throw new BadRequestException('Image must be under 4 MB');
    // Saved as a file in uploads/ecg (content-hashed name: a new picture is a
    // new URL); the row keeps only its name, type and size.
    const ext = match[1] === 'image/png' ? 'png' : match[1] === 'image/jpeg' ? 'jpg' : 'webp';
    const file = `${ECG_UPLOAD_DIR}/${slot}-${createHash('sha256').update(buffer).digest('hex').slice(0, 12)}.${ext}`;
    const dir = path.join(process.cwd(), 'uploads', ECG_UPLOAD_DIR);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(process.cwd(), 'uploads', file), buffer);
    await this.db.execute(
      `INSERT INTO ecg_learn_images (slot, mime, data, byte_size, file_path) VALUES (?, ?, '', ?, ?)
       ON DUPLICATE KEY UPDATE mime = VALUES(mime), data = '', byte_size = VALUES(byte_size), file_path = VALUES(file_path)`,
      [slot, match[1], buffer.length, file],
    );
    return { ok: true, slot, bytes: buffer.length, file };
  }

  /**
   * Bulk import (docs/ecg/lessons/*.json): home + lessons, upserted by slug in
   * one transaction. Adds and updates only — a lesson missing from the import
   * is left as it is.
   */
  async importAll(body: { home?: unknown; lessons?: unknown }) {
    const lessons = Array.isArray(body?.lessons) ? body.lessons : [];
    if (!lessons.length && !body?.home) throw new BadRequestException('Nothing to import');
    const cleaned = lessons.map((l: any) => cleanLesson(String(l?.slug || ''), l));
    const conn = await this.db.getConnection();
    try {
      await conn.beginTransaction();
      for (const c of cleaned) {
        await conn.execute(
          `INSERT INTO ecg_learn_lessons (slug, position, is_active, title, short_text, icon, tone, doc_json)
           VALUES (?, ?, 1, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE position = VALUES(position), title = VALUES(title), short_text = VALUES(short_text),
             icon = VALUES(icon), tone = VALUES(tone), doc_json = VALUES(doc_json)`,
          [c.slug, c.position ?? 0, c.title, c.short, c.icon, c.tone, c.doc],
        );
      }
      if (body?.home) {
        if (typeof body.home !== 'object' || Array.isArray(body.home)) throw new BadRequestException('home must be an object');
        await conn.execute(
          `INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`, [HOME_KEY, JSON.stringify(body.home)],
        );
      }
      await conn.commit();
    } catch (e) {
      await conn.rollback().catch(() => {});
      throw e;
    } finally {
      conn.release();
    }
    return { ok: true, lessons: cleaned.length, home: !!body?.home };
  }
}

function parseJson(raw: unknown) {
  if (raw == null) return null;
  if (typeof raw === 'object') return raw;
  try { return JSON.parse(String(raw)); } catch { return null; }
}

function shortString(value: unknown, max: number, fallback = '') {
  const s = String(value ?? '').trim();
  return (s || fallback).slice(0, max);
}

function cleanLesson(slug: string, input: EcgLearnLessonInput) {
  const s = String(slug || input?.slug || '').trim();
  if (!SLUG_RE.test(s)) throw new BadRequestException('Lesson id must be 2–40 lowercase letters, digits or dashes');
  const title = shortString(input?.title, 120);
  if (!title) throw new BadRequestException('Title is required');
  const content = input?.content;
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    throw new BadRequestException('content must be a JSON object');
  }
  const doc = JSON.stringify(content);
  if (Buffer.byteLength(doc) > MAX_DOC_BYTES) throw new BadRequestException('Lesson content is too large (256 KB max)');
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
