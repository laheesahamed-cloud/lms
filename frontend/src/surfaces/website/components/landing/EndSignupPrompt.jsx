import { lazy, Suspense, useEffect, useState } from 'react';

const GetStartedSheet = lazy(() => import('../GetStartedSheet.jsx'));

// Closing it hides it on this browser for a week.
const DISMISS_KEY = 'xy_end_signup_closed_at';
const HIDE_FOR_MS = 7 * 24 * 60 * 60 * 1000;

function closedRecently() {
  try {
    const at = Number(window.localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < HIDE_FOR_MS;
  } catch {
    return false;
  }
}

function rememberClosed() {
  try { window.localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* private mode */ }
}

// Another popup or the sheet is already on screen: don't stack a second one.
function somethingOpen() {
  return Boolean(document.querySelector('.try-sheet, [aria-label="Study in the xyndrome app"]'));
}

/**
 * Opens the "Create your free account" sheet once, by itself, when the
 * site footer starts to show at the end of the landing page. ?signup=1 forces it (testing).
 */
export function EndSignupPrompt({ ready = true, disabled = false }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).has('signup');
    if (!ready || disabled || (!forced && closedRecently())) return undefined;
    const check = () => {
      // The dark site footer has started to show at the bottom of the screen.
      const footer = document.getElementById('site-footer');
      const reached = footer
        ? footer.getBoundingClientRect().top < window.innerHeight
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 120;
      if (!reached || somethingOpen()) return;
      window.removeEventListener('scroll', check);
      setOpen(true);
    };
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [ready, disabled]);

  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <GetStartedSheet
        title="There's a lot more inside"
        lead="Make a free account to explore hundreds of free MCQs and lessons. It takes a few seconds."
        onClose={() => { rememberClosed(); setOpen(false); }}
      />
    </Suspense>
  );
}

export default EndSignupPrompt;
