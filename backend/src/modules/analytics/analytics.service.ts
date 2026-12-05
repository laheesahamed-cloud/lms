import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { DATABASE_CONNECTION } from '../../database/database.tokens';
import { todayKey } from '../../common/utils/analytics-daily';
import { AiService } from '../ai/ai.service';

/**
 * 10.67: admin Analytics + AI advisor.
 *
 * Every read here returns every row it reads (examined = returned):
 *   - daily totals: one row per day (analytics_daily, kept as things happen);
 *   - paid: the collected subscriptions in the window, off
 *     idx_user_subscriptions_collected (is_collected, created_at, id);
 *   - plan names: only the paid plans, by id;
 *   - tasks: the newest 100 by primary key.
 * The AI advice reads nothing: the page sends the numbers and tasks it shows.
 */

export type RangeKey = '7' | '30' | '90' | 'all';
const RANGE_DAYS: Record<RangeKey, number | null> = { '7': 7, '30': 30, '90': 90, all: null };
const TASK_COLS = new Set(['todo', 'doing', 'done']);
const ADVICE_MODES = new Set(['brief', 'ask', 'card', 'tasks']);
const CARD_TOPICS: Record<string, string> = {
  funnel: 'the funnel: sign-ups, came back, opened plans, paid',
  cameBack: 'students coming back on another day',
  signups: 'sign-ups per day and growth',
  paid: 'payments and which plans sell',
};

type DayTotals = { signups: number; cameBack: number; openedPlans: number; paid: number; revenue: number };

const dayShift = (key: string, delta: number) => {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + delta));
  return t.toISOString().slice(0, 10);
};
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);
const clip = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

