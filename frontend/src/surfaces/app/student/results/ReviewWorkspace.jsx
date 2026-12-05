import '../../../../shared/styles/04-pages/quiz-exam.css';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ApproachSteps } from '../../../../shared/components/ApproachSteps.jsx';
import { MedicalText } from '../../../../shared/components/MedicalText.jsx';
import { HighlightedQuestionText } from '../../../../shared/components/HighlightedQuestionText.jsx';
import { TheoryRecapPopupTrigger } from '../components/QuickTheoryRecap.jsx';
import { hasQuickTheoryRecapContent, normalizeQuickTheoryRecap } from '../components/quickTheoryRecapUtils.js';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';
import { getPreferredScrollBehavior } from '../../../../shared/utils/scrollBehavior.js';

const DISPLAY_OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

function isCorrectOption(option) {
  const value = option?.isCorrect ?? option?.is_correct ?? option?.correct;
  if (value === true) return true;
  if (value === false) return false;
  if (value === 1 || value === 0) return value === 1;
  return ['1', 'true', 'correct', 'yes'].includes(String(value ?? '').trim().toLowerCase());
}

function normalizeTrueFalseValue(value) {
  if (value === undefined || value === null || value === '') return null;
  if (value === true || value === 1 || value === '1') return 1;
  if (value === false || value === 0 || value === '0') return 0;
  const normalized = String(value).trim().toLowerCase();
  if (['true', 'correct', 'yes'].includes(normalized)) return 1;
  if (['false', 'incorrect', 'no'].includes(normalized)) return 0;
  return null;
}

function firstNonEmptyValue(values) {
  for (const value of values) {
    const text = typeof value === 'string' ? value.trim() : value;
    if (text !== undefined && text !== null && text !== '') return text;
  }
  return '';
}

