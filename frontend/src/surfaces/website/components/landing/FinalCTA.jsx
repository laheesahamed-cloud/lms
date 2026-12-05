import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
/*
 * FinalCTA — section 10. Pastel gradient-mesh background (never flat),
 * DM Serif headline, store badges, Instagram, trust line.
 *
 * Store badges link out once APP_STORE_URL/PLAY_STORE_URL are set in
 * shared/config/appLinks.js (still just non-clickable images until then).
 */
import { APP_STORE_URL, PLAY_STORE_URL } from '../../../../shared/config/appLinks.js';

const GetStartedSheet = lazy(() => import('../GetStartedSheet.jsx'));

const ASSET = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';

const MESH = `
  radial-gradient(ellipse at 20% 50%, rgba(255,214,214,0.5) 0%, transparent 50%),
  radial-gradient(ellipse at 80% 20%, rgba(232,214,255,0.5) 0%, transparent 50%),
  radial-gradient(ellipse at 60% 80%, rgba(214,255,232,0.5) 0%, transparent 50%),
  #fafaf7
`;

function StoreBadge({ href, className, children }) {
  const wrapperClass = `inline-flex items-center overflow-hidden rounded-[8px] ${className || ''}`;
  if (!href) return <div className={wrapperClass}>{children}</div>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={wrapperClass}>
      {children}
    </a>
  );
}

export function FinalCTA() {
  const [joinOpen, setJoinOpen] = useState(false);
  return (
    <section id="final-cta" className="relative">
      <div className="lpv2-brand-rule" aria-hidden="true" />
      <div className="relative overflow-hidden px-6 py-24 text-center md:py-32" style={{ background: MESH }}>
        <div className="relative z-[1] mx-auto max-w-2xl">
          <img src={`${ASSET}landing/logo.webp`} alt="xyndrome" width="120" height="92" className="mx-auto mb-7 h-16 w-auto" />
          <h2 className="font-display text-[clamp(40px,8vw,80px)] leading-[1.02] text-[#111118]">Download the app.</h2>
          <p className="mx-auto mt-5 max-w-md text-[15px] text-[#6b7280] md:text-base">
            Write-on notes, a teaching Q-Bank, your own flashcards, mock exams and a study planner — all in one app.
          </p>

          {/* Sign-up: the same sheet as the top bar (email, Google, Apple). */}
          <div className="mt-8">
            <button
              type="button"
              onClick={() => setJoinOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 px-7 py-3.5 text-[16px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(82,116,243,0.7)] transition-transform hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg,#4aa3f4 0%,#5274f3 52%,#6d35df 100%)' }}
            >
              Create your free account
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>

          {/* The free demo (/try) — the real lesson, practice and exam screens */}
          <Link to="/try" className="mt-4 inline-flex items-center gap-1.5 px-3 py-2 text-[15px] font-extrabold no-underline">
            <span style={{ background: 'linear-gradient(135deg,#4aa3f4 0%,#5274f3 52%,#6d35df 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>Give it a try — you might like it</span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ color: '#5274f3' }}><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>

          {/* Store badges — link out once the URLs are set, plain images until then */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <StoreBadge href={PLAY_STORE_URL} className="h-[52px]">
              <img
                src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                alt="Get it on Google Play"
                className="h-[70px] w-auto"
                style={{ marginTop: '-9px', marginBottom: '-9px' }}
              />
            </StoreBadge>
            <StoreBadge href={APP_STORE_URL} className="h-[52px]">
              <img
                src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                alt="Download on the App Store"
                className="h-[52px] w-auto"
              />
            </StoreBadge>
          </div>
          {!APP_STORE_URL && !PLAY_STORE_URL ? (
            <p className="mt-4 text-[13.5px] font-medium text-[#6b7280]">
              Coming soon to the App Store and Google Play.
            </p>
          ) : null}
          {APP_STORE_URL && !PLAY_STORE_URL ? (
            <p className="mt-4 text-[13.5px] font-medium text-[#6b7280]">
              Available now on the App Store. Android coming soon.
            </p>
          ) : null}

          {/* Instagram */}
          <a href="https://www.instagram.com/xyndrome.med" target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-2.5 shadow-[0_4px_18px_-6px_rgba(17,17,24,0.14)] ring-1 ring-black/5 no-underline transition-shadow hover:shadow-[0_6px_24px_-6px_rgba(17,17,24,0.22)]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"
              stroke="url(#igGrad)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <linearGradient id="igGrad" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f09433"/>
                  <stop offset="25%" stopColor="#e6683c"/>
                  <stop offset="50%" stopColor="#dc2743"/>
                  <stop offset="75%" stopColor="#cc2366"/>
                  <stop offset="100%" stopColor="#bc1888"/>
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="20" height="20" rx="5"/>
              <circle cx="12" cy="12" r="4"/>
              <circle cx="17.5" cy="6.5" r="1" fill="#dc2743" stroke="none"/>
            </svg>
            <span className="text-[14px] font-bold text-[#111118]">@xyndrome.med</span>
          </a>

          <p className="mt-5 text-[12.5px] font-medium text-[#6b7280]">
            Secure access&nbsp;&nbsp;·&nbsp;&nbsp;Made for Sri Lanka&nbsp;&nbsp;·&nbsp;&nbsp;Web &amp; iOS · Android soon
          </p>
        </div>
      </div>
      {joinOpen ? (
        <Suspense fallback={null}>
          <GetStartedSheet onClose={() => setJoinOpen(false)} />
        </Suspense>
      ) : null}
    </section>
  );
}
