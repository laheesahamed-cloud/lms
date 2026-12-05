import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchStudentDashboard, readStudentDashboardCache } from '../../../../shared/api/dashboard.api.js';
import { fetchStudentResults, readStudentResultsCache } from '../../../../shared/api/quizAttempts.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { AppHeader } from '../../../../shared/layout/AppHeader.jsx';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';
import { FeedbackNotice } from '../../../../shared/ui/FeedbackNotice.jsx';
import { ImpactStyle, nativeImpact } from '../../../../shared/utils/nativeHaptics.js';

function formatPercentage(value) {
  const percentage = Number(value || 0);
  return Number.isFinite(percentage) ? String(Math.round(percentage)) : '0';
}

function formatShortDate(value) {
  if (!value) return 'No date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No date';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

function getAttemptType(result) {
  const rawType = String(result?.attemptType || result?.attemptMode || result?.mode || '').trim().toLowerCase();
  if (rawType.includes('practice') || rawType.includes('qbank')) return 'QBank';
  return 'Exam';
}

// The set's own name (2026-11-20). "Exam attempt #153" showed the set id,
// which read like the student's 153rd attempt.
function getResultQuizTitle(result) {
  const title = String(result?.quizTitle || '').trim();
  return title || `${getAttemptType(result)} attempt`;
}

function getAttemptSubtitle(result) {
  return [result?.courseTitle, result?.topicDisplay]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(' • ') || String(result?.quizTitle || 'Quiz attempt').trim();
}

function getAttemptMarks(result) {
  const correct = Number(result?.correctAnswers || 0);
  const wrong = Number(result?.wrongAnswers || 0);
  const unanswered = Number(result?.unansweredQuestions || 0);
  // Out of every question in the set, so it agrees with the percentage.
  const total = Number(result?.totalQuestions) || (correct + wrong + unanswered);
  return total > 0 ? `${correct}/${total} correct` : '';
}

function getAttemptReviewStatus(result) {
  const status = String(result?.status || '').trim().toLowerCase();
  if (status && !['submitted', 'complete', 'completed'].includes(status)) {
    return { label: 'In progress', tone: 'progress' };
  }
  if (result?.passStatus === 'pass') {
    return { label: 'Passed', tone: 'passed' };
  }
  const percentage = Number(result?.percentage || 0);
  if (percentage > 0 && percentage < 40) {
    return { label: 'Failed', tone: 'failed' };
  }
  if (result?.reviewedAt) {
    return { label: 'Reviewed', tone: 'reviewed' };
  }
  return { label: 'Needs review', tone: 'review' };
}

function getAttemptAriaLabel(result) {
  const score = `${formatPercentage(result?.percentage)}%`;
  const marks = getAttemptMarks(result);
  const status = getAttemptReviewStatus(result).label;
  return [
    getResultQuizTitle(result),
    getAttemptSubtitle(result),
    formatShortDate(result?.submittedAt),
    marks ? `${score}, ${marks}` : score,
    status,
    'open review',
  ].filter(Boolean).join(', ');
}

function AttemptChevron() {
  return (
    <span className="student-results-attempt-chevron" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" focusable="false">
        <path d="M8 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function scoreTone(score) {
  const pct = Number(score || 0);
  if (pct >= 70) return { color: '#10B981', bg: 'rgba(16,185,129,.12)', track: 'rgba(16,185,129,.18)' };
  if (pct >= 50) return { color: '#F59E0B', bg: 'rgba(245,158,11,.12)', track: 'rgba(245,158,11,.18)' };
  return { color: '#EF4444', bg: 'rgba(239,68,68,.12)', track: 'rgba(239,68,68,.18)' };
}

function ScoreRing({ value = 0, size = 64 }) {
  const pct = Math.min(100, Math.max(0, Math.round(Number(value || 0))));
  const tone = scoreTone(pct);
  const stroke = Math.max(6, Math.round(size * 0.1));
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const center = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" className="result-score-ring" aria-hidden="true">
      <circle cx={center} cy={center} r={radius} stroke={tone.track} strokeWidth={stroke} />
      <circle
        cx={center}
        cy={center}
        r={radius}
        stroke={tone.color}
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${center} ${center})`}
      />
      {/* 10.133: one centred number, no tiny "avg" under it. */}
      <text x={center} y={center} dominantBaseline="central" textAnchor="middle" fill="var(--ink-strong)" fontSize={Math.round(size * 0.27)} fontWeight="700">{pct}%</text>
    </svg>
  );
}

export function ResultsListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const focusQuizId = searchParams.get('quizId') ? Number(searchParams.get('quizId')) : null;
  const [results, setResults] = useState(() => readStudentResultsCache() || []);
  const [dashboardInsights, setDashboardInsights] = useState(() => readStudentDashboardCache() || null);
  const [loading, setLoading] = useState(() => readStudentResultsCache() === undefined);
  const [error, setError] = useState('');
  const visibleResults = useMemo(() => {
    if (!focusQuizId) return results;
    return results.filter((result) => Number(result.quizId) === focusQuizId);
  }, [focusQuizId, results]);

  const totalAttempts = visibleResults.length;
  const passedAttempts = visibleResults.filter((result) => result.passStatus === 'pass').length;
  const averagePercentage = totalAttempts
    ? Math.round(visibleResults.reduce((sum, result) => sum + Number(result.percentage || 0), 0) / totalAttempts)
    : 0;
  const weakTopics = Array.isArray(dashboardInsights?.weakTopics) ? dashboardInsights.weakTopics.slice(0, 3) : [];
  const missedPatterns = Array.isArray(dashboardInsights?.missedPatterns) ? dashboardInsights.missedPatterns.slice(0, 3) : [];

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const resultData = await fetchStudentResults();
        if (cancelled) return;
        setResults(resultData);
      } catch (loadError) {
        if (cancelled) return;
        setError(getErrorMessage(loadError, 'Unable to load results'));
      }
      if (!cancelled) setLoading(false);
    }

    async function loadInsights() {
      const dashboardData = await fetchStudentDashboard().catch(() => null);
      if (!cancelled) setDashboardInsights(dashboardData);
    }

    load();
    loadInsights();

    return () => {
      cancelled = true;
    };
  }, []);

  function openAttemptReview(attemptId) {
    void nativeImpact(ImpactStyle.Light);
    navigate(`/review/${attemptId}`);
  }

  function handleAttemptKeyDown(event, attemptId) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openAttemptReview(attemptId);
  }

  return (
    <main className="dashboard-page study-hub-page student-results-page">
      <section className="study-hub-shell student-results-layout">
        <AppHeader
          title="Results"
          subtitle={focusQuizId ? 'Filtered Results' : 'Performance'}
        />

        {error ? <FeedbackNotice tone="error">{error}</FeedbackNotice> : null}

        <section className="student-results-hero lms-page-header-card" aria-label="Results summary">
          <div className="student-results-hero__score" aria-label="Exam performance trend">
            <div className="student-results-performance-top">
              <ScoreRing value={averagePercentage} />
              <div>
                {/* 10.133: no eyebrow; the graph is gone, so the title says
                    what the ring shows. */}
                <h2>Average score</h2>
                {/* 10.82: only the empty-state hint stays; the other lines
                    told students what the card plainly shows. */}
                {!loading && !totalAttempts ? <p>Complete an exam to start building your score trend.</p> : null}
                {/* 10.131: the 3 stat tiles are now one plain line; the
                    average is the ring. */}
                {!loading && totalAttempts ? (
                  <p className="student-results-line">{totalAttempts} attempt{totalAttempts === 1 ? '' : 's'} · {passedAttempts} passed</p>
                ) : null}
              </div>
            </div>


            {/* 10.132: score-trend graph removed (owner: "remove the graph also"). */}
          </div>
        </section>

        {!loading && (weakTopics.length > 0 || missedPatterns.length > 0) ? (
          <section className="student-results-focus">
            <div className={ui.panelTop}>
              <div>
                <h2 className={ui.panelTitle}>Focus areas</h2>
                <p className={ui.panelText}>Weak topics and repeated mistake patterns from your recent attempts.</p>
              </div>
            </div>
            <div className="student-results-focus__grid">
              <div className="student-results-focus__column">
                <span className={ui.eyebrow}>Weak Topics</span>
                {weakTopics.length === 0 ? (
                  <div className={ui.emptyBox}>No weak-topic data yet.</div>
                ) : weakTopics.map((topic) => (
                  <button type="button" className="student-results-focus__row" key={`${topic.courseTitle}-${topic.topicName}`} onClick={() => navigate('/quizzes')}>
                    <span className="student-results-focus__score">{Math.round(Number(topic.averagePercentage || 0))}%</span>
                    <span>
                      <strong>{topic.topicName}</strong>
                      <small>Avg score • {topic.courseTitle} • {topic.attemptsCount || 0} attempt{topic.attemptsCount === 1 ? '' : 's'}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div className="student-results-focus__column">
                <span className={ui.eyebrow}>Missed Patterns</span>
                {missedPatterns.length === 0 ? (
                  <div className={ui.emptyBox}>No repeated missed patterns yet.</div>
                ) : missedPatterns.map((pattern) => (
                  <button type="button" className="student-results-focus__row" key={`${pattern.courseTitle}-${pattern.topicName}-${pattern.patternLabel}`} onClick={() => navigate('/quizzes')}>
                    <span className="student-results-focus__miss">{pattern.missCount || 0}×</span>
                    <span>
                      <strong>{pattern.topicName}</strong>
                      <small>Missed {pattern.missCount || 0} time{(pattern.missCount || 0) === 1 ? '' : 's'} • {pattern.courseTitle}{pattern.patternLabel ? ` • ${pattern.patternLabel}` : ''}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="student-results-history">
          <div className={ui.panelTop}>
            <div>
              <h2 className={ui.panelTitle}>Attempt history</h2>
            </div>
          </div>

          {loading ? (
            <div className={ui.tableShell}>
              <table className={cx(ui.modernTable, 'min-w-[720px]')}>
                <tbody>
                  {[0, 1, 2, 3, 4].map((row) => (
                    <tr key={row} className="student-results-attempt-row" aria-hidden="true">
                      <td className={ui.tableCell}>
                        <div className={cx(ui.shimmer, 'h-[14px] w-[200px] max-w-full rounded-md')} />
                        <div className={cx(ui.shimmer, 'mt-2 h-[11px] w-[120px] rounded-md')} />
                      </td>
                      <td className={ui.tableCell}>
                        <div className={cx(ui.shimmer, 'h-[13px] w-[72px] rounded-md')} />
                      </td>
                      <td className={ui.tableCell}>
                        <div className={cx(ui.shimmer, 'h-[15px] w-[48px] rounded-md')} />
                      </td>
                      <td className={ui.tableCell}>
                        <div className={cx(ui.shimmer, 'h-[22px] w-[84px] rounded-full')} />
                      </td>
                      <td className={cx(ui.tableCell, 'text-right')}>
                        <div className={cx(ui.shimmer, 'ml-auto size-5 rounded-md')} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : visibleResults.length === 0 ? (
            <div className={ui.emptyBox}>
              {focusQuizId ? 'No results yet for this exam set. Complete it once to see attempts here.' : 'No results yet. Complete an exam to see your attempts here.'}
            </div>
          ) : (
            <>
            {/* 10.132 (owner: "make the history simple"): one plain list at
                every width; the 5-column table with status pills is gone. */}
            <div className="student-results-mobile-history">
              <div className="student-results-mobile-history__shell">
                {/* 10.132: no "Attempt / Score" header — each row says it. */}
                <div className="student-results-attempt-list">
                  {visibleResults.map((result) => {
                    const reviewStatus = getAttemptReviewStatus(result);
                    const score = Number(formatPercentage(result.percentage));
                    return (
                      <div
                        key={result.attemptId}
                        className="student-results-attempt-card"
                        role="button"
                        tabIndex={0}
                        aria-label={getAttemptAriaLabel(result)}
                        onClick={() => openAttemptReview(result.attemptId)}
                        onKeyDown={(event) => handleAttemptKeyDown(event, result.attemptId)}
                      >
                        {/* 10.132 (owner: "fix the results card", "remove the dates
                            and those stuffs"): left = title only; right = score
                            over status as coloured text (no pill, no x/y line).
                            Course, topic and date stay in the aria-label. */}
                        <div className="min-w-0">
                          <strong className="student-results-attempt-card__title">
                            {getResultQuizTitle(result)}
                          </strong>
                        </div>

                        <div className="min-w-0 text-right">
                          <strong className="student-results-attempt-card__score">{score}%</strong>
                          <span className={`student-results-attempt-card__status is-${reviewStatus.tone}`}>
                            {reviewStatus.label}
                          </span>
                        </div>

                        <AttemptChevron />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            </>
          )}
        </section>
      </section>
    </main>
  );
}