function formatExplanationBlocks(text) {
  return String(text || '')
    .split(/\r?\n+/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function getQuestionExplanationText(question) {
  return String(firstNonEmptyValue([
    question?.explanation,
    question?.answerExplanation,
    question?.answer_explanation,
    question?.reviewExplanation,
    question?.review_explanation,
    question?.rationale,
    question?.explanationText,
    question?.explanation_text,
  ]) || '');
}

function getQuestionExplanationImage(question) {
  return String(firstNonEmptyValue([
    question?.explanationImageUrl,
    question?.explanation_image_url,
    question?.explanationImage,
    question?.explanation_image,
  ]) || '').trim();
}

function getQuestionApproachText(question) {
  return String(firstNonEmptyValue([
    question?.questionApproach,
    question?.question_approach,
  ]) || '');
}

function getQuestionApproachHighlights(question) {
  const value = question?.questionApproachHighlights ?? question?.question_approach_highlights;
  return Array.isArray(value) ? value : [];
}

function getQuestionRecapPayload(question) {
  const direct = firstNonEmptyValue([
    question?.theoryRecap,
    question?.theory_recap,
    question?.quickTheoryRecap,
    question?.quick_theory_recap,
  ]);
  if (direct) return direct;
  if (!question) return null;
  const flatRecap = {
    conceptName: question.conceptName || question.concept_name || question.topicName || question.topic_name || '',
    hierarchy: question.hierarchy || {},
    etiology: question.etiology,
    pathophysiology: question.pathophysiology,
    clinicalFeatures: question.clinicalFeatures || question.clinical_features,
    investigations: question.investigations,
    treatment: question.treatment,
    keyPoints: question.keyPoints || question.key_points,
    mnemonic: question.mnemonic,
  };
  return hasQuickTheoryRecapContent(flatRecap) ? flatRecap : null;
}

function getOptionIncorrectReason(option) {
  return String(firstNonEmptyValue([
    option?.whyIncorrect,
    option?.why_incorrect,
    option?.incorrectExplanation,
    option?.incorrect_explanation,
    option?.distractorExplanation,
    option?.distractor_explanation,
    option?.reason,
  ]) || '').trim();
}

const reviewUi = {
  shell:
    'lms-review-workspace mx-auto grid w-full grid-cols-[minmax(220px,260px)_minmax(0,880px)] items-start justify-center gap-[clamp(16px,2vw,24px)] max-[1023px]:grid-cols-1',
  shellThree:
    '',
  shellFocus:
    'lms-review-workspace lms-review-workspace--focus mx-auto grid w-full grid-cols-1 items-start',
  sidebar:
    'lms-review-sidebar sticky top-6 grid max-h-[calc(100dvh-48px)] gap-3.5 overflow-hidden max-[900px]:static max-[900px]:max-h-none max-[900px]:overflow-visible',
  main: 'lms-review-main min-w-0',
  mainFocus: 'lms-review-main lms-review-main--focus w-full min-w-0',
  nav: 'lms-review-side-nav grid min-h-0 gap-2.5',
  // 10.112: the side card holds only the question numbers and their legend.
  overviewCard: 'lms-review-side-nav lms-review-overview grid min-h-0 gap-4 rounded-[18px] border border-line-soft bg-surface-1 p-3.5 shadow-none',
  navList: 'lms-review-nav-list grid min-h-0 gap-2 overflow-y-auto pr-1 max-[980px]:max-h-60',
  navItem:
    'relative grid w-full justify-items-start gap-[5px] rounded-[14px] border-[1.5px] border-line-soft bg-surface-1 px-3 py-2.5 text-left shadow-none transition-[background,border-color] duration-150 ease-[var(--ease-out)] hover:border-[color-mix(in_srgb,var(--color-primary)_25%,var(--line-soft))] hover:bg-[color-mix(in_srgb,var(--color-primary)_5%,var(--surface-1))]',
  navItemActive:
    'border-[color-mix(in_srgb,var(--color-primary)_36%,var(--line-soft))] bg-[color-mix(in_srgb,var(--color-primary)_8%,var(--surface-1))] shadow-none before:absolute before:bottom-[20%] before:left-0 before:top-[20%] before:w-[3px] before:rounded-r-[3px] before:bg-[var(--brand-gradient-primary)] before:content-[""]',
  navItemIndex: 'text-xs font-extrabold tracking-[0.02em] text-brand-primary',
  navItemText:
    'line-clamp-2 overflow-hidden text-[13px] leading-[1.35] text-ink-strong [-webkit-box-orient:vertical] [display:-webkit-box]',
  questionCard: 'lms-review-question-card grid gap-[clamp(16px,2vw,22px)] p-[clamp(24px,3vw,40px)] max-[640px]:gap-3.5 max-[640px]:p-4',
  questionText: 'lms-reading-question m-0 max-w-[82ch] whitespace-pre-line text-left text-[16px] font-medium leading-[1.62] tracking-normal text-ink-strong [text-wrap:pretty] max-[640px]:text-[16px] max-[640px]:leading-[1.6]',
  questionHead: 'flex min-h-0 items-center justify-between gap-2 max-[640px]:flex-col max-[640px]:items-start',
  questionMeta: 'flex flex-wrap items-center gap-1.5',
  questionNumber: 'text-[11px] font-extrabold uppercase leading-none tracking-[0.02em] text-ink-soft',
  questionNav:
    'lms-review-question-nav flex items-center justify-end gap-2.5 border-t border-line-soft pt-4 max-[640px]:items-end max-[640px]:gap-2',
  questionNavActions:
    'lms-review-nav-actions flex min-w-0 items-center justify-end gap-2.5',
  position: 'lms-review-position text-xs font-extrabold text-ink-soft',
  optionsGrid: 'lms-review-options-grid grid gap-3 max-[640px]:gap-2.5',
  optionTopline: 'flex items-center justify-between gap-2.5 max-[640px]:flex-col max-[640px]:items-start',
  optionLead: 'flex min-w-0 flex-auto items-start gap-2',
  tfActions: 'qx-tf-actions flex flex-wrap items-center justify-end gap-2 max-[640px]:justify-start',
  optionText: 'lms-reading-answer m-0 min-w-0 flex-auto whitespace-pre-line text-left text-[15.5px] font-medium leading-[1.52] text-ink-strong max-[640px]:text-[15.5px] max-[640px]:leading-[1.5]',
  explanation:
    'lms-learning-reveal-card mt-0 grid gap-3 rounded-[18px] border border-line-soft bg-surface-2 p-4 max-[640px]:rounded-[16px] max-[640px]:p-3.5',
  explanationEmpty:
    'grid gap-1 rounded-[16px] border border-dashed border-line-soft bg-surface-2 p-4 text-sm leading-relaxed text-ink-soft [&_strong]:text-ink-strong',
  explanationHeader:
    'flex items-center justify-between gap-2.5 border-b border-line-soft pb-2.5 max-[640px]:flex-col max-[640px]:items-start [&_h3]:m-0 [&_h3]:text-[12px] [&_h3]:font-extrabold [&_h3]:uppercase [&_h3]:tracking-[0.11em] [&_h3]:text-ink-soft max-[640px]:[&_h3]:text-[11px]',
  explanationGrid: 'grid grid-cols-1 gap-3.5',
  explanationCopy:
    'lms-reading-explanation grid gap-2.5 text-left [&_p]:m-0 [&_p]:max-w-[78ch] [&_p]:whitespace-pre-line [&_p]:text-[15.5px] [&_p]:font-normal [&_p]:leading-[1.72] [&_p]:tracking-normal [&_p]:text-ink-medium [&_p]:[text-wrap:pretty] max-[640px]:[&_p]:text-[15.5px] max-[640px]:[&_p]:leading-[1.68]',
  explanationImage:
    'overflow-hidden rounded-[14px] border border-line-soft bg-surface-1 [&_img]:block [&_img]:max-h-[420px] [&_img]:w-full [&_img]:object-contain',
  studyList: 'm-0 grid list-none gap-2 p-0',
  bubbleNav: 'lms-review-bubble-nav grid grid-cols-5 gap-2',
  bubble:
    'min-h-9 rounded-xl border border-[var(--exam-nav-idle-border)] bg-[var(--exam-nav-idle-bg)] text-sm font-bold text-[var(--exam-nav-idle-text)] shadow-none transition-[background,border-color,color,opacity,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98] active:opacity-80',
  bubbleActive:
    'border-brand-primary/38 bg-brand-primary/12 text-brand-primary shadow-none',
  bubbleCorrect: 'border-brand-success/30 bg-brand-success/12 text-brand-success',
  bubbleWrong: 'border-brand-error/30 bg-brand-error/12 text-brand-error',
  bubbleUnanswered: 'border-[var(--exam-nav-idle-border)] bg-[var(--exam-nav-idle-bg)] text-[var(--exam-nav-idle-text)]',
  bubbleLegend:
    'lms-review-bubble-legend mt-3 grid grid-cols-[repeat(auto-fit,minmax(86px,1fr))] items-center gap-2 text-[11px] font-bold leading-tight text-ink-soft [&_i]:inline-block [&_i]:size-2.5 [&_i]:shrink-0 [&_i]:rounded-full [&_i]:border [&_span]:inline-flex [&_span]:min-h-5 [&_span]:min-w-0 [&_span]:items-center [&_span]:gap-1.5 [&_span]:whitespace-nowrap',
  recapAction:
    'relative w-full max-w-none flex-none [&_.qtr-popup-trigger]:min-h-11 [&_.qtr-popup-trigger]:rounded-xl [&_.qtr-popup-trigger]:px-3 [&_.qtr-popup-trigger]:py-2.5 [&_.qtr-popup-trigger__label]:text-[13px] max-[640px]:w-full max-[640px]:max-w-none max-[640px]:[&_.qtr-popup-trigger]:min-h-12 max-[640px]:[&_.qtr-popup-trigger]:rounded-2xl max-[640px]:[&_.qtr-popup-trigger__concept]:max-w-[42vw]',
  questionActions:
    'lms-question-utility-row flex flex-wrap items-center justify-end gap-2.5 border-t border-line-soft pt-3 max-[640px]:justify-end',
};

// 10.89 / 10.125: real chevrons instead of typed "<" and ">" (shared with practice + exam).
export function QuizChevron({ dir }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d={dir === 'left' ? 'M10 3.5 5.5 8l4.5 4.5' : 'M6 3.5 10.5 8 6 12.5'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const reviewSecondaryButtonClass =
  'lms-assessment-btn lms-assessment-btn--secondary inline-flex min-h-11 min-w-[112px] touch-manipulation items-center justify-center gap-2 rounded-xl border border-[var(--exam-footer-btn-border,var(--sa-border))] bg-[var(--exam-footer-btn-bg,var(--sa-surface))] px-[18px] text-center text-sm font-bold leading-tight text-[var(--exam-footer-btn-text,var(--sa-ink))] shadow-none transition-[background,border-color,color,opacity,transform] duration-150 ease-[var(--ease-out)] hover:border-brand-primary/28 hover:bg-brand-primary/8 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] active:scale-[0.98] active:opacity-85 disabled:cursor-not-allowed disabled:opacity-55 max-[420px]:min-w-0 max-[420px]:px-3';
export const reviewPrimaryButtonClass =
  'lms-assessment-btn lms-assessment-btn--primary inline-flex min-h-11 min-w-[112px] touch-manipulation items-center justify-center rounded-xl border border-brand-primary/35 bg-[var(--color-primary-light)] px-[18px] text-center text-sm font-bold leading-tight text-brand-primary shadow-none transition-[background,border-color,color,opacity,transform] duration-150 ease-[var(--ease-out)] hover:border-brand-primary/45 hover:bg-[color-mix(in_srgb,var(--color-primary)_12%,var(--surface-1))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] active:scale-[0.98] active:opacity-85 disabled:cursor-not-allowed disabled:opacity-55 max-[420px]:min-w-0 max-[420px]:px-3';

const chipToneClass = {
  correct: 'border-[color-mix(in_srgb,var(--color-success)_28%,var(--line-soft))] bg-[color-mix(in_srgb,var(--color-success)_12%,var(--surface-2))] text-brand-success',
  wrong: 'border-[color-mix(in_srgb,var(--color-error)_28%,var(--line-soft))] bg-[color-mix(in_srgb,var(--color-error)_11%,var(--surface-2))] text-brand-error',
  unanswered: 'border-line-soft bg-surface-2 text-ink-soft',
  neutral: 'border-line-soft bg-surface-2 text-ink-soft',
};

const optionCardToneClass = {
  neutral: 'bg-surface-1',
  correct:
    'border-[color-mix(in_srgb,var(--color-success)_30%,var(--line-soft))] bg-[color-mix(in_srgb,var(--color-success)_10%,var(--surface-1))] shadow-none',
  wrong:
    'border-[color-mix(in_srgb,var(--color-error)_32%,var(--line-soft))] bg-[color-mix(in_srgb,var(--color-error)_9%,var(--surface-1))] shadow-none',
  unanswered: 'bg-surface-1',
};

const optionIconToneClass = {
  correct:
    'border-[color-mix(in_srgb,var(--app-success)_55%,transparent)] bg-[color-mix(in_srgb,var(--app-success)_14%,transparent)] text-[var(--app-success-text)] shadow-none',
  wrong:
    'border-[color-mix(in_srgb,var(--color-error)_45%,transparent)] bg-[color-mix(in_srgb,var(--color-error)_14%,transparent)] text-brand-error shadow-none',
  unanswered: 'border-line-soft bg-surface-2 text-ink-soft',
  neutral: 'border-line-soft bg-surface-2 text-ink-soft',
};

const studyCardToneClass = {
  summary: 'border-line-soft bg-surface-1',
  theory: 'border-line-soft bg-surface-1',
  incorrect: 'border-line-soft bg-surface-1',
};

function reviewChipClass(tone = 'neutral') {
  return cx(
    'inline-flex min-h-[22px] items-center gap-1.5 rounded-full border px-[7px] py-[3px] text-[11px] font-extrabold tracking-[0.01em]',
    chipToneClass[tone] || chipToneClass.neutral
  );
}

function reviewOptionCardClass(tone) {
  return cx(
    'relative grid gap-2 overflow-hidden rounded-2xl border-[1.5px] border-line-soft bg-surface-1 px-4 py-3.5 transition-shadow',
    optionCardToneClass[tone] || optionCardToneClass.neutral,
    // Same flat iOS green / red answer cards as the quiz screens.
    (tone === 'correct' || tone === 'wrong') && `lms-answer-card is-${tone}`
  );
}

function reviewOptionIconClass(tone) {
  return cx(
    'inline-grid size-6 shrink-0 place-items-center rounded-full border text-xs font-extrabold',
    ['correct', 'wrong'].includes(tone) && 'text-sm',
    optionIconToneClass[tone] || optionIconToneClass.neutral
  );
}

function reviewStudyCardClass(tone, extra = '') {
  return cx(
    'lms-key-points-card relative grid gap-3 rounded-[18px] border border-line-soft bg-surface-1 px-4 py-3.5 shadow-[0_12px_28px_color-mix(in_srgb,#8b5cf6_7%,transparent)] transition-[background,border-color] duration-150 ease-[var(--ease-out)] hover:border-line-medium [&_h4]:m-0 [&_h4]:text-[11px] [&_h4]:font-extrabold [&_h4]:uppercase [&_h4]:tracking-[0.08em] [&_h4]:text-ink-soft [&_p]:m-0 [&_p]:whitespace-pre-line [&_p]:text-left [&_p]:text-[14.5px] [&_p]:font-normal [&_p]:leading-[1.66] [&_p]:text-ink-strong max-[640px]:rounded-[16px] max-[640px]:px-3.5 max-[640px]:[&_p]:text-[14.5px]',
    studyCardToneClass[tone],
    extra
  );
}

function getScrollableReviewRoot() {
  if (typeof document === 'undefined') return null;
  const candidates = [
    document.querySelector('.lms-app-scroll-root'),
    document.querySelector('.portal-content'),
    document.scrollingElement,
    document.documentElement,
  ].filter(Boolean);

  return candidates.find((candidate) => candidate.scrollHeight > candidate.clientHeight + 2) || null;
}

function getReviewScrollOffset() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return 14;
  const header = document.querySelector('.practice-review-header');
  if (!header || window.innerWidth <= 760) return 14;
  return Math.min(header.getBoundingClientRect().height + 22, 96);
}

function scrollReviewTargetIntoView(target, behavior = getPreferredScrollBehavior()) {
  if (!target || typeof window === 'undefined') return;
  const scrollRoot = getScrollableReviewRoot();
  const offset = getReviewScrollOffset();

  if (scrollRoot && scrollRoot !== document.documentElement && scrollRoot !== document.body) {
    const rootRect = scrollRoot.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    scrollRoot.scrollTo({
      top: Math.max(scrollRoot.scrollTop + targetRect.top - rootRect.top - offset, 0),
      behavior,
    });
    return;
  }

  window.scrollTo({
    top: Math.max(window.scrollY + target.getBoundingClientRect().top - offset, 0),
    behavior,
  });
}

function getQuestionStatusLabel(status) {
  if (status === 'correct') return 'Correct';
  if (status === 'wrong') return 'Wrong';
  return 'Unanswered';
}

function getReviewQuestionNavLabel(index, question, active = false) {
  return `Question ${index + 1}, ${active ? 'current, ' : ''}${getQuestionStatusLabel(question?.answerStatus).toLowerCase()}`;
}

function getQuestionStatusTone(status) {
  if (status === 'correct') return 'correct';
  if (status === 'wrong') return 'wrong';
  return 'unanswered';
}

function formatBooleanAnswer(value) {
  const normalized = normalizeTrueFalseValue(value);
  if (normalized === null) return 'Unanswered';
  return normalized === 1 ? 'True' : 'False';
}

function ReviewStatusChip({ status }) {
  return (
    <span className={reviewChipClass(getQuestionStatusTone(status))}>
      {getQuestionStatusLabel(status)}
    </span>
  );
}

function ReviewSbaOption({ option, question, displayLabel }) {
  const isCorrect = isCorrectOption(option);
  const isSelected = (question.answerState.selectedIds || []).map(Number).includes(Number(option.id));
  const tone = isSelected && !isCorrect ? 'wrong' : isCorrect ? 'correct' : 'neutral';
  // 10.124: the "why" sits inside its answer card, like practice after Show answer.
  const reason = !isCorrect ? getOptionIncorrectReason(option) : '';
  // 10.125: no "Your Answer / Correct / Wrong" chips — the row colour says it
  // (green = right answer, red = your wrong pick), as in practice. Words kept
  // for screen readers.
  const srText = [isSelected ? 'Your answer' : null, isCorrect ? 'Correct answer' : null].filter(Boolean).join(', ');

  return (
    <article className={reviewOptionCardClass(tone)}>
      <div className={reviewUi.optionTopline}>
        <div className={reviewUi.optionLead}>
          <span className={reviewOptionIconClass(tone)} aria-hidden="true">
            {displayLabel}
          </span>
          <MedicalText as="p" className={reviewUi.optionText} text={option.optionText} />
        </div>
        {srText ? <span className="sr-only">{srText}</span> : null}
      </div>
      {reason ? <MedicalText as="p" className="qx-option-reason" text={reason} /> : null}
    </article>
  );
}

function ReviewTrueFalseOption({ option, question, displayLabel }) {
  const studentValue = normalizeTrueFalseValue(question.answerState.tfMap?.[option.id]);
  const correctValue = isCorrectOption(option) ? 1 : 0;
  const answered = studentValue !== null;
  const isCorrect = answered && studentValue === correctValue;
  // 10.125: same card as practice — not answered stays plain.
  const tone = !answered ? 'neutral' : isCorrect ? 'correct' : 'wrong';
  const reason = getOptionIncorrectReason(option);
  const tfButtonClass = (value) => cx(
    'qx-tf-btn',
    correctValue === value && 'qx-tf-correct',
    studentValue === value && correctValue !== value && 'qx-tf-wrong',
  );

  return (
    <article className={cx(reviewOptionCardClass(tone), 'qx-tf-card')}>
      <div className={reviewUi.optionTopline}>
        <div className={reviewUi.optionLead}>
          <span className={reviewOptionIconClass(tone)} aria-hidden="true">
            {displayLabel}
          </span>
          <MedicalText as="p" className={reviewUi.optionText} text={option.optionText} />
        </div>
      </div>
      {/* 10.125: True / False buttons (green = right, red = your wrong pick)
          instead of "Your Answer: … / Correct: …" chips, as in practice. */}
      <div className={reviewUi.tfActions}>
        <button className={tfButtonClass(1)} type="button" disabled aria-pressed={studentValue === 1}>True</button>
        <button className={tfButtonClass(0)} type="button" disabled aria-pressed={studentValue === 0}>False</button>
      </div>
      <span className="sr-only">
        Your answer: {formatBooleanAnswer(studentValue)}. Correct: {formatBooleanAnswer(correctValue)}.
      </span>
      {reason ? <MedicalText as="p" className="qx-option-reason" text={reason} /> : null}
    </article>
  );
}

function ReviewAnswerGrid({ question }) {
  return (
    <div className={reviewUi.optionsGrid} aria-label="Answer options and scoring">
      {question.options.map((option, index) => (
        question.questionType === 'true_false' ? (
          <ReviewTrueFalseOption
            key={option.id}
            option={option}
            question={question}
            displayLabel={DISPLAY_OPTION_LABELS[index] || option.optionLabel || String(index + 1)}
          />
        ) : (
          <ReviewSbaOption
            key={option.id}
            option={option}
            question={question}
            displayLabel={DISPLAY_OPTION_LABELS[index] || option.optionLabel || String(index + 1)}
          />
        )
      ))}
    </div>
  );
}

function hasReviewExplanation(question) {
  const hasDatabaseExplanation = getQuestionExplanationText(question).trim();
  const hasExplanationImage = getQuestionExplanationImage(question);
  const isTrueFalse = question?.questionType === 'true_false' || question?.question_type === 'true_false';
  const hasIncorrectReasons = (question.options || []).some(
    (option) => (isTrueFalse || !isCorrectOption(option)) && getOptionIncorrectReason(option)
  );

  return Boolean(hasDatabaseExplanation || hasExplanationImage || hasIncorrectReasons);
}

function ReviewStudySupport({ question }) {
  const recapPayload = getQuestionRecapPayload(question);
  const recap = normalizeQuickTheoryRecap(recapPayload);
  // 10.127: show the recap only when it has content, as in practice. Before,
  // an empty recap key showed a greyed-out, disabled "Quick theory recap" button.
  const hasStudyCard = hasQuickTheoryRecapContent(recap);

  if (!hasStudyCard) return null;

  return (
    <div className="lms-study-support-stack grid gap-3">
      {hasStudyCard ? (
        <div className={reviewUi.recapAction}>
          <TheoryRecapPopupTrigger
            recap={recap}
            context="review"
            revealed={true}
          />
        </div>
      ) : null}
      {hasStudyCard ? (
        <article className={reviewStudyCardClass('theory')}>
          <h4>Key Points</h4>
          {recap.conceptName ? <p><MedicalText as="strong" text={recap.conceptName} /></p> : null}
          {recap.keyPoints?.length ? (
            <ul className={reviewUi.studyList}>
              {recap.keyPoints.slice(0, 4).map((point, index) => (
                <li
                  className="relative rounded-[12px] border border-line-soft bg-surface-2 py-2 pl-8 pr-3 text-[14.5px] leading-[1.6] text-ink-strong before:absolute before:left-3 before:top-2 before:font-extrabold before:leading-[1.35] before:text-brand-primary before:content-['›'] max-[640px]:text-[14.5px]"
                  key={`${index}-${point.slice(0, 16)}`}
                >
                  <MedicalText text={point} />
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ) : null}
    </div>
  );
}

function ReviewExplanation({ question }) {
  // 10.124: the "why other answers" list is gone — each reason now sits inside
  // its own answer card (grey card, like practice). Only the explanation here.
  const explanationBlocks = formatExplanationBlocks(getQuestionExplanationText(question));
  const explanationImage = getQuestionExplanationImage(question);
  if (explanationBlocks.length === 0 && !explanationImage) return null;

  return (
    <div className="grid gap-3">
      <section className={reviewUi.explanation} aria-label="Answer explanation">
        <div className={reviewUi.explanationHeader}>
          <h3>Explanation</h3>
        </div>
        <div className={reviewUi.explanationGrid}>
          {explanationImage ? (
            <div className={reviewUi.explanationImage}>
              <img src={explanationImage} alt="Explanation figure" loading="lazy" />
            </div>
          ) : null}
          {explanationBlocks.length ? (
            <div className={reviewUi.explanationCopy}>
              {explanationBlocks.map((block, index) => (
                <MedicalText as="p" key={`${index}-${block.slice(0, 16)}`} text={block} />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function ReviewApproach({ question }) {
  const approachText = getQuestionApproachText(question);
  const approachBlocks = formatExplanationBlocks(approachText);
  if (approachBlocks.length === 0) return null;

  return (
    <section className={reviewUi.explanation} aria-label="How to approach this question">
      <div className={reviewUi.explanationHeader}>
        <h3>How to approach this question</h3>
      </div>
      <div className={reviewUi.explanationGrid}>
        <div className={reviewUi.explanationCopy}>
          <ApproachSteps text={approachText} />
        </div>
      </div>
    </section>
  );
}

function ReviewExplanationEmpty() {
  return (
    <div className="grid gap-3">
      <section className={reviewUi.explanationEmpty}>
        <strong>Explanation</strong>
        <span>No written explanation is available for this question.</span>
      </section>
    </div>
  );
}

export function ReviewWorkspace({
  questions,
  summary: _summary = null, // 10.112: no longer shown (side card = numbers only)
  navigatorVariant = 'cards',
  exitLabel = 'Done',
  onExit = null,
  focusQuestionOnly = false,
  // Phone layout (like the app): the question list is hidden and opens as a
  // bottom sheet from the counter in the page's top bar.
  navOpen = false,
  onNavOpenChange = null,
  onActiveIndexChange = null,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => { onActiveIndexChange?.(activeIndex); }, [activeIndex, onActiveIndexChange]);
  useEffect(() => {
    if (!navOpen || typeof window === 'undefined') return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onNavOpenChange?.(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen, onNavOpenChange]);
  const mainRef = useRef(null);
  const questionCardRef = useRef(null);
  const safeQuestions = Array.isArray(questions) ? questions : [];
  const activeQuestion = safeQuestions[activeIndex] || null;

  useEffect(() => {
    setActiveIndex((current) => {
      if (!safeQuestions.length) return 0;
      return Math.min(current, safeQuestions.length - 1);
    });
  }, [safeQuestions.length]);

  useEffect(() => {
    if (!activeQuestion) return;
    const target = questionCardRef.current || mainRef.current;
    const frame = window.requestAnimationFrame(() => {
      scrollReviewTargetIntoView(target);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeQuestion]);

  if (!safeQuestions.length) {
    return <div className={ui.emptyBox}>No review questions available.</div>;
  }

  const hasExplanation = hasReviewExplanation(activeQuestion);
  const showBubbleNavigator = navigatorVariant === 'bubbles';
  const shellClass = focusQuestionOnly
    ? reviewUi.shellFocus
    : cx(reviewUi.shell, reviewUi.shellThree);
  const questionNavigation = (
    <nav className={reviewUi.questionNav} aria-label="Review question navigation">
      <div className={reviewUi.questionNavActions}>
        <button className={reviewSecondaryButtonClass}
          type="button"
          onClick={() => setActiveIndex((value) => Math.max(value - 1, 0))}
          disabled={activeIndex === 0}
          aria-label="Previous question"
          title="Previous"
        >
          <QuizChevron dir="left" />
        </button>
        {activeIndex >= safeQuestions.length - 1 ? (
          <button className={reviewPrimaryButtonClass}
            type="button"
            onClick={onExit || undefined}
            disabled={!onExit}
          >
            {exitLabel}
          </button>
        ) : (
          <button className={reviewPrimaryButtonClass}
            type="button"
            onClick={() => setActiveIndex((value) => Math.min(value + 1, safeQuestions.length - 1))}
          >
            Next question <QuizChevron dir="right" />
          </button>
        )}
      </div>
    </nav>
  );

  const closeNav = () => onNavOpenChange?.(false);
  const reviewSheet = navOpen && typeof document !== 'undefined' ? createPortal(
    <div className="lms-practice-nav-portal">
      <button type="button" className="lms-practice-nav-backdrop" aria-label="Close question list" onClick={closeNav} />
      <section className={cx(reviewUi.overviewCard, 'lms-practice-nav-portal__sheet lms-practice-question-key')} aria-label="Question list">
        <div className={reviewUi.bubbleNav}>
          {safeQuestions.map((question, index) => (
            <button
              className={cx(
                reviewUi.bubble,
                index === activeIndex && reviewUi.bubbleActive,
                index !== activeIndex && question.answerStatus === 'correct' && reviewUi.bubbleCorrect,
                index !== activeIndex && question.answerStatus === 'wrong' && reviewUi.bubbleWrong,
                index !== activeIndex && question.answerStatus === 'unanswered' && reviewUi.bubbleUnanswered
              )}
              key={question.id}
              type="button"
              onClick={() => { setActiveIndex(index); closeNav(); }}
              title={`Question ${index + 1} • ${getQuestionStatusLabel(question.answerStatus)}`}
              aria-current={index === activeIndex ? 'step' : undefined}
              aria-label={getReviewQuestionNavLabel(index, question, index === activeIndex)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <div className={reviewUi.bubbleLegend}>
          <span><i className="border-brand-primary/30 bg-brand-primary/30" />Current</span>
          <span><i className="border-brand-success/30 bg-brand-success/30" />Correct</span>
          <span><i className="border-brand-error/30 bg-brand-error/30" />Wrong</span>
          <span><i className="is-idle" />Not answered</span>
        </div>
      </section>
    </div>,
    document.body,
  ) : null;

  return (
    <>
    {reviewSheet}
    <section className={shellClass}>
      {!focusQuestionOnly ? (
      <aside className={cx(reviewUi.sidebar, onNavOpenChange && 'lms-practice-nav-sheet')}>
        <section className={reviewUi.overviewCard} aria-label="Review overview">
          {showBubbleNavigator ? (
            <>
              <div className={reviewUi.bubbleNav}>
                {safeQuestions.map((question, index) => (
                  <button className={cx(
                      reviewUi.bubble,
                      index === activeIndex && 'is-current',
                      index !== activeIndex && question.answerStatus === 'correct' && 'is-answered',
                      index !== activeIndex && question.answerStatus === 'wrong' && 'is-answered',
                      index !== activeIndex && question.answerStatus === 'unanswered' && 'is-idle',
                      index === activeIndex && reviewUi.bubbleActive,
                      index !== activeIndex && question.answerStatus === 'correct' && reviewUi.bubbleCorrect,
                      index !== activeIndex && question.answerStatus === 'wrong' && reviewUi.bubbleWrong,
                      index !== activeIndex && question.answerStatus === 'unanswered' && reviewUi.bubbleUnanswered
                    )}
                    key={question.id}
                    type="button"
                   
                    onClick={() => setActiveIndex(index)}
                    title={`Question ${index + 1} • ${getQuestionStatusLabel(question.answerStatus)}`}
                    aria-current={index === activeIndex ? 'step' : undefined}
                    aria-label={getReviewQuestionNavLabel(index, question, index === activeIndex)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <div className={reviewUi.bubbleLegend}>
                <span><i className="border-brand-primary/30 bg-brand-primary/30" />Current</span>
                <span><i className="border-brand-success/30 bg-brand-success/30" />Correct</span>
                <span><i className="border-brand-error/30 bg-brand-error/30" />Wrong</span>
                <span><i className="is-idle" />Not answered</span>
              </div>
            </>
          ) : (
            <div className={reviewUi.navList}>
              {safeQuestions.map((question, index) => (
                <button className={cx(reviewUi.navItem, index === activeIndex && reviewUi.navItemActive)}
                  key={question.id}
                  type="button"
                 
                  onClick={() => setActiveIndex(index)}
                  aria-current={index === activeIndex ? 'step' : undefined}
                  aria-label={getReviewQuestionNavLabel(index, question, index === activeIndex)}
                >
                  <span className={reviewUi.navItemIndex}>Q{index + 1}</span>
                  <MedicalText as="span" className={reviewUi.navItemText} text={question.questionText} />
                  <ReviewStatusChip status={question.answerStatus} />
                </button>
              ))}
            </div>
          )}
        </section>
      </aside>
      ) : null}

      <section className={focusQuestionOnly ? reviewUi.mainFocus : reviewUi.main} ref={mainRef}>
        <article className={reviewUi.questionCard} ref={questionCardRef}>
          <HighlightedQuestionText
            as="p"
            className={reviewUi.questionText}
            text={activeQuestion.questionText}
            highlights={getQuestionApproachHighlights(activeQuestion)}
            imageLoading="eager"
            imageFetchPriority="high"
            imageZoomable
          />

          <ReviewAnswerGrid question={activeQuestion} />

          {/* 10.106: Quick theory recap sits with the explanation, on every
              screen width. 10.127: it now comes last in the explanation group
              (Explanation → How to approach → Quick theory recap), as in
              practice — it sat above the explanation line, next to the answers. */}
          <div className="grid gap-3">
            {hasExplanation ? <ReviewExplanation question={activeQuestion} /> : <ReviewExplanationEmpty />}
            <ReviewApproach question={activeQuestion} />
            <ReviewStudySupport question={activeQuestion} />
          </div>

          {questionNavigation}

        </article>
      </section>

    </section>
    </>
  );
}
