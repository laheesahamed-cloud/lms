import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addAnalyticsTasks,
  askAnalyticsAdvisor,
  deleteAnalyticsTask,
  fetchAnalyticsNumbers,
  fetchAnalyticsTasks,
  updateAnalyticsTask,
} from '../../../../shared/api/analytics.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { AppHeader } from '../../../../shared/layout/AppHeader.jsx';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';

// 10.67: admin Analytics + AI advisor. Four layouts on the same numbers:
// 1 numbers + chat, 2 weekly brief, 3 ask AI per card, 4 action board.
// Numbers: 1 request (one row per day + paid rows). AI: 1 request per answer,
// sending only the totals shown here (no names or emails).

const RANGES = [
  { key: '7', label: '7 days' },
  { key: '30', label: '30 days' },
  { key: '90', label: '90 days' },
  { key: 'all', label: 'All time' },
];
const LAYOUTS = [
  { key: '1', label: 'Numbers + chat' },
  { key: '2', label: 'Weekly brief' },
  { key: '3', label: 'Ask AI per card' },
  { key: '4', label: 'Action board' },
];
const CHIPS = [
  'What should I do next?',
  "Why aren't students paying?",
  "Why don't they come back?",
  'How do I get more sign-ups?',
];
const LAYOUT_KEY = 'admin.analytics.layout';
const BRIEF_KEY = 'admin.analytics.brief';
const CHAT_KEY = 'admin.analytics.chat';

const a = {
  card: cx(ui.panelCard, 'min-w-0'),
  head: 'mb-3 flex items-center justify-between gap-2',
  title: 'm-0 text-[15px] font-extrabold text-ink-strong',
  sub: 'text-[12px] font-semibold text-ink-soft',
  kpis: 'grid grid-cols-4 gap-3 max-[900px]:grid-cols-2',
  kpi: 'min-w-0 rounded-xl border border-line-soft bg-surface-1 px-4 py-3',
  kpiLabel: 'm-0 text-[12px] font-bold text-ink-soft',
  kpiValue: 'mt-1 block text-[26px] font-black leading-tight text-ink-strong',
  kpiNote: 'block text-[11.5px] font-semibold text-ink-soft',
  seg: 'inline-flex flex-wrap gap-1 rounded-xl border border-line-soft bg-surface-1 p-1',
  segBtn: 'rounded-lg border-0 bg-transparent px-3 py-1.5 text-[13px] font-bold text-ink-medium transition-colors hover:text-brand-primary',
  segOn: '!bg-[var(--color-primary-light)] !text-brand-primary',
  ai: 'rounded-xl bg-[var(--color-primary-light)] px-4 py-3 text-[13.5px] leading-relaxed text-ink-strong',
  me: 'ml-auto max-w-[85%] rounded-xl bg-ink-strong px-3.5 py-2 text-[13.5px] text-surface-1',
  chip: 'rounded-full border border-line-soft bg-surface-1 px-3 py-1 text-[12px] font-semibold text-ink-medium hover:border-brand-primary/40 hover:text-brand-primary',
  btn: cx(ui.secondaryButton, '!min-h-9 !px-3 !text-[13px]'),
  btnPri: cx(ui.primaryButton, '!min-h-9 !px-4 !text-[13px]'),
  small: 'rounded-lg border border-line-soft bg-surface-1 px-2 py-0.5 text-[11.5px] font-bold text-ink-medium hover:text-brand-primary',
  note: 'mt-2 text-[11.5px] leading-relaxed text-ink-soft',
  error: 'rounded-xl border border-red-500/25 bg-red-500/5 px-4 py-3 text-[13px] font-semibold text-red-600',
};

const fmt = (n) => new Intl.NumberFormat().format(Math.round(Number(n) || 0));
const pctText = (n) => `${Math.round((Number(n) || 0) * 10) / 10}%`;
const rangeWord = (range) => (range?.days ? `last ${range.days} days` : 'all time');

