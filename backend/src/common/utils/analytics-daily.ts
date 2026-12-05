import { Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { localDateKey } from '../../modules/xp/streak';

/**
 * 10.67: admin Analytics daily totals, one row per day in `analytics_daily`.
 *
 * Kept as things happen, so the Analytics page reads one row per day instead
 * of counting students (rows examined = rows returned):
 *   signups       a new student account (bumpUserCounter, every sign-up path)
 *   came_back     a student opened the app on a second day (once per student)
 *   opened_plans  a student opened the plans screen for the first time (once per student)
 *
 * Every write here touches one row by primary key.
 */
type Executor = Pick<Pool, 'query'> | Pick<PoolConnection, 'query'>;

export type DailyField = 'signups' | 'came_back' | 'opened_plans';
const FIELDS: ReadonlySet<DailyField> = new Set(['signups', 'came_back', 'opened_plans']);

export const todayKey = () => localDateKey(new Date());

/** Add 1 (or n) to today's total. Never throws: a counter must not break the write it rides on. */
export async function bumpDaily(db: Executor, field: DailyField, n = 1) {
  if (!FIELDS.has(field) || !n) return;
  try {
    await db.query(
      `INSERT INTO analytics_daily (day, ${field}) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE ${field} = ${field} + VALUES(${field})`,
      [todayKey(), n],
    );
  } catch {
    /* table missing before the schema step ran: skip */
  }
}

/**
 * The student opened the app (start-up). `row` is the summary row the
 * start-up already read. Writes only on the first open of a day (1 row by
 * primary key); on the student's second day it also adds 1 to `came_back`.
 */
export async function markOpenDay(db: Executor, userId: number, row: Record<string, unknown> | undefined) {
  if (!userId || !row) return;
  const today = todayKey();
  const last = row.last_open_day ? String(row.last_open_day) : '';
  if (last === today) return;
  try {
    const [res] = await db.query<ResultSetHeader>(
      `UPDATE student_study_summary
          SET last_open_day = ?, open_days = LEAST(open_days + 1, 65535)
        WHERE user_id = ? AND (last_open_day IS NULL OR last_open_day < ?)`,
      [today, userId, today],
    );
    // Keep this request's copy in step (a second call in the same request is a no-op).
    row.last_open_day = today;
    if (res.affectedRows === 1 && Number(row.open_days || 0) === 1) await bumpDaily(db, 'came_back');
    row.open_days = Number(row.open_days || 0) + 1;
  } catch {
    /* columns missing before the schema step ran: skip */
  }
}

/** The student opened the plans screen: the first time ever adds 1 to `opened_plans`. */
export async function markPlansOpened(db: Executor, userId: number) {
  if (!userId) return;
  try {
    const [res] = await db.query<ResultSetHeader>(
      'UPDATE student_study_summary SET first_plans_day = ? WHERE user_id = ? AND first_plans_day IS NULL',
      [todayKey(), userId],
    );
    if (res.affectedRows === 1) await bumpDaily(db, 'opened_plans');
  } catch {
    /* columns missing before the schema step ran: skip */
  }
}
