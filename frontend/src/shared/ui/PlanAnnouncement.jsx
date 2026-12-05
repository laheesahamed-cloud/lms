import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore.js';
import { AppOnlyGate } from './AppOnlyGate.jsx';

// 10.98: an announcement popup that looks like the Q-Bank locked popup
// (owner: "a popup like an announcement wherever in the app, except the
// studying parts"). Free-plan / no-plan students only, decided from the
// signed-in user the app already holds — no request. Shows after 30 seconds
// of browsing, at most once a day; never on study screens or the Plans pages.
const DELAY_MS = 30_000;
const STORAGE_KEY = 'lms_plan_announce_day';

// Study screens and the plans / checkout pages: never interrupt these.
const QUIET_ROUTES = [
  /^\/(?:app\/)?quizzes\/[^/]+(?:\/practice-review)?$/,
  /^\/(?:app\/)?lessons\/[^/]+$/,
  /^\/(?:app\/)?ai-notes\/[^/]+$/,
  /^\/(?:app\/)?study\/lesson\//,
  /^\/(?:app\/)?flashcards(?:\/|$)/,
  /^\/(?:app\/)?(?:ecg|auscultation)\/quiz/,
  /^\/(?:app\/)?(?:subscriptions|checkout|billing)(?:\/|$)/,
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function shownToday() {
  try { return window.localStorage.getItem(STORAGE_KEY) === todayKey(); } catch { return false; }
}

function markShown() {
  try { window.localStorage.setItem(STORAGE_KEY, todayKey()); } catch { /* private mode: show again next visit */ }
}

export function PlanAnnouncement() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [open, setOpen] = useState(false);
  const onFreePlan = user?.role === 'student'
    && (!user?.hasActiveSubscription || /^free$/i.test(String(user?.currentPlanName || '').trim()));
  const quiet = QUIET_ROUTES.some((re) => re.test(location.pathname));

  useEffect(() => {
    if (!onFreePlan || quiet || open || shownToday()) return undefined;
    const timer = window.setTimeout(() => {
      if (shownToday()) return;
      markShown();
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [onFreePlan, quiet, open]);

  // Moving into a study screen closes it.
  useEffect(() => {
    if (quiet && open) setOpen(false);
  }, [quiet, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return createPortal((
    <div
      className="fixed inset-0 z-[11000] bg-[rgba(15,23,42,0.30)] backdrop-blur-md dark:bg-[rgba(2,6,23,0.66)]"
      onClick={() => setOpen(false)}
    >
      <div
        className="fixed left-1/2 top-1/2 w-[min(720px,calc(100vw-32px))] max-h-[calc(100dvh-32px)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-[var(--ds-card-radius-compact)] app-gate-dialog border border-line-soft p-5 shadow-[var(--ds-floating-shadow)] dark:border-white/[0.09]"
        role="dialog"
        aria-modal="true"
        aria-label="Xyndrome plans"
        onClick={(event) => event.stopPropagation()}
      >
        <AppOnlyGate
          title="Unlock every lesson and question"
          message="Get a plan here, or study anywhere in the Xyndrome app."
          hint="Made for the smoothest, best study experience."
          action={(
            <button
              type="button"
              className="app-gate-plans"
              onClick={() => { setOpen(false); navigate('/subscriptions'); }}
            >
              View plans
            </button>
          )}
        />
        <button
          type="button"
          aria-label="Close"
          className="absolute right-3 top-3 z-[1] grid h-9 w-9 border-0 bg-transparent place-items-center rounded-full text-[#5d6475] transition-colors hover:bg-black/[0.06] dark:text-[#a1a7b5] dark:hover:bg-white/[0.08]"
          onClick={() => setOpen(false)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
    </div>
  ), document.body);
}