@Injectable()
export class AnalyticsService {
  private trackingSince: string | null = null;

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Pool,
    private readonly ai: AiService,
  ) {}

  // ---------------------------------------------------------------- numbers

  async numbers(rangeRaw?: string) {
    const key: RangeKey = (Object.keys(RANGE_DAYS) as RangeKey[]).includes(String(rangeRaw) as RangeKey) ? (String(rangeRaw) as RangeKey) : '30';
    const days = RANGE_DAYS[key];
    const today = todayKey();
    const from = days ? dayShift(today, -(days - 1)) : '2000-01-01';
    // The window and the one before it, in the same reads (for "vs before").
    const readFrom = days ? dayShift(from, -days) : from;

    // Primary-key range: rows come back in day order with no sort (an ORDER BY
    // on the formatted alias forced a filesort that doubled rows examined).
    const [daily] = await this.db.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, signups, came_back, opened_plans
         FROM analytics_daily WHERE day >= ?`,
      [readFrom],
    );
    const [paidRows] = await this.db.query<RowDataPacket[]>(
      `SELECT user_id, plan_id, amount_paid, DATE_FORMAT(created_at, '%Y-%m-%d') AS day
         FROM user_subscriptions
        WHERE is_collected = 1 AND created_at >= ?
        ORDER BY created_at`,
      [`${readFrom} 00:00:00`],
    );
    const planIds = [...new Set(paidRows.filter((r) => r.day >= from).map((r) => Number(r.plan_id)).filter(Boolean))];
    const [plans] = planIds.length
      ? await this.db.query<RowDataPacket[]>('SELECT id, name FROM plans WHERE id IN (?)', [planIds])
      : [[] as RowDataPacket[]];
    const planName = new Map(plans.map((p) => [Number(p.id), String(p.name || `Plan ${p.id}`)]));

    const empty = (): DayTotals => ({ signups: 0, cameBack: 0, openedPlans: 0, paid: 0, revenue: 0 });
    const byDay = new Map<string, DayTotals>();
    for (const r of daily) {
      byDay.set(String(r.day), { ...empty(), signups: num(r.signups), cameBack: num(r.came_back), openedPlans: num(r.opened_plans) });
    }
    const paidStudentsNow = new Set<number>();
    const paidStudentsBefore = new Set<number>();
    const byPlan = new Map<number, Set<number>>();
    let revenueNow = 0;
    let revenueBefore = 0;
    for (const r of paidRows) {
      const day = String(r.day);
      const entry = byDay.get(day) || empty();
      entry.paid += 1;
      entry.revenue += num(r.amount_paid);
      byDay.set(day, entry);
      if (day >= from) {
        paidStudentsNow.add(Number(r.user_id));
        revenueNow += num(r.amount_paid);
        const set = byPlan.get(Number(r.plan_id)) || new Set<number>();
        set.add(Number(r.user_id));
        byPlan.set(Number(r.plan_id), set);
      } else {
        paidStudentsBefore.add(Number(r.user_id));
        revenueBefore += num(r.amount_paid);
      }
    }

    // One entry per day of the window (days with nothing are zeros).
    const firstDay = days ? from : [...byDay.keys()].sort()[0] || today;
    const perDay: Array<{ day: string } & DayTotals> = [];
    for (let d = firstDay; d <= today; d = dayShift(d, 1)) {
      perDay.push({ day: d, ...(byDay.get(d) || empty()) });
      if (perDay.length > 3700) break;
    }
    const sum = (list: DayTotals[]) => list.reduce((t, x) => ({
      signups: t.signups + x.signups, cameBack: t.cameBack + x.cameBack, openedPlans: t.openedPlans + x.openedPlans,
      paid: t.paid + x.paid, revenue: t.revenue + x.revenue,
    }), empty());
    const now = sum(perDay);
    const totals = { signups: now.signups, cameBack: now.cameBack, openedPlans: now.openedPlans, paidStudents: paidStudentsNow.size, paidSubscriptions: now.paid, revenue: Math.round(revenueNow) };
    let previous: typeof totals | null = null;
    if (days) {
      const before = sum([...byDay.entries()].filter(([d]) => d >= readFrom && d < from).map(([, v]) => v));
      previous = { signups: before.signups, cameBack: before.cameBack, openedPlans: before.openedPlans, paidStudents: paidStudentsBefore.size, paidSubscriptions: before.paid, revenue: Math.round(revenueBefore) };
    }

    return {
      range: { key, days, from: firstDay, to: today },
      totals,
      previous,
      rates: {
        cameBackPct: pct(totals.cameBack, totals.signups),
        openedPlansPct: pct(totals.openedPlans, totals.signups),
        paidOfPlansPct: pct(totals.paidStudents, totals.openedPlans),
        paidPct: pct(totals.paidStudents, totals.signups),
      },
      perDay,
      paidByPlan: [...byPlan.entries()]
        .map(([id, set]) => ({ plan: planName.get(id) || `Plan ${id}`, students: set.size }))
        .sort((a, b) => b.students - a.students),
      tracking: { plansSince: await this.trackingSinceDay(), cameBackNote: 'Before tracking began, "came back" is estimated from the last sign-in day.' },
      currency: 'LKR',
      ai: await this.ai.describeAdvisorProvider(),
      generatedAt: new Date().toISOString(),
    };
  }

  /** The day tracking began (set by the schema step; 1 row by key, then kept in memory). */
  private async trackingSinceDay() {
    if (this.trackingSince) return this.trackingSince;
    const [rows] = await this.db.query<RowDataPacket[]>(
      "SELECT setting_value FROM system_settings WHERE setting_key = 'analytics_tracking_since' LIMIT 1",
    );
    const day = rows[0]?.setting_value ? String(rows[0].setting_value).slice(0, 10) : null;
    if (day) this.trackingSince = day;
    return day;
  }

  // ---------------------------------------------------------------- advice

  async advice(body: any) {
    const mode = String(body?.mode || '');
    if (!ADVICE_MODES.has(mode)) throw new BadRequestException('mode must be brief, ask, card or tasks');
    const question = clip(body?.question, 600);
    if (mode === 'ask' && !question) throw new BadRequestException('Type a question first');
    const card = String(body?.card || '');
    if (mode === 'card' && !CARD_TOPICS[card]) throw new BadRequestException('Unknown card');

    const numbers = this.safeNumbers(body?.numbers);
    const tasks = Array.isArray(body?.tasks) ? body.tasks.slice(0, 30).map((t: any) => ({
      title: clip(t?.title, 160), why: clip(t?.why, 300), col: TASK_COLS.has(String(t?.col)) ? String(t.col) : 'todo',
      doneAt: t?.doneAt ? clip(t.doneAt, 20) : null,
    })).filter((t: any) => t.title) : [];
    const history = Array.isArray(body?.history) ? body.history.slice(-6).map((h: any) => ({
      role: h?.role === 'ai' ? 'advisor' : 'admin', text: clip(h?.text, 1200),
    })).filter((h: any) => h.text) : [];

    const ask: Record<string, string> = {
      brief: 'Write this week\'s brief: the 3 most useful next steps, best first. If any task is done, say in the summary whether the numbers moved since it was done.',
      ask: `Answer the admin's question: "${question}". Put the direct answer in "summary" (at most 90 words). Add 0 to 3 steps only if they help.`,
      card: `Explain ${CARD_TOPICS[card]} in 2 sentences in "summary", then give 2 steps for it.`,
      tasks: 'Suggest 3 new tasks for the action board that are not already on it. Each title starts with a verb.',
    };

    const prompt = [
      'You advise the owner of xyndrome, a study app (web + iPhone/Android) for Sri Lankan medical students: lessons, question bank, mock exams, flashcards, OSCE.',
      'Students sign up free and pay for a subscription plan. The owner wants more students to pay and to keep studying.',
      'Use ONLY the numbers below. Quote them. Don\'t invent numbers. If the numbers are too small to judge, say so. Plain, short English. No jargon.',
      `Typical exam-prep apps: 20 to 40 % of students who open the plans buy; 25 to 40 % come back on another day.`,
      '',
      `NUMBERS (${numbers.range}): ${JSON.stringify(numbers)}`,
      tasks.length ? `ACTION BOARD: ${JSON.stringify(tasks)}` : 'ACTION BOARD: empty',
      history.length ? `CONVERSATION SO FAR: ${JSON.stringify(history)}` : '',
      '',
      `TASK: ${ask[mode]}`,
      'Return JSON only: {"summary": string, "steps": [{"title": string (at most 10 words), "why": string (at most 40 words, cite the numbers)}]}',
    ].filter(Boolean).join('\n');

    const { data, provider } = await this.ai.runAdvisorJson(prompt);
    const steps = Array.isArray(data?.steps) ? data.steps : [];
    return {
      mode,
      summary: clip(data?.summary, 1400),
      steps: steps.slice(0, 5).map((s: any) => ({ title: clip(s?.title, 140), why: clip(s?.why, 420) })).filter((s: any) => s.title),
      provider,
      at: new Date().toISOString(),
    };
  }

  /** Only known totals go to the AI (no names, emails or ids). */
  private safeNumbers(raw: any) {
    const t = raw?.totals || {};
    const p = raw?.previous || null;
    const r = raw?.rates || {};
    const pick = (o: any) => ({
      signups: num(o.signups), cameBack: num(o.cameBack), openedPlans: num(o.openedPlans),
      paidStudents: num(o.paidStudents), paidSubscriptions: num(o.paidSubscriptions), revenueLkr: num(o.revenue),
    });
    const perDay = Array.isArray(raw?.perDay) ? raw.perDay.slice(-120).map((d: any) => ({
      day: clip(d?.day, 10), signups: num(d?.signups), cameBack: num(d?.cameBack), openedPlans: num(d?.openedPlans), paid: num(d?.paid),
    })) : [];
    return {
      range: raw?.range?.days ? `last ${num(raw.range.days)} days` : 'all time',
      totals: pick(t),
      previousPeriod: p ? pick(p) : null,
      ratesPct: { cameBack: num(r.cameBackPct), openedPlans: num(r.openedPlansPct), paidOfOpenedPlans: num(r.paidOfPlansPct), paidOfSignups: num(r.paidPct) },
      paidByPlan: Array.isArray(raw?.paidByPlan) ? raw.paidByPlan.slice(0, 12).map((x: any) => ({ plan: clip(x?.plan, 60), students: num(x?.students) })) : [],
      perDay,
      openedPlansTrackedSince: raw?.tracking?.plansSince ? clip(raw.tracking.plansSince, 10) : 'not yet',
    };
  }

  // ---------------------------------------------------------------- tasks

  async listTasks() {
    const [rows] = await this.db.query<RowDataPacket[]>(
      `SELECT id, title, why, col, source,
              DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS createdAt,
              DATE_FORMAT(done_at, '%Y-%m-%d') AS doneAt
         FROM admin_analytics_tasks ORDER BY id DESC LIMIT 100`,
    );
    return rows.map((r) => ({ id: Number(r.id), title: r.title, why: r.why, col: r.col, source: r.source, createdAt: r.createdAt, doneAt: r.doneAt || null }));
  }

  async addTasks(body: any) {
    const list = (Array.isArray(body?.tasks) ? body.tasks : [body]).slice(0, 10)
      .map((t: any) => ({ title: clip(t?.title, 200), why: clip(t?.why, 600), source: t?.source === 'ai' ? 'ai' : 'manual' }))
      .filter((t: any) => t.title);
    if (!list.length) throw new BadRequestException('A task needs a title');
    const created: any[] = [];
    for (const t of list) {
      const [res] = await this.db.query<ResultSetHeader>(
        'INSERT INTO admin_analytics_tasks (title, why, source) VALUES (?, ?, ?)', [t.title, t.why, t.source]);
      created.push({ id: res.insertId, ...t, col: 'todo', createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '), doneAt: null });
    }
    return created;
  }

  async updateTask(id: number, body: any) {
    const sets: string[] = [];
    const params: unknown[] = [];
    if (body?.col !== undefined) {
      const col = String(body.col);
      if (!TASK_COLS.has(col)) throw new BadRequestException('col must be todo, doing or done');
      sets.push('col = ?', "done_at = IF(? = 'done', COALESCE(done_at, NOW()), NULL)");
      params.push(col, col);
    }
    if (body?.title !== undefined) {
      const title = clip(body.title, 200);
      if (!title) throw new BadRequestException('A task needs a title');
      sets.push('title = ?');
      params.push(title);
    }
    if (body?.why !== undefined) { sets.push('why = ?'); params.push(clip(body.why, 600)); }
    if (!sets.length) throw new BadRequestException('Nothing to change');
    const [res] = await this.db.query<ResultSetHeader>(`UPDATE admin_analytics_tasks SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    if (!res.affectedRows) throw new NotFoundException('Task not found');
    return { ok: true, id };
  }

  async deleteTask(id: number) {
    const [res] = await this.db.query<ResultSetHeader>('DELETE FROM admin_analytics_tasks WHERE id = ?', [id]);
    if (!res.affectedRows) throw new NotFoundException('Task not found');
    return { ok: true, id };
  }
}
