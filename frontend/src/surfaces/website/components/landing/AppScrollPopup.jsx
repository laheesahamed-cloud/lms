import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppOnlyGate } from '../../../../shared/ui/AppOnlyGate.jsx';

const GetStartedSheet = lazy(() => import('../GetStartedSheet.jsx'));

// Closing it hides it on this browser for a week.
const DISMISS_KEY = 'xy_app_popup_closed_at';
const HIDE_FOR_MS = 7 * 24 * 60 * 60 * 1000;
const FADE_MS = 320;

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

/**
 * The Q-Bank "locked set" popup look (AppOnlyGate in a centred dialog), shown
 * once on the landing page, 5 seconds after the visitor scrolls past the hero.
 * Close with the X or a tap outside.
 */
export function AppScrollPopup({ ready = true }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // drives the fade in / out
  const [joinOpen, setJoinOpen] = useState(false);
  // Phones get "download the app"; computers can't install it, so they get
  // "create your free account" (the web app works there).
  const [onPhone] = useState(() => typeof window !== 'undefined'
    && Boolean(window.matchMedia?.('(hover: none) and (pointer: coarse)').matches));

  // Opens 5 seconds after the visitor scrolls past the hero (the section
  // after it, #after-hero, comes into view).
  useEffect(() => {
    // ?popup=1 shows it again even after it was closed (for checking it).
    const forced = new URLSearchParams(window.location.search).has('popup');
    if (!ready || (!forced && closedRecently())) return undefined;
    let timer = 0;
    const check = () => {
      const after = document.getElementById('after-hero');
      if (!after || after.getBoundingClientRect().top > window.innerHeight * 0.7) return;
      window.removeEventListener('scroll', check);
      timer = window.setTimeout(() => {
        setOpen(true);
        // Next frame, so the browser paints the hidden state first and then fades in.
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => setShown(true)));
      }, 5000);
    };
    window.addEventListener('scroll', check, { passive: true });
    check();
    return () => { window.removeEventListener('scroll', check); window.clearTimeout(timer); };
  }, [ready]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (typeof document === 'undefined') return null;

  // Fade out first, then remove it.
  function close(after) {
    rememberClosed();
    setShown(false);
    window.setTimeout(() => { setOpen(false); after?.(); }, FADE_MS);
  }

  return (
    <>
      {open ? createPortal((
        <div
          className={`fixed inset-0 z-[11000] bg-[rgba(15,23,42,0.30)] backdrop-blur-md transition-opacity ease-out motion-reduce:transition-none dark:bg-[rgba(2,6,23,0.66)] ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          style={{ transitionDuration: `${FADE_MS}ms` }}
          onClick={() => close()}
        >
          <div
            style={{
              transform: shown ? 'translate3d(-50%,-50%,0) scale(1)' : 'translate3d(-50%,calc(-50% + 18px),0) scale(.96)',
              opacity: shown ? 1 : 0,
              transition: `transform ${FADE_MS}ms cubic-bezier(.22,1,.36,1), opacity ${FADE_MS}ms ease-out`,
            }}
            className="fixed left-1/2 top-1/2 w-[min(720px,calc(100vw-32px))] motion-reduce:!transition-none rounded-[22px] border border-black/[0.06] bg-white p-5 shadow-[0_24px_60px_-20px_rgba(17,17,24,0.35)] dark:border-white/[0.09] dark:bg-[#1c1f27]"
            role="dialog"
            aria-modal="true"
            aria-label="Study in the xyndrome app"
            onClick={(event) => event.stopPropagation()}
          >
            {onPhone ? (
              <AppOnlyGate
                title="Even better in the app"
                message="For the best experience, download the xyndrome app for iPhone and iPad."
                action={(
                  <button type="button" className="app-gate-plans" onClick={() => close(() => setJoinOpen(true))}>
                    Get Started
                  </button>
                )}
              />
            ) : (
              <AppOnlyGate
                title="Start studying free"
                message="Create your free account and study right here on the web. Use the same account in the iPhone and iPad app."
                action={(
                  <button type="button" className="app-gate-plans app-gate-plans--primary" onClick={() => close(() => setJoinOpen(true))}>
                    Create your free account
                  </button>
                )}
              />
            )}
            <button
              type="button"
              aria-label="Close"
              onClick={() => close()}
              className="absolute right-3 top-3 z-[1] grid h-9 w-9 place-items-center rounded-full border-0 bg-transparent text-[#5d6475] transition-colors hover:bg-black/[0.06] dark:text-[#a1a7b5] dark:hover:bg-white/[0.08]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      ), document.body) : null}
      {joinOpen ? (
        <Suspense fallback={null}>
          <GetStartedSheet onClose={() => setJoinOpen(false)} />
        </Suspense>
      ) : null}
    </>
  );
}

export default AppScrollPopup;
