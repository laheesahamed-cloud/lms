import { bumpContentVersion, getContentVersion } from '../../common/utils/content-version';
import { getScopeRows } from '../../common/auth/subscription-scope';
import { looksLikeAccessToken } from '../../common/auth/access-token';
import { userFromAccessToken } from '../../common/auth/token-user';
import { BadRequestException, ConflictException, ForbiddenException, Inject, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import * as fs from 'fs';
import * as path from 'path';
import { createHash, randomUUID } from 'crypto';
import { normalizePagination, PaginationInput } from '../../common/utils/pagination';
import { AppOnlyContentException } from '../../common/exceptions/app-only-content.exception';
import { DATABASE_CONNECTION } from '../../database/database.tokens';
import { extractBearerToken, hashSessionToken } from '../auth/auth-token.util';
import { getCachedSession } from '../auth/session-cache';
import { isStructureKind, moveStructureItem, RANK_GAP } from '../../common/utils/structure-order';
import { bumpCounts, checkStructureCounts, CountFixBusyError, finishCountFix, isCountedLesson, moveLessonCounts, quickCountFix, runCountFixSet, startCountFix } from '../../common/utils/structure-counts';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import {
  AI_PROVIDER_LABELS, AiProviderKey, decryptSecret,
  getDefaultBaseUrlForProvider, getDefaultModelForProvider,
  isAiProviderKey, normalizeAiProviderBaseUrl,
} from '../../common/utils/ai-provider.utils';
import { fetchWithRetry } from '../../common/utils/fetch-with-retry';
import { isMobileAppClient } from '../../common/utils/mobile-client.util';
import { compactForPhone, scrubPlainTextFieldsForPhone } from './mobile-text-layout';
import { PushNotificationsService } from '../push-notifications/push-notifications.service';
import { finishedLessons } from '../../common/utils/lesson-bits';
import { rebuildAdminCounters } from '../../common/utils/admin-counters';
import { studentVideoRef, studentVideoFields, readsVideoKey } from '../../common/utils/video-ref.util';

type LessonRow = RowDataPacket & {
  id: number;
  course_id: number;
  topic_id: number;
  subtopic_id: number | null;
  lesson_title: string;
  lesson_content: string | null;
  video_url: string | null;
  pdf_url: string | null;
  is_free: number;
  status: 'active' | 'inactive';
  created_at: string | null;
  course_title?: string | null;
  topic_name?: string | null;
  subtopic_name?: string | null;
};

type LookupRow = RowDataPacket & {
  id: number;
  course_title?: string;
  topic_name?: string;
  subtopic_name?: string;
  course_id?: number;
  topic_id?: number;
  status?: string;
  sort_order?: number | null;
};

type UserRow = RowDataPacket & {
  id: number;
  role: 'admin' | 'student';
  status: 'active' | 'inactive';
};

type AccessScopeRow = RowDataPacket & {
  feature_key: string | null;
  plan_slug: string | null;
  access_scope: 'all' | 'courses' | 'lessons' | null;
  course_ids_json: string | null;
  lesson_ids_json: string | null;
};

type LessonAccessProfile = {
  hasAnyPaidLessonAccess: boolean;
  hasFullAccess: boolean;
  courseIds: Set<number>;
  lessonIds: Set<number>;
};

type ContentActor = {
  id: number;
  role?: string;
  permissions?: readonly string[];
};
type ContentActorInput = ContentActor | number | undefined;
type ContentWorkflowState = 'draft' | 'in_review' | 'published' | 'archived';

type LessonSnapshot = {
  courseId: number;
  topicId: number;
  subtopicId: number;
  lessonTitle: string;
  lessonContent: string;
  videoUrl: string;
  isFree: 0 | 1;
  status: 'active' | 'inactive';
};

const AI_NOTES_REQUEST_TIMEOUT_MS = 240_000;
const FLASHCARD_IMAGE_LIMIT = 3;
const GEMINI_MODELS = ['gemini-3.1-pro-preview', 'gemini-3.1-flash-lite-preview', 'gemini-3-flash-preview'];

export type CanvasEngineKey = 'gemini' | 'openai';
type CanvasAccessProfile = {
  hasAnyPaidLessonAccess: boolean;
  hasNotesCanvas: boolean;
  hasFullAccess: boolean;
  courseIds: Set<number>;
  lessonIds: Set<number>;
  // true when this request is from the website, not the mobile app — see
  // isAppOnlyBlocked(). Premium content is always app-only, no admin switch.
  appOnlyBlocked: boolean;
};
type LessonFlashcardStatus = 'draft' | 'approved' | 'rejected';
type LessonFlashcardGeneratedBy = 'ai' | 'manual';
type LessonFlashcardDraft = { question: string; answer: string; sourceHint: string };
type RuntimeCanvasProvider = {
  providerKey: AiProviderKey; providerLabel: string; apiKey: string; model: string; baseUrl: string;
};
type CanvasLessonRow = RowDataPacket & {
  id: number; lesson_title: string;
  raw_text: string | null; note_data: string | null; engine_key: CanvasEngineKey;
  course_id: number | null; topic_id: number | null; subtopic_id: number | null; sort_order?: number | null;
  video_url: string | null; pdf_url: string | null; is_free: number; status: 'active' | 'inactive';
  video_app_only?: number | null;
  is_public: number; created_at: string; updated_at: string;
  course_title?: string | null; topic_name?: string | null; subtopic_name?: string | null;
  exam_type?: string | null;
  lesson_progress_status?: 'not_started' | 'in_progress' | 'completed' | null;
  lesson_progress_percent?: number | null; lesson_completed_at?: string | null;
  approved_flashcard_count?: number | null;
};
type CanvasFlashcardRow = RowDataPacket & {
  id: number; lesson_id: number; question: string; answer: string;
  source_hint: string | null; image_url: string | null; image_fit: 'contain' | 'cover' | null;
  status: LessonFlashcardStatus; sort_order: number; generated_by: LessonFlashcardGeneratedBy;
  reviewed_by: number | null; created_at: string; updated_at: string;
};
export interface NoteSection {
  heading: string; bullets: string[]; callout: string; sticky_note: string; mnemonic: string;
  type?: string; headers?: string[]; rows?: string[][]; span?: string; steps?: string[];
  // A flow/table that belongs to THIS SAME text section's topic but can't be
  // expressed as bullets (e.g. a drug's mechanism inside the "Management"
  // section) — rendered inside the same card, below a divider, instead of
  // becoming a separate numbered card for what is really the same topic.
  embedded_flow?: string[];
  embedded_table?: { headers: string[]; rows: string[][] };
  // A short specific label for the embedded block (e.g. "GnRH agonist
  // mechanism", not the bare generic word "Mechanism") — shown on the
  // divider so a reader can tell what it's about without re-reading the
  // whole thing, especially once it's sitting inside a card that covers
  // more than one drug/topic.
  embedded_label?: string;
  // type 'note' only: an unnumbered floating box for content that doesn't
  // cleanly fit any existing topic. anchor_topic names the existing card
  // heading it should sit next to (best-effort AI judgement, not a strict key).
  anchor_topic?: string;
  // type 'branch' only: a horizontal branching diagram for classification
  // content that's fundamentally "one topic splits into named sub-types"
  // (e.g. Fibroids -> Submucosal/Intramural/Subserosal) rather than a table
  // (which needs per-type ATTRIBUTES/columns) or a flat bullet list.
  root?: string;
  branches?: Array<{ label: string; detail?: string }>;
  // Internal only (never sent to/from the AI) — a table/flow/branch that
  // duplicates an EXISTING card's topic (e.g. a second "Classification"
  // table) can't merge its rows/steps into that card, but it also should
  // not become a second NUMBERED card for the same topic. Marking it here
  // makes renumberSections skip it, same as an image or a note box — it
  // still renders with its own full type-specific card (table/flow/branch),
  // just without a leading number, sitting adjacent to its topic.
  unnumbered?: boolean;
}
export interface NoteResult { title: string; subtitle: string; sections: NoteSection[]; summary_box: string; key_points: string[]; visual_style?: { theme: string; look: string; colors: string[] }; }
export interface NoteCanvas { pages: NoteResult[]; }
const FALLBACK_COLORS = ['#A7D8FF', '#FFE680', '#FFB3B3', '#C7F0BD', '#CE93D8', '#80DEEA', '#F48FB1', '#FFCC80'];

// Thrown when a model's JSON response fails to parse — almost always because
// it was cut off mid-output by the token limit on dense/detailed source text,
// not a genuine provider failure. Distinct from other errors so the caller
// can react by splitting the source into smaller pieces instead of giving up.
class LessonJsonTruncatedError extends Error {}

/// A model that stopped sending rather than one that refused. Separate so the
/// loop can say "the connection went quiet" instead of "returned nothing",
/// which sent people looking for a problem with their API key.
class LessonStreamTimeoutError extends Error {}

/// How long a stream may go quiet before that model is given up on. Well under
/// the per-request budget, because a stalled connection otherwise eats the
/// whole run's time without producing a character.
const STREAM_STALL_MS = 45_000;

/// How long a model gets to send its FIRST byte before we stop waiting on the
/// stream.
///
/// A DEAD-CONNECTION detector, not a performance gate — which is the mistake
/// the first version of this made at 75s. The reasoning models here think
/// before they emit anything, and that silence can run well past a minute on a
/// long part, so a tight limit dropped every model before any of them had
/// started and no part could be written at all. Generous enough that only a
/// genuinely dead stream trips it, and still short enough to leave the
/// non-streaming retry below real time to answer.
const FIRST_BYTE_MS = 150_000;

/// Past this, a row still marked 'running' is treated as abandoned. Comfortably
/// beyond the longest budget (12 min) and its wall clock, so it only ever
/// catches a job whose process is gone.
const JOB_ABANDONED_MS = 15 * 60 * 1000;

/// The outer wall clock on a whole generation job. A little past the 6-minute
/// budget canvasGenerate works to, so the inner deadline reports a clean
/// failure first where it can, and this only ever fires for a hang that got
/// past it.
/// How long a whole generation may take, given how many passes it needs.
///
/// Six minutes was chosen for a single pass and then kept when chunking
/// arrived, which quietly made long sources impossible: at ~70s a part, three
/// parts plus the completeness check is already ~340s of 360, so the last part
/// got a budget too small to finish in and the run died or hung at the very
/// end. One or two parts fit; three or more never did.
function generationBudgetMs(chunks: number): number {
  // 180s a part, not the 120s this assumed. A part is a think and then a
  // write, and the thinking alone can run most of a minute on a long one — so
  // the old figure budgeted for the writing and left the reasoning unfunded,
  // which is how a three-part run reached its deadline mid-way with two parts
  // done. Overrunning is no longer fatal (the remaining parts are skipped and
  // named), but the budget should still be the honest cost of the work.
  const sized = chunks * 180_000 + 120_000; // a part each, plus the completeness pass
  return Math.min(12 * 60 * 1000, Math.max(6 * 60 * 1000, sized));
}

/// The outer wall clock, a minute past whatever the run was allowed, so a clean
/// inner failure still reports itself first and this only fires for a hang.
function jobHardLimitMs(chunks: number): number {
  return generationBudgetMs(chunks) + 60_000;
}

/// Stages that report once a second and therefore rewrite their own last log
/// line rather than appending a new one.
const LIVE_STAGES = new Set(['writing', 'thinking']);

export type LessonGenerationProgress = (stage: string, message: string) => void;

export interface LessonGenerationJob {
  status: 'running' | 'done' | 'error';
  /// Finished, but not by the usual route — the content is real and the
  /// finishing passes did not run.
  partial?: boolean;
  stages: Array<{ stage: string; message: string; at: number }>;
  result?: NoteCanvas;
  error?: string;
  createdAt: number;
}

@Injectable()
export class LessonsService {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Pool,
    private readonly config: ConfigService,
    private readonly pushNotificationsService: PushNotificationsService,
  ) {}

  // Premium (non-free) lessons/flashcards are app-only, permanently,
  // regardless of subscription — see common/utils/mobile-client.util.ts +
  // AppOnlyContentException.
  private isAppOnlyBlocked(appClient?: string): boolean {
    return !isMobileAppClient(appClient);
  }

  async getMeta() {
    const [courses] = await this.db.execute<LookupRow[]>(
      "SELECT id, course_title, status FROM courses ORDER BY course_title ASC"
    );
    // Order by the admin's own sort_order, not alphabetically — this is the
    // same order students get (CoursesService.loadHierarchyForCourses), and
    // the admin reorder panel can't show or change an order it never sees.
    const [topics] = await this.db.execute<LookupRow[]>(
      "SELECT id, course_id, topic_name, status, sort_order FROM topics ORDER BY sort_order ASC, id ASC"
    );
    const [subtopics] = await this.db.execute<LookupRow[]>(
      "SELECT id, topic_id, subtopic_name, status, sort_order FROM subtopics ORDER BY sort_order ASC, id ASC"
    );

    return {
      courses: courses.map((row) => ({
        id: row.id,
        courseTitle: row.course_title || '',
        status: row.status || 'inactive',
      })),
      topics: topics.map((row) => ({
        id: row.id,
        courseId: row.course_id || 0,
        topicName: row.topic_name || '',
        status: row.status || 'inactive',
        sortOrder: Number(row.sort_order ?? 0),
      })),
      subtopics: subtopics.map((row) => ({
        id: row.id,
        topicId: row.topic_id || 0,
        subtopicName: row.subtopic_name || '',
        status: row.status || 'inactive',
        sortOrder: Number(row.sort_order ?? 0),
      })),
    };
  }

  async findAdminList(filters: {
    search?: string;
    courseId?: number;
    topicId?: number;
    subtopicId?: number;
    status?: string;
  } & PaginationInput) {
    const { limit, offset } = normalizePagination(filters, { defaultLimit: 50, maxLimit: 100 });
    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (filters.search?.trim()) {
      conditions.push('l.lesson_title LIKE ?');
      params.push(`%${filters.search.trim()}%`);
    }

    if (filters.courseId) {
      conditions.push('l.course_id = ?');
      params.push(filters.courseId);
    }

    if (filters.topicId) {
      conditions.push('l.topic_id = ?');
      params.push(filters.topicId);
    }

    if (filters.subtopicId) {
      conditions.push('l.subtopic_id = ?');
      params.push(filters.subtopicId);
    }

    if (filters.status?.trim()) {
      conditions.push('l.status = ?');
      params.push(filters.status.trim());
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await this.db.execute<LessonRow[]>(
      `SELECT
        l.id,
        l.course_id,
        l.topic_id,
        l.subtopic_id,
        l.lesson_title,
        NULL AS lesson_content,
        l.video_url,
        l.video_app_only,
        l.pdf_url,
        l.is_free,
        l.status,
        l.created_at,
        c.course_title,
        t.topic_name,
        s.subtopic_name
      FROM lessons l
      LEFT JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      LEFT JOIN subtopics s ON s.id = l.subtopic_id
      ${whereClause}
      ORDER BY l.course_id ASC, t.sort_order ASC, t.id ASC, s.sort_order ASC, s.id ASC, l.sort_order ASC, l.id ASC
      LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return rows.map((row) => this.mapLesson(row));
  }

  async findStudentList(authorization?: string) {
    const student = await this.findActiveStudentByToken(this.extractToken(authorization));
    const accessProfile = await this.getLessonAccessProfile(student.id);

    const [rows] = await this.db.execute<LessonRow[]>(
      `SELECT
        l.id,
        l.course_id,
        l.topic_id,
        l.subtopic_id,
        l.lesson_title,
        NULL AS lesson_content,
        NULL AS video_url,
        l.is_free,
        l.status,
        l.created_at,
        c.course_title,
        t.topic_name,
        s.subtopic_name
      FROM lessons l
      LEFT JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      LEFT JOIN subtopics s ON s.id = l.subtopic_id
      WHERE l.status = 'active'
      ORDER BY l.course_id ASC, t.sort_order ASC, t.id ASC, s.sort_order ASC, s.id ASC, l.sort_order ASC, l.id ASC`
    );

    return rows.map((row) => this.mapStudentLesson(row, accessProfile));
  }

  async findStudentLesson(id: number, authorization?: string, appClient?: string) {
    const student = await this.findActiveStudentByToken(this.extractToken(authorization));
    const lesson = await this.findById(id);

    if (lesson.status !== 'active') {
      throw new NotFoundException('Lesson not found');
    }

    if (Number(lesson.isFree ?? (lesson as unknown as { is_free?: number }).is_free) !== 1 && this.isAppOnlyBlocked(appClient)) {
      throw new AppOnlyContentException();
    }

    const accessProfile = await this.getLessonAccessProfile(student.id);
    if (!this.canAccessLesson(lesson, accessProfile)) {
      throw new ForbiddenException('Your subscription does not include this premium lesson');
    }

    return {
      ...lesson,
      excerpt: this.toExcerpt(lesson.lessonContent || ''),
    };
  }

  async create(createLessonDto: CreateLessonDto, actor?: ContentActorInput) {
    const snapshot = this.buildLessonSnapshot(createLessonDto);
    this.validateLessonPayload(snapshot);
    this.assertCanSaveStatus(actor, snapshot.status);
    if (snapshot.status === 'active') {
      this.validateLessonPublishReady(snapshot);
    }
    // The course, subject and topic are checked inside the save itself: the
    // count update below reads those rows by id anyway, so a missing one shows
    // up there (and the save is rolled back) without a separate check query.
    const validId = (id: unknown) => Number.isInteger(id) && Number(id) > 0;
    if (!validId(snapshot.courseId)) throw new BadRequestException('Selected course was not found');
    if (!validId(snapshot.topicId)) throw new BadRequestException('Selected subject was not found');
    if (snapshot.subtopicId && !validId(snapshot.subtopicId)) throw new BadRequestException('Selected topic was not found');

    const connection = await this.db.getConnection();
    let released = false;
    try {
      await connection.beginTransaction();
      // New lessons land at the end of their TOPIC (gap ranks). The highest
      // rank comes straight from idx_lessons_sort (1 row) as a plain read: an
      // INSERT … SELECT would lock that spot, and two lessons added to one topic
      // at the same moment then deadlock. If they ever get the same rank, the
      // newer id still sorts last.
      const [orderRows] = await connection.execute<RowDataPacket[]>(
        `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM lessons WHERE topic_id <=> ? AND subtopic_id <=> ?`,
        [snapshot.topicId ?? null, snapshot.subtopicId || null]
      );
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO lessons
          (course_id, topic_id, subtopic_id, lesson_title, video_url, is_free, status, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          snapshot.courseId,
          snapshot.topicId,
          snapshot.subtopicId || null,
          snapshot.lessonTitle,
          snapshot.videoUrl,
          snapshot.isFree,
          snapshot.status,
          Number(orderRows[0]?.maxOrder || 0) + RANK_GAP,
        ]
      );

      // New lessons are public on the default engine, so they count on the
      // Structure page: +1 on their course and subject (by id). This replaces
      // the full recount after a create, and doubles as the existence check:
      // the course and subject must both match (2 rows), and the topic too
      // when one was picked. Otherwise the save is rolled back.
      const withTopic = Boolean(snapshot.subtopicId);
      const [counted] = await connection.execute<ResultSetHeader>(
        `UPDATE topics t
         JOIN courses c ON c.id = ?
         ${withTopic ? 'JOIN subtopics s ON s.id = ?' : ''}
         SET t.lesson_count = t.lesson_count + 1, c.lesson_count = c.lesson_count + 1
         WHERE t.id = ?`,
        withTopic ? [snapshot.courseId, snapshot.subtopicId, snapshot.topicId] : [snapshot.courseId, snapshot.topicId]
      );
      if (counted.affectedRows < 2) {
        // Rare: find which one is missing for the message (throws), then roll back.
        await this.ensureLessonHierarchyExists(snapshot);
        throw new BadRequestException('Selected course or subject was not found');
      }
      // A brand-new lesson has no versions yet, so it is version 1 (no read).
      await this.recordContentVersion(connection, 'lesson', result.insertId, snapshot, this.getActorId(actor), { isNew: true });
      await this.setWorkflowState(connection, 'lesson', result.insertId, snapshot.status === 'active' ? 'published' : 'draft', this.getActorId(actor));
      await this.recordContentAudit(connection, {
        entityType: 'lesson',
        entityId: result.insertId,
        action: 'created',
        summary: `Lesson ${result.insertId} created`,
        actorId: this.getActorId(actor),
        after: snapshot,
      });

      await connection.commit();
      if (snapshot.status === 'active') {
        void this.pushNotificationsService.notifyStudentsOfNewContent({
          title: 'New lesson to study',
          body: `${snapshot.lessonTitle} just dropped — dive in and keep the streak going.`,
        });
      }
      return {
        ok: true,
        id: result.insertId,
      };
    } catch (error) {
      await connection.rollback();
      connection.release();
      released = true;
      // The lessons table's foreign keys refuse a course or subject that
      // doesn't exist. Only then look up which one, for a clear message (after
      // giving the connection back, so this never needs two at once).
      if ((error as { errno?: number })?.errno === 1452) {
        await this.ensureLessonHierarchyExists(snapshot);
        throw new BadRequestException('Selected course or subject was not found');
      }
      throw error;
    } finally {
      if (!released) connection.release();
    }
  }

  async update(id: number, updateLessonDto: UpdateLessonDto, actor?: ContentActorInput) {
    const existing = await this.findById(id);
    const snapshot = this.buildLessonSnapshot({
      courseId: updateLessonDto.courseId ?? existing.courseId,
      topicId: updateLessonDto.topicId ?? existing.topicId,
      subtopicId: updateLessonDto.subtopicId ?? existing.subtopicId,
      lessonTitle: updateLessonDto.lessonTitle ?? existing.lessonTitle,
      lessonContent: updateLessonDto.lessonContent ?? existing.lessonContent,
      videoUrl: updateLessonDto.videoUrl ?? existing.videoUrl,
      isFree: Number(updateLessonDto.isFree ?? existing.isFree) === 1 ? 1 : 0,
      status: updateLessonDto.status ?? existing.status,
    });

    this.validateLessonPayload(snapshot);
    this.assertCanModifyExistingStatus(actor, existing.status);
    this.assertCanSaveStatus(actor, snapshot.status, existing.status);
    if (snapshot.status === 'active') {
      this.validateLessonPublishReady(snapshot);
    }
    await this.ensureLessonHierarchyExists(snapshot);

    const connection = await this.db.getConnection();
    try {
      await connection.beginTransaction();
      await this.writeLessonSnapshot(connection, id, snapshot);
      await this.recordContentVersion(connection, 'lesson', id, snapshot, this.getActorId(actor));
      await this.setWorkflowState(connection, 'lesson', id, snapshot.status === 'active' ? 'published' : 'draft', this.getActorId(actor));
      await this.recordContentAudit(connection, {
        entityType: 'lesson',
        entityId: id,
        action: 'updated',
        summary: `Lesson ${id} updated`,
        actorId: this.getActorId(actor),
        before: existing,
        after: snapshot,
      });

      await connection.commit();
      if (existing.status !== 'active' && snapshot.status === 'active') {
        void this.pushNotificationsService.notifyStudentsOfNewContent({
          title: 'New lesson to study',
          body: `${snapshot.lessonTitle} just dropped — dive in and keep the streak going.`,
        });
      }
      return {
        ok: true,
        id,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async remove(id: number, actor?: ContentActorInput) {
    const existing = await this.findById(id);
    this.assertCanModifyExistingStatus(actor, existing.status);

    const connection = await this.db.getConnection();
    try {
      await connection.beginTransaction();
      const [locked] = await connection.execute<RowDataPacket[]>(
        'SELECT course_id, topic_id, is_public, engine_key FROM lessons WHERE id = ? FOR UPDATE', [id],
      );
      await connection.execute('DELETE FROM lessons WHERE id = ?', [id]);
      if (locked[0] && isCountedLesson(locked[0])) {
        await moveLessonCounts(connection,
          { course_id: locked[0].course_id, topic_id: locked[0].topic_id, counted: true },
          { course_id: null, topic_id: null, counted: false });
      }
      await this.recordContentAudit(connection, {
        entityType: 'lesson',
        entityId: id,
        action: 'deleted',
        summary: `Lesson ${id} deleted`,
        actorId: this.getActorId(actor),
        before: existing,
      });
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    return {
      ok: true,
      id,
    };
  }

  async listVersions(id: number) {
    // 10.39: content history tables dropped (never read by the app, website or admin pages).
    void id;
    return [];
  }

  async markDraft(id: number, actor?: ContentActorInput) {
    return this.transitionWorkflow(id, {
      workflowState: 'draft',
      status: 'inactive',
      action: 'marked_draft',
      summary: `Lesson ${id} marked as draft`,
      actor,
    });
  }

  async submitForReview(id: number, actor?: ContentActorInput) {
    return this.transitionWorkflow(id, {
      workflowState: 'in_review',
      status: 'inactive',
      action: 'submitted_for_review',
      summary: `Lesson ${id} submitted for review`,
      actor,
    });
  }

  async publish(id: number, actor?: ContentActorInput) {
    return this.transitionWorkflow(id, {
      workflowState: 'published',
      status: 'active',
      action: 'published',
      summary: `Lesson ${id} published`,
      actor,
      requirePublishReady: true,
    });
  }

  async rollback(id: number, versionNumber: number, actor?: ContentActorInput) {
    // 10.39: content history tables dropped (never read by the app, website or admin pages).
    void id; void versionNumber; void actor;
    throw new BadRequestException('Version history is not kept any more.');
  }

  async uploadPdf(id: number, file: Express.Multer.File, actor?: ContentActorInput) {
    await this.findById(id); // ensure lesson exists

    const uploadsDir = path.join(process.cwd(), 'uploads', 'pdf');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const safeName = `lesson-${id}-${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, safeName);
    fs.writeFileSync(filePath, file.buffer);

    const pdfUrl = `/uploads/pdf/${safeName}`;
    await this.db.execute('UPDATE lessons SET pdf_url = ? WHERE id = ?', [pdfUrl, id]);
    this.forgetCanvasCatalog();

    void 0; // 10.37: change history no longer stored (table dropped, never read)

    return { ok: true, id, pdfUrl };
  }

  /// Stores a canvas image as a FILE and hands back its URL.
  ///
  /// Canvas images used to be embedded in note_data as base64 data: URIs. That
  /// put the pictures inside the lesson row, which is read whole on every
  /// open: a note with a dozen figures carried megabytes of base64 through
  /// every fetch, every save and every backup, and it is why the editor
  /// compressed so hard — the quality was being traded against a row size that
  /// should never have held images at all. A file is served once, cached by
  /// the browser and the app, and costs the row 40 characters.
  ///
  /// Existing base64 notes are untouched and still render: both clients accept
  /// either form, so this only changes what NEW images become.
  async uploadCanvasImage(id: number, file: Express.Multer.File, token: string) {
    await this.requireAdminToken(token);

    // Grouped per lesson so a deleted lesson's pictures can be found later,
    // and content-hashed so re-uploading the same figure reuses one file
    // instead of filling the disk with copies.
    const dir = path.join(process.cwd(), 'uploads', 'lesson-notes', String(id));
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const ext = LessonsService.CANVAS_IMAGE_TYPES[file.mimetype];
    if (!ext) {
      throw new BadRequestException('Image must be WebP, PNG, JPEG or GIF');
    }
    const hash = createHash('sha1').update(file.buffer).digest('hex').slice(0, 16);
    const name = `${hash}.${ext}`;
    const filePath = path.join(dir, name);
    if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, file.buffer);

    // `/api/uploads`, not `/uploads`. Both are mounted, but only `/api` is
    // forwarded to this process in production — a bare `/uploads/...` reaches
    // the static site and comes back as a 404 page, which an <img> shows as a
    // broken image. The app resolves either form; the web resolves it against
    // the page origin, where only this one works.
    return { ok: true, url: `/api/uploads/lesson-notes/${id}/${name}` };
  }

  static readonly CANVAS_IMAGE_TYPES: Record<string, string> = {
    'image/webp': 'webp',
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
  };

  async removePdf(id: number, actor?: ContentActorInput) {
    const lesson = await this.findById(id);
    if (!lesson.pdfUrl) return { ok: true, id };

    const filePath = path.join(process.cwd(), lesson.pdfUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await this.db.execute('UPDATE lessons SET pdf_url = NULL WHERE id = ?', [id]);
    this.forgetCanvasCatalog();

    void 0; // 10.37: change history no longer stored (table dropped, never read)

    return { ok: true, id };
  }

  async uploadVideo(id: number, file: Express.Multer.File, actor?: ContentActorInput) {
    // The file is already on disk — multer streamed it there rather than
    // buffering half a gigabyte in memory. All that's left is to give it its
    // final name and record the URL. If the lesson turns out not to exist, the
    // uploaded file is removed rather than left orphaned in uploads/video.
    const uploadsDir = path.join(process.cwd(), 'uploads', 'video');
    const tempPath = file.path;

    try {
      await this.findById(id);
    } catch (error) {
      if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      throw error;
    }

    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const ext = file.originalname.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
    const safeName = `lesson-${id}-${Date.now()}.${ext}`;
    const filePath = path.join(uploadsDir, safeName);
    fs.renameSync(tempPath, filePath);

    const videoUrl = `/uploads/video/${safeName}`;
    await this.db.execute('UPDATE lessons SET video_url = ? WHERE id = ?', [videoUrl, id]);
    this.forgetCanvasCatalog();

    void 0; // 10.37: change history no longer stored (table dropped, never read)

    return { ok: true, id, videoUrl };
  }

  async removeVideo(id: number, actor?: ContentActorInput) {
    const lesson = await this.findById(id);
    if (!lesson.videoUrl) return { ok: true, id };

    if (lesson.videoUrl.startsWith('/uploads/video/')) {
      const filePath = path.join(process.cwd(), lesson.videoUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await this.db.execute('UPDATE lessons SET video_url = NULL WHERE id = ?', [id]);
    this.forgetCanvasCatalog();

    void 0; // 10.37: change history no longer stored (table dropped, never read)

    return { ok: true, id };
  }

  private async transitionWorkflow(
    id: number,
    input: {
      workflowState: ContentWorkflowState;
      status: 'active' | 'inactive';
      action: string;
      summary: string;
      actor?: ContentActorInput;
      requirePublishReady?: boolean;
    }
  ) {
    const existing = await this.findById(id);
    this.assertCanModifyExistingStatus(input.actor, existing.status);
    this.assertCanSaveStatus(input.actor, input.status, existing.status);
    const snapshot = this.buildLessonSnapshotFromEntity(existing, input.status);
    this.validateLessonPayload(snapshot);
    if (input.requirePublishReady) {
      this.validateLessonPublishReady(snapshot);
    }

    const connection = await this.db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute('UPDATE lessons SET status = ? WHERE id = ?', [input.status, id]);
      await this.recordContentVersion(connection, 'lesson', id, snapshot, this.getActorId(input.actor));
      await this.setWorkflowState(connection, 'lesson', id, input.workflowState, this.getActorId(input.actor));
      await this.recordContentAudit(connection, {
        entityType: 'lesson',
        entityId: id,
        action: input.action,
        summary: input.summary,
        actorId: this.getActorId(input.actor),
        before: existing,
        after: snapshot,
      });
      await connection.commit();
      if (input.status === 'active' && existing.status !== 'active') {
        void this.pushNotificationsService.notifyStudentsOfNewContent({
          title: 'New lesson to study',
          body: `${snapshot.lessonTitle} just dropped — dive in and keep the streak going.`,
        });
      }
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    return {
      ok: true,
      id,
      status: input.status,
      workflowState: input.workflowState,
    };
  }

  private buildLessonSnapshot(lesson: CreateLessonDto | LessonSnapshot): LessonSnapshot {
    return {
      courseId: Number(lesson.courseId),
      topicId: Number(lesson.topicId),
      subtopicId: Number(lesson.subtopicId || 0),
      lessonTitle: String(lesson.lessonTitle || '').trim(),
      lessonContent: String(lesson.lessonContent || '').trim(),
      videoUrl: String(lesson.videoUrl || '').trim(),
      isFree: Number(lesson.isFree) === 1 ? 1 : 0,
      status: lesson.status === 'active' ? 'active' : 'inactive',
    };
  }

  private buildLessonSnapshotFromEntity(
    lesson: Awaited<ReturnType<LessonsService['findById']>>,
    status: 'active' | 'inactive',
  ) {
    return this.buildLessonSnapshot({
      courseId: Number(lesson.courseId),
      topicId: Number(lesson.topicId),
      subtopicId: Number(lesson.subtopicId || 0),
      lessonTitle: lesson.lessonTitle,
      lessonContent: lesson.lessonContent || '',
      videoUrl: lesson.videoUrl || '',
      isFree: Number(lesson.isFree) === 1 ? 1 : 0,
      status,
    });
  }

  // Used by the lesson edit and the version rollback. The lesson row is locked
  // first; if the save moves it, it goes to the end of its new topic and its
  // count moves with it (0 counter rows when it stays put).
  private async writeLessonSnapshot(connection: PoolConnection, id: number, lesson: LessonSnapshot) {
    const [locked] = await connection.execute<RowDataPacket[]>(
      'SELECT course_id, topic_id, subtopic_id, sort_order, is_public, engine_key FROM lessons WHERE id = ? FOR UPDATE', [id],
    );
    const before = locked[0];
    const same = (a: unknown, b: unknown) => String(a ?? '') === String(b ?? '');
    let sortOrder = before ? Number(before.sort_order) : 0;
    if (before && (!same(lesson.topicId, before.topic_id) || !same(lesson.subtopicId || null, before.subtopic_id))) {
      const [orderRows] = await connection.execute<RowDataPacket[]>(
        `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM lessons WHERE topic_id <=> ? AND subtopic_id <=> ?`,
        [lesson.topicId ?? null, lesson.subtopicId || null],
      );
      sortOrder = Number(orderRows[0]?.maxOrder || 0) + RANK_GAP;
    }
    await connection.execute(
      `UPDATE lessons
       SET course_id = ?, topic_id = ?, subtopic_id = ?, lesson_title = ?, video_url = ?, is_free = ?, status = ?, sort_order = ?
       WHERE id = ?`,
      [
        lesson.courseId,
        lesson.topicId,
        lesson.subtopicId || null,
        lesson.lessonTitle,
        lesson.videoUrl,
        lesson.isFree,
        lesson.status,
        sortOrder,
        id,
      ]
    );
    if (before) {
      const counted = isCountedLesson(before);
      await moveLessonCounts(connection,
        { course_id: before.course_id, topic_id: before.topic_id, counted },
        { course_id: lesson.courseId, topic_id: lesson.topicId, counted });
    }
  }

  private parseSnapshotJson(value: unknown) {
    if (value && typeof value === 'object') {
      return value;
    }

    const raw = String(value || '').trim();
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  private parseLessonSnapshot(value: unknown): LessonSnapshot {
    const parsed = this.parseSnapshotJson(value);
    if (!parsed || typeof parsed !== 'object') {
      throw new BadRequestException('Content version snapshot is invalid');
    }

    const snapshot = parsed as Partial<LessonSnapshot>;
    return this.buildLessonSnapshot({
      courseId: Number(snapshot.courseId),
      topicId: Number(snapshot.topicId),
      subtopicId: Number(snapshot.subtopicId || 0),
      lessonTitle: String(snapshot.lessonTitle || ''),
      lessonContent: String(snapshot.lessonContent || ''),
      videoUrl: String(snapshot.videoUrl || ''),
      isFree: Number(snapshot.isFree) === 1 ? 1 : 0,
      status: snapshot.status === 'active' ? 'active' : 'inactive',
    });
  }

  // One query for the course, subject and topic checks (each by primary key,
  // so 2–3 rows examined) instead of one query per table.
  private async ensureLessonHierarchyExists(lesson: LessonSnapshot) {
    const validId = (id: unknown) => Number.isInteger(id) && Number(id) > 0;
    if (!validId(lesson.courseId)) throw new BadRequestException('Selected course was not found');
    if (!validId(lesson.topicId)) throw new BadRequestException('Selected subject was not found');
    const wantsTopic = Boolean(lesson.subtopicId);
    if (wantsTopic && !validId(lesson.subtopicId)) throw new BadRequestException('Selected topic was not found');
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT c.id AS course_id, t.id AS topic_id, ${wantsTopic ? 's.id' : 'NULL'} AS subtopic_id
       FROM courses c
       LEFT JOIN topics t ON t.id = ?
       ${wantsTopic ? 'LEFT JOIN subtopics s ON s.id = ?' : ''}
       WHERE c.id = ? LIMIT 1`,
      wantsTopic ? [lesson.topicId, lesson.subtopicId, lesson.courseId] : [lesson.topicId, lesson.courseId],
    );
    const row = rows[0];
    if (!row) throw new BadRequestException('Selected course was not found');
    if (row.topic_id == null) throw new BadRequestException('Selected subject was not found');
    if (wantsTopic && row.subtopic_id == null) throw new BadRequestException('Selected topic was not found');
  }

  private async recordContentVersion(
    connection: PoolConnection,
    entityType: string,
    entityId: number,
    snapshot: unknown,
    actorId?: number,
    options: { isNew?: boolean } = {},
  ) {
    // 10.39: content history tables dropped (never read by the app, website or admin pages).
    void connection; void entityType; void entityId; void snapshot; void actorId;
  }

  private async setWorkflowState(
    connection: PoolConnection,
    entityType: string,
    entityId: number,
    workflowState: ContentWorkflowState,
    actorId?: number,
  ) {
    // 10.39: content history tables dropped (never read by the app, website or admin pages).
    void connection; void entityType; void entityId; void workflowState; void actorId;
  }

  private async recordContentAudit(
    connection: PoolConnection,
    event: {
      entityType: string;
      entityId: number;
      action: string;
      summary: string;
      actorId?: number;
      before?: unknown;
      after?: unknown;
    }
  ) {
    void 0; // 10.37: change history no longer stored (table dropped, never read)
  }

  private getActorId(actor?: ContentActorInput) {
    if (typeof actor === 'number') return actor;
    return actor?.id;
  }

  // Publishing is reviewer work: content.manage lets staff author, content.review
  // lets them make it live. Same rule as courses/topics/subtopics/papers/quizzes/questions.
  private canReviewContent(actor?: ContentActorInput) {
    if (!actor || typeof actor === 'number') return true;
    return actor.role === 'admin' || Boolean(actor.permissions?.includes('content.review'));
  }

  // Editing the body of an already-published lesson is authoring, not publishing —
  // it does not change the lesson's live/draft status. Editors need this to save
  // AI notes onto live lessons, so content.manage is enough here.
  private canEditPublishedContent(actor?: ContentActorInput) {
    if (!actor || typeof actor === 'number') return true;
    return this.canReviewContent(actor) || Boolean(actor.permissions?.includes('content.manage'));
  }

  // Changing whether a lesson is live — in either direction — is reviewer work.
  // Leaving its live/draft state untouched is a content edit, which authors may do.
  // previousStatus is omitted on create, where going straight to active is a publish.
  private assertCanSaveStatus(actor: ContentActorInput, status: 'active' | 'inactive', previousStatus?: string) {
    if (previousStatus !== undefined && previousStatus === status) {
      return;
    }
    if (status === 'active' && !this.canReviewContent(actor)) {
      throw new ForbiddenException('Review permission is required to publish lesson content');
    }
    if (previousStatus === 'active' && status !== 'active' && !this.canReviewContent(actor)) {
      throw new ForbiddenException('Review permission is required to unpublish lesson content');
    }
  }

  private assertCanModifyExistingStatus(actor: ContentActorInput, currentStatus: string) {
    if (currentStatus === 'active' && !this.canEditPublishedContent(actor)) {
      throw new ForbiddenException('Published lessons require review permission before modification');
    }
  }

  private validateLessonPayload(lesson: LessonSnapshot) {
    if (!lesson.courseId || lesson.courseId <= 0) {
      throw new BadRequestException('Please select a course');
    }

    if (!lesson.topicId || lesson.topicId <= 0) {
      throw new BadRequestException('Please select a subject');
    }

    if (!lesson.lessonTitle) {
      throw new BadRequestException('Lesson title is required');
    }
  }

  private validateLessonPublishReady(lesson: LessonSnapshot) {
    // pdf_url is not in the snapshot (it's stored separately via uploadPdf), so we
    // skip the content check — the admin may publish a PDF-only lesson with no text content.
  }

  private async findById(id: number) {
    const [rows] = await this.db.execute<LessonRow[]>(
      `SELECT
        l.id,
        l.course_id,
        l.topic_id,
        l.subtopic_id,
        l.lesson_title,
        NULL AS lesson_content, -- 10.42: column dropped (old lesson system)
        l.video_url,
        l.pdf_url,
        l.is_free,
        l.status,
        l.created_at,
        c.course_title,
        t.topic_name,
        s.subtopic_name
      FROM lessons l
      LEFT JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      LEFT JOIN subtopics s ON s.id = l.subtopic_id
      WHERE l.id = ?
      LIMIT 1`,
      [id]
    );

    const row = rows[0];
    if (!row) {
      throw new NotFoundException('Lesson not found');
    }

    return this.mapLesson(row);
  }

  private async ensureActiveLessonExists(lessonId: number) {
    const lesson = await this.findById(lessonId);
    if (lesson.status !== 'active') {
      throw new NotFoundException('Lesson not found');
    }
    return lesson;
  }

  private async ensureStudentCanAccessLesson(lessonId: number, userId: number) {
    const lesson = await this.ensureActiveLessonExists(lessonId);
    const accessProfile = await this.getLessonAccessProfile(userId);

    if (!this.canAccessLesson(lesson, accessProfile)) {
      throw new ForbiddenException('Your subscription does not include this premium lesson');
    }

    return lesson;
  }

  private async getLessonAccessProfile(userId: number): Promise<LessonAccessProfile> {
    // From this request's signed token when present (no SQL), else the database.
    const rows = await getScopeRows<AccessScopeRow>(this.db, userId);

    const profile: LessonAccessProfile = {
      hasAnyPaidLessonAccess: rows.length > 0,
      hasFullAccess: false,
      courseIds: new Set<number>(),
      lessonIds: new Set<number>(),
    };

    for (const row of rows) {
      const courseIds = this.parseIdList(row.course_ids_json);
      const lessonIds = this.parseIdList(row.lesson_ids_json);
      const scope = this.resolveEffectiveAccessScope(row, courseIds, lessonIds);

      if (scope === 'all' && courseIds.length === 0 && lessonIds.length === 0) {
        profile.hasFullAccess = true;
      } else if (scope === 'courses') {
        courseIds.forEach((id) => profile.courseIds.add(id));
      } else if (scope === 'lessons') {
        lessonIds.forEach((id) => profile.lessonIds.add(id));
      }
    }

    return profile;
  }

  private parseIdList(raw: string | null) {
    try {
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value) && value > 0);
    } catch {
      return [];
    }
  }

  private resolveEffectiveAccessScope(row: AccessScopeRow, courseIds: number[], lessonIds: number[]) {
    const planSlug = String(row.plan_slug || '').trim();
    if (planSlug.startsWith('custom-single-') || planSlug.startsWith('custom-multi-') || planSlug === 'single-course-3m') {
      return 'courses';
    }
    return row.access_scope || (courseIds.length ? 'courses' : lessonIds.length ? 'lessons' : 'all');
  }

  private canAccessLesson(
    lesson: { id: number; courseId?: number; course_id?: number; isFree?: number; is_free?: number },
    profile: LessonAccessProfile
  ) {
    if (Number(lesson.isFree ?? lesson.is_free) === 1) return true;
    if (!profile.hasAnyPaidLessonAccess) return false;
    if (profile.hasFullAccess) return true;
    return profile.courseIds.has(Number(lesson.courseId ?? lesson.course_id)) || profile.lessonIds.has(Number(lesson.id));
  }

  private mapLesson(row: LessonRow) {
    return {
      id: row.id,
      courseId: row.course_id,
      topicId: row.topic_id,
      subtopicId: row.subtopic_id || 0,
      lessonTitle: row.lesson_title,
      lessonContent: row.lesson_content || '',
      videoUrl: row.video_url || '',
      pdfUrl: row.pdf_url || '',
      isFree: Number(row.is_free) === 1 ? 1 : 0,
      status: row.status,
      createdAt: row.created_at || null,
      updatedAt: row.created_at || null,
      courseTitle: row.course_title || '',
      topicName: row.topic_name || '',
      subtopicName: row.subtopic_name || '',
    };
  }

  private mapStudentLesson(row: LessonRow, accessProfile: LessonAccessProfile) {
    const lesson = this.mapLesson(row);
    const canAccess = this.canAccessLesson(row, accessProfile);

    return {
      ...lesson,
      lessonContent: canAccess ? lesson.lessonContent : '',
      videoUrl: canAccess && Number((row as any).video_app_only) !== 1 ? studentVideoRef(lesson.videoUrl) : '',
      excerpt: canAccess
        ? this.toExcerpt(row.lesson_content || '')
        : 'Premium lesson locked for your current course subscription.',
      canAccess,
      accessLocked: !canAccess,
      lockReason: canAccess ? '' : 'Your subscription does not include this premium lesson.',
    };
  }

  private extractToken(authorization?: string) {
    const token = extractBearerToken(authorization);

    if (!token) {
      throw new UnauthorizedException('Authentication token is missing');
    }

    return token;
  }

  private async findActiveStudentByToken(sessionToken: string) {
    if (looksLikeAccessToken(sessionToken)) {
      const user = userFromAccessToken(sessionToken);
      if (user.role !== 'student') throw new UnauthorizedException('Student access required');
      if (user.status !== 'active') throw new UnauthorizedException('Your student account is not active yet');
      return user as any;
    }
    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, role, status
       FROM users
       WHERE session_token = ?
         AND session_expires_at > NOW()
       LIMIT 1`,
      [hashSessionToken(sessionToken)]
    );
    const user = rows[0];

    if (!user || user.role !== 'student') {
      throw new UnauthorizedException('Student access required');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('Your student account is not active yet');
    }

    return user;
  }

  private toExcerpt(content: string) {
    const plain = this.toPlainText(content);
    if (!plain) {
      return 'Lesson content available inside the lesson viewer.';
    }
    return plain.length > 180 ? `${plain.slice(0, 177)}...` : plain;
  }

  private toPlainText(content: string) {
    return content
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  // CANVAS (formerly ai-notes) \u2014 all queries now hit `lessons` directly
  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  normalizeEngineKey(value: string | undefined): CanvasEngineKey {
    return value === 'openai' ? 'openai' : 'gemini';
  }

  private async resolveToken(token: string) {
    if (!token) throw new UnauthorizedException('Missing auth token');
    // Signed access token: trusted by its signature, no SQL.
    if (looksLikeAccessToken(token)) {
      const u = userFromAccessToken(token);
      return { id: u.id, role: u.role, status: u.status } as UserRow;
    }
    const tokenHash = hashSessionToken(token);
    // The API entrance has usually just looked this session up; reuse that answer
    // (kept for a few seconds and dropped on logout/deactivation) instead of
    // asking the database the same question again in the same request.
    const remembered = getCachedSession<UserRow>(tokenHash);
    if (remembered) {
      return { id: remembered.id, role: remembered.role, status: remembered.status } as UserRow;
    }
    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, role, status FROM users WHERE session_token = ? AND session_expires_at > NOW() LIMIT 1`,
      [tokenHash],
    );
    if (!rows.length) throw new UnauthorizedException('Invalid or expired session');
    return rows[0];
  }

  private async requireAdminToken(token: string) {
    const u = await this.resolveToken(token);
    if (u.role !== 'admin' || u.status !== 'active') throw new ForbiddenException('Active admin account required');
    return u;
  }

  private async requireStudentToken(token: string) {
    const u = await this.resolveToken(token);
    if (u.role !== 'student' || u.status !== 'active') throw new ForbiddenException('Active student account required');
    return u;
  }

  private canvasLessonSelect(includeNoteData: boolean) {
    return `
      l.id, l.lesson_title, l.engine_key, l.is_free, l.status, l.is_public,
      l.course_id, l.topic_id, l.subtopic_id, l.sort_order, l.video_url, l.video_app_only, l.pdf_url,
      l.created_at, l.updated_at,
      ${includeNoteData ? 'l.note_data, l.raw_text,' : 'NULL AS note_data, NULL AS raw_text,'}
      c.course_title, c.exam_type, t.topic_name, s.subtopic_name
    `;
  }

  /** Structure page: one subject's lessons, with only what the lesson rows show
   * (no lesson body, no flashcard count). The old "every lesson" admin list
   * (8,960 rows, 952 KB) was removed with the separate Lessons page (P4). */
  async canvasAdminStructureLessons(topicId: number, token: string, engineKey: CanvasEngineKey = 'gemini') {
    await this.requireAdminToken(token);
    if (!Number.isInteger(topicId) || topicId <= 0) throw new BadRequestException('topicId is required');
    // No join: the page already holds this subject's topics (with their names),
    // so each lesson needs only its subtopic id. One row read per lesson listed.
    const [rows] = await this.db.execute<RowDataPacket[]>(`
      SELECT l.id, l.lesson_title, l.status, l.is_free, l.course_id, l.topic_id, l.subtopic_id, l.sort_order,
             (l.note_data IS NOT NULL) AS has_note
      FROM lessons l
      WHERE l.is_public = 1 AND l.engine_key = ? AND l.topic_id = ?
      ORDER BY l.sort_order ASC, l.id ASC`, [engineKey, topicId]);
    return rows.map((row) => ({
      id: Number(row.id),
      title: row.lesson_title,
      lessonTitle: row.lesson_title,
      status: row.status ?? 'active',
      courseId: row.course_id ?? null,
      topicId: row.topic_id ?? null,
      subtopicId: row.subtopic_id ?? null,
      sortOrder: Number(row.sort_order ?? 0),
      isFree: Number(row.is_free) === 1,
      hasNote: Number(row.has_note) === 1,
    }));
  }

  /** Structure page "Fix counts". Manual only. `check` is cheap (reads no lessons);
   * the fix runs in small steps driven by the page (start → set … → finish), one
   * connection for a few ms per request, under ~1,000 rows examined each. */
  async canvasAdminStructureCounts(
    token: string,
    action: { step: 'check' } | { step: 'quick'; bumpStamps?: boolean } | { step: 'start'; courseId?: number; bumpStamps?: boolean }
      | { step: 'set'; runId: string; subjectIds: number[]; finish?: Array<{ id: number; lessons: number; expectedLessons: number; expectedSubjects: number }> }
      | { step: 'finish'; runId: string; courses: Array<{ id: number; lessons: number; expectedLessons: number; expectedSubjects: number }> },
  ) {
    await this.requireAdminToken(token);
    try {
      if (action.step === 'check') return { issues: await checkStructureCounts(this.db) };
      // 10.60: the quick fix (default) — only what changed since the last check.
      // Counts are admin-only, so no content-version raise; only the opt-in
      // assessment-stamp bump (after an SQL import) raises it, once.
      if (action.step === 'quick') {
        const out = await quickCountFix(this.db, { bumpStamps: action.bumpStamps === true });
        if (!out.needFull && action.bumpStamps === true) await bumpContentVersion(this.db);
        return out;
      }
      if (action.step === 'start') {
        const courseId = Number.isInteger(action.courseId) && Number(action.courseId) > 0 ? Number(action.courseId) : undefined;
        const out = await startCountFix(this.db, courseId, { bumpStamps: action.bumpStamps === true });
        if (out.done) {
          await rebuildAdminCounters(this.db);
          if (out.bumpedStamps) await bumpContentVersion(this.db);
        }
        return out;
      }
      if (typeof action.runId !== 'string' || !action.runId) throw new BadRequestException('runId is required');
      if (action.step === 'set') {
        if (!Array.isArray(action.subjectIds)) throw new BadRequestException('subjectIds is required');
        const out = await runCountFixSet(this.db, action.runId, action.subjectIds, Array.isArray(action.finish) ? action.finish : undefined);
        // 10.57: the last step also rebuilds the admin counters (users, subscriptions, drugs).
        if (Array.isArray(action.finish)) {
          await rebuildAdminCounters(this.db);
          if ((out as any).bumpedStamps) await bumpContentVersion(this.db);
        }
        return out;
      }
      if (!Array.isArray(action.courses)) throw new BadRequestException('courses is required');
      const finished = await finishCountFix(this.db, action.runId, action.courses);
      await rebuildAdminCounters(this.db); // 10.57
      if (finished.bumpedStamps) await bumpContentVersion(this.db);
      return finished;
    } catch (error) {
      if (error instanceof CountFixBusyError) throw new ConflictException(error.message);
      throw error;
    }
  }

  /** Structure page: move one course, subject, topic or lesson between two
   * neighbours. One statement in the normal case (3 rows examined, 1 changed);
   * no recount, because an order change never changes a count. */
  async canvasAdminStructureMove(
    body: { kind?: unknown; id?: unknown; aboveId?: unknown; belowId?: unknown },
    token: string,
  ) {
    await this.requireAdminToken(token);
    const toId = (v: unknown) => (v == null || v === '' ? null : Number(v));
    const kind = body.kind;
    const id = toId(body.id);
    const aboveId = toId(body.aboveId);
    const belowId = toId(body.belowId);
    const valid = (v: number | null) => v == null || (Number.isInteger(v) && v > 0);
    if (!isStructureKind(kind)) throw new BadRequestException('kind must be course, subject, topic or lesson');
    if (id == null || !valid(id) || !valid(aboveId) || !valid(belowId)) throw new BadRequestException('Invalid id');
    if (aboveId == null && belowId == null) throw new BadRequestException('aboveId or belowId is required');
    if (aboveId === id || belowId === id || (aboveId != null && aboveId === belowId)) throw new BadRequestException('Invalid neighbours');
    const result = await moveStructureItem(this.db, kind, id, aboveId, belowId);
    if (!result.ok) throw new ConflictException('The order changed on another screen. Refresh and try again.');
    if (kind === 'lesson' || kind === 'topic' || kind === 'subject') this.forgetCanvasCatalog();
    return { ok: true, respread: result.respread };
  }

  /** Structure page: make many lessons free or paid. One statement; rows that
   * already have that value are not written. Counts never change. */
  async canvasAdminBulkFree(lessonIds: number[], isFree: 0 | 1, token: string) {
    await this.requireAdminToken(token);
    const ids = Array.from(new Set(lessonIds.filter((id) => Number.isInteger(id) && id > 0)));
    if (!ids.length) throw new BadRequestException('Select at least one lesson');
    if (ids.length > 500) throw new BadRequestException('Select at most 500 lessons at a time');
    const [result] = await this.db.execute<ResultSetHeader>(
      `UPDATE lessons SET is_free = ? WHERE id IN (${ids.map(() => '?').join(',')}) AND is_public = 1 AND is_free <> ?`,
      [isFree, ...ids, isFree],
    );
    this.forgetCanvasCatalog();
    const changed = Number(result.affectedRows || 0);
    return { ok: true, isFree, changed, unchanged: ids.length - changed };
  }

    async canvasAdminFindOne(id: number, token: string, engineKey: CanvasEngineKey = 'gemini') {
    await this.requireAdminToken(token);
    // The lesson editor fills its course/subject/topic dropdowns from their own
    // lists and counts flashcards from its flashcard list, so the lesson is read
    // alone by id: no name joins, no flashcard-count subquery. One row.
    const [rows] = await this.db.execute<CanvasLessonRow[]>(`
      SELECT l.id, l.lesson_title, l.engine_key, l.is_free, l.status, l.is_public,
             l.course_id, l.topic_id, l.subtopic_id, l.sort_order, l.video_url, l.video_app_only, l.pdf_url,
             l.created_at, l.updated_at, l.note_data, l.raw_text
      FROM lessons l
      WHERE l.id = ? AND l.is_public = 1 AND l.engine_key = ?`, [id, engineKey]);
    if (!rows.length) throw new NotFoundException('Lesson not found');
    return this.deserializeCanvas(rows[0]);
  }

  async canvasAdminUpdate(
    id: number,
    patch: { title?: string; rawText?: string; noteData?: unknown; status?: string; courseId?: number | null; topicId?: number | null; subtopicId?: number | null; videoUrl?: string | null; isFree?: number | null; videoAppOnly?: number | null },
    token: string,
    engineKey: CanvasEngineKey = 'gemini',
  ) {
    await this.requireAdminToken(token);
    const [existing] = await this.db.execute<CanvasLessonRow[]>(
      'SELECT id, course_id, topic_id, subtopic_id FROM lessons WHERE id = ? AND is_public = 1 AND engine_key = ?', [id, engineKey],
    );
    if (!existing.length) throw new NotFoundException('Lesson not found');
    const current = existing[0];
    const same = (a: unknown, b: unknown) => String(a ?? '') === String(b ?? '');

    // Subtopic (the "Topic" field) is intentionally optional — course + subject is
    // enough. Only fall back to an auto-created bucket when the subject itself
    // ("topicId") is missing; never overwrite an explicit (possibly null) subtopicId.
    const needsFallback = Boolean(patch.courseId && !patch.topicId);
    // Does this save move the lesson? The editor sends course/subject/topic with
    // every save, so only a real change counts. A save that doesn't move it
    // never writes those columns (so it can't undo a move made meanwhile) and
    // touches no counts.
    const moves = needsFallback
      || (patch.courseId !== undefined && !same(patch.courseId ?? null, current.course_id))
      || (patch.topicId !== undefined && !same(patch.topicId ?? null, current.topic_id))
      || (patch.subtopicId !== undefined && !same(patch.subtopicId ?? null, current.subtopic_id));

    const fields: string[] = [];
    const values: (string | number | null)[] = [];
    if (patch.title      !== undefined) { fields.push('lesson_title = ?'); values.push(patch.title); }
    if (patch.rawText    !== undefined) { fields.push('raw_text = ?');     values.push(patch.rawText); }
    if (patch.status     !== undefined) { fields.push('status = ?');       values.push(patch.status === 'active' ? 'active' : 'inactive'); }
    if (patch.videoUrl   !== undefined)  { fields.push('video_url = ?');    values.push(String(patch.videoUrl || '').trim() || null); }
    if (patch.isFree     !== undefined)  { fields.push('is_free = ?');      values.push(Number(patch.isFree) === 1 ? 1 : 0); }
    if (patch.videoAppOnly != null)      { fields.push('video_app_only = ?'); values.push(Number(patch.videoAppOnly) === 1 ? 1 : 0); }
    if (patch.noteData !== undefined) {
      const serialized = JSON.stringify(patch.noteData);
      if (Buffer.byteLength(serialized, 'utf8') > 60 * 1024 * 1024)
        throw new BadRequestException('Lesson data exceeds the 60 MB save limit.');
      fields.push('note_data = ?');
      values.push(serialized);
    }
    const tooLarge = (err: unknown) => {
      const e = err as { code?: string; errno?: number };
      return e?.code === 'ER_NET_PACKET_TOO_LARGE' || e?.errno === 1153;
    };

    if (!moves) {
      if (!fields.length) return { id };
      values.push(id);
      try {
        await this.db.execute(`UPDATE lessons SET ${fields.join(', ')} WHERE id = ?`, values);
        this.forgetCanvasCatalog();
      } catch (err: unknown) {
        if (tooLarge(err)) throw new BadRequestException('Lesson data is too large for the database.');
        throw err;
      }
      return { id };
    }

    // Moving: one transaction for the lesson and its counts. The lesson row is
    // locked first, so two saves moving the same lesson can't both adjust the
    // old place's counts.
    const connection = await this.db.getConnection();
    try {
      await connection.beginTransaction();
      const [locked] = await connection.execute<RowDataPacket[]>(
        'SELECT course_id, topic_id, subtopic_id, is_public, engine_key FROM lessons WHERE id = ? AND engine_key = ? FOR UPDATE', [id, engineKey],
      );
      if (!locked.length || Number(locked[0].is_public) !== 1) throw new NotFoundException('Lesson not found');
      const before = locked[0];
      let topicId = patch.topicId;
      if (needsFallback) {
        try {
          topicId = (await this.ensureDefaultLessonHierarchy(Number(patch.courseId), connection)).topicId;
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          throw new BadRequestException(`Could not resolve a default subject for this course: ${message}`);
        }
      }
      const next = {
        course_id: patch.courseId !== undefined ? (patch.courseId ?? null) : before.course_id,
        topic_id: topicId !== undefined ? (topicId ?? null) : before.topic_id,
        subtopic_id: patch.subtopicId !== undefined ? (patch.subtopicId ?? null) : before.subtopic_id,
      };
      fields.push('course_id = ?', 'topic_id = ?', 'subtopic_id = ?');
      values.push(next.course_id, next.topic_id, next.subtopic_id);
      // Lessons are ranked inside their topic: moved to another topic, the
      // lesson goes to the end of it (one row read from idx_lessons_sort).
      if (!same(next.topic_id, before.topic_id) || !same(next.subtopic_id, before.subtopic_id)) {
        const [orderRows] = await connection.execute<RowDataPacket[]>(
          `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM lessons WHERE topic_id <=> ? AND subtopic_id <=> ?`,
          [next.topic_id, next.subtopic_id],
        );
        fields.push('sort_order = ?');
        values.push(Number(orderRows[0]?.maxOrder || 0) + RANK_GAP);
      }
      values.push(id);
      await connection.execute(`UPDATE lessons SET ${fields.join(', ')} WHERE id = ?`, values);
      const counted = isCountedLesson(before);
      await moveLessonCounts(connection,
        { course_id: before.course_id, topic_id: before.topic_id, counted },
        { course_id: next.course_id, topic_id: next.topic_id, counted });
      await connection.commit();
      this.forgetCanvasCatalog();
    } catch (err: unknown) {
      await connection.rollback().catch(() => undefined);
      if (tooLarge(err)) throw new BadRequestException('Lesson data is too large for the database.');
      if ((err as { errno?: number })?.errno === 1452) throw new BadRequestException('Selected course or subject was not found');
      throw err;
    } finally {
      connection.release();
    }
    return { id };
  }

  async canvasAdminRemove(id: number, token: string, engineKey: CanvasEngineKey = 'gemini') {
    await this.requireAdminToken(token);
    // "Delete" hides the lesson (the row stays). A public lesson on the default
    // engine is counted on the Structure page, so the same statement takes 1 off
    // its course and subject: 3 rows examined (lesson, course, subject, all by
    // id), and no full recount afterwards.
    let changed = 0;
    if (engineKey === 'gemini') {
      const [result] = await this.db.execute<ResultSetHeader>(
        `UPDATE lessons l
         LEFT JOIN topics t ON t.id = l.topic_id
         LEFT JOIN courses c ON c.id = l.course_id
         SET l.note_data = NULL, l.raw_text = NULL, l.is_public = 0,
             t.lesson_count = GREATEST(t.lesson_count - 1, 0),
             c.lesson_count = GREATEST(c.lesson_count - 1, 0)
         WHERE l.id = ? AND l.engine_key = 'gemini' AND l.is_public = 1`, [id]
      );
      changed = result.affectedRows;
    }
    if (!changed) {
      // Already hidden, or another engine: not counted, so just clear it as before.
      await this.db.execute(
        `UPDATE lessons SET note_data = NULL, raw_text = NULL, is_public = 0 WHERE id = ? AND engine_key = ?`, [id, engineKey]
      );
    }
    this.forgetCanvasCatalog();
    return { deleted: true };
  }

  async canvasAdminListFlashcards(id: number, token: string) {
    await this.requireAdminToken(token);
    await this.findCanvasLessonRow(id);
    return this.findFlashcardsForLesson(id);
  }

  async canvasAdminCreateFlashcard(
    id: number,
    payload: { question?: string; answer?: string; sourceHint?: string; imageUrl?: string; imageUrls?: string[]; imageFit?: 'contain' | 'cover'; status?: LessonFlashcardStatus },
    token: string,
  ) {
    const admin = await this.requireAdminToken(token);
    const lesson = await this.findCanvasLessonRow(id);
    const clean = this.normalizeFlashcardInput(payload);
    const status = this.normalizeFlashcardStatus(payload.status || 'draft');
    this.assertValidFlashcard(clean.question, clean.answer);
    const sortOrder = await this.getNextFlashcardSortOrder(id);
    const [result] = await this.db.execute<ResultSetHeader>(
      `INSERT INTO lesson_flashcards (note_id, lesson_id, question, answer, source_hint, image_url, image_fit, status, sort_order, generated_by, reviewed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual', ?)`,
      [id, id, clean.question, clean.answer, clean.sourceHint || null,
       this.serializeFlashcardImageUrls(clean.imageUrls), clean.imageFit, status, sortOrder,
       status === 'approved' ? admin.id : null],
    );
    if (status === 'approved') {
      this.pushNotificationsService.notifyStudentsOfNewContentDebounced(
        `flashcards:${id}`,
        (count) => ({
          title: 'New flashcards to review',
          body: count === 1
            ? `A new flashcard was added to ${lesson.lesson_title}. Quick reps, long-term memory.`
            : `${count} new flashcards added to ${lesson.lesson_title}. Quick reps, long-term memory.`,
        }),
      );
    }
    return this.findFlashcardById(result.insertId, id);
  }

  async canvasAdminUpdateFlashcard(
    id: number, cardId: number,
    patch: { question?: string; answer?: string; sourceHint?: string; imageUrl?: string; imageUrls?: string[]; imageFit?: 'contain' | 'cover'; status?: LessonFlashcardStatus; sortOrder?: number },
    token: string,
  ) {
    const admin = await this.requireAdminToken(token);
    const lesson = await this.findCanvasLessonRow(id);
    const existing = await this.findFlashcardById(cardId, id);
    const question   = patch.question   !== undefined ? this.cleanFlashcardText(patch.question, 1000)   : existing.question;
    const answer     = patch.answer     !== undefined ? this.cleanFlashcardText(patch.answer, 3000)     : existing.answer;
    const sourceHint = patch.sourceHint !== undefined ? this.cleanFlashcardText(patch.sourceHint, 500)  : existing.sourceHint;
    const imageUrls  = patch.imageUrls !== undefined || patch.imageUrl !== undefined
      ? this.cleanFlashcardImageUrls(patch.imageUrls ?? patch.imageUrl) : existing.imageUrls;
    const imageFit   = patch.imageFit   !== undefined ? this.normalizeFlashcardImageFit(patch.imageFit) : existing.imageFit;
    const status     = patch.status     !== undefined ? this.normalizeFlashcardStatus(patch.status)     : existing.status;
    const sortOrder  = Number.isFinite(Number(patch.sortOrder)) ? Number(patch.sortOrder) : existing.sortOrder;
    this.assertValidFlashcard(question, answer);
    await this.db.execute(
      `UPDATE lesson_flashcards SET question=?, answer=?, source_hint=?, image_url=?, image_fit=?, status=?, sort_order=?, reviewed_by=?
       WHERE id = ? AND lesson_id = ?`,
      [question, answer, sourceHint || null, this.serializeFlashcardImageUrls(imageUrls), imageFit, status, sortOrder,
       status === 'approved' ? admin.id : existing.reviewedBy || null, cardId, id],
    );
    if (existing.status !== 'approved' && status === 'approved') {
      this.pushNotificationsService.notifyStudentsOfNewContentDebounced(
        `flashcards:${id}`,
        (count) => ({
          title: 'New flashcards to review',
          body: count === 1
            ? `A new flashcard was added to ${lesson.lesson_title}. Quick reps, long-term memory.`
            : `${count} new flashcards added to ${lesson.lesson_title}. Quick reps, long-term memory.`,
        }),
      );
    }
    return this.findFlashcardById(cardId, id);
  }

  async canvasAdminRemoveFlashcard(id: number, cardId: number, token: string) {
    await this.requireAdminToken(token);
    await this.findFlashcardById(cardId, id);
    await this.db.execute('DELETE FROM lesson_flashcards WHERE id = ? AND lesson_id = ?', [cardId, id]);
    return { ok: true, id: cardId };
  }

  async canvasAdminGenerateFlashcards(id: number, options: { count?: number }, token: string) {
    await this.requireAdminToken(token);
    const note = await this.findCanvasLessonRow(id);
    const sourceText = this.extractFlashcardSourceText(note);
    if (sourceText.length < 40) throw new BadRequestException('Add lesson notes before generating flashcards.');
    const count = Math.max(6, Math.min(60, Number(options.count || 24) || 24));
    const provider = await this.resolveActiveCanvasProvider();
    const rawPayload = await this.runFlashcardJsonPrompt(
      this.buildFlashcardPrompt({ title: note.lesson_title || 'Lesson', course: note.course_title || '', subject: note.topic_name || '', topic: note.subtopic_name || '', sourceText, count }),
      provider,
    );
    const generated = this.normalizeGeneratedFlashcards(rawPayload).slice(0, count);
    if (!generated.length) throw new ServiceUnavailableException(`${provider.providerLabel} did not return usable Q&A flashcards.`);
    const existingRows = await this.findFlashcardRowsForLesson(id);
    const seen = new Set(existingRows.map(r => this.flashcardSignature(r.question, r.answer)));
    const fresh = generated.filter(item => {
      const sig = this.flashcardSignature(item.question, item.answer);
      if (!sig || seen.has(sig)) return false;
      seen.add(sig); return true;
    });
    if (fresh.length > 0) await this.insertGeneratedFlashcards(id, fresh);
    return { ok: true, createdCount: fresh.length, provider: { key: provider.providerKey, label: provider.providerLabel, model: provider.model }, items: await this.findFlashcardsForLesson(id) };
  }

  /// Chunk size for a long paste, and the cap on what the completeness pass
  /// can re-read. Public so the editor's preview reports the same numbers the
  /// run will actually use rather than its own copy of them.
  static readonly CHUNK_LIMIT = 9000;
  static readonly COMPLETENESS_LIMIT = 40000;

  /// What the model will actually be given, and what that means for it.
  ///
  /// With HTML accepted, a paste's visible length says little about its real
  /// content — and the completeness pass silently stops re-reading past
  /// COMPLETENESS_LIMIT, which is the one safety net against dropped content.
  /// The editor shows this so neither is a surprise after a six-minute wait.
  async previewSource(
    text: string,
    token: string,
    sourceFormat: 'text' | 'html' = 'text',
  ) {
    await this.requireAdminToken(token);
    const raw = String(text || '');
    const wasHtml = sourceFormat === 'html' || this.looksLikeHtml(raw);
    const cleaned = (wasHtml ? this.htmlToSourceText(raw) : raw).trim();
    const chunks =
      cleaned.length <= LessonsService.CHUNK_LIMIT
        ? 1
        : this.splitSourceIntoChunks(cleaned, LessonsService.CHUNK_LIMIT).length;
    return {
      wasHtml,
      rawLength: raw.length,
      cleanedLength: cleaned.length,
      chunks,
      completenessLimit: LessonsService.COMPLETENESS_LIMIT,
      // Past this the completeness pass no longer sees the tail, so nothing
      // down there is checked for having been dropped.
      completenessCapped: cleaned.length > LessonsService.COMPLETENESS_LIMIT,
      budgetMinutes: Math.round(generationBudgetMs(chunks) / 60000),
      // Enough to see whether a table survived the cleaning, without shipping
      // the whole thing back.
      preview: cleaned.slice(0, 4000),
      truncatedPreview: cleaned.length > 4000,
    };
  }

  private cleanSource(text: string, sourceFormat: 'text' | 'html'): string {
    const raw = String(text || '');
    return (sourceFormat === 'html' || this.looksLikeHtml(raw)
      ? this.htmlToSourceText(raw)
      : raw
    ).trim();
  }

  private countChunks(cleaned: string): number {
    return cleaned.length <= LessonsService.CHUNK_LIMIT
      ? 1
      : this.splitSourceIntoChunks(cleaned, LessonsService.CHUNK_LIMIT).length;
  }

  async canvasGenerate(
    text: string,
    token: string,
    onProgress?: LessonGenerationProgress,
    sourceFormat: 'text' | 'html' = 'text',
    /// Called with the lesson as it stands after each part. Every one of those
    /// parts cost real tokens, and until now a failure anywhere later threw all
    /// of them away — the whole lesson could be written and still arrive as
    /// nothing. Handing it over as it goes means a late failure costs the
    /// finishing passes, not the content.
    onPartial?: (canvas: NoteCanvas) => void,
  ): Promise<NoteCanvas> {
    await this.requireAdminToken(token);
    // Cleaned BEFORE anything else reads it, so the chunker measures the real
    // content and ensureCompleteness compares the draft against exactly what
    // the generator was given. Cleaning later would have those two disagree.
    const trimmed = this.cleanSource(text, sourceFormat);
    if (trimmed.length < 10) throw new BadRequestException('Text must be at least 10 characters');
    onProgress?.('provider', 'Connecting to your AI provider…');
    const provider = await this.resolveActiveCanvasProvider();
    // Hard overall budget for the WHOLE generation (all chunks, all split
    // retries combined) — generateChunkResilient's split-retry can otherwise
    // compound with the per-model retry loop inside generateWithProvider
    // (up to 3 models, each up to AI_NOTES_REQUEST_TIMEOUT_MS/4min) across up
    // to 3 split levels, so an adverse/flaky provider could keep this
    // running far longer than anyone would wait, looking exactly like
    // "stuck loading, never generating" instead of a clear failure.
    // Item 3 — chunk very long pastes so the AI's output limit never truncates the tail.
    const CHUNK_LIMIT = LessonsService.CHUNK_LIMIT;
    // Sized to the number of passes, not a flat six minutes — see
    // generationBudgetMs for why a flat one made long sources impossible.
    const deadline = Date.now() + generationBudgetMs(this.countChunks(trimmed));
    // Parts that every model failed on. Function-scoped because the finishing
    // message has to name them, and silently returning a lesson with a hole in
    // it would be worse than the failure it replaced.
    const skippedParts: number[] = [];
    let canvas: NoteCanvas;
    if (trimmed.length <= CHUNK_LIMIT) {
      onProgress?.('generate', `Writing your lesson with ${provider.providerLabel}…`);
      canvas = await this.generateChunkResilient(trimmed, provider, 0, onProgress, deadline, 'your lesson');
      onPartial?.(this.renumberSections(this.groupSectionFamilies(canvas)));
    } else {
      const chunks = this.splitSourceIntoChunks(trimmed, CHUNK_LIMIT);
      onProgress?.('plan',
        `Long source — ${chunks.length} parts, up to ${Math.round(generationBudgetMs(chunks.length) / 60000)} minutes in total.`);
      const canvases: NoteCanvas[] = [];
      for (let i = 0; i < chunks.length; i += 1) {
        if (Date.now() > deadline) {
          // Stop WRITING, don't fail the run. Throwing here discarded every
          // finished part over a clock the earlier parts had already spent, so
          // out of time now means the same as a part that could not be
          // written: record it, keep what exists, and finish properly.
          for (let rest = i; rest < chunks.length; rest += 1) skippedParts.push(rest + 1);
          onProgress?.('model',
            `Out of time with ${chunks.length - i} part${chunks.length - i === 1 ? '' : 's'} still to write — finishing with what is written…`);
          break;
        }
        onProgress?.('generate', `Writing part ${i + 1} of ${chunks.length}…`);
        try {
          canvases.push(await this.generateChunkResilient(chunks[i], provider, 0, onProgress, deadline, `part ${i + 1} of ${chunks.length}`));
        } catch (error) {
          // One bad part does not throw away the good ones.
          //
          // This used to abort the whole generation, so two parts that had been
          // written — and paid for — were lost to a third that stalled. Every
          // model has already been tried for this part by the time we get here,
          // so the honest move is to say which part is missing and write the
          // rest, not to spend the same tokens again from scratch.
          const why = error instanceof Error ? error.message : String(error);
          skippedParts.push(i + 1);
          onProgress?.('model',
            `Part ${i + 1} of ${chunks.length} could not be written (${why}) — carrying on with the other parts…`);
        }
        // Banked after every part, so three parts written and a fourth that
        // fails still leaves three parts' worth of work recoverable.
        if (canvases.length) {
          onPartial?.(this.renumberSections(this.groupSectionFamilies(this.mergeCanvases(canvases))));
        }
      }
      if (!canvases.length) {
        throw new ServiceUnavailableException(
          `None of the ${chunks.length} parts could be written. The AI provider did not respond — check the key and try again.`,
        );
      }
      canvas = this.mergeCanvases(canvases);
    }

    // Item 2 — completeness self-check: ask the model what it left out and append it (best effort).
    onPartial?.(this.renumberSections(this.groupSectionFamilies(canvas)));
    // Skipped outright when the clock is already gone, rather than announced
    // and then silently swallowed by its own catch — a log line for a pass
    // that cannot run is the kind of thing that makes a finished job look
    // stuck.
    const outOfTime = Date.now() > deadline;
    if (outOfTime) {
      onProgress?.('completeness', 'Out of time — skipping the final check for anything missed.');
    } else {
      onProgress?.('completeness', 'Checking your source for anything the lesson missed…');
    }
    const completed = outOfTime
      ? canvas
      : await this.ensureCompleteness(trimmed, canvas, provider, deadline, onProgress);
    // Always renumber last — guarantees flat "1., 2., 3." card numbers no matter
    // which path above produced the canvas, or whether the model followed the
    // numbering instruction exactly.
    onProgress?.('finalize', 'Grouping each topic into one card and numbering…');
    const finalCanvas = this.renumberSections(this.groupSectionFamilies(completed));
    onProgress?.('done',
      skippedParts.length
        ? `Lesson ready — but part${skippedParts.length === 1 ? '' : 's'} ${skippedParts.join(', ')} could not be written. Paste that section on its own to add it.`
        : 'Lesson ready!');
    return finalCanvas;
  }

  // Generates one chunk of source text, and — if the model's response came
  // back truncated (too dense for its output limit) — automatically splits
  // that SAME chunk in half and generates each half separately instead of
  // losing content, merging the results back together (grouped + numbered
  // later by the caller). Caps at 2 split levels (up to 4 pieces) AND at the
  // shared `deadline` (see canvasGenerate) so a genuinely broken/slow
  // provider can't loop — or simply take — far longer than anyone would
  // wait; once the deadline passes we give up with the real underlying
  // error instead of continuing to retry silently.
  private async generateChunkResilient(
    chunkText: string,
    provider: RuntimeCanvasProvider,
    depth = 0,
    onProgress?: LessonGenerationProgress,
    deadline = Infinity,
    label = '',
  ): Promise<NoteCanvas> {
    try {
      return await this.generateWithProvider(this.buildPrompt(chunkText), provider, deadline, onProgress, label);
    } catch (err) {
      if (
        !(err instanceof LessonJsonTruncatedError)
        || depth >= 2
        || chunkText.length < 800
        || Date.now() > deadline
      ) throw err;
      const half = Math.ceil(chunkText.length / 2);
      const pieces = this.splitSourceIntoChunks(chunkText, half);
      if (pieces.length < 2) throw err;
      onProgress?.('split', 'That part was too dense for one pass — splitting it into smaller pieces so nothing gets cut off…');
      const results: NoteCanvas[] = [];
      for (let i = 0; i < pieces.length; i += 1) {
        if (Date.now() > deadline) throw err; // give up cleanly rather than start another slow attempt
        onProgress?.('split', `Writing piece ${i + 1} of ${pieces.length}…`);
        results.push(await this.generateChunkResilient(pieces[i], provider, depth + 1, onProgress, deadline, `piece ${i + 1} of ${pieces.length}`));
      }
      return this.mergeCanvases(results);
    }
  }

  // Starts generation in the background and returns immediately with a job id
  // to poll — lets the admin UI show a running progress log instead of one
  // long blocking wait with no visibility. Job state lives in the DB, not an
  // in-memory Map: production runs multiple Node worker processes, and a
  // poll request can land on a different worker than the one that started
  // the job — an in-memory Map on one worker is invisible to the others,
  // which is exactly what caused "Generation job not found" for real jobs
  // that were still running just fine on a different worker.
  async startCanvasGenerate(
    text: string,
    token: string,
    sourceFormat: 'text' | 'html' = 'text',
  ): Promise<{ jobId: string }> {
    await this.requireAdminToken(token); // fail fast on bad auth/input before returning a job id
    const trimmed = this.cleanSource(text, sourceFormat);
    if (trimmed.length < 10) throw new BadRequestException('Text must be at least 10 characters');
    const chunkCount = this.countChunks(trimmed);

    await this.pruneOldGenerationJobs();
    const jobId = randomUUID();
    await this.db.execute(
      `INSERT INTO lesson_generation_jobs (id, status, stages_json) VALUES (?, 'running', '[]')`,
      [jobId],
    );

    const stages: Array<{ stage: string; message: string; at: number }> = [];
    let lastMilestoneAt = 0;
    const running = this.canvasGenerate(text, token, (stage, message) => {
      // The 'writing' stage ticks about once a second while a model streams,
      // so it REPLACES its own last line instead of appending. Appending would
      // leave hundreds of near-identical entries and grow stages_json for the
      // whole run; this keeps one live counter that updates in place.
      const now = Date.now();
      const last = stages[stages.length - 1];
      // Both live stages behave this way: 'thinking' counts up while a model
      // reasons before it writes a byte, 'writing' counts characters once it
      // starts. Each is a once-a-second line, so each replaces its own.
      if (LIVE_STAGES.has(stage) && last?.stage === stage) {
        // The live line is rewritten every second, so the character count and
        // the elapsed seconds on it move continuously. It is NOT appended:
        // a four-minute call would otherwise leave 240 near-identical rows,
        // and the whole log is re-serialised to the database on every tick.
        last.message = message;
        // A permanent trail every ten seconds, so the log still grows while a
        // long part is being written instead of looking frozen at one line.
        if (now - (lastMilestoneAt || last.at) >= 10_000 && stages.length < 400) {
          lastMilestoneAt = now;
          stages.push({ stage, message, at: now });
        }
      } else {
        if (LIVE_STAGES.has(stage)) lastMilestoneAt = now;
        stages.push({ stage, message, at: now });
      }
      // Best-effort progress write — a slow/failed write here should never
      // abort generation itself, only cost the client one stale poll.
      this.db.execute(
        `UPDATE lesson_generation_jobs SET stages_json = ? WHERE id = ?`,
        [JSON.stringify(stages), jobId],
      ).catch(() => {});
    }, sourceFormat, (partial) => {
      // Written as it goes, while the job is still 'running'. If anything after
      // this point fails — a stalled model, a restart, the wall clock — the
      // last banked draft is still sitting in the row and can be handed over
      // instead of discarded.
      this.db.execute(
        `UPDATE lesson_generation_jobs SET result_json = ? WHERE id = ?`,
        [JSON.stringify(partial), jobId],
      ).catch(() => {});
    });

    // One guarantee at the top, independent of every budget inside.
    //
    // Each fix so far bounds an INDIVIDUAL AI call — the per-request timeout,
    // the per-model budget, the stream's stall limit. None of them bounds the
    // job, so any hang they between them fail to catch left the row 'running'
    // for ever and the editor polling an answer that was never coming. This
    // cannot miss: whatever the cause, the job ends and says so.
    const hardStop = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(
          `Generation passed ${Math.round(jobHardLimitMs(chunkCount) / 60000)} minutes and was stopped. `
          + `The last thing it was doing: ${stages[stages.length - 1]?.message || 'connecting'}`,
        )),
        jobHardLimitMs(chunkCount),
      ),
    );

    void Promise.race([running, hardStop])
      .then((result) => this.db.execute(
        `UPDATE lesson_generation_jobs SET status = 'done', result_json = ? WHERE id = ?`,
        [JSON.stringify(result), jobId],
      ))
      .catch(async (err) => {
        const message = err instanceof Error ? err.message : String(err);
        // A banked draft outranks the failure. The tokens are spent either way;
        // handing back what was written beats making someone pay for it twice.
        const [rows] = await this.db.execute<RowDataPacket[]>(
          `SELECT result_json FROM lesson_generation_jobs WHERE id = ? LIMIT 1`,
          [jobId],
        ).catch(() => [[]] as unknown as [RowDataPacket[], unknown]);
        const banked = rows?.[0]?.result_json;
        await this.db.execute(
          banked
            ? `UPDATE lesson_generation_jobs SET status = 'done', partial = 1, error_text = ? WHERE id = ?`
            : `UPDATE lesson_generation_jobs SET status = 'error', error_text = ? WHERE id = ?`,
          [message, jobId],
        ).catch(() => {});
      });

    return { jobId };
  }

  async getCanvasGenerateJob(jobId: string, token: string): Promise<LessonGenerationJob> {
    await this.requireAdminToken(token);
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT status, partial, stages_json, result_json, error_text, UNIX_TIMESTAMP(created_at) * 1000 AS created_at
       FROM lesson_generation_jobs WHERE id = ? LIMIT 1`,
      [jobId],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException('Generation job not found — it may have expired.');

    // A job still marked 'running' long past any budget is not running at all.
    // The wall clock that would have failed it lives in the Node process, so a
    // restart — a deploy, a crash, the host recycling the app — takes the timer
    // and the in-flight promise with it and leaves this row saying 'running'
    // for ever, which the editor politely polls until someone gives up. The
    // row's own age is the only evidence that survives a restart.
    const startedAt = Number(row.created_at) || Date.now();
    const age = Date.now() - startedAt;
    if (row.status === 'running' && age > JOB_ABANDONED_MS) {
      const banked = row.result_json ? JSON.parse(row.result_json) : undefined;
      const message = banked
        ? 'Generation stopped responding — the server may have restarted. What had been written is below; the finishing passes did not run.'
        : 'Generation stopped responding — the server may have restarted. Nothing was saved; try again.';
      await this.db.execute(
        banked
          ? `UPDATE lesson_generation_jobs SET status = 'done', partial = 1, error_text = ? WHERE id = ?`
          : `UPDATE lesson_generation_jobs SET status = 'error', error_text = ? WHERE id = ?`,
        [message, jobId],
      ).catch(() => {});
      return {
        status: banked ? 'done' : 'error',
        partial: banked ? true : undefined,
        result: banked,
        stages: JSON.parse(row.stages_json || '[]'),
        error: message,
        createdAt: startedAt,
      };
    }

    return {
      status: row.status as LessonGenerationJob['status'],
      partial: Number(row.partial) === 1 ? true : undefined,
      stages: JSON.parse(row.stages_json || '[]'),
      result: row.result_json ? JSON.parse(row.result_json) : undefined,
      error: row.error_text || undefined,
      createdAt: Number(row.created_at),
    };
  }

  private async pruneOldGenerationJobs() {
    await this.db.execute(`DELETE FROM lesson_generation_jobs WHERE created_at < (NOW() - INTERVAL 30 MINUTE)`);
  }

  // Split long source text on paragraph boundaries so no chunk exceeds `limit` chars.
  private splitSourceIntoChunks(text: string, limit: number): string[] {
    const paras = text.split(/\n\s*\n/);
    const chunks: string[] = [];
    let cur = '';
    for (const p of paras) {
      if (cur && cur.length + p.length + 2 > limit) { chunks.push(cur); cur = ''; }
      cur = cur ? `${cur}\n\n${p}` : p;
      while (cur.length > limit * 1.5) { chunks.push(cur.slice(0, limit)); cur = cur.slice(limit); }
    }
    if (cur.trim()) chunks.push(cur);
    return chunks.length ? chunks : [text];
  }

  // Strips any leading number an admin or a prior generation pass put on a
  // heading ("1. ", "2.3 ", "1) ") so it can be freshly renumbered.
  private stripHeadingNumber(heading: string): string {
    return String(heading || '').replace(/^\s*\d+(?:\.\d+)*[.)]?\s*/, '').trim();
  }

  private normalizeTopicKey(heading: string): string {
    return this.stripHeadingNumber(heading).toLowerCase().replace(/[:\s]+$/, '').trim();
  }

  // "Medical management" and "Surgical management" are the SAME topic to a
  // student — they belong in one card with labelled sub-parts, not as cards
  // 15 and 17 with something unrelated in between. Order matters here: the
  // first match wins, so narrower families are listed before broader ones
  // ("differential diagnosis" before "diagnosis").
  // Order here is match PRIORITY (first regex that matches wins) — narrower
  // families go before broader ones they'd otherwise get swallowed by, e.g.
  // "Mechanism of action" (a drug's MOA) must match before the bare
  // "mechanism" in pathophysiology's pattern, or a lesson with both a
  // "Pathophysiology" and a "Mechanism of action" card would wrongly merge
  // disease mechanism and drug MOA into one card.
  private static readonly TOPIC_FAMILIES: Array<{ key: string; title: string; test: RegExp }> = [
    // 'definition' goes FIRST: a combined heading like "Definition &
    // Pathophysiology" contains both words, and without this it matched
    // 'pathophysiology' below (rank 5 in TOPIC_ORDER) instead of 'definition'
    // (rank 0), pushing the lesson's opening card to 3rd/4th place instead
    // of first. 'definition''s pattern is narrow enough it won't swallow
    // anything else the way a broad pattern could.
    { key: 'definition',          title: 'Definition',               test: /definition|\bdefined\b/ },
    { key: 'differential',        title: 'Differential diagnosis',   test: /differential|\bddx\b/ },
    { key: 'red-flags',           title: 'Red flags',                test: /red flag/ },
    { key: 'mechanism-of-action', title: 'Mechanism of action',      test: /mechanism of action|\bmoa\b/ },
    { key: 'risk-stratification', title: 'Risk stratification',      test: /risk (stratification|score|assessment)/ },
    { key: 'adverse-effects',     title: 'Side effects',             test: /adverse (effect|reaction|event)|side[- ]?effect/ },
    { key: 'contraindications',   title: 'Contraindications',        test: /contraindicat/ },
    { key: 'dosing',              title: 'Dosing',                   test: /\bdos(e|ing|age)\b/ },
    { key: 'follow-up',           title: 'Follow-up & monitoring',   test: /follow[- ]?up|monitoring/ },
    { key: 'management',          title: 'Management',               test: /manage|treat|therap/ },
    { key: 'investigations',      title: 'Investigations',           test: /investigat|work[- ]?up/ },
    { key: 'pathophysiology',     title: 'Pathophysiology',          test: /pathophysiolog|pathogenes|mechanism/ },
    { key: 'clinical-features',   title: 'Clinical features',        test: /clinical feature|symptom|\bsigns?\b|presentation/ },
    { key: 'complications',       title: 'Complications',            test: /complication/ },
    { key: 'aetiology',           title: 'Causes & risk factors',    test: /aetiolog|etiolog|\bcauses?\b|risk factor/ },
    { key: 'classification',      title: 'Classification',           test: /classification|staging|\bgrades?\b/ },
    { key: 'diagnosis',           title: 'Diagnosis',                test: /diagnos/ },
    { key: 'epidemiology',        title: 'Epidemiology',             test: /epidemiolog|incidence|prevalence/ },
    { key: 'prevention',          title: 'Prevention & screening',   test: /prevention|prophylax|screening/ },
    { key: 'prognosis',           title: 'Prognosis',                test: /prognos|outcome/ },
  ];

  // Standard clinical-teaching sequence, used to REORDER cards after
  // grouping — independent of TOPIC_FAMILIES' match-priority order above.
  // Anything not in this list (a real, unrecognized topic) is never forced
  // to the end — see reorderByCanonicalTopic, which interpolates it between
  // whichever recognized topics it originally sat next to.
  private static readonly TOPIC_ORDER: string[] = [
    'definition', 'epidemiology', 'aetiology', 'risk-stratification', 'classification',
    'pathophysiology', 'mechanism-of-action', 'clinical-features', 'red-flags',
    'differential', 'investigations', 'diagnosis', 'management', 'dosing',
    'adverse-effects', 'contraindications', 'complications', 'follow-up',
    'prognosis', 'prevention',
  ];

  private topicFamily(heading: string): { key: string; title: string } | null {
    const h = this.normalizeTopicKey(heading);
    if (!h) return null;
    return LessonsService.TOPIC_FAMILIES.find((f) => f.test.test(h)) || null;
  }

  // Sorts a list of bucket keys (in original first-appearance order) into
  // the standard teaching sequence. A key TOPIC_ORDER doesn't recognize
  // keeps its original neighbors: its rank is interpolated between the
  // nearest recognized key before it and after it (proportional to how far
  // it originally sat from each), so it stays sitting where it belongs
  // relative to the topics around it instead of being yanked elsewhere.
  private reorderByCanonicalTopic(keys: string[]): string[] {
    const known = keys.map((k) => {
      const idx = LessonsService.TOPIC_ORDER.indexOf(k);
      return idx === -1 ? null : idx;
    });

    const rank = new Array<number>(keys.length);
    for (let i = 0; i < keys.length; i += 1) {
      if (known[i] !== null) { rank[i] = known[i]!; continue; }
      let leftRank: number | null = null, leftDist = 0;
      for (let j = i - 1; j >= 0; j -= 1) { if (known[j] !== null) { leftRank = known[j]!; leftDist = i - j; break; } }
      let rightRank: number | null = null, rightDist = 0;
      for (let j = i + 1; j < keys.length; j += 1) { if (known[j] !== null) { rightRank = known[j]!; rightDist = j - i; break; } }
      if (leftRank !== null && rightRank !== null) {
        rank[i] = leftRank + (rightRank - leftRank) * (leftDist / (leftDist + rightDist));
      } else if (leftRank !== null) {
        rank[i] = leftRank + 0.5;
      } else if (rightRank !== null) {
        rank[i] = rightRank - 0.5;
      } else {
        rank[i] = 1000 + i; // no recognized topics anywhere — keep original order
      }
    }

    return keys
      .map((key, i) => ({ key, i, rank: rank[i] }))
      .sort((a, b) => a.rank - b.rank || a.i - b.i) // stable: ties keep original order
      .map((x) => x.key);
  }

  // A stray "Short notes" (or "Clinical pearls", "Key points", "Tips"…)
  // between two topics should be a box inside the card before it, not its
  // own numbered section breaking the run of topics.
  private static readonly ASIDE_PATTERNS: RegExp[] = [
    /^(short|extra|additional|side|other|general|misc)?\s*-?\s*notes?$/,
    /^miscellaneous$/,
    /^(clinical\s+)?pearls?$/,
    /^tips?(\s+(&|and)\s+tricks?)?$/,
    /^(key|quick|high[- ]?yield|important)\s+(facts?|points?)$/,
    /^(summary|revision)\s+points?$/,
    /^points?\s+to\s+remember$/,
    /^faqs?$/,
  ];

  private isAsideHeading(heading: string): boolean {
    const h = this.normalizeTopicKey(heading);
    if (!h) return false;
    return LessonsService.ASIDE_PATTERNS.some((re) => re.test(h));
  }

  // Merges an aside's callout/sticky_note/mnemonic into `target` (its bullets
  // are handled by the caller, since a lone bullet becomes a callout while
  // several become a labelled "**Note**:" group — two different call sites,
  // same tail fields).
  private mergeAsideFields(target: NoteSection, aside: NoteSection) {
    const append = (...items: string[]) => { target.bullets = [...(target.bullets || []), ...items.filter(Boolean)]; };
    if (aside.callout) { if (target.callout) append(aside.callout); else target.callout = aside.callout; }
    if (aside.sticky_note) { if (target.sticky_note) append(aside.sticky_note); else target.sticky_note = aside.sticky_note; }
    if (aside.mnemonic) { if (target.mnemonic) append(`**Mnemonic**: ${aside.mnemonic}`); else target.mnemonic = aside.mnemonic; }
  }

  private foldAsideInto(target: NoteSection, aside: NoteSection) {
    const bullets = (aside.bullets || []).filter(Boolean);
    if (!target.callout && bullets.length === 1) target.callout = bullets[0];
    else if (bullets.length) target.bullets = [...(target.bullets || []), '**Note**:', ...bullets];
    this.mergeAsideFields(target, aside);
  }

  // Flat, sequential numbering — "1. ", "2. ", "3. "… — applied in final card
  // order, never nested/decimal. Run this as the LAST step on any canvas
  // returned to the client, since even a single AI call can drift into
  // inventing its own "1.1" sub-numbering for long, structured content.
  private renumberSections(canvas: NoteCanvas): NoteCanvas {
    let n = 1;
    for (const page of canvas.pages) {
      for (const section of page.sections) {
        if (section.type === 'image' || section.type === 'note' || section.unnumbered || !section.heading) continue; // unnumbered
        section.heading = `${n}. ${this.stripHeadingNumber(section.heading)}`;
        n += 1;
      }
    }
    return canvas;
  }

  // Folds everything about one topic into a single card. The model (and a
  // multi-pass generation) happily emits "15. Medical management",
  // "16. Short notes", "17. Surgical management" — three numbered cards for
  // what a student reads as one topic plus an aside. This pass merges
  // same-topic text cards into one, labelling each sub-part with a parent
  // bullet so nothing about which-is-which is lost, drops asides into the
  // previous card's boxed note, and keeps a topic's table/flow cards (which
  // can't merge into bullets) sitting directly beside their own topic.
  // Content is only ever moved, never dropped.
  private groupSectionFamilies(canvas: NoteCanvas): NoteCanvas {
    const flat = canvas.pages.flatMap((p) => p.sections);
    const out: NoteSection[] = [];
    const anchorByFamily = new Map<string, number>();
    const labelledFamilies = new Set<string>();
    const append = (target: NoteSection, ...items: string[]) => {
      target.bullets = [...(target.bullets || []), ...items.filter(Boolean)];
    };
    // An aside that shows up before ANY real card yet exists has nothing to
    // attach to — instead of falling through and becoming its own numbered
    // card (the exact bug this whole pass exists to prevent), hold it here
    // and fold it forward onto the first real card once one is pushed.
    // Several leading asides in a row just keep merging into this same slot.
    let pendingAside: NoteSection | null = null;

    for (const section of flat) {
      const heading = this.stripHeadingNumber(section.heading || '');
      const isText = !section.type || section.type === 'text';

      if (isText && heading && this.isAsideHeading(heading)) {
        if (out.length) {
          this.foldAsideInto(out[out.length - 1], section);
        } else if (pendingAside) {
          this.foldAsideInto(pendingAside, section);
        } else {
          pendingAside = { ...section, heading: '' };
        }
        continue;
      }

      const family = this.topicFamily(heading);
      const familyKey = heading ? (family?.key || this.normalizeTopicKey(heading)) : '';
      // Look up an anchor for ANY section type now, not just text — a table
      // (or flow/branch) that comes FIRST must still be findable as the
      // anchor when a text section with the same topic arrives later (the
      // exact bug this fixes: a table card plus a same-titled text card
      // right after it, never merged, because only text sections used to
      // register as anchors at all).
      const anchorIndex = familyKey ? anchorByFamily.get(familyKey) : undefined;
      const target = anchorIndex !== undefined ? out[anchorIndex] : undefined;
      const targetIsText = target ? (!target.type || target.type === 'text') : false;

      if (target && isText && targetIsText) {
        const sameLabel = this.normalizeTopicKey(target.heading) === this.normalizeTopicKey(heading);
        // Different wording for the same topic ("Medical" vs "Surgical
        // management") becomes labelled sub-parts under the family name;
        // an identical heading is just more of the same card.
        if (!sameLabel && !labelledFamilies.has(familyKey)) {
          target.bullets = [`**${target.heading}**:`, ...(target.bullets || [])];
          target.heading = family?.title || target.heading;
          target.span = 'full';
          labelledFamilies.add(familyKey);
        }
        if (!sameLabel) append(target, `**${heading}**:`);
        append(target, ...(section.bullets || []));
        // A flow/table the AI embedded directly on this same section (rather
        // than as a standalone section) rides along into the merged card too.
        // Only the FIRST one wins — concatenating a second, different embedded
        // flow onto an existing one would splice two unrelated cause→effect
        // chains into a single nonsensical arrow sequence (the exact bug a
        // duplicate/overlapping AI addition produced). A duplicate addition is
        // dropped here rather than shown broken.
        if (section.embedded_flow?.length && !target.embedded_flow) {
          target.embedded_flow = section.embedded_flow;
          if (section.embedded_label) target.embedded_label = section.embedded_label;
        }
        if (section.embedded_table?.headers?.length && !target.embedded_table) {
          target.embedded_table = section.embedded_table;
          if (!target.embedded_flow && section.embedded_label) target.embedded_label = section.embedded_label;
        }
        this.mergeAsideFields(target, section);
        continue;
      }

      if (target && isText && !targetIsText) {
        // Text content for a topic that already has a table/flow/branch card
        // (e.g. "Hybrid lesions get two numbers…" for a FIGO classification
        // table) — fold it in as supplementary bullets on that same card
        // instead of becoming a second card with the identical heading.
        const sameLabel = this.normalizeTopicKey(target.heading) === this.normalizeTopicKey(heading);
        if (!sameLabel) append(target, `**${heading}**:`);
        append(target, ...(section.bullets || []));
        this.mergeAsideFields(target, section);
        continue;
      }

      const clone: NoteSection = { ...section, heading };
      // A table/flow/branch can't fold its rows/steps into an existing card's
      // bullets, so it stays its own card — but if a card for this SAME topic
      // already exists (whether text or another table/flow/branch), give it
      // that same family title instead of its own near-duplicate wording, AND
      // mark it unnumbered: only ONE numbered card per topic — a duplicate
      // stays adjacent to its topic but without competing for its own number.
      // Never relabel/unnumber a "note" box this way — it keeps its own
      // distinct heading and is already unnumbered via its own type.
      if (!isText && section.type !== 'note' && familyKey && anchorByFamily.has(familyKey) && family) {
        clone.heading = family.title;
        clone.unnumbered = true;
      }
      if (pendingAside && out.length === 0) {
        this.foldAsideInto(clone, pendingAside);
        pendingAside = null;
      }
      out.push(clone);
      if (section.type !== 'note' && familyKey) anchorByFamily.set(familyKey, out.length - 1);
    }

    // Extremely rare (the whole lesson was nothing but asides — no real
    // topic ever appeared): surface it as its own card rather than silently
    // dropping content that never found anywhere to fold into.
    if (pendingAside) out.push({ ...pendingAside, heading: this.stripHeadingNumber(pendingAside.heading || '') || 'Notes' });

    // Tables and flows can't fold into a bullet list, so instead keep them
    // adjacent to the topic they belong to (stable — a topic keeps the
    // position where it first appeared). Images are pinned to whatever card
    // they followed, since an image illustrates the card above it. "note"
    // boxes are unnumbered and get pinned the same way, next to whichever
    // real card they're most related to (see anchor resolution below).
    const isImage = (s: NoteSection) => s.type === 'image' || s.type === 'image-explained';
    const isNote = (s: NoteSection) => s.type === 'note';
    const indexOf = new Map<NoteSection, number>();
    out.forEach((s, i) => indexOf.set(s, i));

    const imagesAfter = new Map<number, NoteSection[]>();
    const noteSections: NoteSection[] = [];
    const reorderable: NoteSection[] = [];
    let lastCardIndex = -1;
    for (const section of out) {
      if (isImage(section)) {
        const bucket = imagesAfter.get(lastCardIndex) || [];
        bucket.push(section);
        imagesAfter.set(lastCardIndex, bucket);
      } else if (isNote(section)) {
        noteSections.push(section);
      } else {
        reorderable.push(section);
        lastCardIndex = indexOf.get(section)!;
      }
    }

    // Resolve each note's anchor against the FULL set of real cards (not just
    // ones seen before it in the source), since it may come from a later
    // completeness pass but relate to an early topic. Preference order: an
    // exact heading match for anchor_topic, then a family match on
    // anchor_topic, then a family match on the note's own heading, then
    // simply wherever it already sits.
    const notesAfter = new Map<number, NoteSection[]>();
    for (const note of noteSections) {
      const noteHeading = this.stripHeadingNumber(note.heading || '');
      const anchorTopicNorm = this.normalizeTopicKey(String(note.anchor_topic || ''));
      let anchor = anchorTopicNorm
        ? reorderable.find((s) => this.normalizeTopicKey(this.stripHeadingNumber(s.heading || '')) === anchorTopicNorm)
        : undefined;
      if (!anchor && anchorTopicNorm) {
        const anchorFamily = this.topicFamily(String(note.anchor_topic || ''));
        if (anchorFamily) anchor = reorderable.find((s) => this.topicFamily(this.stripHeadingNumber(s.heading || ''))?.key === anchorFamily.key);
      }
      if (!anchor && noteHeading) {
        const ownFamily = this.topicFamily(noteHeading);
        if (ownFamily) anchor = reorderable.find((s) => this.topicFamily(this.stripHeadingNumber(s.heading || ''))?.key === ownFamily.key);
      }
      const anchorIdx = anchor ? indexOf.get(anchor)! : (reorderable.length ? indexOf.get(reorderable[reorderable.length - 1])! : -1);
      const bucket = notesAfter.get(anchorIdx) || [];
      bucket.push({ ...note, heading: noteHeading });
      notesAfter.set(anchorIdx, bucket);
    }

    const order: string[] = [];
    const buckets = new Map<string, NoteSection[]>();
    for (const section of reorderable) {
      const heading = this.stripHeadingNumber(section.heading || '');
      const key = heading ? (this.topicFamily(heading)?.key || `__solo_${indexOf.get(section)}`) : `__solo_${indexOf.get(section)}`;
      if (!buckets.has(key)) { buckets.set(key, []); order.push(key); }
      buckets.get(key)!.push(section);
    }

    const canonicalOrder = this.reorderByCanonicalTopic(order);
    const grouped: NoteSection[] = [...(imagesAfter.get(-1) || []), ...(notesAfter.get(-1) || [])];
    for (const key of canonicalOrder) {
      for (const section of buckets.get(key)!) {
        grouped.push(section);
        grouped.push(...(imagesAfter.get(indexOf.get(section)!) || []));
        grouped.push(...(notesAfter.get(indexOf.get(section)!) || []));
      }
    }

    const first = canvas.pages[0];
    return this.splitIntoPages({
      title: first?.title || 'Lesson',
      subtitle: first?.subtitle || '',
      sections: grouped,
      summary_box: canvas.pages.map((p) => p.summary_box).filter(Boolean).pop() || '',
      key_points: Array.from(new Set(canvas.pages.flatMap((p) => p.key_points || []))),
      visual_style: canvas.pages.find((p) => p.visual_style)?.visual_style,
    });
  }

  // Merge several generated canvases into one. Each chunk (long source) or the
  // completeness pass (missing-content audit) is its own AI call that numbers
  // its own headings "1., 2., 3." from scratch and knows nothing of the others
  // — naively concatenating produced duplicate/decimal-looking numbering and
  // scattered content (e.g. a second "Investigations" section landing at the
  // very end instead of next to the first one). So: fold a new text section
  // into an EXISTING section on the same topic instead of duplicating it —
  // final renumbering happens once, at the end of canvasGenerate.
  private mergeCanvases(canvases: NoteCanvas[]): NoteCanvas {
    const mergedSections: NoteSection[] = [];
    const sectionIndexByTopic = new Map<string, number>();
    const allKeyPoints: string[] = [];
    let title = ''; let subtitle = ''; let summary = '';
    let visual: NoteResult['visual_style'];
    for (const c of canvases) {
      for (const page of c.pages) {
        if (!title && page.title) title = page.title;
        if (!subtitle && page.subtitle) subtitle = page.subtitle;
        if (page.summary_box) summary = page.summary_box;
        if (page.visual_style && !visual) visual = page.visual_style;
        allKeyPoints.push(...page.key_points);

        for (const section of page.sections) {
          const isTextSection = !section.type || section.type === 'text';
          const topicKey = isTextSection && section.heading ? this.normalizeTopicKey(section.heading) : '';
          const existingIndex = topicKey ? sectionIndexByTopic.get(topicKey) : undefined;

          if (existingIndex !== undefined) {
            const target = mergedSections[existingIndex];
            target.bullets = [...(target.bullets || []), ...(section.bullets || [])];
            if (!target.callout && section.callout) target.callout = section.callout;
            if (!target.sticky_note && section.sticky_note) target.sticky_note = section.sticky_note;
            if (!target.mnemonic && section.mnemonic) target.mnemonic = section.mnemonic;
            // First embedded flow/table wins — never splice two different ones
            // into one nonsensical chain (see groupSectionFamilies for why).
            if (section.embedded_flow?.length && !target.embedded_flow) {
              target.embedded_flow = section.embedded_flow;
              if (section.embedded_label) target.embedded_label = section.embedded_label;
            }
            if (section.embedded_table?.headers?.length && !target.embedded_table) {
              target.embedded_table = section.embedded_table;
              if (!target.embedded_flow && section.embedded_label) target.embedded_label = section.embedded_label;
            }
            continue;
          }

          const clone: NoteSection = { ...section, heading: this.stripHeadingNumber(section.heading || '') };
          mergedSections.push(clone);
          if (topicKey) sectionIndexByTopic.set(topicKey, mergedSections.length - 1);
        }
      }
    }

    const merged: NoteResult = {
      title: title || 'Lesson', subtitle, sections: mergedSections,
      summary_box: summary, key_points: Array.from(new Set(allKeyPoints)), visual_style: visual,
    };
    return this.splitIntoPages(merged);
  }

  // Ask the model to name anything from the source that the lesson left out, then append it.
  // Best effort: any failure just returns the original canvas — never breaks generation.
  private async ensureCompleteness(sourceText: string, canvas: NoteCanvas, provider: RuntimeCanvasProvider, deadline = Infinity, onProgress?: LessonGenerationProgress): Promise<NoteCanvas> {
    try {
      const covered = canvas.pages.flatMap((p) => p.sections).map((s) => {
        if (s.type === 'table') return `${s.heading}: ${(s.headers || []).join(' | ')} ${(s.rows || []).map((r) => r.join(' | ')).join(' ; ')}`;
        if (s.type === 'flow') return `${s.heading}: ${(s.steps || []).join(' → ')}`;
        return `${s.heading}: ${(s.bullets || []).join(' ')} ${s.callout} ${s.sticky_note} ${s.mnemonic}`;
      }).join('\n').slice(0, 14000);
      const missing = await this.generateWithProvider(this.buildCompletenessPrompt(sourceText, covered), provider, deadline, onProgress, 'completeness check');
      const missingSections = missing.pages.flatMap((p) => p.sections);
      if (!missingSections.length) return canvas;
      return this.mergeCanvases([canvas, missing]);
    } catch {
      return canvas;
    }
  }

  /// Rewrites ONE card from the lesson's own source, leaving the rest alone.
  ///
  /// Without this, a lesson that is 90% right costs a full six-minute
  /// regeneration — and the 90% that was fine comes back different too.
  async regenerateSection(
    noteId: number,
    heading: string,
    token: string,
  ): Promise<NoteCanvas> {
    await this.requireAdminToken(token);
    const wanted = String(heading || '').trim();
    if (!wanted) throw new BadRequestException('Which card should be rewritten?');

    const [rows] = await this.db.execute<RowDataPacket[]>(
      'SELECT raw_text, note_data FROM lessons WHERE id = ? LIMIT 1',
      [noteId],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException('Lesson not found');

    const source = String(row.raw_text || '').trim();
    if (source.length < 10) {
      throw new BadRequestException(
        'This lesson has no saved source text to rewrite the card from.',
      );
    }
    const parsed =
      typeof row.note_data === 'string' ? JSON.parse(row.note_data) : row.note_data;
    const canvas: NoteCanvas = {
      pages: Array.isArray(parsed?.pages) ? parsed.pages : [],
    };
    if (!canvas.pages.length) {
      throw new BadRequestException('This lesson has no cards to rewrite yet.');
    }

    const provider = await this.resolveActiveCanvasProvider();
    const target = this.normalizeTopicKey(this.stripHeadingNumber(wanted));
    const fresh = await this.generateWithProvider(
      this.buildSectionPrompt(source, wanted),
      provider,
      // One card, one pass — it should never sit through the full six-minute
      // budget a whole lesson gets.
      Date.now() + 2 * 60 * 1000,
    );
    const replacements = fresh.pages.flatMap((p) => p.sections);
    if (!replacements.length) {
      throw new ServiceUnavailableException(
        'The model returned nothing for that card. Try again.',
      );
    }

    // Swap in place, so the card keeps its position in the lesson instead of
    // being appended at the end.
    let swapped = false;
    for (const page of canvas.pages) {
      const next: typeof page.sections = [];
      for (const section of page.sections) {
        const key = this.normalizeTopicKey(this.stripHeadingNumber(section.heading || ''));
        if (key === target) {
          if (!swapped) {
            next.push(...replacements);
            swapped = true;
          }
          continue; // drop the old card (and any duplicate of it)
        }
        next.push(section);
      }
      page.sections = next;
    }
    if (!swapped) {
      throw new NotFoundException(`No card called "${wanted}" in this lesson.`);
    }

    // Same finishing passes the full generation ends with, so a rewritten card
    // is grouped and numbered exactly like every other one.
    return this.renumberSections(this.groupSectionFamilies(canvas));
  }

  private buildSectionPrompt(sourceText: string, heading: string): string {
    return [
      'You are a senior medical educator rewriting ONE card of an existing lesson.',
      `Rewrite ONLY the card titled "${heading}". Ignore every other topic in the source.`,
      'Return ONLY the JSON for that one card, in the same shape as a full lesson: {"title":"","subtitle":"","sections":[ ...one section... ]}.',
      'Reproduce EVERY fact from the source that belongs to this topic — leaving content out is the worst error you can make.',
      'Keep bullets SHORT, one idea each, with "→ " sub-bullets for lists, each starting with its key term in **bold** and a short reason in brackets.',
      'Highlighting is not optional: ==highlight== every diagnosis, key term, mechanism word and cut-off, and **bold** every drug, dose and lab value — inside table cells too.',
      'If the content is a comparison use {"type":"table"}; if it is a cause→effect chain use {"type":"flow"}; if it is one topic splitting into named sub-types use {"type":"branch"}.',
      'Sub-parts (medical/surgical, first/second line, step 1/2/3) stay INSIDE this one card as labelled parent bullets — never as extra cards.',
      'Do NOT put a number on the heading — the app numbers cards itself.',
      '',
      'SOURCE NOTES:',
      sourceText.slice(0, LessonsService.COMPLETENESS_LIMIT),
    ].join('\n');
  }

  private buildCompletenessPrompt(sourceText: string, coveredText: string): string {
    return [
      'You are auditing a study lesson for completeness against its SOURCE notes.',
      'Compare the SOURCE to what is ALREADY COVERED, and return ONLY the facts, details, examples or points from the SOURCE that are MISSING — formatted as new sections in the SAME JSON shape.',
      'Do NOT repeat anything already covered, under ANY heading. Before adding anything, check the WHOLE of ALREADY COVERED (every heading, not just the one you think it belongs under) — a mechanism, drug, or fact that already appears anywhere (e.g. under its own "Mechanism of action"/"Pathophysiology" card) must NOT be added again under "Management" or any other heading, even reworded. If it is already there in substance, skip it.',
      'Use the same style: short crisp bullets, "→ " sub-bullets for lists, tables for comparisons, flow for cause→effect.',
      'Highlighting is not optional: wrap every diagnosis, key term, mechanism word, and cut-off in ==highlights==, and every drug/dose/lab value in **bold** — including inside table cells, not just bullets. Be generous, not sparing.',
      'Headings: do NOT put any number on them (no "1.", no "1.1" — the app numbers cards itself).',
      '',
      '━━━ IF THE MISSING CONTENT BELONGS TO A TOPIC ALREADY COVERED LISTS (e.g. Investigations, Management, Pathophysiology) ━━━',
      '- Reuse that EXACT topic word as the heading, with the missing points as bullets, so it gets grouped into that same card.',
      '- If the missing content is a cause→effect chain or a comparison that genuinely doesn\'t exist ANYWHERE yet and can\'t be bullets, put it INSIDE that same section object as "embedded_flow" (an array of full-sentence steps) or "embedded_table" ({"headers":[...],"rows":[[...]]}), alongside "bullets" (which may be empty) — do NOT create a separate "flow"/"table" section for it. ALSO include "embedded_label": a short SPECIFIC label naming exactly what it is (e.g. "Ramipril mechanism", "Drug dose comparison") — never the bare generic word "Mechanism" or "Comparison", since the reader needs to know which one at a glance. Shape: {"heading":"<exact existing topic>","bullets":[],"embedded_flow":["step 1 as a full sentence","step 2","result"],"embedded_label":"<specific label>"}',
      '- Only ONE embedded_flow OR embedded_table per section — if you already added one for this heading, do not add a second; fold any further point into "bullets" as plain text instead.',
      '- A DRUG\'s mechanism of action is ALWAYS embedded this way on the topic that uses it (almost always "Management") — NEVER return it as its own standalone {"type":"flow","heading":"..."} section, no matter how many steps it has.',
      '',
      '━━━ IF THE MISSING CONTENT DOES NOT FIT ANY TOPIC ALREADY COVERED LISTS ━━━',
      '- Return it as {"type":"note","heading":"short label","bullets":["..."],"anchor_topic":"<the EXACT heading text, from ALREADY COVERED, of whichever existing topic this is most closely related to>"}.',
      '- Pick anchor_topic by real clinical relevance, not just keyword overlap — e.g. a specific drug\'s mechanism that isn\'t itself "Pathophysiology" of the disease should anchor to "Management" (since that\'s the topic that uses the drug), not be left unanchored.',
      '- This never gets its own card number — it is a small floating note placed beside its anchor topic.',
      '',
      '━━━ TABLES MUST BE REAL TABLES ━━━',
      '- A comparison (drug classes, staging, differentials, anything with rows/columns) must use "type":"table" (standalone) or "embedded_table" (sub-part) with real "headers"/"rows" arrays — {"headers":["Col1","Col2"],"rows":[["a","b"],["c","d"]]}. NEVER write a table out as prose or bullets ("Type: X, Location: Y, Relevance: Z" as one long bullet) — that is a formatting failure. Keep every column and every row from the source.',
      '- A numbered/lettered classification or staging scheme (Type 0, 1, 2…, Stage I/II/III) is ALWAYS a table, one row per type/stage — never a bullet listing several types crammed into one line.',
      '- EXCEPTION: if the missing content is simpler — one main topic splitting into a few named sub-types, each with just a short description and no other attribute — use {"type":"branch","root":"Main topic","branches":[{"label":"Sub-type","detail":"short description"}]} instead of a table.',
      '',
      'If nothing is missing, return exactly: {"title":"","subtitle":"","sections":[],"summary_box":"","key_points":[]}',
      '',
      'ALREADY COVERED:',
      coveredText,
      '',
      'SOURCE (find anything here that is not covered above):',
      sourceText.slice(0, LessonsService.COMPLETENESS_LIMIT),
      '',
      'Return ONLY this JSON: {"title":"","subtitle":"","sections":[{"heading":"...","bullets":["..."]},{"heading":"Management","bullets":[],"embedded_flow":["step 1","step 2"],"embedded_label":"specific label"},{"type":"note","heading":"...","bullets":["..."],"anchor_topic":"Management"}],"summary_box":"","key_points":[]}',
    ].join('\n');
  }

  // Ordered subject -> topic -> lesson: each level has its own rank inside its
  // parent (gap ranks, see common/utils/structure-order.ts), so a lesson always
  // sits inside its topic and moving a topic moves its lessons with it. The
  // readers still derive topic headings from where the topic changes; with this
  // order each topic is one run.
  // The lesson catalog (titles, course/topic names, flashcard counts) is the
  // same for every student, but it used to be read in full, joined to the
  // student's progress, on every launch, Notes and Flashcards load (Flashcards
  // once per engine). It is now read once per CANVAS_CATALOG_TTL_MS and shared;
  // each request only reads that student's own progress rows. Lesson-editor
  // writes below clear it at once; other changes (topic renames, flashcard
  // approvals) show within the TTL.
  private static readonly CANVAS_CATALOG_TTL_MS = 30_000;
  private readonly canvasCatalogCache = new Map<string, { rows: CanvasLessonRow[]; expiresAt: number; version?: number }>();
  private readonly canvasCatalogInflight = new Map<string, Promise<CanvasLessonRow[]>>();

  private forgetCanvasCatalog() {
    this.canvasCatalogCache.clear();
  }

  private async getCanvasStudentCatalog(engineKey: CanvasEngineKey): Promise<CanvasLessonRow[]> {
    // Kept until the catalogue version changes (any lesson / flashcard /
    // course save raises it), not just 30 s: the website's lesson list rebuilt
    // this ~9,000-row read twice a minute (OPTIMIZE 10 step 6).
    const version = await getContentVersion(this.db);
    const cached = this.canvasCatalogCache.get(engineKey);
    if (cached && cached.version === version) return cached.rows;
    const running = this.canvasCatalogInflight.get(engineKey);
    if (running) return running;
    const task = this.db.execute<CanvasLessonRow[]>(`
      SELECT ${this.canvasLessonSelect(false)},
             (SELECT COUNT(*) FROM lesson_flashcards lf WHERE lf.lesson_id = l.id AND lf.status = 'approved') AS approved_flashcard_count
      FROM lessons l
      LEFT JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      LEFT JOIN subtopics s ON s.id = l.subtopic_id
      WHERE l.is_public = 1 AND (l.note_data IS NOT NULL OR l.pdf_url IS NOT NULL) AND l.status = 'active' AND l.engine_key = ?
      ORDER BY c.course_title ASC, t.sort_order ASC, t.id ASC, s.sort_order ASC, s.id ASC, l.sort_order ASC, l.id ASC`, [engineKey])
      .then(([rows]) => {
        this.canvasCatalogCache.set(engineKey, { rows, expiresAt: Date.now() + LessonsService.CANVAS_CATALOG_TTL_MS, version });
        return rows;
      })
      .finally(() => this.canvasCatalogInflight.delete(engineKey));
    this.canvasCatalogInflight.set(engineKey, task);
    return task;
  }

  async canvasStudentList(token: string, engineKey: CanvasEngineKey = 'gemini', appClient?: string) {
    const student = await this.requireStudentToken(token);
    const accessProfile = await this.getCanvasAccessProfile(student.id, appClient);
    const catalog = await this.getCanvasStudentCatalog(engineKey);
    // Finished lessons from the student's bitmap (10.15: 1 row by primary key).
    const done = await finishedLessons(this.db, student.id);
    return catalog.map((row) => {
      const finished = done.has(Number(row.id));
      // A copy per request: the shared catalog rows are never changed.
      const merged = {
        ...row,
        lesson_progress_status: finished ? 'completed' : null,
        lesson_progress_percent: finished ? 100 : null,
        lesson_completed_at: null,
      } as CanvasLessonRow;
      return this.mapCanvasStudentNote(merged, accessProfile, false);
    });
  }

  /**
   * Free lessons and their flashcards for the public sample files (OPTIMIZE
   * 10.21): built once per content version, then served as files — opening a
   * free lesson on the website costs no database work. Premium lessons are
   * never in here (the website just says "+ more in the app", no counting).
   */
  async freeSamples() {
    const [rows] = await this.db.execute<CanvasLessonRow[]>(`
      SELECT ${this.canvasLessonSelect(true)},
             NULL AS lesson_progress_status, NULL AS lesson_progress_percent, NULL AS lesson_completed_at,
             (SELECT COUNT(*) FROM lesson_flashcards lf WHERE lf.lesson_id = l.id AND lf.status = 'approved') AS approved_flashcard_count
        FROM lessons l
        LEFT JOIN courses c ON c.id = l.course_id
        LEFT JOIN topics t ON t.id = l.topic_id
        LEFT JOIN subtopics s ON s.id = l.subtopic_id
       WHERE l.is_free = 1 AND l.is_public = 1 AND l.status = 'active' AND l.engine_key = 'gemini'
         AND (l.note_data IS NOT NULL OR l.pdf_url IS NOT NULL)
       ORDER BY c.course_title ASC, t.sort_order ASC, t.id ASC, s.sort_order ASC, s.id ASC, l.sort_order ASC, l.id ASC`);
    const profile: CanvasAccessProfile = {
      hasAnyPaidLessonAccess: false, hasNotesCanvas: false, hasFullAccess: false,
      courseIds: new Set(), lessonIds: new Set(), appOnlyBlocked: false,
    };
    const lessons = rows.map((row) => {
      const full: any = this.mapCanvasStudentNote(row, profile, true);
      // The original pasted text is only needed when there is no canvas.
      if (full.noteData) full.rawText = null;
      // 10.156: list entries carry no video at all; the lesson itself has the id.
      const { noteData: _n, rawText: _r, videoUrl: _v, videoKey: _k, ...item } = full;
      return { item, full };
    });
    const decks: Array<{ lessonId: number; flashcards: unknown[] }> = [];
    for (const lesson of lessons) {
      if (Number(lesson.item.approvedFlashcardCount) > 0) {
        decks.push({ lessonId: Number(lesson.item.id), flashcards: await this.findApprovedFlashcardsForLesson(Number(lesson.item.id)) });
      }
    }
    return { lessons, decks };
  }

  async canvasStudentFindNote(id: number, token: string, engineKey: CanvasEngineKey = 'gemini', appClient?: string, videoKeyHeader?: string) {
    const student = await this.requireStudentToken(token);
    const accessProfile = await this.getCanvasAccessProfile(student.id, appClient);
    if (isMobileAppClient(appClient)) return this.appLessonOpen(id, engineKey, accessProfile, readsVideoKey(videoKeyHeader));
    // Finished or not from the student's bitmap (10.15), with the lesson row.
    const [rows] = await this.db.execute<CanvasLessonRow[]>(`
      SELECT ${this.canvasLessonSelect(true)},
             IF(ss.lessons_done IS NOT NULL AND LENGTH(ss.lessons_done) > l.id DIV 8
                AND (ORD(SUBSTRING(ss.lessons_done, l.id DIV 8 + 1, 1)) & (1 << (l.id % 8))) <> 0, 'completed', NULL) AS lesson_progress_status,
             NULL AS lesson_progress_percent, NULL AS lesson_completed_at,
             (SELECT COUNT(*) FROM lesson_flashcards lf WHERE lf.lesson_id = l.id AND lf.status = 'approved') AS approved_flashcard_count
      FROM lessons l
      LEFT JOIN student_study_summary ss ON ss.user_id = ?
      LEFT JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      LEFT JOIN subtopics s ON s.id = l.subtopic_id
      WHERE l.id = ? AND l.is_public = 1 AND l.status = 'active' AND l.engine_key = ?`, [student.id, id, engineKey]);
    if (!rows.length) {
      // PDF-only lesson fallback
      const [lr] = await this.db.execute<RowDataPacket[]>(
        `SELECT id, lesson_title, pdf_url, is_free, status, course_id FROM lessons WHERE id = ? LIMIT 1`, [id]);
      const lesson = lr[0];
      if (lesson && lesson.pdf_url && lesson.status === 'active') {
        const canAccess = this.canAccessCanvasLesson({ courseId: lesson.course_id, isFree: lesson.is_free, id: lesson.id }, accessProfile);
        const appOnly = !canAccess && Number(lesson.is_free) !== 1 && accessProfile.appOnlyBlocked;
        return {
          lessonType: 'pdf', lessonId: id, lessonTitle: lesson.lesson_title || '',
          pdfUrl: canAccess ? String(lesson.pdf_url) : '',
          accessLocked: !canAccess,
          appOnly,
          lockReason: canAccess ? '' : appOnly ? 'This lesson is only available in the Xyndrome mobile app.' : 'Your subscription does not include this premium lesson.',
        };
      }
      throw new NotFoundException('Lesson not found');
    }
    const mapped = this.mapCanvasStudentNote(rows[0], accessProfile, true);
    // 10.32: the app gets the website's lesson as it is (tables, long text and
    // sections unchanged — the app fits tables itself). Only leftover ** / ==
    // markers in fields the app draws as plain text are removed.
    return isMobileAppClient(appClient) && mapped.noteData
      ? { ...mapped, noteData: compactForPhone(scrubPlainTextFieldsForPhone(mapped.noteData)) }
      : mapped;
  }

  /**
   * Opening a lesson in the phone app (OPTIMIZE 10 step 5): only what the
   * lesson screen draws — title, the lesson body (noteData), PDF / video links
   * and the lock. One row by primary key, only those columns, no joins: the
   * app already has the course / subject / topic names, progress and
   * flashcard counts from the catalogue and its progress. The original pasted
   * source text (raw_text, ~40% of the old reply) is not sent; the app never
   * used it. The website keeps the full reply.
   */
  private async appLessonOpen(id: number, engineKey: CanvasEngineKey, accessProfile: CanvasAccessProfile, videoKey = false) {
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT id, lesson_title, is_free, course_id, video_url, pdf_url, note_data
         FROM lessons
        WHERE id = ? AND is_public = 1 AND status = 'active' AND engine_key = ?
        LIMIT 1`,
      [id, engineKey],
    );
    const row = rows[0];
    if (!row || (!row.note_data && !row.pdf_url)) throw new NotFoundException('Lesson not found');
    const isFree = Number(row.is_free) === 1;
    const canAccess = this.canAccessCanvasLesson({ courseId: row.course_id, isFree: row.is_free, id: Number(row.id) }, accessProfile);
    const hasStudyMode = accessProfile.hasAnyPaidLessonAccess || isFree;
    let noteData: unknown = null;
    if (canAccess && row.note_data) {
      try { noteData = JSON.parse(String(row.note_data)); } catch { noteData = null; }
      if (noteData) noteData = compactForPhone(scrubPlainTextFieldsForPhone(noteData)); // 10.32 no reshape · 10.34 compact
    }
    // Only what the lesson screen reads; empty fields and lock messages for an
    // open lesson are left out.
    const reply: Record<string, unknown> = {
      id: Number(row.id),
      lessonTitle: String(row.lesson_title || ''),
      isFree,
      accessLocked: !canAccess,
    };
    if (noteData) reply.noteData = noteData;
    if (canAccess && row.pdf_url) reply.pdfUrl = String(row.pdf_url);
    // 10.156: the YouTube id only, never a ready-to-paste link.
    // 10.157: mirrored as videoKey for builds that send X-Video-Key: 1.
    if (canAccess && row.video_url) {
      const v = studentVideoFields(row.video_url, videoKey);
      if (v.videoKey) reply.videoKey = v.videoKey; else reply.videoUrl = v.videoUrl;
    }
    if (!canAccess) {
      reply.lockReason = hasStudyMode ? 'Your package only unlocks selected course or lesson content.' : 'Upgrade to access this feature';
      reply.upgradeLabel = hasStudyMode ? 'Not included in your course package' : 'Available in Standard plan';
    }
    return reply;
  }

  async canvasStudentFlashcards(id: number, token: string, engineKey: CanvasEngineKey = 'gemini', appClient?: string) {
    const student = await this.requireStudentToken(token);
    const accessProfile = await this.getCanvasAccessProfile(student.id, appClient);
    const [rows] = await this.db.execute<CanvasLessonRow[]>(
      `SELECT l.id, l.course_id, l.is_free, l.engine_key, l.status, l.is_public
       FROM lessons l WHERE l.id = ? AND l.is_public = 1 AND l.status = 'active' AND l.engine_key = ?`, [id, engineKey]);
    if (!rows.length) throw new NotFoundException('Lesson not found');
    const canAccess = this.canAccessCanvasLesson({ courseId: rows[0].course_id, isFree: rows[0].is_free, id: rows[0].id }, accessProfile);
    return { flashcards: canAccess ? await this.findApprovedFlashcardsForLesson(id) : [] };
  }

  async getCourses(token: string) {
    await this.requireAdminToken(token);
    const [rows] = await this.db.execute<RowDataPacket[]>("SELECT id, course_title AS name FROM courses WHERE status = 'active' ORDER BY course_title ASC");
    return rows;
  }

  async getTopics(courseId: number | undefined, token: string) {
    await this.requireAdminToken(token);
    const [rows] = await this.db.execute<RowDataPacket[]>(
      courseId ? "SELECT id, topic_name AS name FROM topics WHERE course_id = ? AND status = 'active' ORDER BY sort_order ASC, id ASC"
               : "SELECT id, topic_name AS name FROM topics WHERE status = 'active' ORDER BY sort_order ASC, id ASC",
      courseId ? [courseId] : [],
    );
    return rows;
  }

  async getSubtopics(topicId: number | undefined, token: string) {
    await this.requireAdminToken(token);
    const [rows] = await this.db.execute<RowDataPacket[]>(
      topicId ? "SELECT id, subtopic_name AS name FROM subtopics WHERE topic_id = ? AND status = 'active' ORDER BY sort_order ASC, id ASC"
              : "SELECT id, subtopic_name AS name FROM subtopics WHERE status = 'active' ORDER BY sort_order ASC, id ASC",
      topicId ? [topicId] : [],
    );
    return rows;
  }

  // Only used as a fallback when a caller sends courseId with no topicId (subject)
  // at all — normal saves always include a subject, since it's a required field.
  // Subtopic ("Topic") is intentionally left for the caller to set or leave null;
  // this never auto-creates one, avoiding the unique_topic_subtopic race that used
  // to throw a raw 500 when two saves for the same course landed concurrently.
  private async ensureDefaultLessonHierarchy(courseId: number, connection: PoolConnection) {
    const [tr] = await connection.execute<RowDataPacket[]>(`SELECT id FROM topics WHERE course_id = ? AND topic_name = 'General lessons' LIMIT 1`, [courseId]);
    let topicId = tr[0]?.id ? Number(tr[0].id) : 0;
    if (!topicId) {
      const [r] = await connection.execute<ResultSetHeader>(
        `INSERT INTO topics (course_id, topic_name, topic_description, status, sort_order)
         SELECT ?, 'General lessons', 'Auto-created bucket for course-level lessons.', 'active', COALESCE(MAX(sort_order), 0) + ${RANK_GAP}
         FROM topics WHERE course_id = ?`, [courseId, courseId]);
      topicId = r.insertId;
      // A new subject on the course (same transaction as the lesson move).
      await bumpCounts(connection, 'courses', 'subject_count', [[courseId, 1]]);
    }
    return { topicId };
  }

  private async findCanvasLessonRow(id: number) {
    const [rows] = await this.db.execute<CanvasLessonRow[]>(`
      SELECT l.id, l.lesson_title, l.note_data, l.raw_text, c.course_title, t.topic_name, s.subtopic_name
      FROM lessons l
      LEFT JOIN courses c ON c.id = l.course_id
      LEFT JOIN topics t ON t.id = l.topic_id
      LEFT JOIN subtopics s ON s.id = l.subtopic_id
      WHERE l.id = ? AND l.is_public = 1 LIMIT 1`, [id]);
    if (!rows[0]) throw new NotFoundException('Lesson not found');
    return rows[0];
  }

  private async findFlashcardRowsForLesson(lessonId: number) {
    const [rows] = await this.db.execute<CanvasFlashcardRow[]>(
      `SELECT id, lesson_id, question, answer, source_hint, image_url, image_fit, status, sort_order, generated_by, reviewed_by, created_at, updated_at
       FROM lesson_flashcards WHERE lesson_id = ? ORDER BY status='approved' DESC, sort_order ASC, id ASC`, [lessonId]);
    return rows;
  }

  private async findFlashcardsForLesson(lessonId: number) {
    return (await this.findFlashcardRowsForLesson(lessonId)).map(r => this.mapFlashcard(r));
  }

  private async findApprovedFlashcardsForLesson(lessonId: number) {
    const [rows] = await this.db.execute<CanvasFlashcardRow[]>(
      `SELECT id, lesson_id, question, answer, source_hint, NULL AS image_url, 'contain' AS image_fit, status, sort_order, generated_by, reviewed_by, created_at, updated_at
       FROM lesson_flashcards WHERE lesson_id = ? AND status = 'approved' ORDER BY sort_order ASC, id ASC`, [lessonId]);
    return rows.map(r => this.mapFlashcard(r));
  }

  private async findFlashcardById(cardId: number, lessonId: number) {
    const [rows] = await this.db.execute<CanvasFlashcardRow[]>(
      `SELECT id, lesson_id, question, answer, source_hint, image_url, image_fit, status, sort_order, generated_by, reviewed_by, created_at, updated_at
       FROM lesson_flashcards WHERE id = ? AND lesson_id = ? LIMIT 1`, [cardId, lessonId]);
    if (!rows[0]) throw new NotFoundException('Flashcard not found');
    return this.mapFlashcard(rows[0]);
  }

  private async getNextFlashcardSortOrder(lessonId: number) {
    const [rows] = await this.db.execute<RowDataPacket[]>('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM lesson_flashcards WHERE lesson_id = ?', [lessonId]);
    return Number(rows[0]?.next_order || 1);
  }

  private async insertGeneratedFlashcards(lessonId: number, rows: LessonFlashcardDraft[]) {
    let sortOrder = await this.getNextFlashcardSortOrder(lessonId);
    for (const row of rows) {
      await this.db.execute(
        `INSERT INTO lesson_flashcards (note_id, lesson_id, question, answer, source_hint, status, sort_order, generated_by) VALUES (?, ?, ?, ?, ?, 'draft', ?, 'ai')`,
        [lessonId, lessonId, row.question, row.answer, row.sourceHint || null, sortOrder],
      );
      sortOrder += 1;
    }
  }

  private mapFlashcard(row: CanvasFlashcardRow) {
    const imageUrls = this.parseFlashcardImageUrls(row.image_url);
    return {
      id: row.id, lessonId: row.lesson_id, noteId: row.lesson_id,
      question: row.question, answer: row.answer, sourceHint: row.source_hint || '',
      imageUrl: imageUrls[0] || '', imageUrls,
      imageFit: this.normalizeFlashcardImageFit(row.image_fit || 'contain'),
      status: row.status, sortOrder: Number(row.sort_order || 0),
      generatedBy: row.generated_by || 'ai', reviewedBy: row.reviewed_by ?? null,
      createdAt: row.created_at, updatedAt: row.updated_at,
    };
  }

  private deserializeCanvas(row: CanvasLessonRow) {
    let noteData: unknown = null;
    try { noteData = row.note_data ? JSON.parse(row.note_data) : null; } catch { noteData = null; }
    return {
      id: row.id, title: row.lesson_title, lessonTitle: row.lesson_title,
      rawText: row.raw_text, noteData, engineKey: row.engine_key || 'gemini',
      courseId: row.course_id ?? null, topicId: row.topic_id ?? null, subtopicId: row.subtopic_id ?? null,
      sortOrder: Number(row.sort_order ?? 0),
      lessonId: row.id, videoUrl: row.video_url || '', pdfUrl: row.pdf_url || '',
      videoAppOnly: Number(row.video_app_only) === 1,
      isFree: Number(row.is_free) === 1,
      status: row.status ?? 'active', isPublic: Number(row.is_public) === 1,
      courseTitle: row.course_title ?? null, examType: row.exam_type ?? null,
      topicName: row.topic_name ?? null, subtopicName: row.subtopic_name ?? null,
      lessonPdfUrl: row.pdf_url || '',
      lessonProgressStatus: row.lesson_progress_status || 'not_started',
      lessonProgressPercent: Number(row.lesson_progress_percent || 0),
      lessonCompletedAt: row.lesson_completed_at || null,
      lessonCompleted: row.lesson_progress_status === 'completed',
      approvedFlashcardCount: Math.max(0, Number(row.approved_flashcard_count || 0)),
      createdAt: row.created_at, updatedAt: row.updated_at,
    };
  }

  private mapCanvasStudentNote(row: CanvasLessonRow, accessProfile: CanvasAccessProfile, includeNoteData: boolean) {
    const note = this.deserializeCanvas(row);
    const canAccess = this.canAccessCanvasLesson({ courseId: row.course_id, isFree: row.is_free, id: row.id }, accessProfile);
    const appOnly = !canAccess && !note.isFree && accessProfile.appOnlyBlocked;
    const hasStudyMode = accessProfile.hasAnyPaidLessonAccess || note.isFree;
    // What the LIST draws a padlock for: the student's plan doesn't cover it.
    // A paid student on the website still can't open premium lessons (app-only,
    // `canAccess`/`accessLocked` stay as they were), but showing them a lock
    // after they've paid reads as "my payment didn't work".
    const planCovers = this.canAccessCanvasLesson(
      { courseId: row.course_id, isFree: row.is_free, id: row.id },
      { ...accessProfile, appOnlyBlocked: false },
    );
    return {
      ...note,
      cardCount: note.approvedFlashcardCount,
      canAccess, accessLocked: !canAccess,
      // 10.156: only for a lesson the student can open, and the YouTube id only.
      // 10.157: the website (shipped with this server) gets it mirrored as videoKey.
      // 10.158: "Video only in the app" ticked = the website gets nothing about
      // the video (no link, id or key), free lesson or not.
      ...(canAccess && !note.videoAppOnly ? studentVideoFields(note.videoUrl, true) : { videoUrl: '' }),
      showLock: !planCovers,
      appOnly,
      upgradeLabel: appOnly ? 'Open in the app' : hasStudyMode ? 'Not included in your course package' : 'Available in Standard plan',
      lockReason: !canAccess
        ? (appOnly ? 'This lesson is only available in the Xyndrome mobile app.' : hasStudyMode ? 'Your package only unlocks selected course or lesson content.' : 'Upgrade to access this feature')
        : '',
      noteData: includeNoteData && canAccess ? note.noteData : null,
    };
  }

  private async getCanvasAccessProfile(userId: number, appClient?: string): Promise<CanvasAccessProfile> {
    // From this request's signed token when present (no SQL), else the database.
    const rows = await getScopeRows<AccessScopeRow>(this.db, userId);
    const appOnlyBlocked = this.isAppOnlyBlocked(appClient);
    const profile: CanvasAccessProfile = { hasAnyPaidLessonAccess: rows.length > 0, hasNotesCanvas: rows.length > 0, hasFullAccess: false, courseIds: new Set(), lessonIds: new Set(), appOnlyBlocked };
    for (const row of rows) {
      const courseIds = this.parseIdList(row.course_ids_json);
      const lessonIds = this.parseIdList(row.lesson_ids_json);
      const scope = this.resolveEffectiveAccessScope(row, courseIds, lessonIds);
      if (scope === 'all' && !courseIds.length && !lessonIds.length) { profile.hasFullAccess = true; }
      else if (scope === 'courses') { courseIds.forEach(id => profile.courseIds.add(id)); }
      else if (scope === 'lessons') { lessonIds.forEach(id => profile.lessonIds.add(id)); }
    }
    return profile;
  }

  private canAccessCanvasLesson(lesson: { courseId: number | null; isFree: number; id: number }, profile: CanvasAccessProfile) {
    if (Number(lesson.isFree) === 1) return true;
    // App-only gate applies regardless of subscription — checked before scope.
    if (profile.appOnlyBlocked) return false;
    if (!profile.hasAnyPaidLessonAccess) return false;
    if (profile.hasFullAccess) return true;
    if (lesson.courseId && profile.courseIds.has(Number(lesson.courseId))) return true;
    if (profile.lessonIds.has(Number(lesson.id))) return true;
    return false;
  }

  // \u2500\u2500 AI generation \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  private async resolveActiveCanvasProvider(): Promise<RuntimeCanvasProvider> {
    type ProviderRow = RowDataPacket & { provider_key: string; provider_label: string | null; api_key_encrypted: string | null; base_url: string | null; model: string | null };
    let rows: ProviderRow[];
    try {
      [rows] = await this.db.execute<ProviderRow[]>(
        `SELECT provider_key, provider_label, api_key_encrypted, base_url, model FROM ai_provider_configs WHERE status = 'active' AND api_key_encrypted IS NOT NULL AND api_key_encrypted <> '' ORDER BY is_active DESC, updated_at DESC, id DESC LIMIT 1`
      );
    } catch (error) {
      // Surface DB-level failures (e.g. schema drift) as a clean 503 instead of a
      // raw, unhandled 500 — this query has no upstream error handling otherwise.
      const message = error instanceof Error ? error.message : String(error);
      throw new ServiceUnavailableException(`Could not look up the AI provider configuration: ${message}`);
    }
    const row = rows[0];
    if (row) {
      const rawKey = String(row.provider_key || '').trim().toLowerCase();
      if (!isAiProviderKey(rawKey)) throw new ServiceUnavailableException('The active AI provider is invalid.');
      return { providerKey: rawKey, providerLabel: String(row.provider_label || '').trim() || AI_PROVIDER_LABELS[rawKey], apiKey: this.safeDecryptSecret(String(row.api_key_encrypted || '')), model: String(row.model || '').trim() || getDefaultModelForProvider(rawKey), baseUrl: normalizeAiProviderBaseUrl(rawKey, row.base_url) };
    }
    const envKey = String(this.config.get<string>('OPENROUTER_API_KEY') || '').trim();
    if (envKey) return { providerKey: 'openrouter', providerLabel: 'OpenRouter (.env fallback)', apiKey: envKey, model: String(this.config.get<string>('OPENROUTER_MODEL') || getDefaultModelForProvider('openrouter')).trim(), baseUrl: getDefaultBaseUrlForProvider('openrouter') };
    throw new ServiceUnavailableException('No active AI provider configured. Go to Admin \u2192 Settings \u2192 AI.');
  }

  private safeDecryptSecret(value: string) {
    try {
      const key = String(this.config.get<string>('SETTINGS_ENCRYPTION_KEY') || '').trim() || 'lms-dev-settings-key-change-me';
      return decryptSecret(value, key);
    } catch { return ''; }
  }

  private async generateWithProvider(
    prompt: string,
    provider: RuntimeCanvasProvider,
    deadline = Infinity,
    onProgress?: LessonGenerationProgress,
    label = '',
  ): Promise<NoteCanvas> {
    if (!provider.apiKey) throw new ServiceUnavailableException(`No API key for ${provider.providerLabel}.`);
    if (provider.providerKey === 'gemini') return this.generateWithGeminiProvider(prompt, provider, deadline, onProgress, label);
    return this.generateWithChatProvider(prompt, provider, deadline, onProgress, label);
  }

  /// How long one request may take without overrunning the whole generation's
  /// budget. The per-request timeout alone is not enough: the model loop runs
  /// several candidates in sequence, so four models at four minutes each can
  /// spend sixteen minutes inside one chunk while the deadline — checked only
  /// BETWEEN chunks — never gets a look in. That is what left the UI sitting
  /// on "Writing part 1 of 2…" long past the six minutes it promises.
  private requestBudget(deadline: number): number {
    const left = deadline - Date.now();
    return Math.max(0, Math.min(AI_NOTES_REQUEST_TIMEOUT_MS, left));
  }

  // Cleans code-fence wrapping and parses the model's JSON response. A parse
  // failure here almost always means the output was cut off mid-JSON by the
  // token limit \u2014 surfaced as a distinct error type so callers can react by
  // splitting the source and retrying smaller, instead of just failing.
  private parseCanvasJson(raw: string): NoteCanvas {
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      throw new LessonJsonTruncatedError(err instanceof Error ? err.message : String(err));
    }
    return this.splitIntoPages(this.validate(parsed));
  }

  private async generateWithGeminiProvider(
    prompt: string,
    provider: RuntimeCanvasProvider,
    deadline = Infinity,
    onProgress?: LessonGenerationProgress,
    label = '',
  ): Promise<NoteCanvas> {
    // Said before each attempt, not just once at the start: this loop can run
    // several models back to back, and with one message for the whole thing a
    // caller has no way to tell a model still thinking from one that has
    // already failed over twice.
    const where = label ? `${label} — ` : '';
    const modelCandidates = Array.from(new Set([...GEMINI_MODELS, String(provider.model || getDefaultModelForProvider('gemini')).trim()].filter(Boolean)));
    const errors: string[] = [];
    let sawTruncation = false;
    for (const model of modelCandidates) {
      // Stop before starting a candidate there is no time left for, rather
      // than beginning another four-minute wait past the budget.
      const budget = this.requestBudget(deadline);
      if (budget <= 0) { errors.push('out of time before trying more models'); break; }
      const attempt = modelCandidates.indexOf(model) + 1;
      // Say that thinking time is expected. This line used to read "up to
      // 240s", which is the request budget and says nothing about what is
      // happening; the silence here is the model reasoning before it writes,
      // and naming that is the difference between waiting and giving up.
      onProgress?.('model',
        `${where}asking ${model}${attempt > 1 ? ` (attempt ${attempt} of ${modelCandidates.length})` : ''} — it thinks before it writes, up to ${Math.round(Math.min(FIRST_BYTE_MS, budget) / 1000)}s…`);
      const startedAt = Date.now();
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), budget);

      // A SECOND-BY-SECOND line through the silent phase.
      //
      // Everything before the model's first token used to print one static
      // message and then nothing for up to two and a half minutes. Waiting is
      // fine; waiting at a line that has not moved is indistinguishable from
      // watching a hung job, so there was no way to tell whether to keep
      // waiting or give up. This ticks the whole time, names which phase the
      // silence belongs to, and counts down the point at which this model gets
      // dropped for the next — so the wait is a wait, not a guess.
      const firstByteLimit = Math.min(FIRST_BYTE_MS, budget);
      let phase: 'connecting' | 'thinking' | 'plain' | 'writing' = 'connecting';
      // Counters the stream records and the heartbeat reports. ONE emitter is
      // what makes the line move every second in every phase: while the stream
      // itself owned the writing line, a mid-answer stall froze it at whatever
      // it last said — "1,802 characters, 2 cards, 30s", unchanged — while the
      // connection was already dead.
      let seenChars = 0;
      let seenCards = 0;
      let lastTextAt = startedAt;
      const heartbeat = setInterval(() => {
        const secs = Math.round((Date.now() - startedAt) / 1000);
        const left = Math.max(0, Math.round((firstByteLimit - (Date.now() - startedAt)) / 1000));
        if (phase === 'connecting') {
          onProgress?.('thinking', `${where}${model} \u2014 opening the connection… ${secs}s`);
        } else if (phase === 'plain') {
          onProgress?.('thinking', `${where}${model} is answering in one piece (no live count)… ${secs}s`);
        } else if (phase === 'writing') {
          const quiet = Math.round((Date.now() - lastTextAt) / 1000);
          onProgress?.('writing',
            `${where}${model} is writing\u2026 ${seenChars.toLocaleString()} characters`
            + `${seenCards ? `, ${seenCards} card${seenCards === 1 ? '' : 's'}` : ''} \u00b7 ${secs}s`
            // Named while it is happening, not only once the stall limit gives
            // up, so a dying stream is visible as it dies.
            + `${quiet >= 5 ? ` \u2014 nothing new for ${quiet}s` : ''}`);
        } else {
          onProgress?.('thinking',
            `${where}${model} is thinking… ${secs}s \u2014 it has ${left}s to start writing before we try another model`);
        }
      }, 1000);
      try {
        // STREAMED, not one blocking call. Non-streaming gave a single silent
        // wait of up to four minutes per model with nothing to report in the
        // middle — "Writing part 1 of 3…" and then nothing — so a slow model
        // and a dead one looked exactly alike. Server-sent events let the text
        // be counted as it arrives, which is the only honest progress there is
        // while a model is mid-sentence.
        // The CONNECTION gets the first-byte limit too, not the whole request
        // budget.
        //
        // A hanging connection is not an error — fetch simply never settles —
        // so nothing here failed and nothing fired until the 240s request
        // abort, with no log line in between. That is the 240s of silence:
        // not a slow model, a connection that never answered, holding the
        // whole budget and then failing with nothing to show.
        let gotHeaders = false;
        const headerTimer = setTimeout(() => { if (!gotHeaders) ctrl.abort(); }, firstByteLimit);
        let res: Response;
        try {
          res = await fetchWithRetry(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(provider.apiKey)}`,
            { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: JSON.stringify({ generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 16384 }, contents: [{ parts: [{ text: prompt }] }] }) },
            3,
            1500,
            // Its retries were silent, so four attempts with backoff looked
            // like one request that had stopped responding.
            (n, max, why, waitMs) => onProgress?.('model',
              `${where}${model} \u2014 connection failed (${why}), retry ${n} of ${max} in ${Math.round(waitMs / 1000)}s\u2026`),
          );
        } finally {
          gotHeaders = true;
          clearTimeout(headerTimer);
        }
        if (!res.ok) { let d = ''; try { const b = await res.json() as { error?: { message?: string } }; d = b?.error?.message || ''; } catch { /**/ } errors.push(`${model}: HTTP ${res.status}${d ? ` \u2014 ${d}` : ''}`); onProgress?.('model', `${where}${model} refused (HTTP ${res.status}) \u2014 trying the next model\u2026`); continue; }
        phase = 'thinking';
        const raw = (await this.readGeminiStream(
          res,
          (chars, sections) => {
            // Records only — the heartbeat is the single thing that writes this
            // line, once a second, whether or not anything arrived.
            phase = 'writing';
            seenChars = chars;
            seenCards = sections;
            lastTextAt = Date.now();
          },
          startedAt + budget,
          (quietMs) => {
            onProgress?.('model',
              `${where}${model} went quiet for ${Math.round(quietMs / 1000)}s \u2014 the connection stalled\u2026`);
          },
        )).trim();
        if (!raw) {
          // Streaming produced nothing. Rather than write the model off — and
          // with it, potentially every model, leaving generation broken where
          // it used to work — ask the same one again without streaming. The
          // only thing lost is the live character count.
          onProgress?.('model', `${where}${model} sent no stream after ${Math.round((Date.now() - startedAt) / 1000)}s \u2014 asking it again without streaming\u2026`);
          phase = 'plain';
          const plain = await fetchWithRetry(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(provider.apiKey)}`,
            { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: JSON.stringify({ generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 16384 }, contents: [{ parts: [{ text: prompt }] }] }) },
            3,
            1500,
            (n, max, why, waitMs) => onProgress?.('model',
              `${where}${model} \u2014 connection failed (${why}), retry ${n} of ${max} in ${Math.round(waitMs / 1000)}s\u2026`),
          );
          if (plain.ok) {
            const json = await plain.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
            const fallbackRaw = json?.candidates?.[0]?.content?.parts?.find(p => typeof p?.text === 'string')?.text?.trim();
            if (fallbackRaw) {
              onProgress?.('model', `${where}${model} replied (no stream) \u2014 reading it\u2026`);
              return this.parseCanvasJson(fallbackRaw);
            }
          }
          errors.push(`${model}: empty`);
          onProgress?.('model', `${where}${model} returned nothing \u2014 trying the next model\u2026`);
          continue;
        }
        onProgress?.('model', `${where}${model} replied after ${Math.round((Date.now() - startedAt) / 1000)}s \u2014 reading it\u2026`);
        return this.parseCanvasJson(raw);
      } catch (err) {
        if (err instanceof BadRequestException || err instanceof ServiceUnavailableException) throw err;
        if (err instanceof LessonJsonTruncatedError) { sawTruncation = true; errors.push(`${model}: truncated response`); onProgress?.('model', `${where}${model} was cut off mid-answer \u2014 trying the next model\u2026`); continue; }
        if (err instanceof LessonStreamTimeoutError) {
          errors.push(`${model}: ${err.message}`);
          onProgress?.('model', `${where}${model} ${err.message} \u2014 trying the next model\u2026`);
          continue;
        }
        const msg = err instanceof Error ? err.message : String(err);
        const timedOut = msg.includes('abort') || msg.includes('timeout');
        errors.push(`${model}: ${timedOut ? `timed out (${Math.round((Date.now() - startedAt) / 1000)}s)` : msg}`);
        onProgress?.('model', `${where}${model} ${timedOut ? `timed out after ${Math.round((Date.now() - startedAt) / 1000)}s` : 'failed'} \u2014 trying the next model\u2026`);
      } finally { clearTimeout(t); clearInterval(heartbeat); }
    }
    if (sawTruncation) throw new LessonJsonTruncatedError(errors.join(' | '));
    throw new ServiceUnavailableException(`Gemini lesson generation failed: ${errors.join(' | ')}`);
  }

  /// Reads a Gemini SSE stream, reporting how much has arrived as it goes.
  ///
  /// Called back about once a second rather than per packet — the progress log
  /// is polled, and a line per chunk would be thousands of near-identical
  /// entries. The card count comes from counting '"heading"' in what has
  /// arrived so far: approximate by nature (a heading inside a string would
  /// over-count), but it is the difference between "something is happening"
  /// and watching the lesson actually take shape.
  private async readGeminiStream(
    res: Response,
    onTick: (chars: number, sections: number) => void,
    endAt = Infinity,
    onStall?: (quietMs: number) => void,
  ): Promise<string> {
    const body = res.body;
    if (!body) return '';
    const decoder = new TextDecoder();
    let buffered = '';
    let text = '';
    let lastTick = 0;

    const reader = (body as unknown as { getReader: () => ReadableStreamDefaultReader<Uint8Array> }).getReader();

    // Line by line, NOT frame by frame. The first version split on '\n\n' to
    // find SSE frame boundaries, but Google sends CRLF — so '\r\n\r\n' never
    // matched, the buffer just grew, nothing was ever parsed, and every model
    // looked like it had "returned nothing" after answering perfectly well.
    // A single 'data:' line is self-contained, so there is no reason to wait
    // for a blank line at all.
    const take = (line: string) => {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) return;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === '[DONE]') return;
      try {
        const parsed = JSON.parse(payload) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        for (const part of parsed?.candidates?.[0]?.content?.parts ?? []) {
          if (typeof part?.text === 'string') text += part.text;
        }
      } catch { /* a frame we cannot read is not worth failing the stream for */ }
    };

    // The AbortController alone is not enough. `reader.read()` can hang for as
    // long as the far end keeps the socket open without sending — which is
    // exactly what an unstable connection does — and a signal set before the
    // response arrived does not reliably kill a body already being read. So
    // every read races a clock, and the limit is enforced here rather than
    // trusted to fire somewhere else.
    let lastDataAt = Date.now();
    for (;;) {
      // Before any data has arrived the clock is the first-byte limit, which
      // is deliberately shorter: waiting the full stall allowance for a model
      // that never speaks spends time another model could have used.
      const quietBudget = Math.min(
        text ? STREAM_STALL_MS : FIRST_BYTE_MS,
        Math.max(0, endAt - Date.now()),
      );
      if (quietBudget <= 0) {
        await reader.cancel().catch(() => {});
        throw new LessonStreamTimeoutError(
          `ran out of time after ${Math.round((Date.now() - lastDataAt) / 1000)}s`,
        );
      }

      const read = await Promise.race([
        reader.read().then((r) => ({ timedOut: false as const, r })),
        new Promise<{ timedOut: true }>((resolve) =>
          setTimeout(() => resolve({ timedOut: true }), quietBudget),
        ),
      ]);

      if (read.timedOut) {
        await reader.cancel().catch(() => {});
        onStall?.(Date.now() - lastDataAt);
        // Anything already received is worth keeping — a truncated answer is
        // handled upstream by splitting and retrying, which beats discarding
        // thirteen thousand characters because the tail never came.
        //
        // And nothing received returns EMPTY rather than throwing. Throwing
        // here skipped the caller's non-streaming retry of this same model and
        // went straight to the next one — removing the recovery that had been
        // quietly saving these runs. A model whose stream never opened may
        // still answer a plain request, so let the caller try that first.
        return text;
      }

      const { done, value } = read.r;
      if (done) break;
      lastDataAt = Date.now();
      buffered += decoder.decode(value, { stream: true });
      const lines = buffered.split(/\r?\n/);
      // The last piece may be half a line; hold it for the next read.
      buffered = lines.pop() ?? '';
      for (const line of lines) take(line);

      const now = Date.now();
      if (text && now - lastTick > 1000) {
        lastTick = now;
        onTick(text.length, (text.match(/"heading"\s*:/g) || []).length);
      }
    }
    // Whatever is left when the stream ends is a complete line.
    if (buffered) take(buffered);

    return text;
  }

  private async generateWithChatProvider(
    prompt: string,
    provider: RuntimeCanvasProvider,
    deadline = Infinity,
    onProgress?: LessonGenerationProgress,
    label = '',
  ): Promise<NoteCanvas> {
    const where = label ? `${label} — ` : '';
    const budget = this.requestBudget(deadline);
    if (budget <= 0) {
      throw new ServiceUnavailableException('Generation ran out of time before this part could start.');
    }
    const who = provider.model || provider.providerLabel;
    onProgress?.('model', `${where}asking ${who}, up to ${Math.round(budget / 1000)}s…`);
    const ctrl = new AbortController(); const timeout = setTimeout(() => ctrl.abort(), budget);
    // Ticks for the same reason the Gemini path does: this one waits for the
    // whole answer in a single call, so without a heartbeat it is minutes of a
    // line that never moves, which reads as a hung job rather than a slow one.
    const startedAt = Date.now();
    const heartbeat = setInterval(() => {
      const secs = Math.round((Date.now() - startedAt) / 1000);
      const left = Math.max(0, Math.round((budget - (Date.now() - startedAt)) / 1000));
      onProgress?.('thinking',
        `${where}${who} is writing the whole answer at once… ${secs}s \u2014 ${left}s left`);
    }, 1000);
    try {
      let text = '';
      try { text = await this.sendChatCanvasPrompt(provider, prompt, ctrl.signal, true); }
      catch (error) { const m = error instanceof Error ? error.message : String(error); if (!this.isUnsupportedOpenAiJsonModeError(m)) throw error; text = await this.sendChatCanvasPrompt(provider, prompt, ctrl.signal, false); }
      if (!text) throw new ServiceUnavailableException(`${provider.providerLabel} returned empty`);
      onProgress?.('model', `${where}${who} replied after ${Math.round((Date.now() - startedAt) / 1000)}s \u2014 reading it…`);
      return this.parseCanvasJson(text);
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ServiceUnavailableException || error instanceof LessonJsonTruncatedError) throw error;
      const message = error instanceof Error ? error.message : String(error); const n = message.toLowerCase();
      throw new ServiceUnavailableException(n.includes('abort') || n.includes('timeout') ? `${provider.providerLabel} timed out` : n.includes('econnreset') || n.includes('fetch failed') ? `${provider.providerLabel} could not be reached` : `${provider.providerLabel} failed: ${message}`);
    } finally { clearTimeout(timeout); clearInterval(heartbeat); }
  }

  private async sendChatCanvasPrompt(provider: RuntimeCanvasProvider, prompt: string, signal: AbortSignal, useJsonMode: boolean): Promise<string> {
    if (provider.providerKey === 'claude') {
      const res = await fetchWithRetry(normalizeAiProviderBaseUrl('claude', provider.baseUrl), { method: 'POST', headers: { 'x-api-key': provider.apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' }, signal, body: JSON.stringify({ model: provider.model, max_tokens: 16384, temperature: 0.7, system: 'Return ONLY raw valid JSON.', messages: [{ role: 'user', content: prompt }] }) });
      const p = await res.json().catch(() => null);
      if (!res.ok) throw new ServiceUnavailableException(`${provider.providerLabel}: ${(p as { error?: { message?: string } })?.error?.message || 'error'}`);
      const content = (p as { content?: Array<{ type?: string; text?: string }> })?.content;
      return Array.isArray(content) ? content.map(c => c?.type === 'text' ? c.text || '' : '').join('').trim() : '';
    }
    const res = await fetchWithRetry(normalizeAiProviderBaseUrl(provider.providerKey === 'openrouter' ? 'openrouter' : 'openai', provider.baseUrl), { method: 'POST', headers: { Authorization: `Bearer ${provider.apiKey}`, 'Content-Type': 'application/json' }, signal, body: JSON.stringify({ model: provider.model, max_tokens: 16384, temperature: 0.7, top_p: 0.9, ...(useJsonMode ? { response_format: { type: 'json_object' } } : {}), messages: [{ role: 'system', content: 'Return valid JSON only.' }, { role: 'user', content: prompt }] }) });
    const p = await res.json().catch(() => null);
    if (!res.ok) throw new ServiceUnavailableException(`${provider.providerLabel}: ${(p as { error?: { message?: string } })?.error?.message || 'error'}`);
    const content = (p as { choices?: Array<{ message?: { content?: string } }> })?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content.trim() : '';
  }

  private isUnsupportedOpenAiJsonModeError(msg: string) {
    const n = String(msg || '').toLowerCase();
    return n.includes('response_format') && (n.includes('not supported') || n.includes('invalid parameter'));
  }

  // \u2500\u2500 Flashcard AI helpers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  private async runFlashcardJsonPrompt(prompt: string, provider: RuntimeCanvasProvider) {
    if (!provider.apiKey) throw new ServiceUnavailableException(`No API key for ${provider.providerLabel}.`);
    if (provider.providerKey === 'gemini') {
      const modelCandidates = Array.from(new Set([...GEMINI_MODELS, String(provider.model || getDefaultModelForProvider('gemini')).trim()].filter(Boolean)));
      const errors: string[] = [];
      for (const model of modelCandidates) {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), AI_NOTES_REQUEST_TIMEOUT_MS);
        try {
          const res = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(provider.apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: JSON.stringify({ generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192 }, contents: [{ parts: [{ text: prompt }] }] }) });
          if (!res.ok) { let d = ''; try { const b = await res.json() as { error?: { message?: string } }; d = b?.error?.message || ''; } catch { /**/ } errors.push(`${model}: HTTP ${res.status}${d ? ` \u2014 ${d}` : ''}`); continue; }
          const json = await res.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
          const raw = json?.candidates?.[0]?.content?.parts?.find(p => typeof p?.text === 'string')?.text?.trim();
          if (!raw) { errors.push(`${model}: empty`); continue; }
          return this.parseJsonResponse(raw, provider.providerLabel);
        } catch (err) { const msg = err instanceof Error ? err.message : String(err); errors.push(`${model}: ${msg}`); }
        finally { clearTimeout(t); }
      }
      throw new ServiceUnavailableException(`${provider.providerLabel} flashcard generation failed: ${errors.join(' | ')}`);
    }
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), AI_NOTES_REQUEST_TIMEOUT_MS);
    try {
      let text = '';
      try { text = await this.sendChatCanvasPrompt(provider, prompt, ctrl.signal, true); }
      catch (e) { const m = e instanceof Error ? e.message : String(e); if (!this.isUnsupportedOpenAiJsonModeError(m)) throw e; text = await this.sendChatCanvasPrompt(provider, prompt, ctrl.signal, false); }
      if (!text) throw new ServiceUnavailableException(`${provider.providerLabel} returned empty flashcard response`);
      return this.parseJsonResponse(text, provider.providerLabel);
    } finally { clearTimeout(t); }
  }

  private parseJsonResponse(text: string, label: string) {
    const s = String(text || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();
    const start = s.indexOf('{'); const end = s.lastIndexOf('}');
    try { return JSON.parse(start >= 0 && end > start ? s.slice(start, end + 1) : s); }
    catch { throw new ServiceUnavailableException(`${label} returned invalid flashcard JSON.`); }
  }

  private buildFlashcardPrompt(input: { title: string; course: string; subject: string; topic: string; sourceText: string; count: number }) {
    return `You are a senior medical educator creating reviewed flashcard drafts.\nReturn ONLY valid JSON: {"items":[{"question":"...","answer":"...","source_hint":"..."}]}\nRules:\n- Create up to ${input.count} high-yield Q&A flashcards.\n- Do NOT create SBA/MCQ/true-false.\n- Answer under 70 words unless list necessary.\nLesson: ${input.title}\nCourse: ${input.course || 'Not specified'}\nSubject: ${input.subject || 'Not specified'}\nTopic: ${input.topic || 'Not specified'}\nSOURCE NOTES:\n${input.sourceText}`;
  }

  private extractFlashcardSourceText(row: CanvasLessonRow) {
    let noteData: unknown = null;
    try { noteData = row.note_data ? JSON.parse(row.note_data) : null; } catch { noteData = null; }
    const parts: string[] = [];
    const pages = Array.isArray((noteData as { pages?: unknown[] } | null)?.pages) ? (noteData as { pages: unknown[] }).pages : noteData ? [noteData] : [];
    for (const page of pages) {
      const p = page as { title?: unknown; subtitle?: unknown; sections?: Array<{ heading?: unknown; bullets?: unknown[]; callout?: unknown; sticky_note?: unknown; mnemonic?: unknown; steps?: unknown[] }>; summary_box?: unknown; key_points?: unknown[] };
      [p.title, p.subtitle].forEach(v => { const t = this.cleanFlashcardText(v, 500); if (t) parts.push(t); });
      if (Array.isArray(p.sections)) for (const s of p.sections) {
        const h = this.cleanFlashcardText(s.heading, 500); if (h) parts.push(`## ${h}`);
        if (Array.isArray(s.bullets)) s.bullets.map(b => this.cleanFlashcardText(b, 600)).filter(Boolean).forEach(b => parts.push(`- ${b}`));
        if (Array.isArray(s.steps)) s.steps.map(b => this.cleanFlashcardText(b, 600)).filter(Boolean).forEach(b => parts.push(`- ${b}`));
        [s.callout, s.sticky_note, s.mnemonic].map(v => this.cleanFlashcardText(v, 600)).filter(Boolean).forEach(t => parts.push(`- ${t}`));
      }
      const sum = this.cleanFlashcardText(p.summary_box, 1000); if (sum) parts.push(`Summary: ${sum}`);
      if (Array.isArray(p.key_points)) p.key_points.map(kp => this.cleanFlashcardText(kp, 600)).filter(Boolean).forEach(kp => parts.push(`Key point: ${kp}`));
    }
    if (parts.length < 4 && row.raw_text) parts.push(this.cleanFlashcardText(row.raw_text, 16000));
    return parts.join('\n').slice(0, 16000).trim();
  }

  private normalizeGeneratedFlashcards(payload: unknown): LessonFlashcardDraft[] {
    const rawItems = Array.isArray((payload as { items?: unknown[] } | null)?.items) ? (payload as { items: unknown[] }).items : Array.isArray(payload) ? payload as unknown[] : [];
    const seen = new Set<string>(); const items: LessonFlashcardDraft[] = [];
    for (const raw of rawItems) {
      const item = raw as Record<string, unknown>;
      const question = this.cleanFlashcardText(item.question ?? item.front ?? item.q, 1000);
      const answer   = this.cleanFlashcardText(item.answer ?? item.back ?? item.a ?? item.explanation, 3000);
      const sourceHint = this.cleanFlashcardText(item.source_hint ?? item.sourceHint ?? item.topic ?? item.heading, 500);
      try { this.assertValidFlashcard(question, answer); } catch { continue; }
      const sig = this.flashcardSignature(question, answer);
      if (!sig || seen.has(sig)) continue;
      seen.add(sig); items.push({ question, answer, sourceHint });
    }
    return items;
  }

  // \u2500\u2500 Flashcard helpers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  private normalizeFlashcardInput(payload: { question?: string; answer?: string; sourceHint?: string; imageUrl?: string; imageUrls?: string[]; imageFit?: string }) {
    return { question: this.cleanFlashcardText(payload.question, 1000), answer: this.cleanFlashcardText(payload.answer, 3000), sourceHint: this.cleanFlashcardText(payload.sourceHint, 500), imageUrls: this.cleanFlashcardImageUrls(payload.imageUrls ?? payload.imageUrl), imageFit: this.normalizeFlashcardImageFit(payload.imageFit) };
  }

  private normalizeFlashcardImageFit(v: unknown): 'contain' | 'cover' { return v === 'cover' ? 'cover' : 'contain'; }
  private normalizeFlashcardStatus(v: string | undefined): LessonFlashcardStatus { return v === 'approved' || v === 'rejected' ? v : 'draft'; }

  private cleanFlashcardText(value: unknown, limit = 2000) {
    return String(value || '').replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, limit).trim();
  }

  private cleanFlashcardImageUrl(value: unknown) {
    const raw = String(value || '').trim(); if (!raw) return '';
    if (raw.length > 1_500_000) throw new BadRequestException('Flashcard image is too large.');
    if (/^https?:\/\/\S+$/i.test(raw)) return raw;
    if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(raw)) return raw.replace(/\s+/g, '');
    throw new BadRequestException('Flashcard image must be http(s) URL or base64 PNG/JPG/WebP/GIF.');
  }

  private cleanFlashcardImageUrls(value: unknown) {
    const items = Array.isArray(value) ? value : [value];
    const unique = new Set<string>();
    for (const item of items) { const c = this.cleanFlashcardImageUrl(item); if (c) { unique.add(c); if (unique.size >= FLASHCARD_IMAGE_LIMIT) break; } }
    return Array.from(unique);
  }

  private parseFlashcardImageUrls(value: unknown) {
    const raw = String(value || '').trim(); if (!raw) return [];
    if (raw.startsWith('[')) { try { return this.cleanFlashcardImageUrls(JSON.parse(raw)); } catch { return []; } }
    return this.cleanFlashcardImageUrls(raw);
  }

  private serializeFlashcardImageUrls(value: unknown) {
    const urls = this.cleanFlashcardImageUrls(value); if (!urls.length) return null;
    return urls.length === 1 ? urls[0] : JSON.stringify(urls);
  }

  private assertValidFlashcard(question: string, answer: string) {
    const q = this.cleanFlashcardText(question, 1000); const a = this.cleanFlashcardText(answer, 3000);
    if (q.length < 8) throw new BadRequestException('Flashcard question is too short.');
    if (a.length < 12) throw new BadRequestException('Flashcard answer is too short.');
    if (q.toLowerCase() === a.toLowerCase()) throw new BadRequestException('Question and answer must be different.');
    if (/^(true|false)\s*[:.-]/i.test(q) || /\b(select|choose)\s+(the\s+)?(correct|best)\s+answer\b/i.test(q)) throw new BadRequestException('Use direct Q&A flashcards, not MCQ or true/false.');
  }

  private flashcardSignature(question: string, answer: string) {
    return `${this.cleanFlashcardText(question, 500)}::${this.cleanFlashcardText(answer, 1000)}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  // \u2500\u2500 Canvas JSON builder \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  // Previously chunked into multiple "pages" every 5 sections — now kept as
  // ONE continuous page, so a topic (and everything grouped under it — see
  // groupSectionFamilies) always reads as one unbroken flow, never
  // interrupted by an arbitrary "Page 2 of 3" cut. The admin editor and
  // NoteCanvas both already handle a single-page (or genuinely multi-page,
  // if an admin manually adds one) canvas the same way — this only removes
  // the automatic splitting.
  private splitIntoPages(result: NoteResult): NoteCanvas {
    return { pages: [result] };
  }

  // Safety net for an AI formatting failure that's inconsistent (sometimes
  // it writes each fact as its own bullet, sometimes it jams several facts
  // into one string with no separator) — e.g. a table's cells glued into
  // "...hysteroscopic resectionIntramural (within the myometrial wall)...".
  // A lowercase letter directly followed by an uppercase letter with no
  // space/punctuation between them essentially never happens in normal
  // English prose, so it's a safe, narrow signature of "two distinct items
  // got glued together" — split there instead of showing one run-on wall
  // of text. Doesn't touch content that's already well-formatted.
  /// Splits a run-on bullet where the model jammed two facts together with no
  /// separator ("...resectionIntramural (within the myometrial wall)...").
  ///
  /// The old rule cut at ANY lowercase-then-uppercase boundary, which is how
  /// medical units are spelt: it tore "mOsm" into "m"+"Osm", "kPa" into
  /// "k"+"Pa", "mEq" into "m"+"Eq" — and because the cut could land inside a
  /// **bold** or ==highlight== span, it left orphaned markers rendering as
  /// literal asterisks and equals signs.
  ///
  /// Now it needs THREE lowercase letters before the break, which a real word
  /// has ("resection|Intramural") and a unit prefix never does — "m" and "k"
  /// sit alone after a space. Anything that still comes out with unbalanced
  /// markup is put back together rather than shipped broken.
  private degluedBullets(bullets: string[]): string[] {
    const balanced = (t: string) =>
      (t.split('**').length - 1) % 2 === 0 && (t.split('==').length - 1) % 2 === 0;

    const out: string[] = [];
    for (const raw of bullets) {
      const text = String(raw || '');
      const parts = text
        .split(/(?<=[a-z]{3}|[0-9)\],;])(?=[A-Z][a-z])/g)
        .map((p) => p.trim())
        .filter(Boolean);
      // A split that breaks a **…** or ==…== pair across two bullets is worse
      // than the run-on it was fixing — the markers render literally.
      if (parts.length > 1 && parts.every(balanced)) out.push(...parts);
      else if (text.trim()) out.push(text.trim());
    }
    return out;
  }

  private validate(d: unknown): NoteResult {
    const data = (d ?? {}) as Record<string, unknown>;
    return {
      title: String(data?.title || 'Lesson').trim().slice(0, 120),
      subtitle: String(data?.subtitle || '').trim().slice(0, 200),
      sections: (Array.isArray(data?.sections) ? data.sections : []).slice(0, 40).map((s: unknown) => {
        const sec = (s ?? {}) as Record<string, unknown>;
        if (String(sec?.type || '') === 'table') {
          const headers = (Array.isArray(sec?.headers) ? sec.headers : []).map(String).slice(0, 12);
          const rows = (Array.isArray(sec?.rows) ? sec.rows : []).slice(0, 60).map((r: unknown) =>
            (Array.isArray(r) ? r : []).map(String).slice(0, 12)
          );
          return { type: 'table', heading: String(sec?.heading || '').trim().slice(0, 160), headers, rows, span: String(sec?.span || 'full'), bullets: [], callout: '', sticky_note: '', mnemonic: '' };
        }
        if (String(sec?.type || '') === 'flow') {
          const steps = (Array.isArray(sec?.steps) ? sec.steps : []).map(String).map((t) => t.trim()).filter(Boolean).slice(0, 12).map((t) => t.slice(0, 500));
          return { type: 'flow', heading: String(sec?.heading || '').trim().slice(0, 160), steps, span: String(sec?.span || 'full'), bullets: [], callout: '', sticky_note: '', mnemonic: '' };
        }
        if (String(sec?.type || '') === 'branch') {
          const branches = (Array.isArray(sec?.branches) ? sec.branches : []).slice(0, 8).map((b: unknown) => {
            const branch = (b ?? {}) as Record<string, unknown>;
            return { label: String(branch?.label || '').trim().slice(0, 60), detail: String(branch?.detail || '').trim().slice(0, 200) };
          }).filter((b) => b.label);
          return {
            type: 'branch',
            heading: String(sec?.heading || '').trim().slice(0, 160),
            root: String(sec?.root || '').trim().slice(0, 80),
            branches,
            span: String(sec?.span || 'full'),
            bullets: [], callout: '', sticky_note: '', mnemonic: '',
          };
        }
        if (String(sec?.type || '') === 'note') {
          return {
            type: 'note',
            heading: String(sec?.heading || '').trim().slice(0, 160),
            bullets: this.degluedBullets((Array.isArray(sec?.bullets) ? sec.bullets : []).map(String)).slice(0, 20),
            anchor_topic: String(sec?.anchor_topic || '').trim().slice(0, 160),
            callout: '', sticky_note: '', mnemonic: '',
          };
        }
        const embeddedFlowRaw = Array.isArray(sec?.embedded_flow) ? sec.embedded_flow : [];
        const embedded_flow = embeddedFlowRaw.length
          ? this.degluedBullets(embeddedFlowRaw.map(String)).filter(Boolean).slice(0, 12).map((t) => t.slice(0, 500))
          : undefined;
        const embeddedTableRaw = sec?.embedded_table as Record<string, unknown> | undefined;
        const embedded_table = embeddedTableRaw && Array.isArray(embeddedTableRaw.headers)
          ? {
              headers: embeddedTableRaw.headers.map(String).slice(0, 12),
              rows: (Array.isArray(embeddedTableRaw.rows) ? embeddedTableRaw.rows : []).slice(0, 60).map((r: unknown) =>
                (Array.isArray(r) ? r : []).map(String).slice(0, 12)
              ),
            }
          : undefined;
        const embedded_label = (embedded_flow || embedded_table)
          ? String(sec?.embedded_label || '').trim().slice(0, 80) || undefined
          : undefined;
        return {
          heading: String(sec?.heading || '').trim(),
          bullets: this.degluedBullets((Array.isArray(sec?.bullets) ? sec.bullets : []).map(String)).slice(0, 60),
          callout: String(sec?.callout || '').trim().slice(0, 500),
          sticky_note: String(sec?.sticky_note || '').trim().slice(0, 300),
          mnemonic: String(sec?.mnemonic || '').trim().slice(0, 500),
          ...(embedded_flow ? { embedded_flow } : {}),
          ...(embedded_table ? { embedded_table } : {}),
          ...(embedded_label ? { embedded_label } : {}),
        };
      }).filter(s => s.heading || s.bullets.length > 0 || (s.type === 'table' && (s.headers?.length ?? 0) > 0) || (s.type === 'flow' && (s.steps?.length ?? 0) > 0) || (s.type === 'branch' && (s.branches?.length ?? 0) > 0)),
      summary_box: String(data?.summary_box || '').trim().slice(0, 1000),
      key_points: (Array.isArray(data?.key_points) ? data.key_points : []).map(String).slice(0, 30),
      visual_style: { theme: 'notebook', look: 'hand-drawn academic', colors: this.normalizePalette((data?.visual_style as Record<string, unknown> | undefined)?.colors) },
    };
  }

  private normalizePalette(value: unknown): string[] {
    const colors = Array.isArray(value) ? value.map(c => String(c || '').trim()).filter(c => /^#[0-9a-f]{6}$/i.test(c)) : [];
    return Array.from(new Set([...colors, ...FALLBACK_COLORS])).slice(0, 8);
  }

  /// Enough of a tag soup to be worth cleaning rather than quoting verbatim.
  private looksLikeHtml(text: string): boolean {
    const tags = text.match(/<\/?(p|div|h[1-6]|li|ul|ol|table|tr|td|th|span|br)\b/gi);
    return (tags?.length ?? 0) >= 3;
  }

  /// Turns pasted HTML into the plain, structured text the prompt expects.
  ///
  /// The point is the 60,000-character budget: a Word or Google Docs export
  /// buries its content in `<span style="...">` and `class="MsoNormal"`, which
  /// can triple the size and push real content past the cut — and silently
  /// dropping the tail is the worst failure this feature has. Structure is
  /// kept, as markers the prompt already understands (markdown headings,
  /// "- " bullets, pipe tables); everything else goes.
  private htmlToSourceText(html: string): string {
    let out = html;

    // Anything that is not content at all.
    out = out.replace(/<!--[\s\S]*?-->/g, '');
    out = out.replace(/<(script|style|noscript|head)\b[^>]*>[\s\S]*?<\/\1>/gi, '');

    // Tables first, while the row/cell structure is still intact: one line per
    // row, cells separated by pipes — the shape the prompt's TABLE RULE reads.
    out = out.replace(/<t[hd]\b[^>]*>/gi, '\u0001');
    out = out.replace(/<\/t[hd]>/gi, '');
    out = out.replace(/<\/tr>/gi, '\n');

    // Block structure, as markers the prompt already understands.
    out = out.replace(/<h1\b[^>]*>/gi, '\n\n# ');
    out = out.replace(/<h2\b[^>]*>/gi, '\n\n## ');
    out = out.replace(/<h3\b[^>]*>/gi, '\n\n### ');
    out = out.replace(/<h[456]\b[^>]*>/gi, '\n\n#### ');
    out = out.replace(/<li\b[^>]*>/gi, '\n- ');
    out = out.replace(/<(br|hr)\b[^>]*\/?>/gi, '\n');
    out = out.replace(/<\/(p|div|h[1-6]|li|ul|ol|table|section|article)>/gi, '\n');

    // Every remaining tag, and with it every style, class and data attribute.
    out = out.replace(/<[^>]+>/g, '');

    // Entities. Named ones first so &amp;lt; does not become a bare <.
    out = out
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&mdash;/gi, '\u2014')
      .replace(/&ndash;/gi, '\u2013')
      .replace(/&rsquo;/gi, '\u2019')
      .replace(/&lsquo;/gi, '\u2018')
      .replace(/&ldquo;/gi, '\u201c')
      .replace(/&rdquo;/gi, '\u201d')
      .replace(/&hellip;/gi, '\u2026')
      .replace(/&deg;/gi, '\u00b0')
      .replace(/&plusmn;/gi, '\u00b1')
      .replace(/&times;/gi, '\u00d7')
      .replace(/&#(\d+);/g, (_m, d: string) => String.fromCodePoint(Number(d)))
      .replace(/&#x([0-9a-f]+);/gi, (_m, h: string) => String.fromCodePoint(parseInt(h, 16)));

    // The cell marker becomes a pipe only now, so a literal | in the source
    // cannot be mistaken for one.
    out = out
      .split('\n')
      .map((line) => {
        if (!line.includes('\u0001')) return line.replace(/[ \t]+/g, ' ').trimEnd();
        const cells = line.split('\u0001').map((cell) => cell.replace(/\s+/g, ' ').trim());
        return cells.filter((cell) => cell.length > 0).join(' | ');
      })
      .join('\n');

    // Word leaves runs of empty paragraphs behind; collapse them.
    return out.replace(/\n{3,}/g, '\n\n').replace(/^\s+/, '').trimEnd();
  }

  private buildPrompt(text: string): string {
    return `You are a senior medical educator writing high-yield lessons for ERPM/SLMC exams.\n\n\u2501\u2501\u2501 CORE RULE: NEVER DROP CONTENT \u2501\u2501\u2501\n- Reproduce EVERY fact, definition, drug, dose, route, number, example and clinical pearl from the source. Leaving content out is the single worst error you can make.\n- Cause\u2192effect chains (pathophysiology, mechanisms) go into a "flow" section (see below) \u2014 everything else is crisp short bullets and \u21b3 sub-points, never long paragraphs.\n- Keep every secondary example and parenthetical detail (second-line drugs, alternative doses, qualifiers, routes). These are important \u2014 never trim them.\n- Preserve the author's structure and hierarchy. You MAY add accurate high-yield detail, but you may NEVER remove or shorten away the author's content.\n\n\u2501\u2501\u2501 BREAK IT UP (crisp, beautiful, one topic per card) \u2501\u2501\u2501\n- Give EACH topic its OWN section (Definition, Clinical features, Investigations, Management, Complications are SEPARATE sections). Number the headings flat and sequential — 1., 2., 3., 4. — NEVER nested/decimal numbers like 1.1 or 2.3. Generate as many sections as the content needs.\n- Keep every bullet SHORT \u2014 one idea per bullet, never a paragraph. To keep everything, add MORE bullets, never longer ones.\n\n\u2501\u2501\u2501 ONE CARD PER TOPIC \u2014 never split a topic across numbered cards \u2501\u2501\u2501\n- ALL management content goes in ONE "Management" section. Medical, surgical, conservative, first-line, second-line, step 1/2/3, method 1/2 are SUB-PARTS inside that single section \u2014 never their own numbered sections. The same rule applies to Investigations, Pathophysiology, Clinical features, Complications, Causes, Classification and every other topic.\n- NEVER output "12. Surgical management \u2014 method 1" and "13. Surgical management \u2014 method 2", and never "15. Medical management" ... "17. Surgical management". That is ONE card with labelled sub-parts.\n- Label each sub-part with a parent bullet that names it and ends with a colon, then put that sub-part\'s points under it as "\u2192 " sub-bullets. Example bullets array: ["**Medical management**:", "\u2192 **Ramipril** (==first-line== ACEi)", "\u2192 **Amlodipine** (==CCB==)", "**Surgical management**:", "\u2192 **Renal denervation** (for ==resistant hypertension==)"]\n- If a sub-part is a comparison or a cause\u2192effect chain, it CANNOT be bullets \u2014 but it is still the SAME card, not a new numbered section. Put it on that SAME section object as \"embedded_table\":{\"headers\":[...],\"rows\":[[...]]} or \"embedded_flow\":[\"step 1\",\"step 2\"], alongside its \"bullets\", plus \"embedded_label\":\"<short specific label, e.g. 'Ramipril mechanism' not just 'Mechanism'>\". Only use a standalone {\"type\":\"table\"}/{\"type\":\"flow\"} section when the WHOLE topic (not a sub-part of a bigger one) is a comparison or chain.\n- Grouping must NEVER cost content: keep every drug, dose, step, qualifier and detail from every sub-part. Group them, do not shorten them.\n\n\u2501\u2501\u2501 SIDE NOTES ARE NOT SECTIONS \u2501\u2501\u2501\n- A short note, aside, reminder or comment sitting between two topics in the source is NOT its own numbered section \u2014 it belongs in that topic\'s "callout" or "sticky_note" (both render as a box). Numbered cards stay one-topic-each, in order.\n\n\u2501\u2501\u2501 SUB-POINTS (\u21b3 arrows) \u2501\u2501\u2501\n- When a bullet introduces a list (tests, drugs, features, causes), put the list heading on the main bullet, then put EACH item on its OWN sub-bullet by starting that bullet string with "\u2192 ".\n- ALWAYS start each "\u2192 " sub-bullet with its key term in **bold** (the test / drug / feature name), then a SHORT reason in brackets (why it is done or used).\n- Each individual drug + dose goes on its OWN "\u2192 " sub-bullet \u2014 never put several drugs on one line.\n- Example bullets array: ["Blood tests:", "\u2192 **FBC** (screens for ==anaemia==)", "\u2192 **Lipids** (==cardiovascular risk==)", "\u2192 **HbA1c / glucose** (checks for ==diabetes==)"]\n\n\u2501\u2501\u2501 DRUGS & INVESTIGATIONS (always give a reason) \u2501\u2501\u2501\n- Every drug/class AND every investigation/test shows a SHORT reason in brackets the first time \u2014 WHY it is used or done, e.g. "**\u03b2-blocker** (\u2193 heart rate \u2192 \u2193 O\u2082 demand)", "**CTCA** (rules out obstructive disease)", "**FBC** (screens for anaemia)". Do NOT repeat that reason later \u2014 once each is enough.\n\n\u2501\u2501\u2501 DIFFERENTIAL DIAGNOSIS (DDx) \u2014 add when relevant \u2501\u2501\u2501\n- If the topic is a disease or clinical presentation with meaningful differentials, ADD a "Differential diagnosis" section. List each differential with ONE distinguishing feature (how to tell it apart), as \u21b3 sub-points ("\u2192 **Diagnosis** \u2014 distinguishing feature") or a 2-column table. Only add it where it makes clinical sense \u2014 skip it for pure pharmacology or definition-only topics.\n\n\u2501\u2501\u2501 RED FLAGS \u2014 add when relevant \u2501\u2501\u2501\n- For conditions where dangerous or emergency signs matter, add a short section titled "\ud83d\udea9 Red flags" listing the warning signs that need urgent action (one per bullet). Skip it for anatomy, pharmacology or non-clinical topics.\n\n\u2501\u2501\u2501 HIGHLIGHTS (mark up EVERY clinically important word \u2014 be generous, not sparing) \u2501\u2501\u2501\n- ==double equals== \u2192 highlight every diagnosis, disease name, key term, mechanism word, lab/vital cut-off, percentage and time frame. If it is something a student would circle while revising, wrap it in ==...==. Aim for at least one ==highlight== in nearly every bullet, sub-bullet, callout, sticky note, mnemonic line, flow step, AND table cell \u2014 sparse highlighting is a failure, not a style choice.\n- **double asterisks** \u2192 bold every drug name + dose, lab value, and numeric threshold.\n- Tables are NOT exempt: a cell like \\"\u2265140/90, confirmed on repeat\\" must come out as \\"\u2265**140/90**, confirmed on ==repeat measurement==\\" \u2014 bold the numbers AND highlight the diagnostic terms, in every row, not just the first one.\n\n\u2501\u2501\u2501 WORDING \u2501\u2501\u2501\n- Professional but clear: correct medical terms, with a SHORT plain-English gloss in brackets only for genuinely hard terms \u2014 e.g. lumen (the channel blood flows through). Do not oversimplify like a children's book.\n\n\u2501\u2501\u2501 FLOW RULE (cause \u2192 effect) \u2501\u2501\u2501\n- When content is a cause-and-effect chain, mechanism, or pathophysiology sequence, use a "flow" section instead of bullets so the reasoning reads top to bottom.\n- Flow sections use: {"type":"flow","heading":"Heading","steps":["first step as a full sentence","next step","result"],"span":"full"}\n- Each step is ONE complete sentence and keeps the cause\u2192effect logic (\u2192, because, but) inside it. Use 2\u20136 steps. Only use flow for genuine reasoning chains \u2014 lists stay bullets, comparisons stay tables.\n\n- A DRUG's mechanism of action is ALWAYS a sub-part of the topic that uses it (almost always "Management") \u2014 it is NEVER its own standalone numbered card, no matter how many steps it has. Put it on that topic's section as "embedded_flow", with "embedded_label" naming the drug (e.g. "GnRH agonist mechanism"), exactly as described in the ONE CARD PER TOPIC rule above. A standalone {"type":"flow"} section is ONLY for the disease's OWN pathophysiology/mechanism (not one specific drug's mechanism).\n\n\u2501\u2501\u2501 TABLE RULE \u2501\u2501\u2501\n- When content is a comparison (e.g. drug classes, differentials, stages, classification), use a table section instead of bullets\n- A numbered or lettered classification/staging scheme (Type 0, 1, 2\u2026, Stage I, II, III\u2026, Grade A/B/C) is ALWAYS a table, one ROW per type/stage/grade \u2014 NEVER a bullet that lists several types crammed into one line like \"3 (contacts endometrium), 4 (intramural), 5 (subserosal)\u2026\". If several types share one column's value, that's fine \u2014 they still get their OWN row each.\n- Table sections use: {"type":"table","heading":"Heading","headers":["Col1","Col2"],"rows":[["a","b"],["c","d"]],"span":"full"}\n- Keep ALL columns and ALL rows from the source \u2014 never drop a column or row to make it fit\n- If the source already contains a table, keep it AS a table. Cells may hold a full phrase or short sentence \u2014 do NOT shrink them to 1\u20132 keywords\n\n\u2501\u2501\u2501 BRANCH RULE (choosing table vs bullets vs branch for classification) \u2501\u2501\u2501\n- A classification/subtype list is a "branch" section \u2014 ONE main topic splitting into several named sub-types, each with just a short description \u2014 when NO type needs more than one extra attribute. Branch sections use: {"type":"branch","heading":"Heading","root":"Main topic","branches":[{"label":"Sub-type name","detail":"short description"},{"label":"Sub-type name","detail":"short description"}],"span":"full"}. 2\u20136 branches, each label \u2264 4 words, each detail ONE short phrase.\n- Switch to a TABLE instead the moment a type needs more than one extra fact (e.g. Type AND Operability AND Risk) \u2014 that needs columns, which branch cannot show.\n- Stay with plain "\u2192 " bullets when it is not really a branching split (e.g. a short flat list of facts, not named sub-types of one topic).\n- Never use branch for anything that is not fundamentally "one topic, several named sub-types" \u2014 do not force it onto other content.\n\nReturn ONLY this JSON (no markdown, no code fences):\n{"title":"TOPIC IN CAPS","subtitle":"one fragment","sections":[{"heading":"1. Investigations","bullets":["**CTCA** (rules out ==obstructive disease==) — first-line imaging","Blood tests:","→ **FBC** (screens for ==anaemia==)","→ **Lipids** (==cardiovascular risk==)"],"callout":"[EXAM TRAP] fragment","sticky_note":"key fact","mnemonic":""},{"type":"table","heading":"2. Comparison","headers":["Drug","Dose"],"rows":[["==Drug A==","**5mg** once daily"],["==Drug B==","**10mg** twice daily"]],"span":"full"},{"type":"flow","heading":"3. Pathophysiology","steps":["Full sentence step","Next step with because/but logic","Result"],"span":"full"},{"type":"branch","heading":"4. Classification","root":"Main topic name","branches":[{"label":"Sub-type A","detail":"short description"},{"label":"Sub-type B","detail":"short description"}],"span":"full"}],"summary_box":"fragment \u00b7 fragment","key_points":["==Term==: value"],"visual_style":{"theme":"notebook","look":"hand-drawn academic","colors":["#A7D8FF","#FFE680","#FFB3B3","#C7F0BD","#CE93D8","#80DEEA","#F48FB1","#FFCC80"]}}\n\nSource notes (reproduce ALL of this — nothing may be left out):\n${text.slice(0, 60000)}`;
  }

}