function readJson(key, fallback, store = localStorage) {
  try { return JSON.parse(store.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
function writeJson(key, value, store = localStorage) {
  try { store.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}

function Delta({ now, before, range }) {
  if (before === null || before === undefined || !range?.days) return null;
  const d = Number(now || 0) - Number(before || 0);
  if (!d) return <span className={a.kpiNote}>same as the {range.days} days before</span>;
  return (
    <span className={cx(a.kpiNote, d > 0 ? '!text-emerald-600' : '!text-red-600')}>
      {d > 0 ? '+' : ''}{fmt(d)} vs the {range.days} days before
    </span>
  );
}

function Kpis({ data }) {
  const t = data.totals;
  const p = data.previous;
  const r = data.rates;
  return (
    <div className={a.kpis}>
      <div className={a.kpi}><p className={a.kpiLabel}>Sign-ups</p><b className={a.kpiValue}>{fmt(t.signups)}</b><Delta now={t.signups} before={p?.signups} range={data.range} /></div>
      <div className={a.kpi}><p className={a.kpiLabel}>Came back another day</p><b className={a.kpiValue}>{fmt(t.cameBack)}</b><span className={a.kpiNote}>{pctText(r.cameBackPct)} of sign-ups</span></div>
      <div className={a.kpi}><p className={a.kpiLabel}>Opened plans</p><b className={a.kpiValue}>{fmt(t.openedPlans)}</b><span className={a.kpiNote}>{pctText(r.openedPlansPct)} of sign-ups</span></div>
      <div className={a.kpi}><p className={a.kpiLabel}>Paid students</p><b className={a.kpiValue}>{fmt(t.paidStudents)}</b><span className={a.kpiNote}>{data.currency} {fmt(t.revenue)}{t.openedPlans >= t.paidStudents && t.openedPlans ? ` · ${pctText(r.paidOfPlansPct)} of plan viewers` : ''}</span></div>
    </div>
  );
}

function Funnel({ data }) {
  const t = data.totals;
  const steps = [
    ['Signed up', t.signups],
    ['Came back another day', t.cameBack],
    ['Opened plans', t.openedPlans],
    ['Paid', t.paidStudents],
  ];
  const top = Math.max(t.signups, 1);
  return (
    <div>
      {steps.map(([label, value], i) => (
        <div key={label}>
          <div className="my-2 grid grid-cols-[150px_minmax(0,1fr)_70px] items-center gap-3 text-[13px] max-[560px]:grid-cols-[110px_minmax(0,1fr)_56px]">
            <span className="font-semibold text-ink-medium">{label}</span>
            <div className="h-6 overflow-hidden rounded-lg bg-[var(--color-primary-light)]">
              <span className="block h-full rounded-lg bg-brand-primary transition-[width] duration-500" style={{ width: `${value ? Math.max(2, Math.min(100, (value / top) * 100)) : 0}%` }} />
            </div>
            <span className="text-right font-extrabold text-ink-strong">{fmt(value)}</span>
          </div>
          {i < steps.length - 1 && value > steps[i + 1][1] ? (
            <div className="-mt-1 pl-[162px] text-[11px] font-semibold text-red-600 max-[560px]:pl-[122px]">−{fmt(value - steps[i + 1][1])} stop here</div>
          ) : null}
        </div>
      ))}
      <p className={a.note}>
        Opened plans counts from {data.tracking?.plansSince || 'the deploy day'}. {data.tracking?.cameBackNote}
      </p>
    </div>
  );
}

function CameBack({ data }) {
  const t = data.totals;
  const p = data.previous;
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(96px,1fr))] gap-2.5 [&_p]:whitespace-nowrap">
      <div className="rounded-xl bg-surface-1 px-3 py-2.5"><p className={a.kpiLabel}>Rate</p><b className="text-[20px] font-black text-ink-strong">{pctText(data.rates.cameBackPct)}</b></div>
      <div className="rounded-xl bg-surface-1 px-3 py-2.5"><p className={a.kpiLabel}>Students</p><b className="text-[20px] font-black text-ink-strong">{fmt(t.cameBack)}</b></div>
      <div className="rounded-xl bg-surface-1 px-3 py-2.5"><p className={a.kpiLabel}>Days before</p><b className="text-[20px] font-black text-ink-strong">{p ? fmt(p.cameBack) : '—'}</b></div>
    </div>
  );
}

function DayChart({ data }) {
  const days = data.perDay || [];
  const max = Math.max(1, ...days.map((d) => d.signups));
  return (
    <div>
      <div className="flex h-[120px] items-end gap-[2px]" role="img" aria-label={`Sign-ups per day, ${rangeWord(data.range)}`}>
        {days.map((d) => (
          <span
            key={d.day}
            title={`${d.day}: ${d.signups} sign-ups · ${d.cameBack} came back · ${d.openedPlans} opened plans · ${d.paid} paid`}
            className="min-w-[2px] flex-1 rounded-t-[3px] bg-brand-primary/80 hover:bg-brand-primary"
            style={{ height: `${d.signups ? Math.max(4, (d.signups / max) * 100) : 1}%` }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-ink-soft">
        <span>{days[0]?.day}</span><span>{fmt(data.totals.signups)} sign-ups</span><span>{days[days.length - 1]?.day}</span>
      </div>
    </div>
  );
}

function PaidByPlan({ data }) {
  const list = data.paidByPlan || [];
  if (!list.length) return <p className="m-0 text-[13px] text-ink-soft">No payments in this range.</p>;
  const max = Math.max(1, ...list.map((x) => x.students));
  return (
    <div className="grid gap-2">
      {list.map((x) => (
        <div key={x.plan} className="grid grid-cols-[minmax(0,140px)_minmax(0,1fr)_36px] items-center gap-2 text-[13px]">
          <span className="truncate font-semibold text-ink-medium">{x.plan}</span>
          <div className="h-2 overflow-hidden rounded bg-surface-1"><span className="block h-full bg-brand-primary/70" style={{ width: `${(x.students / max) * 100}%` }} /></div>
          <span className="text-right font-extrabold">{fmt(x.students)}</span>
        </div>
      ))}
    </div>
  );
}

function Advice({ value }) {
  if (!value) return null;
  return (
    <div className={a.ai}>
      {value.summary ? <p className="m-0">{value.summary}</p> : null}
      {value.steps?.length ? (
        <ol className="mb-0 mt-2 grid gap-1.5 pl-5">
          {value.steps.map((s, i) => (
            <li key={i}><b className="font-extrabold">{s.title}.</b> {s.why}</li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function Thinking() {
  return (
    <div className={a.ai} aria-live="polite">
      <span className="inline-flex gap-1">
        {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse rounded-full bg-brand-primary" style={{ animationDelay: `${i * 150}ms` }} />)}
      </span>
      <span className="ml-2 text-[12.5px] text-ink-soft">Thinking…</span>
    </div>
  );
}

function Card({ title, sub, action, children }) {
  return (
    <section className={a.card}>
      <div className={a.head}><h3 className={a.title}>{title}</h3>{action || (sub ? <span className={a.sub}>{sub}</span> : null)}</div>
      {children}
    </section>
  );
}

function ProviderLine({ ai }) {
  if (!ai) return null;
  if (!ai.ready) {
    return (
      <span className="text-[12px] font-semibold text-amber-700">
        {ai.label ? `${ai.label} is selected but has no working API key.` : 'No AI provider is set.'}{' '}
        <Link to="/settings" className="text-brand-primary">Add it in Settings</Link>
      </span>
    );
  }
  return (
    <span className="text-[12px] font-semibold text-ink-soft">
      AI: {ai.label} · {ai.model} <Link to="/settings" className="ml-1 text-brand-primary">Change</Link>
    </span>
  );
}

function Chat({ messages, busy, onAsk, onClear, tall }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy]);
  const submit = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) { setErr('Type a question first'); return; }
    setText('');
    onAsk(q);
  };
  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className={cx('flex flex-col gap-2.5 overflow-auto pr-1', tall ? 'max-h-[520px]' : 'max-h-[380px]')}>
        {!messages.length && !busy ? <p className="m-0 text-[13px] text-ink-soft">Ask anything about these numbers.</p> : null}
        {messages.map((m, i) => (m.role === 'me'
          ? <div key={i} className={a.me}>{m.text}</div>
          : m.error ? <div key={i} className={a.error}>{m.error}</div> : <Advice key={i} value={m.advice} />))}
        {busy ? <Thinking /> : null}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CHIPS.map((c) => <button key={c} type="button" className={a.chip} disabled={busy} onClick={() => onAsk(c)}>{c}</button>)}
      </div>
      <form className="flex gap-2" onSubmit={submit}>
        <input
          className={cx(ui.input, 'min-w-0 flex-1')}
          value={text}
          onChange={(e) => { setText(e.target.value); if (err) setErr(''); }}
          placeholder="Ask about your numbers"
          aria-label="Ask the AI advisor"
          maxLength={600}
        />
        <button type="submit" className={a.btnPri} disabled={busy}>Ask</button>
        {messages.length ? <button type="button" className={a.btn} onClick={onClear} disabled={busy}>Clear</button> : null}
      </form>
      {err ? <p className="m-0 text-[12.5px] font-semibold text-red-600">{err}</p> : null}
      <p className="m-0 text-[11.5px] text-ink-soft">The AI gets totals only, never names or emails. Each question is 1 AI call.</p>
    </div>
  );
}

function Board({ tasks, busy, onMove, onDelete, onSuggest, onAdd, error }) {
  const [title, setTitle] = useState('');
  const cols = [['todo', 'To do'], ['doing', 'Doing'], ['done', 'Done']];
  const next = { todo: 'doing', doing: 'done' };
  const prev = { doing: 'todo', done: 'doing' };
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <form className="flex min-w-0 flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { onAdd(title.trim()); setTitle(''); } }}>
          <input className={cx(ui.input, 'min-w-0 flex-1')} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add your own task" aria-label="New task" maxLength={200} />
          <button type="submit" className={a.btn}>Add</button>
        </form>
        <button type="button" className={a.btnPri} onClick={onSuggest} disabled={busy}>{busy ? 'Thinking…' : 'Suggest next steps'}</button>
      </div>
      {error ? <div className={a.error}>{error}</div> : null}
      <div className="grid grid-cols-3 gap-3 max-[900px]:grid-cols-1">
        {cols.map(([key, label]) => {
          const list = tasks.filter((t) => t.col === key);
          return (
            <div key={key} className="min-h-[200px] rounded-xl bg-surface-1 p-2.5">
              <h4 className="m-1 mb-2.5 flex justify-between text-[13px] font-extrabold text-ink-medium">{label}<span>{list.length}</span></h4>
              {list.length ? list.map((t) => (
                <div key={t.id} className="mb-2 rounded-xl border border-line-soft bg-[var(--surface-card)] px-3 py-2.5 text-[13px]">
                  <div>
                    {t.source === 'ai' ? <span className="mr-1.5 rounded bg-[var(--color-primary-light)] px-1.5 py-0.5 text-[10px] font-extrabold text-brand-primary">AI</span> : null}
                    <b className="font-bold">{t.title}</b>
                  </div>
                  {t.why ? <div className="mt-1 text-[12px] leading-snug text-ink-soft">{t.why}</div> : null}
                  {t.doneAt ? <div className="mt-1 text-[11px] font-semibold text-emerald-600">Done {t.doneAt}</div> : null}
                  <div className="mt-2 flex gap-1">
                    {prev[key] ? <button type="button" className={a.small} onClick={() => onMove(t, prev[key])} aria-label={`Move ${t.title} back`}>←</button> : null}
                    {next[key] ? <button type="button" className={a.small} onClick={() => onMove(t, next[key])} aria-label={`Move ${t.title} forward`}>→</button> : null}
                    <button type="button" className={a.small} onClick={() => onDelete(t)} aria-label={`Remove ${t.title}`}>✕</button>
                  </div>
                </div>
              )) : <p className="m-1 text-[12px] text-ink-soft">Nothing here</p>}
            </div>
          );
        })}
      </div>
      <p className="m-0 text-[11.5px] text-ink-soft">The next brief checks whether finished tasks moved the numbers.</p>
    </div>
  );
}

export function AdminAnalyticsPage() {
  const [range, setRange] = useState('30');
  const [layout, setLayout] = useState(() => readJson(LAYOUT_KEY, '2'));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [chat, setChat] = useState(() => readJson(CHAT_KEY, [], sessionStorage));
  const [chatBusy, setChatBusy] = useState(false);
  const [brief, setBrief] = useState(() => readJson(BRIEF_KEY, null));
  const [briefBusy, setBriefBusy] = useState(false);
  const [briefError, setBriefError] = useState('');
  const [showBriefChat, setShowBriefChat] = useState(false);
  const [cardAnswers, setCardAnswers] = useState({});

  const [tasks, setTasks] = useState(null);
  const [tasksBusy, setTasksBusy] = useState(false);
  const [tasksError, setTasksError] = useState('');

  const load = useCallback(async (r) => {
    setLoading(true);
    setError('');
    try {
      setData(await fetchAnalyticsNumbers(r));
    } catch (e) {
      setError(getErrorMessage(e, 'Could not load the numbers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(range); }, [range, load]);
  useEffect(() => { writeJson(LAYOUT_KEY, layout); }, [layout]);
  useEffect(() => { writeJson(CHAT_KEY, chat.slice(-30), sessionStorage); }, [chat]);
  useEffect(() => { setCardAnswers({}); }, [range]);

  // Tasks only when a layout uses them (board, and the brief reads done tasks).
  useEffect(() => {
    if (tasks !== null || (layout !== '4' && layout !== '2')) return;
    fetchAnalyticsTasks().then(setTasks).catch((e) => { setTasks([]); setTasksError(getErrorMessage(e, 'Could not load tasks.')); });
  }, [layout, tasks]);

  const payloadBase = useMemo(() => (data ? {
    numbers: { range: data.range, totals: data.totals, previous: data.previous, rates: data.rates, perDay: data.perDay, paidByPlan: data.paidByPlan, tracking: data.tracking },
    tasks: (tasks || []).map((t) => ({ title: t.title, why: t.why, col: t.col, doneAt: t.doneAt })),
  } : null), [data, tasks]);

  const ask = async (question) => {
    if (!payloadBase || chatBusy) return;
    const history = chat.slice(-6).map((m) => ({ role: m.role === 'me' ? 'admin' : 'ai', text: m.role === 'me' ? m.text : [m.advice?.summary, ...(m.advice?.steps || []).map((s) => `${s.title}: ${s.why}`)].filter(Boolean).join(' ') }));
    setChat((c) => [...c, { role: 'me', text: question }]);
    setChatBusy(true);
    try {
      const advice = await askAnalyticsAdvisor({ ...payloadBase, mode: 'ask', question, history });
      setChat((c) => [...c, { role: 'ai', advice }]);
    } catch (e) {
      setChat((c) => [...c, { role: 'ai', error: getErrorMessage(e, 'The AI did not answer. Try again.') }]);
    } finally {
      setChatBusy(false);
    }
  };

  const writeBrief = async () => {
    if (!payloadBase || briefBusy) return;
    setBriefBusy(true);
    setBriefError('');
    try {
      const advice = await askAnalyticsAdvisor({ ...payloadBase, mode: 'brief' });
      const value = { ...advice, range: rangeWord(data.range) };
      setBrief(value);
      writeJson(BRIEF_KEY, value);
    } catch (e) {
      setBriefError(getErrorMessage(e, 'The AI did not answer. Try again.'));
    } finally {
      setBriefBusy(false);
    }
  };

  const askCard = async (card) => {
    if (!payloadBase) return;
    setCardAnswers((s) => ({ ...s, [card]: { busy: true } }));
    try {
      const advice = await askAnalyticsAdvisor({ ...payloadBase, mode: 'card', card });
      setCardAnswers((s) => ({ ...s, [card]: { advice } }));
    } catch (e) {
      setCardAnswers((s) => ({ ...s, [card]: { error: getErrorMessage(e, 'The AI did not answer. Try again.') } }));
    }
  };

  const suggestTasks = async () => {
    if (!payloadBase || tasksBusy) return;
    setTasksBusy(true);
    setTasksError('');
    try {
      const advice = await askAnalyticsAdvisor({ ...payloadBase, mode: 'tasks' });
      const have = new Set((tasks || []).map((t) => t.title.toLowerCase()));
      const fresh = (advice.steps || []).filter((s) => !have.has(s.title.toLowerCase())).map((s) => ({ title: s.title, why: s.why, source: 'ai' }));
      if (fresh.length) {
        const created = await addAnalyticsTasks(fresh);
        setTasks((list) => [...created, ...(list || [])]);
      } else {
        setTasksError('No new ideas for these numbers.');
      }
    } catch (e) {
      setTasksError(getErrorMessage(e, 'Could not suggest tasks.'));
    } finally {
      setTasksBusy(false);
    }
  };

  const addTask = async (title) => {
    try {
      const created = await addAnalyticsTasks([{ title, source: 'manual' }]);
      setTasks((list) => [...created, ...(list || [])]);
    } catch (e) { setTasksError(getErrorMessage(e, 'Could not add the task.')); }
  };
  const moveTask = async (task, col) => {
    const before = tasks;
    const doneAt = col === 'done' ? new Date().toISOString().slice(0, 10) : null;
    setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, col, doneAt } : t)));
    try { await updateAnalyticsTask(task.id, { col }); } catch (e) { setTasks(before); setTasksError(getErrorMessage(e, 'Could not move the task.')); }
  };
  const removeTask = async (task) => {
    const before = tasks;
    setTasks((list) => list.filter((t) => t.id !== task.id));
    try { await deleteAnalyticsTask(task.id); } catch (e) { setTasks(before); setTasksError(getErrorMessage(e, 'Could not remove the task.')); }
  };

  const cardAction = (card) => {
    const s = cardAnswers[card];
    return <button type="button" className={a.small} disabled={s?.busy} onClick={() => askCard(card)}>{s?.busy ? 'Thinking…' : 'Ask AI'}</button>;
  };
  const cardAnswer = (card) => {
    const s = cardAnswers[card];
    if (!s) return null;
    return <div className="mt-3">{s.busy ? <Thinking /> : s.error ? <div className={a.error}>{s.error}</div> : <Advice value={s.advice} />}</div>;
  };

  return (
    <main className={ui.screenShell}>
      <section className={ui.managementLayout}>
        <AppHeader title="Analytics" subtitle="Where students stop, who comes back, and what to do next" />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className={a.seg} role="group" aria-label="Date range">
            {RANGES.map((r) => (
              <button key={r.key} type="button" className={cx(a.segBtn, range === r.key && a.segOn)} aria-pressed={range === r.key} onClick={() => setRange(r.key)}>{r.label}</button>
            ))}
          </div>
          <button type="button" className={a.btn} onClick={() => load(range)} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
          <span className="ml-auto"><ProviderLine ai={data?.ai} /></span>
        </div>

        <div className={a.seg} role="group" aria-label="Layout">
          {LAYOUTS.map((l, i) => (
            <button key={l.key} type="button" className={cx(a.segBtn, layout === l.key && a.segOn)} aria-pressed={layout === l.key} onClick={() => setLayout(l.key)}>{i + 1} · {l.label}</button>
          ))}
        </div>

        {error ? <div className={a.error}>{error} <button type="button" className={cx(a.small, 'ml-2')} onClick={() => load(range)}>Try again</button></div> : null}
        {!data && loading ? <div className={a.card}><p className="m-0 text-[13px] text-ink-soft">Loading numbers…</p></div> : null}

        {data ? (
          <>
            <Kpis data={data} />

            {layout === '1' ? (
              <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)] items-start gap-4 max-[1080px]:grid-cols-1">
                <div className="grid gap-4">
                  <Card title="Where students stop" sub="Funnel"><Funnel data={data} /></Card>
                  <div className="grid grid-cols-2 gap-4 max-[700px]:grid-cols-1">
                    <Card title="Came back"><CameBack data={data} /></Card>
                    <Card title="Paid by plan"><PaidByPlan data={data} /></Card>
                  </div>
                  <Card title="Sign-ups per day"><DayChart data={data} /></Card>
                </div>
                <section className={cx(a.card, 'sticky top-4')}>
                  <div className={a.head}><h3 className={a.title}>AI advisor</h3></div>
                  <Chat messages={chat} busy={chatBusy} onAsk={ask} onClear={() => setChat([])} tall />
                </section>
              </div>
            ) : null}

            {layout === '2' ? (
              <div className="grid gap-4">
                <section className={a.card}>
                  <div className={a.head}>
                    <h3 className={a.title}>This week's brief</h3>
                    <span className={a.sub}>{brief?.at ? `Written ${new Date(brief.at).toLocaleString()} · ${brief.range}` : 'Not written yet'}</span>
                  </div>
                  {briefBusy ? <Thinking /> : brief ? <Advice value={brief} /> : <p className="m-0 text-[13px] text-ink-soft">Press "Write new brief" and the AI reads these numbers and gives the 3 best next steps.</p>}
                  {briefError ? <div className={cx(a.error, 'mt-3')}>{briefError}</div> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={a.btnPri} onClick={writeBrief} disabled={briefBusy}>{briefBusy ? 'Writing…' : 'Write new brief'}</button>
                    <button type="button" className={a.btn} onClick={() => setShowBriefChat((v) => !v)}>{showBriefChat ? 'Hide questions' : 'Ask a question'}</button>
                  </div>
                  {showBriefChat ? <div className="mt-4 border-t border-line-soft pt-4"><Chat messages={chat} busy={chatBusy} onAsk={ask} onClear={() => setChat([])} /></div> : null}
                  <p className={a.note}>1 AI call per brief. Totals only, never names or emails.</p>
                </section>
                <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
                  <Card title="Where students stop"><Funnel data={data} /></Card>
                  <Card title="Came back"><CameBack data={data} /></Card>
                </div>
                <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
                  <Card title="Sign-ups per day"><DayChart data={data} /></Card>
                  <Card title="Paid by plan"><PaidByPlan data={data} /></Card>
                </div>
              </div>
            ) : null}

            {layout === '3' ? (
              <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
                <Card title="Where students stop" action={cardAction('funnel')}><Funnel data={data} />{cardAnswer('funnel')}</Card>
                <Card title="Came back" action={cardAction('cameBack')}><CameBack data={data} />{cardAnswer('cameBack')}</Card>
                <Card title="Sign-ups per day" action={cardAction('signups')}><DayChart data={data} />{cardAnswer('signups')}</Card>
                <Card title="Paid by plan" action={cardAction('paid')}><PaidByPlan data={data} />{cardAnswer('paid')}</Card>
              </div>
            ) : null}

            {layout === '4' ? (
              <div className="grid gap-4">
                <Card title="Next steps">
                  {tasks === null ? <p className="m-0 text-[13px] text-ink-soft">Loading tasks…</p> : (
                    <Board tasks={tasks} busy={tasksBusy} error={tasksError} onMove={moveTask} onDelete={removeTask} onSuggest={suggestTasks} onAdd={addTask} />
                  )}
                </Card>
                <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
                  <Card title="Where students stop"><Funnel data={data} /></Card>
                  <Card title="Came back"><CameBack data={data} /></Card>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </section>
    </main>
  );
}
