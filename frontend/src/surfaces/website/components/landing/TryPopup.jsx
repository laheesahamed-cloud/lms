import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';

// Closing it hides it on this browser for a week.
const DISMISS_KEY = 'xy_try_popup_closed_at';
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
  try { window.localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* private mode: shows again next visit */ }
}

/**
 * A small one-row "Want to see more? Give it a try" bar, centred at the bottom of
 * the landing page, that opens the demo. Shown when the FAQ comes into view.
 */
export function TryPopup({ ready = true }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  // Appears once the visitor scrolls down to the FAQ section.
  useEffect(() => {
    if (!ready || closedRecently()) return undefined;
    const faq = document.getElementById('faq');
    if (!faq || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      setOpen(true);
      window.requestAnimationFrame(() => setShown(true));
    }, { rootMargin: '0px 0px -30% 0px' });
    observer.observe(faq);
    return () => observer.disconnect();
  }, [ready]);

  if (!open || typeof document === 'undefined') return null;

  const close = () => {
    rememberClosed();
    setShown(false);
    window.setTimeout(() => setOpen(false), 250);
  };

  const card = (
    <div
      role="dialog"
      aria-label="Give xyndrome a try"
      style={{ bottom: 'max(20px, env(safe-area-inset-bottom))', transform: shown ? 'translate3d(-50%,0,0)' : 'translate3d(-50%,14px,0)' }}
      className={`fixed left-1/2 z-50 flex max-w-[calc(100vw-24px)] items-center gap-3 whitespace-nowrap rounded-2xl bg-white py-2 pl-4 pr-1.5 max-[420px]:gap-2 max-[420px]:pl-3 max-[420px]:pr-1 shadow-[0_14px_40px_-12px_rgba(17,17,24,0.4)] ring-1 ring-black/[0.06] transition-[opacity,transform] duration-300 ease-out max-[640px]:!bottom-[max(80px,env(safe-area-inset-bottom))] ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <span className="text-[14px] font-extrabold text-[#111118] max-[420px]:text-[12.5px] max-[360px]:text-[12px]">Want to see more?</span>
      <Link
        to="/try"
        onClick={rememberClosed}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-bold text-white no-underline max-[420px]:px-2.5 max-[420px]:text-[12px]"
        style={{ background: 'linear-gradient(135deg,#4aa3f4 0%,#5274f3 52%,#6d35df 100%)' }}
      >
        Give it a try
        <svg className="max-[360px]:hidden" width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Link>
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="grid size-7 shrink-0 place-items-center rounded-full border-0 bg-transparent text-[#9ca3af] transition-colors hover:bg-black/5 hover:text-[#111118]"
      >
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
    </div>
  );

  return createPortal(card, document.body);
}
