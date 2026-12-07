/*
 * ExamLandingPage — the shared public SEO page used by /erpm and /final-mbbs
 * (docs/SEO.md S3, S7). Same look as the /try page (white, plain header, flat
 * tinted question panel, try-page.css tokens incl. dark mode), one scrolling
 * page. Linked from the site footer only.
 * No API calls, no database: each page's text lives in its content file
 * (erpmContent.js, finalMbbsContent.js), which the build step
 * scripts/build/prerender-exam-pages.mjs also writes into dist/<path>/index.html.
 */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import './try-page.css';
import './erpm-page.css';
import { PageMeta } from '../../../shared/seo/PageMeta.jsx';
import { StructuredData } from '../../../shared/seo/StructuredData.jsx';
import { GetStarted } from '../components/GetStartedSheet.jsx';

const ASSET = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
const LETTERS = 'ABCDE';

function Arrow({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SampleQuestions({ questions, label, onJoin }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(null);
  const total = questions.length;

  if (at >= total) {
    return (
      <div className="erpm-qdone try-fade">
        <p className="erpm-qdone-k">Want to keep going?</p>
        <p className="try-lead">Thousands more questions are waiting, each one explained like these. Create your free account to keep practising.</p>
        <button type="button" className="try-btn erpm-qdone-btn" onClick={onJoin}>Create your free account <Arrow size={14} /></button>
        <p className="erpm-qdone-alt"><Link to="/try">Or see the full free demo first</Link></p>
      </div>
    );
  }

  const q = questions[at];
  const next = () => { setAt(at + 1); setPicked(null); };

  return (
    <div key={at} className="tq tq-in" aria-live="polite">
      <p className="erpm-qmeta">{label} {at + 1} of {total} · {q.subject}</p>
      <p className="tq-stem">{q.question}</p>
      <div className="tq-opts">
        {q.options.map((text, i) => {
          let cls = '';
          if (picked !== null) {
            if (i === q.answer) cls = 'is-right';
            else if (i === picked) cls = 'is-wrong';
          }
          return (
            <button key={text} type="button" className={`tq-opt ${cls}`} disabled={picked !== null} onClick={() => setPicked(i)}>
              <span className="tq-l">{LETTERS[i]}</span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <div className="tq-teach try-fade">
          <p className={`tq-verdict ${picked === q.answer ? 'is-ok' : 'is-no'}`}>
            {picked === q.answer ? `Correct — ${q.options[q.answer]}.` : `The answer is ${LETTERS[q.answer]}: ${q.options[q.answer]}.`}
          </p>
          <p className="erpm-why">{q.explanation}</p>
          <div className="erpm-qfoot">
            <button type="button" className="try-btn try-btn-sm" onClick={next}>
              {at === total - 1 ? 'Finish' : 'Next'} <Arrow size={12} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ExamLandingPage({ page }) {
  const [joinOpen, setJoinOpen] = useState(false);
  const join = () => setJoinOpen(true);
  const { meta, hero, facts, faculties, statement, kit, subjects, questions, faqTitle, faq, closing, disclaimerLabel, disclaimer, slmcDisclaimer } = page;

  return (
    <main className="try-page erpm-page">
      <PageMeta title={meta.title} description={meta.description} path={meta.path} />
      <StructuredData id={meta.id} description={meta.description} faqs={faq.map((f) => ({ q: f.q, a: f.a }))} />

      <div className="try-wrap erpm-wrap">
        <header className="try-top">
          <Link to="/" className="try-brand" aria-label="xyndrome home">
            <img className="try-logo try-logo-light" src={`${ASSET}brand/xyndrome-logo-mark-light.webp`} alt="" width="30" height="27" />
            <img className="try-logo try-logo-dark" src={`${ASSET}brand/xyndrome-logo-mark-dark.webp`} alt="" width="30" height="27" />
            <span>xyndrome</span>
          </Link>
          <button type="button" className="try-cta" onClick={join}>Get Started <Arrow /></button>
        </header>

        <section className="erpm-block erpm-hero" aria-labelledby="exam-title">
          <h1 id="exam-title" className="try-h erpm-h1">
            <span className="erpm-grad">{hero.titleAccent}</span> {hero.titleRest}
          </h1>
          <p className="try-lead erpm-lead">{hero.lead}</p>
          {hero.points?.length ? (
            <ul className="erpm-points">
              {hero.points.map((point) => (
                <li key={point}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section className="erpm-block erpm-group" aria-labelledby="exam-facts">
          <h2 id="exam-facts" className="try-h erpm-h2">{facts.title}</h2>
          <p className="erpm-about">{facts.text}</p>
          <p className="erpm-note">
            {facts.note}
            {facts.linkUrl ? (
              <>{' '}<a href={facts.linkUrl} target="_blank" rel="noopener noreferrer">{facts.linkLabel}</a>.</>
            ) : null}
          </p>
        </section>

        <section className="erpm-block erpm-group" aria-labelledby="exam-try">
          <h2 id="exam-try" className="try-h erpm-h2">{hero.quizTitle}</h2>
          <div className="try-panel tone-sky erpm-panel">
            <SampleQuestions questions={questions} label={hero.quizLabel} onJoin={join} />
          </div>
          {/* SLMC Code of Conduct 3.1 (ERPM page only): the required disclaimer, shown in full next to the practice questions. */}
          {slmcDisclaimer ? <p className="erpm-slmc-note">{slmcDisclaimer}</p> : null}
        </section>

        {statement ? (
          <section className="erpm-block erpm-statement" aria-labelledby="exam-statement">
            <p className="erpm-statement-k">{statement.kicker}</p>
            <h2 id="exam-statement" className="try-h erpm-statement-h">
              {statement.line1}{' '}
              <br />
              <span className="erpm-grad">{statement.line2}</span>
            </h2>
          </section>
        ) : null}

        <section className="erpm-block erpm-group" aria-labelledby="exam-kit">
          <h2 id="exam-kit" className="try-h erpm-h2">{kit.title}</h2>
          <div className="erpm-stats">
            {kit.stats.map((s) => (
              <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>
            ))}
          </div>
          <div className="erpm-feats">
            {kit.features.map((f) => (
              <div key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="erpm-block erpm-group" aria-labelledby="exam-subjects">
          <h2 id="exam-subjects" className="try-h erpm-h2">{subjects.title}</h2>
          <div className="erpm-subs">
            {subjects.items.map((sub) => (
              <div key={sub.name}>
                <div className="erpm-sub-head">
                  <h3>{sub.name}</h3>
                  <span>{sub.lessons} lessons</span>
                </div>
                <p>{sub.topics.join(' · ')}</p>
              </div>
            ))}
          </div>
        </section>

        {faculties ? (
          <section className="erpm-block erpm-local" aria-labelledby="exam-local">
            <h2 id="exam-local" className="erpm-local-h">{faculties.title}</h2>
            <p>{faculties.text}</p>
          </section>
        ) : null}

        <section className="erpm-block erpm-group" aria-labelledby="exam-faq">
          <h2 id="exam-faq" className="try-h erpm-h2">{faqTitle}</h2>
          <div className="erpm-faq">
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="erpm-block erpm-group erpm-end">
          <h2 className="try-h erpm-h2">{closing.title}</h2>
          <p className="try-lead">{closing.text}</p>
          <button type="button" className="try-cta-text" onClick={join}>Get Started <Arrow size={16} /></button>
        </section>

        <footer className="erpm-foot">
          <span>© 2026 xyndrome</span>
          <Link to="/">Home</Link>
          <Link to="/erpm">ERPM</Link>
          <Link to="/final-mbbs">Final MBBS</Link>
          <Link to="/try">Free try</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy-policy">Privacy</Link>
        </footer>
        <p className="erpm-disclaimer"><strong>{disclaimerLabel}</strong> {disclaimer}{slmcDisclaimer ? ` ${slmcDisclaimer}` : ''}</p>
      </div>

      {joinOpen ? createPortal(<div className="try-page try-layer"><GetStarted onClose={() => setJoinOpen(false)} /></div>, document.body) : null}
    </main>
  );
}

export default ExamLandingPage;
