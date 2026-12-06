import { forwardRef, memo, useState, useRef, useEffect, useMemo } from 'react';
import './note-canvas.css';
import './note-canvas-reader.css';
import { createPortal } from 'react-dom';
import { useThemeStore } from '../../../../shared/stores/themeStore.js';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';
import { hasUnsafeFileNameCharacters } from '../../../../shared/utils/fileValidation.js';
import { uploadLessonCanvasImage } from '../../../../shared/api/lessons.api.js';


function confirmCanvasRemoval(message) {
  return typeof window === 'undefined' || window.confirm(message);
}

const CANVAS_IMAGE_MAX_BYTES = 6 * 1024 * 1024;
const CANVAS_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function validateCanvasImageFile(file) {
  if (!file) return '';
  const name = String(file.name || 'image').trim();
  if (!CANVAS_IMAGE_TYPES.has(String(file.type || '').toLowerCase())) {
    return 'Use a JPG, PNG, or WEBP image for lesson canvas uploads.';
  }
  if (file.size > CANVAS_IMAGE_MAX_BYTES) {
    return 'Canvas image is too large. Upload an image under 6 MB.';
  }
  if (!name || name.length > 180 || hasUnsafeFileNameCharacters(name)) {
    return 'Rename the image without special path characters, then upload again.';
  }
  return '';
}

const noteCanvasUi = {
  highlight:
    'break-words rounded-[3px] px-1 font-semibold not-italic text-slate-700 dark:text-white',
  boldTerm: 'break-words font-bold text-blue-700 dark:text-[#ff8a80]',
  editInput:
    "block w-full rounded-[5px] border border-transparent bg-transparent px-0.5 py-px text-[inherit] leading-[inherit] text-[inherit] shadow-none outline-none transition placeholder:opacity-45 hover:border-indigo-500/10 hover:bg-white/20 focus:border-indigo-500/25 focus:bg-white/28 dark:hover:border-indigo-300/10 dark:hover:bg-white/[0.025] dark:focus:border-indigo-300/20 dark:focus:bg-white/[0.045]",
  editArea:
    "block min-h-0 w-full resize-none rounded-[7px] border border-transparent bg-transparent px-0.5 py-px text-[inherit] leading-[1.6] text-[inherit] shadow-none outline-none transition placeholder:opacity-45 hover:border-indigo-500/10 hover:bg-white/20 focus:border-indigo-500/25 focus:bg-white/28 dark:hover:border-indigo-300/10 dark:hover:bg-white/[0.025] dark:focus:border-indigo-300/20 dark:focus:bg-white/[0.045]",
  editHint:
    "mb-1 pl-0.5 font-[var(--type-font-body)] text-[11px] tracking-[0.2px] opacity-45",
  bullets: 'm-0 mb-2 flex list-none flex-col gap-[5px] p-0',
  bullet:
    "min-w-0 flex items-start gap-2 break-words text-[16.5px] leading-[1.58] text-slate-700 dark:text-[#c8d4f0] max-[520px]:text-[17px]",
  subBullet: 'pl-[18px] text-[15.5px] opacity-90 dark:opacity-100 dark:text-[#b8caf0] max-[520px]:text-[16px]',
  subArrow: 'mt-0.5 shrink-0 text-xs opacity-75 dark:opacity-100',
  bulletDot: 'mt-[5px] size-[7px] shrink-0 rounded-full dark:shadow-[0_0_6px_currentColor]',
  subPartHeader:
    "mt-2.5 border-t border-transparent pt-2 text-[13px] font-extrabold uppercase tracking-[0.04em] [&_strong]:font-extrabold [&_strong]:text-inherit",
  // Same divider treatment, layered onto the editable bullet row (which
  // still needs its flex layout + ↳/+/× buttons) instead of replacing it.
  subPartHeaderEdit:
    'mt-2.5 border-t border-transparent pt-2 [&_[data-ncv-rich-editable]]:text-[13px] [&_[data-ncv-rich-editable]]:font-extrabold [&_[data-ncv-rich-editable]]:uppercase [&_[data-ncv-rich-editable]]:tracking-[0.04em]',
  wrapOuter: 'relative',
  canvas:
    "relative mx-auto w-full max-w-[1120px] overflow-clip rounded-[22px] border border-[#e3e3e7] bg-[#f2f2f4] bg-[radial-gradient(circle,rgba(60,60,67,0.05)_1.2px,transparent_1.2px)] bg-[length:22px_22px] text-[#3b465f] shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111827] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.082)_1.2px,transparent_1.2px)] dark:text-[#dce6ff] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)] max-[640px]:max-w-none max-[640px]:rounded-none max-[640px]:border-0 max-[640px]:shadow-none max-[640px]:dark:shadow-none print:max-w-full print:rounded-none print:shadow-none",
  editable: '!overflow-visible',
  overviewWrap: 'relative z-[4] flex justify-center',
  overviewBadge:
    "rounded-b-xl bg-[#d9c7ee] px-7 py-1 font-[var(--type-font-body)] text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#4b2d71] shadow-[0_2px_8px_rgba(76,45,113,0.10)] dark:bg-violet-400/25 dark:text-violet-100",
  header:
    'relative z-[3] mx-5 mb-2 mt-4 min-w-0 overflow-hidden rounded-[20px] border border-[#e3e3e7] bg-[radial-gradient(circle_at_100%_0%,rgba(59,130,246,0.10),transparent_34%),radial-gradient(circle_at_0%_100%,rgba(16,185,129,0.10),transparent_38%),radial-gradient(circle,rgba(60,60,67,0.045)_1px,transparent_1px),rgba(255,255,255,0.82)] bg-[length:auto,auto,18px_18px,auto] px-5 py-4 backdrop-blur-sm dark:border-white/10 dark:bg-[radial-gradient(circle_at_100%_0%,rgba(96,165,250,0.16),transparent_34%),radial-gradient(circle_at_0%_100%,rgba(52,211,153,0.12),transparent_38%),radial-gradient(circle,rgba(255,255,255,0.07)_1px,transparent_1px),rgba(255,255,255,0.072)] max-[520px]:mx-2 max-[520px]:px-2.5 max-[520px]:py-3',
  headerInner: 'relative flex items-center justify-between gap-4 max-[720px]:items-start max-[720px]:flex-col',
  titleCluster: 'min-w-0 flex-1',
  titleRow: 'flex min-w-0 flex-wrap items-center gap-2.5',
  leafMark:
    'inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-100/75 text-[25px] shadow-[0_8px_18px_rgba(16,185,129,0.12)] dark:border-emerald-300/20 dark:bg-emerald-300/10',
  title:
    "m-0 min-w-0 flex-1 break-words text-[38px] font-bold leading-[1.05] text-slate-700 dark:text-[#f0f4ff] dark:[text-shadow:0_0_26px_rgba(160,180,255,0.16)] max-[520px]:w-full max-[520px]:text-[30px]",
  titleReadOnly:
    "flex w-full items-center justify-center bg-transparent px-0 py-0 text-center text-[42px] font-bold leading-[1.02] text-slate-700 shadow-none dark:text-[#f5f8ff] max-[520px]:text-[34px]",
  titleMedicalIcon:
    'flex size-12 shrink-0 items-center justify-center rounded-2xl border border-sky-300/22 bg-sky-300/10 text-sky-200 shadow-[0_0_18px_rgba(96,165,250,0.18)] max-[520px]:size-9 max-[520px]:rounded-xl [&_svg]:size-7 max-[520px]:[&_svg]:size-5',
  subtitle:
    "m-0 inline-flex max-w-full rounded-lg border border-emerald-500/20 bg-emerald-100/70 px-3 py-1 font-[var(--type-font-body)] text-[12px] font-bold leading-snug text-emerald-800 dark:border-emerald-300/20 dark:bg-emerald-300/10 dark:text-emerald-100 max-[520px]:w-full max-[520px]:break-words",
  metaStack:
    "flex min-w-0 flex-col items-end gap-1.5 font-[var(--type-font-body)] text-[12px] font-semibold text-slate-700 dark:text-slate-200 max-[720px]:w-full max-[720px]:items-start",
  metaItem: 'flex min-w-0 items-center gap-2',
  metaIcon: 'inline-flex size-5 items-center justify-center rounded-md border border-slate-300/70 bg-white/70 text-[11px] dark:border-white/10 dark:bg-white/[0.06]',
  tagRow: 'flex flex-wrap gap-1.5',
  tag:
    'rounded-full border border-blue-500/15 bg-blue-50/80 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:border-blue-300/15 dark:bg-blue-300/10 dark:text-blue-100',
  sectionGrid: 'grid min-w-0 grid-cols-2 gap-0.5 px-5 py-2 max-[640px]:grid-cols-1 max-[520px]:px-2',
  sectionGridOne: '!grid-cols-1 [&>*]:col-span-1',
  section:
    'ncv-card group/canvas-card relative min-w-0 break-inside-avoid overflow-hidden rounded-[14px] border border-[#e3e3e7]/65 bg-[#fffdf8]/45 transition-colors duration-200 hover:border-[#e2d4bd]/80 hover:bg-[#fffdf8]/70 dark:border-white/[0.10] dark:bg-white/[0.04] dark:hover:bg-white/[0.065]',
  cardMedicalIcon:
    'pointer-events-none absolute right-2.5 top-2.5 z-[4] flex size-7 items-center justify-center rounded-full border bg-white/42 opacity-65 shadow-[0_4px_12px_rgba(15,23,42,0.08)] dark:bg-slate-950/20 max-[520px]:right-2 max-[520px]:top-2 max-[520px]:size-6 [&_svg]:size-[16px] max-[520px]:[&_svg]:size-[14px]',
  // While editing, the section-actions toolbar (↑↓, color, delete…) occupies
  // the same top-right corner — the icon moves to top-left so admins can see
  // it too (e.g. right after generating, reviewing in edit mode) without it
  // colliding with those controls on hover.
  cardMedicalIconEditable: '!right-auto !left-2.5 max-[520px]:!left-2',
  imageSection: 'ncv-picture-card',
  imageFull: 'col-span-full',
  imageExplained: 'overflow-visible',
  sectionActions:
    'absolute right-2 top-2 z-20 flex items-center justify-between gap-1 rounded-xl border border-black/10 bg-white/72 px-1.5 py-1 opacity-0 shadow-[0_8px_22px_rgba(15,23,42,0.10)] backdrop-blur-md transition group-hover/canvas-card:opacity-100 focus-within:opacity-100 dark:border-white/10 dark:bg-slate-950/62',
  sectionButton:
    'inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-black/10 bg-surface-card/80 p-0 text-[11px] font-semibold text-ink-medium transition disabled:cursor-default disabled:opacity-35 hover:not-disabled:bg-[color-mix(in_srgb,var(--color-primary)_10%,var(--surface-card))] hover:not-disabled:text-primary dark:border-white/10 dark:bg-white/[0.08] dark:text-white/70',
  sectionButtonOn:
    '!border-[color-mix(in_srgb,var(--color-primary,#2563eb)_28%,transparent)] !bg-[color-mix(in_srgb,var(--color-primary,#2563eb)_14%,var(--surface-card))] !text-primary',
  sectionDeleteButton: '!border-red-500/25 !bg-red-50 !text-red-500 hover:!bg-red-100',
  colorSwatchButton: '!size-6 !rounded-md !border-2 !border-black/15',
  fontColorButton:
    '!relative !size-6 !overflow-hidden !rounded-md !border !border-black/10 !bg-surface-card !text-[13px] !font-extrabold',
  resizeHandle:
    'absolute inset-x-0 bottom-0 flex h-3 cursor-ns-resize select-none items-center justify-center rounded-b-md bg-[linear-gradient(to_top,rgba(99,102,241,0.14),transparent)] opacity-0 touch-none transition group-hover/canvas-card:opacity-100 hover:bg-[linear-gradient(to_top,rgba(99,102,241,0.38),transparent)] [&_span]:block [&_span]:h-[3px] [&_span]:w-8 [&_span]:rounded-sm [&_span]:bg-white/70',
  imageOpenButton:
    'group/image relative block w-full cursor-zoom-in overflow-hidden border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500',
  imageExpandHint:
    'pointer-events-none absolute right-2 top-2 z-10 inline-flex size-8 items-center justify-center rounded-full border border-white/25 bg-slate-950/50 text-white/92 opacity-80 shadow-[0_6px_18px_rgba(0,0,0,0.22)] backdrop-blur-md transition group-hover/image:scale-105 group-hover/image:opacity-100 dark:border-white/18 dark:bg-slate-950/62 max-[520px]:size-7 [&_svg]:size-4 max-[520px]:[&_svg]:size-3.5',
  imageOpenHint:
    'pointer-events-none absolute left-2 top-2 z-10 inline-flex translate-y-1 items-center gap-1 rounded-full border border-white/20 bg-slate-950/54 px-2 py-1 font-sans text-[11px] font-extrabold uppercase tracking-[0.05em] text-white opacity-0 shadow-sm backdrop-blur-md transition group-hover/image:translate-y-0 group-hover/image:opacity-100 group-focus-visible/image:translate-y-0 group-focus-visible/image:opacity-100',
  imageFitBar:
    'mx-2.5 mt-2 flex flex-wrap items-center justify-between gap-2 font-sans',
  imageFitOverlay:
    'absolute bottom-2 left-2 z-20 m-0 max-w-[calc(100%-92px)] rounded-xl border border-white/20 bg-slate-950/58 p-1 shadow-sm backdrop-blur-md opacity-0 transition group-hover/canvas-card:opacity-100 focus-within:opacity-100',
  imageFitLabel:
    'text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-muted',
  imageFitLabelOverlay:
    'sr-only',
  imageFitToggle:
    'inline-flex overflow-hidden rounded-lg border border-line-soft bg-surface-glass p-0.5 dark:border-white/10 dark:bg-white/[0.04]',
  imageFitToggleOverlay:
    'border-white/15 bg-white/10',
  imageFitButton:
    'min-h-[26px] cursor-pointer rounded-md px-2.5 font-sans text-[11px] font-extrabold text-ink-muted transition-[background,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-raised hover:text-ink-strong active:scale-[0.98] dark:hover:bg-white/[0.08] dark:hover:text-white',
  imageFitButtonOverlay:
    'min-h-[24px] px-2 text-white/74 hover:bg-white/12 hover:text-white',
  imageFitButtonOn:
    '!bg-primary !text-white shadow-sm dark:!bg-sky-400 dark:!text-slate-700',
  imagePlaceholder:
    'flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-md border-2 border-dashed border-indigo-500/30 bg-[color-mix(in_srgb,var(--color-primary,#2563eb)_5%,var(--surface-2,#f8fafc))] font-sans text-[13px] text-ink-muted transition-[background,transform] duration-150 ease-[var(--ease-out)] hover:bg-[color-mix(in_srgb,var(--color-primary,#2563eb)_10%,var(--surface-2,#f8fafc))] active:scale-[0.98]',
  imageCaption: 'mx-2.5 mb-2 mt-1.5 text-center font-sans text-xs italic text-ink-muted',
  imageSizePill:
    'absolute bottom-2 right-2 z-10 rounded-full border border-black/10 bg-white/90 px-2 py-0.5 font-sans text-[11px] font-extrabold text-slate-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-200',
  imgExplainedBody: 'flex flex-col gap-2.5 px-3.5 pb-3.5 pt-3',
  imgExplainedHead: 'flex flex-wrap items-center gap-2',
  imgFigureTag:
    'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 pl-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.06em]',
  imgExplainedCaption: 'font-sans text-[13px] font-semibold text-ink-strong',
  imgExplanation: 'flex flex-col gap-1.5 [&_p]:m-0 [&_p]:font-sans [&_p]:text-[13.5px] [&_p]:leading-[1.65] [&_p]:text-ink-base',
  imgExplanationEdit:
    'box-border w-full resize-y rounded-md border border-dashed border-indigo-500/35 bg-indigo-500/[0.05] px-2.5 py-2 font-sans text-[13px] leading-[1.6] text-ink-base outline-none placeholder:text-ink-muted placeholder:opacity-60 focus:border-indigo-500/60 focus:bg-indigo-500/[0.07] dark:border-violet-500/30 dark:bg-violet-500/[0.07]',
  sectionImageWrap: 'relative my-2 mb-1 min-w-0 rounded-lg border border-black/[0.06] bg-white/50 p-1 dark:border-white/10 dark:bg-white/[0.04]',
  sectionImageWrapInline: 'm-0 flex-[0_0_42%] max-[640px]:w-full max-[640px]:flex-none',
  imageControlsBar: 'mt-[5px] flex flex-wrap items-center gap-1.5',
  imagePosButtons: 'flex flex-wrap gap-[3px]',
  imagePosButton:
    'cursor-pointer whitespace-nowrap rounded-[5px] border-[1.5px] border-line-soft bg-transparent px-[7px] py-0.5 font-sans text-[11px] font-semibold text-ink-muted transition-[background,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-raised hover:text-ink-strong active:scale-[0.98]',
  imagePosButtonOn:
    'border-[color-mix(in_srgb,var(--color-primary,#2563eb)_45%,transparent)] bg-[color-mix(in_srgb,var(--color-primary,#2563eb)_12%,transparent)] text-primary',
  imageSmallButton:
    'cursor-pointer rounded-[5px] border-[1.5px] border-line-soft bg-surface-raised px-2 py-0.5 font-sans text-[11px] font-semibold text-ink-muted transition-[background,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-glass-strong hover:text-ink-strong active:scale-[0.98]',
  imageDeleteButton: 'border-red-600/30 text-red-600 hover:bg-red-600/[0.08]',
  sectionBody: 'px-3.5 pb-3 pt-2 max-[520px]:px-2.5',
  sectionBodySplit: 'flex items-start gap-3 p-0',
  sectionBodyLeft: 'flex items-start gap-3 p-0 max-[640px]:flex-col',
  sectionBodyRight: 'flex items-start gap-3 p-0 max-[640px]:flex-col',
  sectionTextCol: 'min-w-0 flex-1 py-2',
  sectionHeading: 'flex items-center gap-2.5 px-3.5 pb-0 pt-3 max-[520px]:px-2.5',
  diagramIcon: 'size-[46px] shrink-0 drop-shadow-[0_0_6px_rgba(160,200,255,0.25)] [&_svg]:size-full',
  headingText:
    "m-0 inline-flex w-fit max-w-full break-words rounded-md px-2.5 py-0.5 font-[var(--type-font-body)] text-[11px] font-extrabold uppercase tracking-[0.06em] text-slate-700 dark:text-[#f0f4ff]",
  sectionExtras: 'mt-1 flex flex-col gap-1.5',
  callout:
    "flex min-w-0 items-start gap-2 break-words rounded-lg border border-black/[0.05] bg-amber-50/70 px-3 py-2 text-[16px] leading-[1.52] text-slate-700 dark:!border-[rgba(180,200,255,0.22)] dark:bg-white/[0.075] dark:text-[#c8d8ff] max-[520px]:text-[16.5px]",
  calloutArrow: 'shrink-0 text-sm',
  examTrapPill:
    "inline-flex shrink-0 items-center rounded-full border border-red-400/25 bg-red-400/14 px-2 py-0.5 font-[var(--type-font-body)] text-[11px] font-extrabold uppercase tracking-[0.08em] text-red-600 dark:border-red-300/22 dark:bg-red-300/12 dark:text-red-200",
  mnemonic:
    'rotate-[-0.6deg] rounded-lg border-[1.5px] border-[rgba(180,130,0,0.3)] bg-[rgba(220,160,0,0.08)] px-3 py-2.5 dark:border-[rgba(255,210,0,0.35)] dark:bg-[rgba(100,70,0,0.35)] dark:shadow-[0_0_14px_rgba(255,210,0,0.08)]',
  mnemonicLabel: 'mb-[5px] text-[11px] font-extrabold uppercase tracking-[1.2px] text-amber-800 dark:text-[#ffe57a]',
  mnemonicText:
    "whitespace-pre-line text-[13px] leading-[1.55] text-amber-900 dark:text-[#fff0b0]",
  sticky:
    'relative rounded-lg border border-black/[0.05] px-3 py-2 opacity-95 shadow-[0_3px_10px_rgba(91,64,35,0.06)] dark:!border-[rgba(180,200,255,0.18)] dark:bg-white/[0.055] dark:shadow-none',
  stickyPin:
    'absolute left-1/2 top-[-5px] size-2.5 -translate-x-1/2 rounded-full bg-white/30 shadow-[0_0_6px_rgba(255,255,255,0.2)]',
  stickyText:
    "m-0 text-[14.5px] font-semibold leading-[1.52] text-slate-700 dark:font-semibold dark:text-[#c8d8ff] max-[520px]:text-[15px]",
  embeddedFlowDivider:
    'mx-3.5 mt-2 mb-1.5 flex items-center gap-2 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.10] max-[520px]:mx-2.5',
  embeddedFlowLabel:
    'shrink-0 text-[10.5px] font-extrabold uppercase tracking-[0.08em] opacity-55',
  embeddedFlowSteps: 'px-3.5 pb-2 max-[520px]:px-2.5',
  // The unnumbered floating box — a "note" type card. Dashed border + no
  // number badge visually mark it as related-but-separate from the numbered
  // topic cards, unlike `section`'s solid border.
  noteBox:
    'group/canvas-card relative min-w-0 break-inside-avoid overflow-hidden rounded-[14px] border border-dashed border-[#d8cdb2]/80 bg-[#fffdf8]/30 px-3.5 py-3 transition-colors duration-200 hover:border-[#c9b98c] dark:border-dashed dark:border-white/[0.16] dark:bg-white/[0.025] dark:hover:border-white/[0.26] max-[520px]:px-2.5',
  noteBoxLabel:
    'mb-1.5 inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.08em] opacity-55',
  noteBoxHeading:
    'm-0 mb-1.5 font-[var(--type-font-body)] text-[13px] font-extrabold leading-[1.35]',
  // Branch diagram: root box on the left, a vertical trunk line (stretched
  // by flex to the height of the branch list), each branch row ticked off
  // the trunk with its own short horizontal connector.
  branchDiagram: 'flex items-stretch gap-3 px-3.5 pb-3 pt-1 max-[520px]:px-2.5 max-[520px]:flex-col max-[520px]:gap-2',
  branchRoot:
    'flex shrink-0 items-center self-center rounded-[10px] px-3 py-2.5 text-center font-[var(--type-font-body)] text-[13px] font-extrabold leading-[1.3] max-[520px]:self-stretch max-[520px]:justify-center',
  branchTrunk: 'w-[2px] shrink-0 rounded-full max-[520px]:hidden',
  branchList: 'flex min-w-0 flex-1 flex-col gap-[7px]',
  branchRow: 'relative flex min-w-0 items-center gap-2.5 pl-[14px] max-[520px]:pl-0',
  branchTick: 'absolute left-0 top-1/2 h-[2px] w-[14px] -translate-y-1/2 max-[520px]:hidden',
  branchBox:
    'min-w-0 flex-1 rounded-[9px] px-2.5 py-[7px]',
  branchLabel: 'text-[13px] font-extrabold leading-[1.3]',
  branchDetail: 'mt-0.5 text-[12.5px] leading-[1.4] opacity-85',
  keyPoints:
    'relative mx-5 mb-3 mt-1 overflow-hidden rounded-[14px] border border-[#f3c77f]/70 px-4 py-3.5 dark:border-white/[0.12] max-[520px]:mx-2 max-[520px]:px-3',
  keyPointsLabel:
    "mb-2.5 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.8px] text-slate-600 dark:text-[rgba(200,220,255,0.7)]",
  keyPointsList: 'm-0 flex list-none flex-col gap-1.5 p-0',
  keyItem: 'flex items-start gap-2.5',
  keyDot: 'mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full',
  keyText:
    'min-w-0 flex-1 break-words text-[14px] font-semibold leading-[1.5] text-slate-700 dark:text-[#e5ecff] max-[520px]:text-[14.5px]',
  keyTextEdit: 'cursor-text focus:outline focus:outline-2 focus:outline-white/50',
  summary:
    'relative mx-5 mb-5 overflow-hidden rounded-[14px] border border-indigo-500/20 px-5 py-4 dark:border-indigo-400/20 max-[520px]:mx-2 max-[520px]:px-3',
  summaryLabel:
    "mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[1px] text-indigo-600 dark:text-indigo-300",
  footer:
    'border-t border-black/[0.06] px-[22px] py-2.5 text-right text-[11px] tracking-[0.3px] text-slate-500/55 dark:border-t-white/[0.06] dark:text-white/20',
  toolbar:
    'sticky top-2 z-[60] mx-3 mb-2 mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 rounded-xl border border-line-soft bg-white/92 px-3 py-2 shadow-[0_12px_30px_rgba(15,23,42,0.10)] backdrop-blur-[14px] dark:border-[rgba(145,170,255,0.16)] dark:bg-[rgba(8,12,24,0.82)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] ',
  toolbarLabel: 'whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted dark:text-sky-100/58',
  toolbarDivider: 'h-[18px] w-px shrink-0 bg-line-soft dark:bg-white/10',
  toolbarButton: '!flex !items-center !gap-[5px] !whitespace-nowrap !px-2.5 !py-1 !text-xs dark:!border-[rgba(145,170,255,0.16)] dark:!bg-white/[0.06] dark:!text-slate-200 dark:hover:!border-sky-300/28 dark:hover:!bg-sky-300/12 dark:hover:!text-white',
  bgSwatch: 'inline-block size-3.5 shrink-0 rounded border-[1.5px] border-black/20',
  layoutToggle: 'flex items-center gap-[3px]',
  layoutButton:
    'flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-[7px] border-[1.5px] border-line-soft bg-transparent px-[9px] py-1 font-sans text-[11px] font-semibold text-ink-muted transition-[background,border-color,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-raised hover:text-ink-strong active:scale-[0.98] dark:border-[rgba(145,170,255,0.16)] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-sky-300/26 dark:hover:bg-sky-300/10 dark:hover:text-white',
  layoutButtonOn:
    'border-[color-mix(in_srgb,var(--color-primary,#2563eb)_40%,transparent)] bg-[color-mix(in_srgb,var(--color-primary,#2563eb)_12%,transparent)] text-primary dark:!border-sky-300/36 dark:!bg-sky-300/14 dark:!text-sky-100',
  popup:
    'absolute left-0 top-[calc(100%+6px)] z-[300] rounded-[14px] border border-line-soft bg-surface-1 p-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.13)] dark:border-white/[0.08] dark:bg-[#374151]',
  stickerPicker: 'grid w-[228px] grid-cols-6 gap-[5px]',
  stickerButton:
    'flex size-[34px] cursor-pointer items-center justify-center rounded-lg border border-line-soft bg-surface-2 text-lg transition-[background,transform] duration-150 ease-[var(--ease-out)] hover:scale-105 hover:bg-[color-mix(in_srgb,var(--color-primary)_10%,var(--surface-2))] active:scale-[0.98]',
  colorPicker: 'grid w-[180px] grid-cols-5 gap-1.5',
  colorSwatch:
    'size-[26px] cursor-pointer rounded-[7px] border-[1.5px] border-black/10 p-0 transition-transform duration-150 ease-[var(--ease-out)] hover:scale-105 active:scale-[0.98]',
  colorSwatchSelected: 'border-[2.5px] !border-blue-700 shadow-[0_0_0_2px_rgba(37,99,235,0.28)]',
  colorCustom:
    'relative flex items-center justify-center overflow-hidden !bg-surface-2 text-sm',
  userSticker:
    'absolute z-[15] flex select-none items-center justify-center drop-shadow-[0_2px_5px_rgba(0,0,0,0.18)] touch-none transition-[filter]',
  userStickerSelected:
    'z-[25] rounded outline outline-2 outline-offset-4 outline-dashed outline-indigo-500/60 drop-shadow-[0_3px_8px_rgba(0,0,0,0.2)]',
  stickerControls:
    'absolute left-1/2 top-[calc(100%+6px)] z-30 flex -translate-x-1/2 items-center gap-[3px] whitespace-nowrap rounded-[10px] border border-line-soft bg-surface-1 px-1.5 py-1 shadow-[0_4px_16px_rgba(0,0,0,0.14)] [transform:translateX(-50%)_rotate(calc(-1*var(--rot,0deg)))] dark:border-white/10 dark:bg-slate-800',
  stickerControlButton:
    'flex size-[26px] cursor-pointer items-center justify-center rounded-[7px] border border-black/10 bg-surface-2 p-0 text-xs font-bold text-ink-medium transition-[background,transform] duration-150 ease-[var(--ease-out)] hover:bg-[color-mix(in_srgb,var(--color-primary,#2563eb)_10%,var(--surface-2,#f8fafc))] active:scale-[0.98]',
  stickerDeleteButton: '!border-red-500/20 !bg-red-50 !text-red-500 hover:!bg-red-100',
  tableWrap: 'overflow-x-auto overscroll-x-contain rounded-b-[10px] px-3.5 pb-3.5 pt-1 [-webkit-overflow-scrolling:touch] max-[520px]:px-2.5',
  table: 'w-full min-w-0 border-collapse text-left',
  thead: '',
  th: 'max-[700px]:min-w-[92px] max-[700px]:[overflow-wrap:normal] max-[700px]:[word-break:normal] max-[700px]:hyphens-none border-b border-black/[0.08] px-2.5 py-1.5 font-[var(--type-font-body)] text-[11.5px] font-extrabold uppercase tracking-[0.06em] dark:border-white/[0.12]',
  tbody: '',
  tr: 'border-b border-black/[0.04] last:border-0 transition-colors dark:border-white/[0.06]',
  trHover: 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03]',
  td: 'max-[700px]:min-w-[92px] max-[700px]:[overflow-wrap:normal] max-[700px]:[word-break:normal] max-[700px]:hyphens-none px-2.5 py-1.5 font-[var(--type-font-body)] text-[15px] leading-[1.5] text-slate-700 dark:text-[#c8d4f0] max-[520px]:text-[15.5px]',
  tableEditRow: 'flex items-center gap-1.5 mt-1',
  tableEditCell: 'min-w-0 flex-1',
  tableAddRowBtn: 'mx-3.5 mb-2.5 mt-1 flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-black/15 bg-transparent px-2.5 py-1 font-sans text-[11.5px] font-semibold text-ink-muted transition-[background] duration-100 hover:bg-black/[0.04] dark:border-white/10 dark:hover:bg-white/[0.04]',
  embeddedTableTitle:
    'mb-1 font-[var(--type-font-body)] text-[12.5px] font-extrabold uppercase tracking-[0.05em]',
  compressToast:
    'my-1.5 flex items-center gap-[7px] self-start rounded-full border border-line-soft bg-surface-glass px-3.5 py-1.5 font-sans text-xs text-ink-muted',
  compressSpin: 'animate-[spin_0.9s_linear_infinite]',
  focusBtn:
    "inline-flex items-center gap-1.5 rounded-lg border border-slate-300/60 bg-surface-card/60 px-2.5 py-1 font-[var(--type-font-body)] text-[11px] font-semibold text-slate-600 backdrop-blur-sm transition-[background,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-card hover:text-slate-700 active:scale-[0.98] dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
  focusBtnOn:
    '!border-violet-400/50 !bg-violet-100/90 !text-violet-700 dark:!border-violet-400/30 dark:!bg-violet-500/15 dark:!text-violet-200',
  lightboxBackdrop:
    'ncv-lightbox-backdrop fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/86 p-3 backdrop-blur-xl touch-none',
  lightboxPanel:
    'ncv-lightbox-panel flex h-full max-h-[96dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-slate-950/82 shadow-[0_30px_90px_rgba(0,0,0,0.48)]',
  lightboxTopbar:
    'flex min-h-[58px] items-center justify-between gap-3 border-b border-white/10 px-3.5 py-2.5 font-sans text-white max-[640px]:flex-col max-[640px]:items-stretch',
  lightboxTitle:
    'min-w-0 flex-1',
  lightboxCaption:
    'truncate text-[13px] font-extrabold leading-snug',
  lightboxMeta:
    'mt-0.5 text-[11px] font-semibold text-white/56',
  lightboxActions:
    'flex shrink-0 flex-wrap items-center justify-end gap-1.5 max-[640px]:justify-start',
  lightboxButton:
    'inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.065] px-3 font-sans text-[12px] font-extrabold text-white/86 transition-[background,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-white/[0.12] hover:text-white active:scale-[0.98]',
  lightboxIconButton:
    'inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.065] p-0 font-sans text-[17px] font-extrabold text-white/86 transition-[background,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-white/[0.12] hover:text-white active:scale-[0.98]',
  lightboxViewport:
    'relative flex min-h-0 flex-1 cursor-grab items-center justify-center overflow-hidden bg-slate-950 p-4 touch-none active:cursor-grabbing',
  lightboxImage:
    'max-h-full max-w-full select-none rounded-lg object-contain shadow-[0_18px_60px_rgba(0,0,0,0.38)] transition-transform duration-200 ease-out',
};

const DEFAULT_HIGHLIGHT_COLORS = ['#FBBF24', '#60A5FA', '#34D399', '#F472B6', '#A78BFA', '#22D3EE', '#FB7185', '#FDBA74'];
const IMAGE_FIT_OPTIONS = [
  { key: 'contain', label: 'Fit' },
  { key: 'cover', label: 'Crop' },
];

function isHexColor(value) {
  return /^#[0-9a-f]{6}$/i.test(String(value || '').trim());
}

function colorWithAlpha(color, alpha) {
  return isHexColor(color) ? `${color}${alpha}` : color;
}

// Low-opacity tints (table borders, dividers) read fine on the light card
// background but wash out to near-invisible on the dark one — same reason
// canvasCardBackground/keyChip/highlightMarkStyle roughly double their alpha
// for dark mode. Picks the theme-appropriate hex-alpha suffix.
function themedAlpha(theme, light, dark) {
  return theme === 'dark' ? dark : light;
}

function getHighlightPalette(colors, accentColor) {
  const palette = [
    accentColor,
    ...(Array.isArray(colors) ? colors : []),
    ...DEFAULT_HIGHLIGHT_COLORS,
  ].filter(isHexColor);
  return Array.from(new Set(palette.map(color => color.toUpperCase())));
}

function highlightMarkStyle(color, theme) {
  const isDark = theme === 'dark';
  return {
    // 10.142: the app's highlighter (lesson_canvas_page.dart _inlineText).
    backgroundColor: colorWithAlpha(color, isDark ? '42' : '57'),
    color: isDark ? '#FDF6E3' : '#3A342A',
    boxShadow: 'none',
    textDecoration: 'none',
    textShadow: 'none',
  };
}

function ExpandImageIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7.5 3.5H3.5v4M12.5 3.5h4v4M7.5 16.5H3.5v-4M12.5 16.5h4v-4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 8L4 4M12 8l4-4M8 12l-4 4M12 12l4 4" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round"/>
    </svg>
  );
}

function splitExamTrap(text) {
  const raw = String(text || '').trim();
  const match = raw.match(/^\[?\s*(exam\s*trap|trap|warning)\s*\]?\s*[:-]?\s*/i);
  if (!match) return { isExamTrap: false, text: raw };
  return { isExamTrap: true, text: raw.slice(match[0].length).trim() };
}

function CalloutContent({ text, accentColor, highlightColors, highlightIndex }) {
  const parsed = splitExamTrap(text);
  return (
    <span className="min-w-0">
      {parsed.isExamTrap && <span className={noteCanvasUi.examTrapPill}>Exam Trap</span>}
      {parsed.isExamTrap && parsed.text ? ' ' : null}
      <RichText text={parsed.text || text} accentColor={accentColor} highlightColors={highlightColors} highlightIndex={highlightIndex}/>
    </span>
  );
}

// Mirrors the backend's TOPIC_FAMILIES (lessons.service.ts) closely enough
// to pick a sensible icon per card — a purely visual heuristic, not the
// source of truth for grouping, so it doesn't need to be byte-identical.
const TOPIC_FAMILY_PATTERNS = [
  // 'definition' goes FIRST: a combined heading like "Definition &
  // Pathophysiology" contains both words, and without this it matched
  // 'pathophysiology' below instead — showing the wrong icon.
  { key: 'definition',          test: /definition|\bdefined\b/ },
  { key: 'differential',        test: /differential|\bddx\b/ },
  { key: 'red-flags',           test: /red flag/ },
  { key: 'mechanism-of-action', test: /mechanism of action|\bmoa\b/ },
  { key: 'risk-stratification', test: /risk (stratification|score|assessment)/ },
  { key: 'adverse-effects',     test: /adverse (effect|reaction|event)|side[- ]?effect/ },
  { key: 'contraindications',   test: /contraindicat/ },
  { key: 'dosing',              test: /\bdos(e|ing|age)\b/ },
  { key: 'follow-up',           test: /follow[- ]?up|monitoring/ },
  { key: 'management',          test: /manage|treat|therap/ },
  { key: 'investigations',      test: /investigat|work[- ]?up/ },
  { key: 'pathophysiology',     test: /pathophysiolog|pathogenes|mechanism/ },
  { key: 'clinical-features',   test: /clinical feature|symptom|\bsigns?\b|presentation/ },
  { key: 'complications',       test: /complication/ },
  { key: 'aetiology',           test: /aetiolog|etiolog|\bcauses?\b|risk factor/ },
  { key: 'classification',      test: /classification|staging|\bgrades?\b/ },
  { key: 'diagnosis',           test: /diagnos/ },
  { key: 'epidemiology',        test: /epidemiolog|incidence|prevalence/ },
  { key: 'prevention',          test: /prevention|prophylax|screening/ },
  { key: 'prognosis',           test: /prognos|outcome/ },
];

function guessTopicFamily(heading) {
  const h = String(heading || '').replace(/^\s*\d+(?:\.\d+)*[.)]?\s*/, '').trim().toLowerCase();
  if (!h) return null;
  const hit = TOPIC_FAMILY_PATTERNS.find((f) => f.test.test(h));
  return hit ? hit.key : null;
}

// One real, professional icon per recognized topic family — sourced from
// Lucide (ISC license, https://lucide.dev), the same stroke-based minimal
// line style already used throughout this file (24x24, currentColor
// stroke, rounded caps/joins) — not hand-drawn, so it reads as a real
// icon set rather than an approximation of one.
function TopicFamilyIconSvg({ family }) {
  switch (family) {
    case "definition":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v16" /> <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />
        </svg>
      );
    case "epidemiology":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" />
        </svg>
      );
    case "aetiology":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />
        </svg>
      );
    case "risk-stratification":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m12 14 4-4" /> <path d="M3.34 19a10 10 0 1 1 17.32 0" />
        </svg>
      );
    case "classification":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />
        </svg>
      );
    case "pathophysiology":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
        </svg>
      );
    case "mechanism-of-action":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m2 21 9.6-9.6" /> <path d="m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19" /> <circle cx="15.5" cy="7.5" r="5.5" />
        </svg>
      );
    case "clinical-features":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 2v2" /> <path d="M5 2v2" /> <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" /> <path d="M8 15a6 6 0 0 0 12 0v-3" /> <circle cx="20" cy="10" r="2" />
        </svg>
      );
    case "red-flags":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />
        </svg>
      );
    case "differential":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6a9 9 0 0 0-9 9V3" /> <circle cx="18" cy="6" r="3" /> <circle cx="6" cy="18" r="3" />
        </svg>
      );
    case "investigations":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5c-1.4 0-2.5-1.1-2.5-2.5V2" /> <path d="M8.5 2h7" /> <path d="M14.5 16h-5" />
        </svg>
      );
    case "diagnosis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" />
        </svg>
      );
    case "management":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="M9 12h6" /> <path d="M12 9v6" />
        </svg>
      );
    case "dosing":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /> <path d="m8.5 8.5 7 7" />
        </svg>
      );
    case "adverse-effects":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />
        </svg>
      );
    case "contraindications":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" /> <path d="M4.929 4.929 19.07 19.071" />
        </svg>
      );
    case "complications":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 16h.01" /> <path d="M12 8v4" /> <path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z" />
        </svg>
      );
    case "follow-up":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2v3" /> <path d="M16 2v3" /> <rect x="3" y="3" width="18" height="18" rx="2" /> <path d="M3 9h18" /> <path d="m9 15 2 2 4-4" />
        </svg>
      );
    case "prognosis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 7h6v6" /> <path d="m22 7-8.5 8.5-5-5L2 17" />
        </svg>
      );
    case "prevention":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return null;
  }
}

function MedicalIconSvg({ type = 0 }) {
  const variant = Math.abs(Number(type) || 0) % 6;
  if (variant === 0) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12h3l2-5 4 10 2-5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M5.5 6.5C7.7 4.2 10.6 4.8 12 7c1.4-2.2 4.3-2.8 6.5-.5 2.3 2.4 1.4 6.4-6.5 11.1-7.9-4.7-8.8-8.7-6.5-11.1z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" opacity="0.48"/>
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="17" cy="17" r="3" stroke="currentColor" strokeWidth="1.7"/>
        <path d="M5 4v6a6 6 0 0 0 12 0V4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
        <path d="M4 4h3M17 4h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <rect x="4" y="4" width="16" height="16" rx="5" stroke="currentColor" strokeWidth="1.4" opacity="0.48"/>
      </svg>
    );
  }
  if (variant === 3) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="10" width="16" height="7" rx="3.5" transform="rotate(-35 4 10)" stroke="currentColor" strokeWidth="1.7"/>
        <path d="M11.5 7.2l4.1 5.8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.55"/>
      </svg>
    );
  }
  if (variant === 4) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M9 4h6M12 4v5l5 8.5A2.3 2.3 0 0 1 15 21H9a2.3 2.3 0 0 1-2-3.5L12 9V4z" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8.4 16h7.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.52"/>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 18h8M12 15v3M9 15h6l1.5-7h-9L9 15z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 8V5h4v3M8 21h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function MedicalMiniIcon({ index = 0, heading = '', color = '#60A5FA', theme, editable = false }) {
  const family = guessTopicFamily(heading);
  if (!editable) return null;
  return (
    <span
      className={cx(noteCanvasUi.cardMedicalIcon, editable && noteCanvasUi.cardMedicalIconEditable)}
      style={{
        color,
        borderColor: colorWithAlpha(color, '55'),
        background: theme === 'dark' ? colorWithAlpha(color, '16') : colorWithAlpha(color, '12'),
      }}
    >
      {family ? <TopicFamilyIconSvg family={family} /> : <MedicalIconSvg type={index} />}
    </span>
  );
}

function normalizeImageFit(value) {
  return value === 'cover' ? 'cover' : 'contain';
}

function imageSurfaceStyle(theme) {
  return {
    background: theme === 'dark'
      ? 'linear-gradient(135deg, rgba(255,255,255,0.055), rgba(255,255,255,0.02))'
      : 'linear-gradient(135deg, rgba(248,250,252,0.96), rgba(239,246,255,0.62))',
  };
}

function imageAspectRatio(source) {
  const imageWidth = Number(source?.imageWidth) || 0;
  const imageHeight = Number(source?.imageHeight) || 0;
  return imageWidth > 0 && imageHeight > 0 ? `${imageWidth} / ${imageHeight}` : undefined;
}

// 10.139: reading a lesson, a picture is drawn no larger than the Flutter app
// draws it. Flutter's lesson page is 96% of a phone / 85% of a tablet's short
// edge (≈ 680 px on an iPad), and the picture fills that card at its own
// shape. On a wide screen the web card is ~1040 px, so a picture filled it
// and stood taller than the window. Cap the width at 680 px and the height
// at 70% of the window, keep the shape, centre it. Editing keeps the old
// sizing (the admin drags the height).
const READER_IMAGE_MAX_W = 680;
function responsiveImageStyle(source, requestedHeight, editable, imageFit, borderRadius) {
  if (!editable) {
    const hasShape = Boolean(imageAspectRatio(source));
    return {
      display: 'block',
      width: hasShape ? 'auto' : '100%',
      height: 'auto',
      maxWidth: `min(100%, ${READER_IMAGE_MAX_W}px)`,
      maxHeight: '70vh',
      marginInline: 'auto',
      objectFit: 'contain',
      borderRadius,
    };
  }
  return {
    display: 'block',
    width: '100%',
    height: editable ? Math.max(80, Number(requestedHeight) || 200) : 'auto',
    aspectRatio: editable ? undefined : imageAspectRatio(source),
    objectFit: editable ? imageFit : 'contain',
    borderRadius,
  };
}

function ImageFitControls({ value, onChange, floating = false }) {
  const current = normalizeImageFit(value);
  return (
    <div className={cx(noteCanvasUi.imageFitBar, floating && noteCanvasUi.imageFitOverlay)}>
      <span className={cx(noteCanvasUi.imageFitLabel, floating && noteCanvasUi.imageFitLabelOverlay)}>Image display</span>
      <div className={cx(noteCanvasUi.imageFitToggle, floating && noteCanvasUi.imageFitToggleOverlay)} role="group" aria-label="Image display mode">
        {IMAGE_FIT_OPTIONS.map(option => (
          <button
            key={option.key}
            type="button"
            className={cx(noteCanvasUi.imageFitButton, floating && noteCanvasUi.imageFitButtonOverlay, current === option.key && noteCanvasUi.imageFitButtonOn)}
            onClick={() => onChange(option.key)}
            aria-pressed={current === option.key}
            title={option.key === 'contain' ? 'Show the whole image' : 'Crop image to fill the block'}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ImageLightbox({ image, onClose }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pointersRef = useRef(new Map());
  const panRef = useRef(null);
  const pinchRef = useRef(null);

  function applyScale(updater) {
    setScale(current => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      const clamped = Math.max(1, Math.min(4, Number(next.toFixed?.(2) ?? next)));
      if (clamped === 1) setOffset({ x: 0, y: 0 });
      return clamped;
    });
  }

  function pointerDistance(points) {
    const [a, b] = points;
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  function onPointerDown(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointersRef.current.set(event.pointerId, event);
    const points = Array.from(pointersRef.current.values());
    if (points.length === 2) {
      pinchRef.current = { distance: pointerDistance(points), scale };
      panRef.current = null;
      return;
    }
    if (scale > 1) {
      panRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: offset.x,
        offsetY: offset.y,
      };
    }
  }

  function onPointerMove(event) {
    if (!pointersRef.current.has(event.pointerId)) return;
    event.preventDefault();
    pointersRef.current.set(event.pointerId, event);
    const points = Array.from(pointersRef.current.values());
    if (points.length === 2 && pinchRef.current) {
      const nextScale = pinchRef.current.scale * (pointerDistance(points) / Math.max(1, pinchRef.current.distance));
      applyScale(nextScale);
      return;
    }
    if (panRef.current?.pointerId === event.pointerId && scale > 1) {
      setOffset({
        x: panRef.current.offsetX + event.clientX - panRef.current.startX,
        y: panRef.current.offsetY + event.clientY - panRef.current.startY,
      });
    }
  }

  function onPointerEnd(event) {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (panRef.current?.pointerId === event.pointerId) panRef.current = null;
  }

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === '+' || event.key === '=') applyScale(current => current + 0.25);
      if (event.key === '-') applyScale(current => current - 0.25);
      if (event.key === '0') applyScale(1);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  if (!image?.src || typeof document === 'undefined') return null;

  const caption = image.caption || 'Lesson image';
  const meta = scale > 1 ? `${Math.round(scale * 100)}% zoom` : 'Fit to screen';

  return createPortal(
    <div
      className={noteCanvasUi.lightboxBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className={noteCanvasUi.lightboxPanel}>
        <div className={noteCanvasUi.lightboxTopbar}>
          <div className={noteCanvasUi.lightboxTitle}>
            <div className={noteCanvasUi.lightboxCaption}>{caption}</div>
            <div className={noteCanvasUi.lightboxMeta}>{meta}</div>
          </div>
          <div className={noteCanvasUi.lightboxActions}>
            <button type="button" className={noteCanvasUi.lightboxButton} onClick={() => applyScale(current => current - 0.25)}>
              Zoom out
            </button>
            <button type="button" className={noteCanvasUi.lightboxButton} onClick={() => applyScale(1)}>
              Reset
            </button>
            <button type="button" className={noteCanvasUi.lightboxButton} onClick={() => applyScale(current => current + 0.25)}>
              Zoom in
            </button>
            <button type="button" className={noteCanvasUi.lightboxIconButton} onClick={onClose} aria-label="Close image viewer">
              ×
            </button>
          </div>
        </div>
        <div
          className={noteCanvasUi.lightboxViewport}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onDoubleClick={event => {
            event.preventDefault();
            applyScale(scale > 1 ? 1 : 2.25);
          }}
        >
          <img
            src={image.src}
            alt={caption}
            className={noteCanvasUi.lightboxImage}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              maxWidth: '100%',
              maxHeight: '100%',
              transformOrigin: 'center',
            }}
            draggable={false}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ══════════════════════════════════════════════════════════════
   RICH TEXT — ==highlight== and **bold**
══════════════════════════════════════════════════════════════ */
// Pastel rainbow highlighter — soft multi-colour cycling (calm, not neon).
const HIGHLIGHT_RAINBOW = ['#F6D98A', '#A9CBEE', '#B3DDB0', '#EFB6CD', '#CDBCE8', '#A9DCE0', '#F2B39E', '#F3CDA0'];
function RichText({ text, highlightColors, accentColor, highlightIndex = 0 }) {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  if (!text) return null;
  const markColors = getHighlightPalette(highlightColors, accentColor);
  const parts = [];
  let s = String(text), k = 0, markIndex = 0;
  const renderPlain = (str) => {
    const out = [];
    const re = /\([^)]*\)/g;
    let last = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > last) out.push(str.slice(last, m.index));
      out.push(<span key={`pp${k++}`} style={{ opacity: 0.6 }}>{m[0]}</span>);
      last = m.index + m[0].length;
    }
    if (last < str.length) out.push(str.slice(last));
    return out;
  };
  while (s.length) {
    const hi = s.indexOf('=='), bd = s.indexOf('**');
    const next = Math.min(hi === -1 ? Infinity : hi, bd === -1 ? Infinity : bd);
    if (next === Infinity) { parts.push(...renderPlain(s)); break; }
    if (next > 0) { parts.push(...renderPlain(s.slice(0, next))); s = s.slice(next); k++; }
    if (s.startsWith('==')) {
      const e = s.indexOf('==', 2); if (e === -1) { parts.push(s); break; }
      const color = HIGHLIGHT_RAINBOW[(highlightIndex + markIndex) % HIGHLIGHT_RAINBOW.length];
      markIndex += 1;
      parts.push(<mark key={k++} className={noteCanvasUi.highlight} style={highlightMarkStyle(color, theme)}>{s.slice(2, e)}</mark>); s = s.slice(e + 2);
    } else {
      const e = s.indexOf('**', 2); if (e === -1) { parts.push(s); break; }
      parts.push(<strong key={k++} className={noteCanvasUi.boldTerm}>{s.slice(2, e)}</strong>); s = s.slice(e + 2);
    }
  }
  return <>{parts}</>;
}

/* ══════════════════════════════════════════════════════════════
   WYSIWYG MARKUP HELPERS — shared by the edit fields below so typing
   ==highlight== / **bold** shows the styled result immediately instead of
   the raw marker characters, matching RichText's own scan order exactly.
══════════════════════════════════════════════════════════════ */
function scanInlineMarkup(text) {
  const segments = [];
  let s = String(text || '');
  while (s.length) {
    const hi = s.indexOf('=='), bd = s.indexOf('**');
    const next = Math.min(hi === -1 ? Infinity : hi, bd === -1 ? Infinity : bd);
    if (next === Infinity) { segments.push({ type: 'plain', text: s }); break; }
    if (next > 0) { segments.push({ type: 'plain', text: s.slice(0, next) }); s = s.slice(next); }
    if (s.startsWith('==')) {
      const e = s.indexOf('==', 2);
      if (e === -1) { segments.push({ type: 'plain', text: s }); break; }
      segments.push({ type: 'highlight', text: s.slice(2, e) });
      s = s.slice(e + 2);
    } else {
      const e = s.indexOf('**', 2);
      if (e === -1) { segments.push({ type: 'plain', text: s }); break; }
      segments.push({ type: 'bold', text: s.slice(2, e) });
      s = s.slice(e + 2);
    }
  }
  return segments;
}

function escapeEditableHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Raw marked-up string ("**term**") → contentEditable innerHTML (styled
// <strong>/<mark>, markers stripped, \n as <br>).
function markupToEditableHtml(text) {
  return scanInlineMarkup(text)
    .map((seg) => {
      const escaped = escapeEditableHtml(seg.text).replace(/\n/g, '<br>');
      if (seg.type === 'bold') return `<strong class="${noteCanvasUi.boldTerm}">${escaped}</strong>`;
      if (seg.type === 'highlight') return `<mark class="${noteCanvasUi.highlight}">${escaped}</mark>`;
      return escaped;
    })
    .join('');
}

// contentEditable DOM → raw marked-up string (the inverse of the above),
// so what gets saved is still plain text with **/== markers, unchanged from
// before — only how it's DISPLAYED while editing has changed.
function editableDomToMarkup(root) {
  let out = '';
  const collectText = (node) => {
    let t = '';
    node.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) t += n.textContent;
      else if (n.nodeName === 'BR') t += '\n';
      else t += n.textContent || '';
    });
    return t;
  };
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) { out += node.textContent; return; }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.tagName;
    if (tag === 'BR') { out += '\n'; return; }
    if (tag === 'STRONG' || tag === 'B') {
      const inner = collectText(node);
      if (inner) out += `**${inner}**`;
      return;
    }
    if (tag === 'MARK') {
      const inner = collectText(node);
      if (inner) out += `==${inner}==`;
      return;
    }
    if (tag === 'DIV' || tag === 'P') {
      // Some browsers wrap a new line in a block element instead of a <br>
      // (e.g. after a paste) — treat it as an implicit line break.
      if (out.length) out += '\n';
      node.childNodes.forEach(walk);
      return;
    }
    node.childNodes.forEach(walk);
  };
  root.childNodes.forEach(walk);
  return out;
}

// Insert a plain <br> at the caret without letting the browser create a new
// block container — keeps the DOM (and so editableDomToMarkup) simple.
function insertLineBreakAtCaret() {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  range.deleteContents();
  const br = document.createElement('br');
  range.insertNode(br);
  range.setStartAfter(br);
  range.setEndAfter(br);
  sel.removeAllRanges();
  sel.addRange(range);
}

/* ══════════════════════════════════════════════════════════════
   INLINE EDIT FIELDS
══════════════════════════════════════════════════════════════ */
function stopCanvasInputGesture(event) {
  event.stopPropagation();
}

let scribbleAudioContext = null;
let lastScribbleSoundAt = 0;

function getScribbleAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  scribbleAudioContext ||= new AudioContextClass();
  return scribbleAudioContext;
}

function unlockScribbleAudio() {
  if (typeof window === 'undefined') return;
  playNativeScribbleSound(0.55, true);
  try {
    const context = getScribbleAudioContext();
    if (!context) return;
    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }
  } catch {
    // Audio is optional; editing should continue normally if unavailable.
  }
}

function playNativeScribbleSound(volume = 0.9, force = false) {
  if (typeof window === 'undefined') return false;
  const handler = window.webkit?.messageHandlers?.lmsScribbleAudio;
  if (!handler || typeof handler.postMessage !== 'function') return false;

  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!force && now - lastScribbleSoundAt < 58) return true;
  lastScribbleSoundAt = now;

  try {
    handler.postMessage({ volume });
    return true;
  } catch {
    return false;
  }
}

function playScribbleSound(force = false) {
  if (typeof window === 'undefined') return;

  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!force && now - lastScribbleSoundAt < 58) return;
  if (playNativeScribbleSound(1, force)) return;

  try {
    const context = getScribbleAudioContext();
    if (!context) return;
    if (context.state === 'suspended') {
      context.resume().then(() => playScribbleSound(true)).catch(() => {});
      return;
    }

    lastScribbleSoundAt = now;
    const duration = 0.055;
    const sampleCount = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      const progress = i / sampleCount;
      const fade = Math.sin(Math.PI * progress) * (1 - progress * 0.25);
      channel[i] = (Math.random() * 2 - 1) * fade;
    }

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = 0.82 + Math.random() * 0.55;
    filter.type = 'bandpass';
    filter.frequency.value = 1700 + Math.random() * 1300;
    filter.Q.value = 6;
    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, context.currentTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start();
    source.stop(context.currentTime + duration);
  } catch {
    // Writing sound is decorative; never block editing if audio is unavailable.
  }
}

// Shared by EField/EArea: keeps a contentEditable node's displayed HTML in
// sync with the raw marked-up `value` string, but only when that value
// changed from OUTSIDE this field (e.g. switching sections) — not on every
// keystroke, which would otherwise reset the caret mid-typing.
function useRichEditableSync(value) {
  const nodeRef = useRef(null);
  const lastEmittedRef = useRef(null);

  useEffect(() => {
    if (!nodeRef.current) return;
    if (value === lastEmittedRef.current) return;
    nodeRef.current.innerHTML = markupToEditableHtml(value || '');
    lastEmittedRef.current = value;
  }, [value]);

  function emit(onChange) {
    if (!nodeRef.current || !onChange) return;
    const raw = editableDomToMarkup(nodeRef.current);
    lastEmittedRef.current = raw;
    onChange(raw);
  }

  return { nodeRef, emit };
}

function EField({ value, onChange, placeholder, className, style, onPointerDown, onTouchStart, onFocus, onKeyDown, onInput, onBeforeInput, onCompositionUpdate, ...props }) {
  const { nodeRef, emit } = useRichEditableSync(value);
  return (
    <span
      ref={nodeRef}
      className={cx(noteCanvasUi.editInput, className)}
      contentEditable
      suppressContentEditableWarning
      data-ncv-rich-editable="true"
      data-placeholder={placeholder}
      aria-label={props['aria-label'] || placeholder || 'Canvas text field'}
      data-lms-canvas-input="true"
      onPointerDown={event => {
        stopCanvasInputGesture(event);
        unlockScribbleAudio();
        onPointerDown?.(event);
      }}
      onTouchStart={event => {
        stopCanvasInputGesture(event);
        unlockScribbleAudio();
        onTouchStart?.(event);
      }}
      onPointerMove={event => {
        if (event.pressure > 0 || event.pointerType === 'pen') playScribbleSound();
      }}
      onTouchMove={() => playScribbleSound()}
      onFocus={event => {
        unlockScribbleAudio();
        onFocus?.(event);
      }}
      onKeyDown={event => {
        playScribbleSound();
        if (event.key === 'Enter') event.preventDefault(); // single-line field, no newlines
        onKeyDown?.(event);
      }}
      onInput={event => {
        playScribbleSound();
        emit(onChange);
        onInput?.(event);
      }}
      onBeforeInput={event => {
        playScribbleSound();
        onBeforeInput?.(event);
      }}
      onCompositionUpdate={event => {
        playScribbleSound();
        onCompositionUpdate?.(event);
      }}
      style={{ touchAction: 'manipulation', WebkitUserSelect: 'text', userSelect: 'text', display: 'inline-block', minWidth: 4, ...style }}
      {...props}/>
  );
}
function EArea({ value, onChange, placeholder, className, style, minRows = 2, onPointerDown, onTouchStart, onFocus, onKeyDown, onInput, onBeforeInput, onCompositionUpdate, ...props }) {
  const { nodeRef, emit } = useRichEditableSync(value);
  return (
    <div
      ref={nodeRef}
      className={cx(noteCanvasUi.editArea, className)}
      contentEditable
      suppressContentEditableWarning
      data-ncv-rich-editable="true"
      data-placeholder={placeholder}
      aria-label={props['aria-label'] || placeholder || 'Canvas text area'}
      data-lms-canvas-input="true"
      onPointerDown={event => {
        stopCanvasInputGesture(event);
        unlockScribbleAudio();
        onPointerDown?.(event);
      }}
      onTouchStart={event => {
        stopCanvasInputGesture(event);
        unlockScribbleAudio();
        onTouchStart?.(event);
      }}
      onPointerMove={event => {
        if (event.pressure > 0 || event.pointerType === 'pen') playScribbleSound();
      }}
      onTouchMove={() => playScribbleSound()}
      onFocus={event => {
        unlockScribbleAudio();
        onFocus?.(event);
      }}
      onKeyDown={event => {
        playScribbleSound();
        if (event.key === 'Enter') { event.preventDefault(); insertLineBreakAtCaret(); emit(onChange); }
        onKeyDown?.(event);
      }}
      onInput={event => {
        playScribbleSound();
        emit(onChange);
        onInput?.(event);
      }}
      onBeforeInput={event => {
        playScribbleSound();
        onBeforeInput?.(event);
      }}
      onCompositionUpdate={event => {
        playScribbleSound();
        onCompositionUpdate?.(event);
      }}
      style={{ touchAction: 'manipulation', WebkitUserSelect: 'text', userSelect: 'text', minHeight: `${minRows * 1.6}em`, ...style }}
      {...props}/>
  );
}

/* ── Checkable bullets: click to mark as studied (read mode) ── */
function CheckableBullet({ bulletKey, text, isSub, isParent, isSubPartHeader, showDivider, accentColor, highlightColors, highlightIndex = 0, done, onToggle, theme }) {
  if (isSubPartHeader) {
    return (
      <li className={noteCanvasUi.subPartHeader} style={showDivider ? { borderTopColor: colorWithAlpha(accentColor, themedAlpha(theme, '2a', '48')) } : undefined}>
        <span style={{ color: accentColor }}>
          <RichText text={text} accentColor={accentColor} highlightColors={highlightColors} highlightIndex={highlightIndex}/>
        </span>
      </li>
    );
  }
  return (
    <li
      className={cx(noteCanvasUi.bullet, isSub && noteCanvasUi.subBullet)}
      data-parent={isParent ? 'true' : undefined}
      style={{ cursor: 'pointer', userSelect: 'none', marginTop: isParent ? 12 : undefined }}
      onClick={() => onToggle(bulletKey)}
      title={done ? 'Click to unmark' : 'Click to mark as studied'}
    >
      {isSub
        ? <span className={noteCanvasUi.subArrow} style={{ color: done ? '#10b981' : accentColor, transition: 'color 0.2s' }}>↳</span>
        : <span
            className={noteCanvasUi.bulletDot}
            style={{
              background: done ? '#10b981' : accentColor,
              boxShadow: done ? '0 0 0 3px rgba(16,185,129,0.22)' : undefined,
              transition: 'background 0.2s, box-shadow 0.2s',
            }}
          />}
      <span style={{ minWidth: 0, overflowWrap: 'anywhere', textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.42 : 1, color: isParent ? readerParentInk(accentColor, theme) : undefined, fontWeight: isParent ? 600 : undefined, fontFamily: isParent ? "'Patrick Hand', cursive" : undefined, transition: 'opacity 0.2s, text-decoration 0.1s' }}>
        <RichText text={text} accentColor={accentColor} highlightColors={highlightColors} highlightIndex={highlightIndex}/>
      </span>
      {done && <span style={{ marginLeft: 5, fontSize: 11, color: '#10b981', flexShrink: 0, lineHeight: 1 }}>✓</span>}
    </li>
  );
}

function CheckableBulletList({ bullets, accentColor, highlightColors, sectionKey, theme }) {
  const [doneSet, setDoneSet] = useState(() => new Set());
  function toggle(key) {
    setDoneSet(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }
  const total   = bullets.length;
  const checked = doneSet.size;
  return (
    <>
      {checked > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ flex: 1, height: 4, borderRadius: 99, background: 'rgba(0,0,0,0.07)', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 99, background: '#10b981', width: '100%', transform: `scaleX(${checked / total})`, transformOrigin: 'left center', transition: 'transform 180ms cubic-bezier(0.16,1,0.3,1)', boxShadow: '0 0 8px rgba(16,185,129,0.35)' }}/>
          </div>
          <span style={{ fontSize:11, fontFamily: 'var(--type-font-body)', fontWeight: 700, color: '#059669', whiteSpace: 'nowrap', lineHeight: 1 }}>
            {checked}/{total}
          </span>
          {checked === total && <span style={{ fontSize: 11, lineHeight: 1 }}>🎉</span>}
        </div>
      )}
      <ul className={noteCanvasUi.bullets}>
        {bullets.map((b, i) => {
          const isSub = b.startsWith('→ ') || b.startsWith('→');
          // A bullet that's ENTIRELY "**Label**:" (nothing else) marks a
          // sub-part boundary inside a merged card (see the backend's
          // groupSectionFamilies — "Medical management:" / "Surgical
          // management:") — rendered as a divider + header, not a bullet.
          // A plain "Blood tests:" list intro (no bold) stays a normal
          // bullet with just extra top spacing, as before.
          // 10.146: the app has no separate sub-part header — a "**Label**:"
          // line is a parent line like any other line ending in ':'
          // (Patrick Hand, readable accent), so the reader does the same.
          const isSubPartHeader = false;
          const isParent = !isSub && b.trimEnd().endsWith(':');
          const text  = isSub ? b.replace(/^→\s*/, '') : b;
          const key   = `${sectionKey}-${i}`;
          return (
            <CheckableBullet
              key={i}
              bulletKey={key}
              text={text}
              isSub={isSub}
              isParent={isParent}
              isSubPartHeader={isSubPartHeader}
              showDivider={isSubPartHeader && i > 0}
              accentColor={accentColor}
              highlightColors={highlightColors}
              highlightIndex={i}
              done={doneSet.has(key)}
              onToggle={toggle}
              theme={theme}
            />
          );
        })}
      </ul>
    </>
  );
}

function BulletEditor({ bullets = [], accentColor, onChange, theme }) {
  const rows = bullets.length ? bullets : [''];

  function updateRow(index, value) {
    const next = [...rows];
    next[index] = value;
    onChange(next);
  }

  function addRow(index) {
    const next = [...rows];
    next.splice(index + 1, 0, '');
    onChange(next);
  }

  function removeRow(index) {
    const next = rows.filter((_, i) => i !== index);
    onChange(next.length ? next : ['']);
  }

  return (
    <ul className={noteCanvasUi.bullets}>
      {rows.map((b, i) => {
        const sub = b.startsWith('→ ') || b.startsWith('→');
        // Same detection as the read-mode CheckableBulletList — lets an
        // admin see the sub-part divider while editing too, not just after
        // saving. See groupSectionFamilies on the backend for where these
        // "**Label**:" bullets come from.
        const isSubPartHeader = !sub && /^\*\*[^*]+\*\*:?\s*$/.test(b.trim());
        return (
          <li key={i} className={cx(noteCanvasUi.bullet, sub && noteCanvasUi.subBullet, isSubPartHeader && noteCanvasUi.subPartHeaderEdit)}
            style={isSubPartHeader && i > 0 ? { borderTopColor: colorWithAlpha(accentColor, themedAlpha(theme, '2a', '48')) } : undefined}>
            {isSubPartHeader ? null : sub
              ? <span className={noteCanvasUi.subArrow} style={{ color: accentColor }}>↳</span>
              : <span className={noteCanvasUi.bulletDot} style={{ background: accentColor }}/>}
            <EField
              value={sub ? b.replace(/^→\s*/, '') : b}
              onChange={value => updateRow(i, sub ? `→ ${value}` : value)}
              placeholder="Add note..."
              style={{ width:'100%', color: isSubPartHeader ? accentColor : undefined }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addRow(i);
                }
                // Row text is read from the closure, not the DOM (contentEditable
                // has no .value) — b is this row's current raw string.
                if (e.key === 'Backspace' && !(sub ? b.replace(/^→\s*/, '') : b) && rows.length > 1) {
                  e.preventDefault();
                  removeRow(i);
                }
              }}
            />
            <button className={cx(noteCanvasUi.sectionButton, sub && noteCanvasUi.sectionButtonOn)}
              type="button"
              onClick={() => updateRow(i, sub ? b.replace(/^→\s*/, '') : `→ ${b}`)}
              title={sub ? 'Un-indent (remove ↳)' : 'Make sub-point (↳ indented)'}
              style={{ opacity: sub ? 1 : 0.42, width:20, height:20, flexShrink:0, fontSize:11 }}
            >
              ↳
            </button>
            <button className={noteCanvasUi.sectionButton}
              type="button"
              onClick={() => addRow(i)}
              title="Add line"
              style={{ opacity:0.42, width:20, height:20, flexShrink:0 }}
            >
              +
            </button>
            {rows.length > 1 && (
              <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)}
                type="button"
                onClick={() => removeRow(i)}
                title="Remove line"
                style={{ opacity:0.42, width:20, height:20, flexShrink:0 }}
              >
                ×
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// 10.142 — the app's colour maths (lesson_canvas_page.dart), so a lesson
// reads the same on the website as in the app.
function hexToHsl(hex) {
  const h = String(hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const hue = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hue * 60, sat, l];
}
function hslCss([hue, sat, l], alpha = 1) {
  return `hsla(${hue.toFixed(1)}, ${(sat * 100).toFixed(1)}%, ${(l * 100).toFixed(1)}%, ${alpha})`;
}
// The app's _readableAccent: parent lines ("Causes:") in the accent, darker
// in light mode (lightness × 0.5, max 0.48), lighter in dark (+0.14, max 0.92).
function readerParentInk(accentColor, theme) {
  const hsl = hexToHsl(accentColor);
  if (!hsl) return accentColor;
  const l = theme === 'dark' ? Math.min(0.92, hsl[2] + 0.14) : Math.min(0.48, hsl[2] * 0.5);
  return hslCss([hsl[0], hsl[1], l]);
}
// Chip / label ink: _darken (lightness × 0.55) in light, lerp 40% to white in dark.
function readerChipInk(accentColor, theme) {
  const hsl = hexToHsl(accentColor);
  if (!hsl) return accentColor;
  if (theme === 'dark') return `color-mix(in srgb, ${accentColor} 60%, #ffffff)`;
  return hslCss([hsl[0], hsl[1], Math.min(1, hsl[2] * 0.55)]);
}
// _SectionCard: warm white card with faint accent tints in the top-left and
// bottom-right corners (accent at 45% saturation); dark = transparent + tints.
function readerCardBackground(accentColor, theme) {
  const hsl = hexToHsl(accentColor) || [220, 0.3, 0.5];
  const glow = [hsl[0], Math.min(1, hsl[1] * 0.45), hsl[2]];
  if (theme === 'dark') {
    return `linear-gradient(135deg, ${hslCss(glow, 0.16)} 0%, transparent 34%, transparent 66%, ${hslCss(glow, 0.20)} 100%)`;
  }
  const fill = '#FFFEF8';
  return `linear-gradient(135deg, color-mix(in srgb, ${hslCss(glow)} 4.5%, ${fill}) 0%, ${fill} 34%, ${fill} 66%, color-mix(in srgb, ${hslCss(glow)} 6%, ${fill}) 100%)`;
}
// The topic icon the app shows inside the heading chip.
function ReaderChipIcon({ heading }) {
  const family = guessTopicFamily(heading);
  if (!family) return null;
  return <span className="ncv-chip-icon" aria-hidden="true"><TopicFamilyIconSvg family={family} /></span>;
}

function canvasCardBackground(accentColor, theme, reader = false) {
  if (reader) return readerCardBackground(accentColor, theme);
  const surface = theme === 'dark' ? 'rgba(17,24,39,0.82)' : 'rgba(255,255,255,0.76)';
  const topFade = theme === 'dark' ? '28' : '10';
  const cornerFade = theme === 'dark' ? '36' : '14';
  return [
    `radial-gradient(circle at 100% 100%, ${accentColor}${cornerFade} 0%, transparent 42%)`,
    theme === 'dark' ? 'radial-gradient(circle at 0% 0%, rgba(125,170,255,0.08) 0%, transparent 42%)' : '',
    `linear-gradient(135deg, ${accentColor}${topFade} 0%, transparent 58%)`,
    surface,
  ].filter(Boolean).join(', ');
}

function dottedCardBackground(accentColor, theme, surface) {
  const topFade = theme === 'dark' ? '24' : '10';
  const cornerFade = theme === 'dark' ? '30' : '14';
  const dotColor = theme === 'dark' ? 'rgba(190,210,255,0.09)' : 'rgba(60,60,67,0.045)';
  return [
    `radial-gradient(circle at 100% 100%, ${accentColor}${cornerFade} 0%, transparent 42%)`,
    `linear-gradient(135deg, ${accentColor}${topFade} 0%, transparent 58%)`,
    `radial-gradient(circle, ${dotColor} 1px, transparent 1px)`,
    surface,
  ].join(', ');
}

/* ══════════════════════════════════════════════════════════════
   SUMMARY FRAGMENTS
══════════════════════════════════════════════════════════════ */
function SummaryFragments({ text, highlightColors, accentColor, colors }) {
  if (!text) return null;
  const frags = text.split(/\s*[·|]\s*|\s*→\s+/).filter(Boolean);
  if (frags.length <= 1) return <RichText text={text} highlightColors={highlightColors} accentColor={accentColor}/>;
  // Plain bulleted lines, not small cards inside the card (2026-11-18; the app matches).
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {frags.map((f, i) => {
        const dot = colors ? colors[i % colors.length] : accentColor;
        return (
          <li key={i} className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: dot }}/>
            <span className="min-w-0 flex-1 font-semibold leading-relaxed">
              <RichText text={f.trim()} highlightColors={highlightColors} accentColor={dot} highlightIndex={i}/>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/* ══════════════════════════════════════════════════════════════
   COLORS
══════════════════════════════════════════════════════════════ */
const DARK_COLORS  = ['#93A9C9','#CFC59A','#C99089','#8CADA8','#AF97B8','#CBB088'];
const LIGHT_COLORS = ['#5E7CA6','#A8895A','#B0685F','#5B93A5','#8878A8','#7E9BC2'];

function normalizeVisualStyleColors(raw) {
  return Array.isArray(raw)
    ? Array.from(new Set(raw.map(color => String(color || '').trim().toUpperCase()).filter(isHexColor))).slice(0, 8)
    : [];
}

const PALETTE = [
  '#2563EB','#DC2626','#0EA5E9','#D97706','#7C3AED','#60A5FA',
  '#DB2777','#EA580C','#16A34A','#CA8A04',
  '#A7D8FF','#FFE082','#FF8A80','#80CBC4','#CE93D8',
  '#FFCC80','#F48FB1','#80DEEA','#A5D6A7','#FFE0B2',
];

/* ══════════════════════════════════════════════════════════════
   IMAGE COMPRESSION  (browser Canvas API — no extra deps)
   Resizes to max 2000px, converts to WebP @ 0.94 quality.
   Falls back to JPEG if the browser doesn't support WebP output.

   The old 1400px @ 0.88 was not a judgement about how figures should
   look — it was the size a base64 data: URI could be before it made the
   lesson row unwieldy, since the picture travelled inside note_data on
   every fetch, save and backup. Figures are files now (uploadCanvasImage),
   so the only thing a few hundred KB costs is one cached request, and the
   resolution can be what a zoomed-in diagram actually needs.
══════════════════════════════════════════════════════════════ */
function compressImage(file, { maxWidth = 2000, quality = 0.94 } = {}) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.naturalWidth, h = img.naturalHeight;
      if (w > maxWidth) { h = Math.round(h * maxWidth / w); w = maxWidth; }
      const cvs = document.createElement('canvas');
      cvs.width = w; cvs.height = h;
      cvs.getContext('2d').drawImage(img, 0, 0, w, h);
      const webp = cvs.toDataURL('image/webp', quality);
      resolve({
        src: webp.startsWith('data:image/webp') ? webp : cvs.toDataURL('image/jpeg', quality),
        imageWidth: w,
        imageHeight: h,
      });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image load failed')); };
    img.src = url;
  });
}

/// Compresses, then stores the picture as a FILE and returns its URL.
///
/// Falls back to the data: URI when there is no lesson to attach it to (a
/// page that has not been saved yet) or when the upload fails — an image the
/// author can see is worth more than a tidy row, and both clients render
/// either form, so a fallback is never broken, only larger.
async function compressAndStore(file, lessonId) {
  const image = await compressImage(file);
  if (!lessonId) return image;
  try {
    const blob = await (await fetch(image.src)).blob();
    const name = `figure.${(blob.type.split('/')[1] || 'webp').replace('jpeg', 'jpg')}`;
    const { url } = await uploadLessonCanvasImage(lessonId, new File([blob], name, { type: blob.type }));
    return url ? { ...image, src: url } : image;
  } catch {
    return image;
  }
}

function readFileAsImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Image read failed'));
    reader.onload = ev => {
      const src = ev.target.result;
      const img = new Image();
      img.onload = () => resolve({ src, imageWidth: img.naturalWidth, imageHeight: img.naturalHeight });
      img.onerror = () => resolve({ src });
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function imageSizeLabel(source, fallbackHeight) {
  if (source?.imageWidth && source?.imageHeight) return `${source.imageWidth}x${source.imageHeight} px`;
  if (fallbackHeight) return `${fallbackHeight}px high`;
  return '';
}

function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const update = () => setWidth(Math.round(el.getBoundingClientRect().width));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}

function useViewportWidth() {
  const [width, setWidth] = useState(() => (
    typeof window === 'undefined' ? 1024 : window.innerWidth
  ));

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setWidth(window.innerWidth));
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return width;
}

/* ══════════════════════════════════════════════════════════════
   STICKERS
══════════════════════════════════════════════════════════════ */
const STICKER_TYPES = [
  { id:'star',     emoji:'⭐' },{ id:'fire',     emoji:'🔥' },
  { id:'bulb',     emoji:'💡' },{ id:'trophy',   emoji:'🏆' },
  { id:'check',    emoji:'✅' },{ id:'warn',     emoji:'⚠️' },
  { id:'heart',    emoji:'❤️' },{ id:'thumbs',   emoji:'👍' },
  { id:'brain',    emoji:'🧠' },{ id:'book',     emoji:'📚' },
  { id:'pin',      emoji:'📌' },{ id:'bang',     emoji:'❗' },
  { id:'question', emoji:'❓' },{ id:'rocket',   emoji:'🚀' },
  { id:'pencil',   emoji:'✏️' },{ id:'sparkle',  emoji:'✨' },
  { id:'clock',    emoji:'⏰' },{ id:'flag',     emoji:'🚩' },
  { id:'target',   emoji:'🎯' },{ id:'pill',     emoji:'💊' },
  { id:'dna',      emoji:'🧬' },{ id:'micro',    emoji:'🔬' },
  { id:'steth',    emoji:'🩺' },{ id:'chart',    emoji:'📊' },
];

/* ── Sticker element: draggable + click-to-select ──────────── */
function UserSticker({ sticker, editable, selected, onSelect, onUpdate, onDelete, canvasRef }) {
  const ref  = useRef(null);
  const drag = useRef(null);
  const emoji = STICKER_TYPES.find(t => t.id === sticker.type)?.emoji || '⭐';

  function onPointerDown(e) {
    if (!editable) return;
    e.stopPropagation(); e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { moved: false, sx: e.clientX, sy: e.clientY, ox: sticker.x, oy: sticker.y, rect };
    ref.current?.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (!drag.current) return;
    e.stopPropagation();
    e.preventDefault();
    const { sx, sy, ox, oy, rect } = drag.current;
    drag.current.moved = true;
    const nx = Math.max(0, Math.min(rect.width  - sticker.size, ox + e.clientX - sx));
    const ny = Math.max(0, Math.min(rect.height - sticker.size, oy + e.clientY - sy));
    onUpdate({ ...sticker, x: nx, y: ny });
  }
  function onPointerUp(e) {
    e?.stopPropagation?.();
    e?.preventDefault?.();
    if (e?.pointerId != null) ref.current?.releasePointerCapture?.(e.pointerId);
    if (drag.current && !drag.current.moved) onSelect(sticker.id);
    drag.current = null;
  }

  return (
    <div
      ref={ref}
      data-lms-canvas-sticker="true"
      className={cx(noteCanvasUi.userSticker, selected && editable && noteCanvasUi.userStickerSelected)}
      style={{ left: sticker.x, top: sticker.y, width: sticker.size, height: sticker.size,
               fontSize: sticker.size * 0.72, transform: `rotate(${sticker.rotation || 0}deg)`,
               cursor: editable ? 'grab' : 'default',
               touchAction: 'none',
               WebkitUserSelect: 'none',
               userSelect: 'none' }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
    >
      {emoji}
      {selected && editable && (
        <div className={noteCanvasUi.stickerControls} onClick={e => e.stopPropagation()}>
          <button className={noteCanvasUi.stickerControlButton} onClick={() => onUpdate({ ...sticker, size: Math.max(24, sticker.size - 8) })} title="Smaller">−</button>
          <button className={noteCanvasUi.stickerControlButton} onClick={() => onUpdate({ ...sticker, size: Math.min(120, sticker.size + 8) })} title="Larger">+</button>
          <button className={noteCanvasUi.stickerControlButton} onClick={() => onUpdate({ ...sticker, rotation: ((sticker.rotation || 0) - 15 + 360) % 360 })} title="Rotate left">↺</button>
          <button className={noteCanvasUi.stickerControlButton} onClick={() => onUpdate({ ...sticker, rotation: ((sticker.rotation || 0) + 15) % 360 })} title="Rotate right">↻</button>
          <button className={cx(noteCanvasUi.stickerControlButton, noteCanvasUi.stickerDeleteButton)} onClick={() => onDelete(sticker.id)} title="Remove">✕</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   COLOR PICKER POPUP
══════════════════════════════════════════════════════════════ */
function ColorPickerPopup({ current, onSelect, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) onClose(); }
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);
  return (
    <div ref={ref} className={cx(noteCanvasUi.popup, noteCanvasUi.colorPicker)}>
      {PALETTE.map(c => (
        <button key={c} className={cx(noteCanvasUi.colorSwatch, current === c && noteCanvasUi.colorSwatchSelected)}
          style={{ background: c }} onClick={() => { onSelect(c); onClose(); }}/>
      ))}
      <label className={cx(noteCanvasUi.colorSwatch, noteCanvasUi.colorCustom)} title="Custom">
        🎨
        <input className="shrink-0" type="color" value={current || '#2563EB'} onChange={e => onSelect(e.target.value)}
          style={{ position:'absolute', inset:0, opacity:0, cursor:'pointer', width:'100%', height:'100%' }}/>
      </label>
    </div>
  );
}

/* Relocate a card to a different page of the same note (only rendered when
   the note has more than one page). */
function MovePageMenu({ pageIndex, pageCount, onMove }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  if (!pageCount || pageCount < 2) return null;
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className={noteCanvasUi.sectionButton} onClick={() => setOpen(v => !v)}
        title="Move this card to another page" style={{ fontSize: 10, width: 30 }}>
        →pg
      </button>
      {open && (
        <div className={noteCanvasUi.popup} style={{ minWidth: 108, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div className={noteCanvasUi.toolbarLabel} style={{ padding: '0 4px 2px' }}>Move to page</div>
          {Array.from({ length: pageCount }, (_, i) => i).filter(i => i !== pageIndex).map(i => (
            <button key={i} type="button"
              className={noteCanvasUi.sectionButton}
              style={{ width: '100%', height: 26, fontSize: 12, justifyContent: 'flex-start', paddingLeft: 8 }}
              onClick={() => { onMove(i); setOpen(false); }}>
              Page {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   IMAGE SECTION CARD  (plain image — lives in the grid)
══════════════════════════════════════════════════════════════ */
function ImageSectionCard({ section, index, totalSections, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, onReplaceRequest, onOpenImage, theme, pageIndex, pageCount, onMoveToPage }) {
  const resizeDrag = useRef(null);
  const [cardRef, cardWidth] = useElementWidth();

  function onResizeDown(e) {
    e.preventDefault(); e.stopPropagation();
    resizeDrag.current = { sy: e.clientY, sh: section.height || 200 };
    document.addEventListener('pointermove', onResizeMove);
    document.addEventListener('pointerup', onResizeUp);
  }
  function onResizeMove(e) {
    if (!resizeDrag.current) return;
    const newH = Math.max(80, resizeDrag.current.sh + (e.clientY - resizeDrag.current.sy));
    onSectionChange('height', Math.round(newH));
  }
  function onResizeUp() {
    resizeDrag.current = null;
    document.removeEventListener('pointermove', onResizeMove);
    document.removeEventListener('pointerup', onResizeUp);
  }

  const span = section.span === 'single' ? 'half' : section.span || 'half';
  const isFullWidth = span === 'full';
  const imgHeight   = section.height || 200;
  const sizeLabel   = imageSizeLabel(section, imgHeight);
  const layoutSizeLabel = cardWidth ? `${cardWidth}x${imgHeight} px` : `${imgHeight}px high`;
  const imageFit = normalizeImageFit(section.imageFit);
  const imageRadius = editable ? 0 : 8;

  return (
    <div
      ref={cardRef}
      data-canvas-card
      className={cx(noteCanvasUi.section, noteCanvasUi.imageSection, isFullWidth && noteCanvasUi.imageFull)}
      style={{
        background: canvasCardBackground('#2563eb', theme, !editable),
      }}
    >
      <MedicalMiniIcon index={index} heading={section.caption} color="#60A5FA" theme={theme} editable={editable} />
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}  disabled={index === 0} title="Move up">↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown} disabled={index === totalSections - 1} title="Move down">↓</button>
          </div>
          <div style={{ display:'flex', gap:3 }}>
            <button className={cx(noteCanvasUi.sectionButton, !isFullWidth && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'half')} title="Half width">½</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'wide' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'wide')} title="Wide card">⅔</button>
            <button className={cx(noteCanvasUi.sectionButton, isFullWidth && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'full')} title="Full width">⬛</button>
            <button className={noteCanvasUi.sectionButton} style={{ fontSize:11, width:32 }}
              onClick={() => onReplaceRequest(index)} title="Replace image">↺</button>
          </div>
          <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
          <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete} title="Delete">✕</button>
        </div>
      )}

      {section.src ? (
        <div style={{ position:'relative', overflow:'hidden' }}>
          <button
            type="button"
            className={noteCanvasUi.imageOpenButton}
            onClick={() => onOpenImage?.({ src: section.src, caption: section.caption, sizeLabel: editable ? sizeLabel : '' })}
            title="Open image"
            style={{ borderRadius: imageRadius, ...imageSurfaceStyle(theme) }}
          >
            <img src={section.src} alt={section.caption || ''}
              width={section.imageWidth || undefined}
              height={section.imageHeight || undefined}
              style={responsiveImageStyle(section, imgHeight, editable, imageFit, imageRadius)}
              loading="lazy"
              decoding="async"
              draggable={false}/>
            {!editable && <span className={noteCanvasUi.imageExpandHint}><ExpandImageIcon /></span>}
            {editable && sizeLabel && <span className={noteCanvasUi.imageSizePill}>{sizeLabel}</span>}
          </button>
          {editable && (
            <>
              <ImageFitControls value={section.imageFit} onChange={v => onSectionChange('imageFit', v)} floating />
              <div className={noteCanvasUi.resizeHandle} onPointerDown={onResizeDown} title="Drag to resize height"><span/></div>
            </>
          )}
        </div>
      ) : (
        <div className={noteCanvasUi.imagePlaceholder} style={{ height: imgHeight }}
          onClick={() => editable && onReplaceRequest(index)}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect x="2" y="6" width="36" height="28" rx="4" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="13" cy="16" r="3.5" fill="currentColor" opacity="0.4"/>
            <path d="M2 30l10-10 7 7 6-8 13 14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          </svg>
          {editable && <span>Click to add image</span>}
          <span className="font-sans text-[11px] font-bold opacity-55">Layout: {layoutSizeLabel}</span>
        </div>
      )}

      {editable ? (
        <>
          <EField value={section.caption} onChange={v => onSectionChange('caption', v)}
            placeholder="Caption (optional)…"
            style={{ margin:'6px 10px', fontSize:12, color:'var(--ink-muted)', fontFamily:'inherit' }}/>
        </>
      ) : (
        section.caption && <p className={noteCanvasUi.imageCaption}>{section.caption}</p>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   IMAGE + EXPLANATION SECTION CARD
   Full-width block: image on top, detailed explanation below.
══════════════════════════════════════════════════════════════ */
function ImageExplainedSectionCard({ section, index, totalSections, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, onReplaceRequest, onOpenImage, theme, pageIndex, pageCount, onMoveToPage }) {
  const resizeDrag  = useRef(null);
  const [colorOpen, setColorOpen] = useState(false);
  const [cardRef, cardWidth] = useElementWidth();

  function onResizeDown(e) {
    e.preventDefault(); e.stopPropagation();
    resizeDrag.current = { sy: e.clientY, sh: section.height || 220 };
    document.addEventListener('pointermove', onResizeMove);
    document.addEventListener('pointerup', onResizeUp);
  }
  function onResizeMove(e) {
    if (!resizeDrag.current) return;
    const newH = Math.max(80, resizeDrag.current.sh + (e.clientY - resizeDrag.current.sy));
    onSectionChange('height', Math.round(newH));
  }
  function onResizeUp() {
    resizeDrag.current = null;
    document.removeEventListener('pointermove', onResizeMove);
    document.removeEventListener('pointerup', onResizeUp);
  }

  const span = section.span === 'single' ? 'half' : section.span || 'full';
  const isFullWidth  = span === 'full';
  const imgHeight    = section.height || 220;
  const accentColor  = section.accentColor || '#2563EB';
  const sizeLabel    = imageSizeLabel(section, imgHeight);
  const layoutSizeLabel = cardWidth ? `${cardWidth}x${imgHeight} px` : `${imgHeight}px high`;
  const imageFit = normalizeImageFit(section.imageFit);
  const imageRadius = editable ? 0 : '6px 6px 0 0';

  return (
    <div
      ref={cardRef}
      className={cx(noteCanvasUi.section, noteCanvasUi.imageSection, noteCanvasUi.imageExplained, isFullWidth && noteCanvasUi.imageFull)}
      data-canvas-card
      style={{
        background: canvasCardBackground(accentColor, theme, !editable),
      }}
    >

      <MedicalMiniIcon index={index + 2} heading={section.caption} color={accentColor} theme={theme} editable={editable} />
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}  disabled={index === 0} title="Move up">↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown} disabled={index === totalSections - 1} title="Move down">↓</button>
          </div>
          <div style={{ display:'flex', gap:3, position:'relative' }}>
            <button className={cx(noteCanvasUi.sectionButton, isFullWidth && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'full')} title="Full width">⬛</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'wide' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'wide')} title="Wide card">⅔</button>
            <button className={cx(noteCanvasUi.sectionButton, !isFullWidth && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'half')} title="Half width">½</button>
            <button className={noteCanvasUi.sectionButton} style={{ fontSize:11, width:32 }}
              onClick={() => onReplaceRequest(index)} title="Replace image">↺</button>
            {/* Accent color */}
            <div style={{ position:'relative' }}>
              <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.colorSwatchButton)} style={{ background: accentColor }}
                onClick={() => setColorOpen(v => !v)} title="Block color"/>
              {colorOpen && (
                <ColorPickerPopup current={section.accentColor} onSelect={c => onSectionChange('accentColor', c)} onClose={() => setColorOpen(false)}/>
              )}
            </div>
          </div>
          <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
          <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete} title="Delete">✕</button>
        </div>
      )}

      {/* ── Image ── */}
      {section.src ? (
        <div style={{ position:'relative', overflow:'hidden' }}>
          <button
            type="button"
            className={noteCanvasUi.imageOpenButton}
            onClick={() => onOpenImage?.({ src: section.src, caption: section.caption || 'Figure', sizeLabel: editable ? sizeLabel : '' })}
            title="Open image"
            style={{ borderRadius: imageRadius, ...imageSurfaceStyle(theme) }}
          >
            <img src={section.src} alt={section.caption || 'Figure'}
              width={section.imageWidth || undefined}
              height={section.imageHeight || undefined}
              style={responsiveImageStyle(section, imgHeight, editable, imageFit, imageRadius)}
              loading="lazy"
              decoding="async"
              draggable={false}/>
            {!editable && <span className={noteCanvasUi.imageExpandHint}><ExpandImageIcon /></span>}
            {editable && sizeLabel && <span className={noteCanvasUi.imageSizePill}>{sizeLabel}</span>}
          </button>
          {editable && (
            <>
              <ImageFitControls value={section.imageFit} onChange={v => onSectionChange('imageFit', v)} floating />
              <div className={noteCanvasUi.resizeHandle} onPointerDown={onResizeDown} title="Drag to resize height"><span/></div>
            </>
          )}
        </div>
      ) : (
        <div className={noteCanvasUi.imagePlaceholder} style={{ height: imgHeight, borderRadius: editable ? 0 : '6px 6px 0 0' }}
          onClick={() => editable && onReplaceRequest(index)}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect x="2" y="6" width="36" height="28" rx="4" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="13" cy="16" r="3.5" fill="currentColor" opacity="0.4"/>
            <path d="M2 30l10-10 7 7 6-8 13 14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          </svg>
          {editable && <span>Click to add image</span>}
          <span className="font-sans text-[11px] font-bold opacity-55">Layout: {layoutSizeLabel}</span>
        </div>
      )}

      {/* ── Explanation body ── */}
      <div className={noteCanvasUi.imgExplainedBody} style={{ borderTop: `2px solid ${accentColor}22` }}>
        {/* Figure label + caption */}
        <div className={noteCanvasUi.imgExplainedHead}>
          <span className={noteCanvasUi.imgFigureTag} style={{ background: accentColor + '22', color: accentColor }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink:0 }}>
              <rect x="1" y="1.5" width="10" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M1 7l3-2.5 2.5 2.5L9 4.5l2 3" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"/>
              <circle cx="3.5" cy="4" r="1" fill="currentColor" opacity="0.6"/>
            </svg>
            Figure
          </span>
          {editable ? (
            <EField value={section.caption} onChange={v => onSectionChange('caption', v)}
              placeholder="Figure title / caption…"
              style={{ flex:1, fontSize:13, fontWeight:600, color:'var(--ink-strong)' }}/>
          ) : (
            section.caption && <span className={noteCanvasUi.imgExplainedCaption}>{section.caption}</span>
          )}
        </div>

        {/* Explanation paragraph */}
        {editable ? (
          <EArea
            value={section.explanation || ''}
            onChange={v => onSectionChange('explanation', v)}
            placeholder={`Explain what this image shows…\nUse ==highlight== for key terms and **bold** for emphasis.\ne.g. This diagram illustrates the renin-angiotensin-aldosterone pathway…`}
            className={noteCanvasUi.imgExplanationEdit}
            minRows={3}
          />
        ) : (
          section.explanation && (
            <div className={noteCanvasUi.imgExplanation}>
              {section.explanation.split('\n').filter(Boolean).map((line, i) => (
                <p key={i}><RichText text={line}/></p>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   INLINE IMAGE inside a text section
══════════════════════════════════════════════════════════════ */
const IMG_POSITIONS = [
  { key:'top',    label:'Top',   icon:'↑' },
  { key:'bottom', label:'Bottom',icon:'↓' },
  { key:'left',   label:'Left',  icon:'←' },
  { key:'right',  label:'Right', icon:'→' },
];

function SectionInlineImage({ image, editable, onChange, onAddRequest, onOpenImage, inline, floated = false, theme }) {
  const resizeDrag = useRef(null);

  function onResizeDown(e) {
    e.preventDefault(); e.stopPropagation();
    resizeDrag.current = { sy: e.clientY, sh: image?.height || 180 };
    document.addEventListener('pointermove', onResizeMove);
    document.addEventListener('pointerup', onResizeUp);
  }
  function onResizeMove(e) {
    if (!resizeDrag.current) return;
    const newH = Math.max(60, resizeDrag.current.sh + (e.clientY - resizeDrag.current.sy));
    onChange({ ...image, height: Math.round(newH) });
  }
  function onResizeUp() {
    resizeDrag.current = null;
    document.removeEventListener('pointermove', onResizeMove);
    document.removeEventListener('pointerup', onResizeUp);
  }

  const h   = image?.height || 180;
  const pos = image?.position || 'bottom';
  const sizeLabel = imageSizeLabel(image, h);
  const imageFit = normalizeImageFit(image?.imageFit);
  const imageRadius = 8;

  if (!image?.src) return null;

  return (
    <div
      className={cx(noteCanvasUi.sectionImageWrap, inline && noteCanvasUi.sectionImageWrapInline, floated && 'ncv-float-picture')}
    >
      <div style={{ position:'relative', overflow:'hidden', borderRadius:imageRadius }}>
        <button
          type="button"
          className={noteCanvasUi.imageOpenButton}
          onClick={() => onOpenImage?.({ src: image.src, caption: image.caption, sizeLabel: editable ? sizeLabel : '' })}
          title="Open image"
          style={{ borderRadius:imageRadius, ...imageSurfaceStyle(theme) }}
        >
          <img
            src={image.src}
            alt={image.caption || ''}
            width={image.imageWidth || undefined}
            height={image.imageHeight || undefined}
            style={responsiveImageStyle(image, h, editable, imageFit, imageRadius)}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          {!editable && <span className={noteCanvasUi.imageExpandHint}><ExpandImageIcon /></span>}
          {editable && sizeLabel && <span className={noteCanvasUi.imageSizePill}>{sizeLabel}</span>}
        </button>
        {editable && (
          <>
            <ImageFitControls value={image.imageFit} onChange={v => onChange({ ...image, imageFit: v })} floating />
            <div className={noteCanvasUi.resizeHandle} onPointerDown={onResizeDown} title="Drag to resize height"><span/></div>
          </>
        )}
      </div>

      {editable ? (
        <>
          {/* Position controls + Replace/Remove */}
          <div className={noteCanvasUi.imageControlsBar}>
            <div className={noteCanvasUi.imagePosButtons}>
              {IMG_POSITIONS.map(p => (
                <button className={cx(noteCanvasUi.imagePosButton, pos === p.key && noteCanvasUi.imagePosButtonOn)}
                  key={p.key}
                 
                  onClick={() => onChange({ ...image, position: p.key })}
                  title={`Image ${p.label}`}
                >{p.icon} {p.label}</button>
              ))}
            </div>
            <div style={{ display:'flex', gap:4 }}>
              <button className={noteCanvasUi.imageSmallButton} onClick={onAddRequest} title="Replace image">↺</button>
              <button className={cx(noteCanvasUi.imageSmallButton, noteCanvasUi.imageDeleteButton)} onClick={() => { if (confirmCanvasRemoval('Remove this image from the note section?')) onChange(null); }} title="Remove image">✕</button>
            </div>
          </div>
          <EField
            value={image.caption}
            onChange={v => onChange({ ...image, caption: v })}
            placeholder="Caption…"
            style={{ marginTop:4, fontSize:11, color:'var(--ink-muted)' }}
          />
        </>
      ) : (
        image.caption && <p className={noteCanvasUi.imageCaption}>{image.caption}</p>
      )}
    </div>
  );
}

// 10.141: `plain` = an ordinary grid cell (paired laptop layout, auto rows):
// no masonry measuring. `stickyFill` = the picture of a pair: its cell stretches
// to the text card's height and the picture sticks while the text scrolls by.
function MasonryItem({ children, span = 'half', columns = 2, editable = false, dragEnabled = false, index, draggingIndex, onDragStart, onDragOver, onDrop, onDragEnd, plain = false, stickyFill = false, joinTop = false, joinBottom = false, paired = false }) {
  const ref = useRef(null);
  const [rowSpan, setRowSpan] = useState(plain ? 1 : null);

  useEffect(() => {
    const el = ref.current;
    if (plain || !el || typeof ResizeObserver === 'undefined') return undefined;

    const update = () => {
      const height = el.getBoundingClientRect().height;
      const styles = window.getComputedStyle(el.parentElement || el);
      const rowGap = Number.parseFloat(styles.rowGap || styles.gap || '0') || 0;
      const rowHeight = 8;
      setRowSpan(Math.max(1, Math.ceil((height + rowGap) / (rowHeight + rowGap))));
    };

    // First paint: measure immediately so items are invisible for at most one frame.
    update();

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, plain]);

  const normalizedSpan = span === 'single' ? 'half' : span;
  const colSpan = normalizedSpan === 'full'
    ? '1 / -1'
    : normalizedSpan === 'wide'
      ? `span ${Math.min(2, columns)}`
      : 'span 1';

  return (
    <div
      ref={ref}
      className="ncv-item"
      data-section-index={index}
      data-join-top={joinTop ? 'true' : undefined}
      data-paired={paired ? 'true' : undefined}
      data-join-bottom={joinBottom ? 'true' : undefined}
      draggable={dragEnabled}
      onDragStart={dragEnabled ? e => onDragStart?.(e, index) : undefined}
      onDragOver={dragEnabled ? e => onDragOver?.(e, index) : undefined}
      onDrop={dragEnabled ? e => onDrop?.(e, index) : undefined}
      onDragEnd={dragEnabled ? onDragEnd : undefined}
      title={dragEnabled ? 'Drag card to move it' : undefined}
      style={{
        gridColumn: colSpan,
        gridRowEnd: plain ? 'auto' : `span ${rowSpan ?? 1}`,
        alignSelf: stickyFill ? 'stretch' : 'start',
        minWidth: 0,
        cursor: dragEnabled ? 'grab' : undefined,
        opacity: rowSpan === null ? 0 : draggingIndex === index ? 0.45 : 1,
        transition: rowSpan === null ? 'none' : 'opacity 160ms ease',
        touchAction: editable && !dragEnabled ? 'manipulation' : undefined,
      }}
    >
      {stickyFill ? <div className="ncv-sticky-picture" style={{ position: 'sticky', top: 76 }}>{children}</div> : children}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   TEXT SECTION CARD
══════════════════════════════════════════════════════════════ */
/* A small table embedded WITHIN a regular text card (as opposed to
   TableSectionCard, which is a whole dedicated full-width table card) — same
   add/remove row/col behavior, styled to sit under a card's bullets. */
function EmbeddedTable({ table, accentColor, editable, onChange, theme }) {
  const headers = Array.isArray(table?.headers) ? table.headers : ['Column 1', 'Column 2'];
  const rows = Array.isArray(table?.rows) ? table.rows : [];
  const title = typeof table?.title === 'string' ? table.title : '';

  // Spread `table` first so fields we don't name here (title, and anything
  // added later) survive an edit instead of being dropped on every keystroke.
  function patch(next) { onChange({ ...table, headers, rows, ...next }); }
  function updateHeader(ci, val) { const next = [...headers]; next[ci] = val; patch({ headers: next }); }
  function updateCell(ri, ci, val) { const next = rows.map((r, i) => i === ri ? r.map((c, j) => j === ci ? val : c) : r); patch({ rows: next }); }
  function addRow() { patch({ rows: [...rows, headers.map(() => '')] }); }
  function removeRow(ri) { patch({ rows: rows.filter((_, i) => i !== ri) }); }
  function addCol() { patch({ headers: [...headers, `Col ${headers.length + 1}`], rows: rows.map(r => [...r, '']) }); }
  function removeCol(ci) {
    if (headers.length <= 1) return;
    patch({ headers: headers.filter((_, i) => i !== ci), rows: rows.map(r => r.filter((_, i) => i !== ci)) });
  }

  if (!editable && rows.length === 0) return null;

  return (
    <div className={noteCanvasUi.tableWrap} style={{ marginTop: 6 }}>
      {editable ? (
        <EField value={title} onChange={v => patch({ title: v })}
          placeholder="Table title (optional)"
          className={noteCanvasUi.embeddedTableTitle}
          style={{ color: accentColor, width: '100%' }}/>
      ) : title ? (
        <p className={noteCanvasUi.embeddedTableTitle} style={{ color: accentColor }}>
          <RichText text={title} accentColor={accentColor}/>
        </p>
      ) : null}
      {editable ? (
        <>
          <table className={noteCanvasUi.table}>
            <thead className={noteCanvasUi.thead}>
              <tr style={{ borderBottom: `1.5px solid ${accentColor}${themedAlpha(theme, '44', '70')}` }}>
                {headers.map((h, ci) => (
                  <th key={ci} className={noteCanvasUi.th}
                    style={{ color: accentColor, background: accentColor + themedAlpha(theme, '14', '28'), '--ncv-th-ink': readerChipInk(accentColor, theme), '--ncv-th-bg': accentColor + themedAlpha(theme, '14', '28'), borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '2a', '48')}` : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <EField value={h} onChange={v => updateHeader(ci, v)}
                        placeholder={`Col ${ci + 1}`} style={{ fontSize: 11, fontWeight: 800, width: '100%' }}/>
                      {headers.length > 1 && (
                        <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)}
                          type="button" onClick={() => removeCol(ci)}
                          style={{ flexShrink: 0, width: 16, height: 16, fontSize: 9 }}>✕</button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={noteCanvasUi.tbody}>
              {rows.map((row, ri) => (
                <tr key={ri} className={noteCanvasUi.tr} style={{ borderBottomColor: accentColor + themedAlpha(theme, '1f', '38') }}>
                  {headers.map((_, ci) => (
                    <td key={ci} className={noteCanvasUi.td} style={{ borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '16', '2c')}` : 'none' }}>
                      <EField value={row[ci] || ''} onChange={v => updateCell(ri, ci, v)}
                        placeholder="—" style={{ width: '100%', fontSize: 13 }}/>
                    </td>
                  ))}
                  <td style={{ width: 20, paddingLeft: 4 }}>
                    <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)}
                      type="button" onClick={() => removeRow(ri)}
                      style={{ width: 16, height: 16, fontSize: 9 }}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            <button className={noteCanvasUi.tableAddRowBtn} type="button" onClick={addRow}>+ Add row</button>
            <button className={noteCanvasUi.tableAddRowBtn} type="button" onClick={addCol}>+ Add column</button>
          </div>
        </>
      ) : (
        <table className={noteCanvasUi.table}>
          <thead className={noteCanvasUi.thead}>
            <tr style={{ borderBottom: `1.5px solid ${accentColor}${themedAlpha(theme, '44', '70')}` }}>
              {headers.map((h, ci) => (
                <th key={ci} className={noteCanvasUi.th}
                  style={{ color: accentColor, background: accentColor + themedAlpha(theme, '14', '28'), '--ncv-th-ink': readerChipInk(accentColor, theme), '--ncv-th-bg': accentColor + themedAlpha(theme, '14', '28'), borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '2a', '48')}` : 'none' }}><RichText text={h} accentColor={accentColor}/></th>
              ))}
            </tr>
          </thead>
          <tbody className={noteCanvasUi.tbody}>
            {rows.map((row, ri) => (
              <tr key={ri} className={cx(noteCanvasUi.tr, noteCanvasUi.trHover)} style={{ borderBottomColor: accentColor + themedAlpha(theme, '1f', '38') }}>
                {headers.map((_, ci) => (
                  <td key={ci} className={noteCanvasUi.td} style={{ borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '16', '2c')}` : 'none' }}><RichText text={row[ci] || ''} accentColor={accentColor}/></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   NOTE BOX — unnumbered floating box for content that doesn't fit
   any existing topic card, pinned near the topic it's closest to.
══════════════════════════════════════════════════════════════ */
const NOTE_BOX_ACCENT = '#9c8a5e';
function NoteBoxCard({ section, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, pageIndex, pageCount, onMoveToPage, theme }) {
  return (
    <div data-canvas-card className={noteCanvasUi.noteBox}>
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}>↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown}>↓</button>
          </div>
          <div style={{ display:'flex', gap:3 }}>
            <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
            <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete}>✕</button>
          </div>
        </div>
      )}
      <div className={noteCanvasUi.noteBoxLabel}>
        <span aria-hidden="true">📎</span>
        {section.anchor_topic ? `Related to ${section.anchor_topic}` : 'Note'}
      </div>
      {editable
        ? <EField value={section.heading} onChange={v => onSectionChange('heading', v)} placeholder="Note heading" className={noteCanvasUi.noteBoxHeading}/>
        : section.heading && <h4 className={noteCanvasUi.noteBoxHeading}>{section.heading}</h4>}
      {editable ? (
        <BulletEditor bullets={section.bullets} accentColor={NOTE_BOX_ACCENT} onChange={next => onSectionChange('bullets', next)} theme={theme}/>
      ) : (
        section.bullets?.length > 0 && <CheckableBulletList bullets={section.bullets} accentColor={NOTE_BOX_ACCENT} highlightColors={[NOTE_BOX_ACCENT]} sectionKey={0} theme={theme}/>
      )}
    </div>
  );
}

function SectionCard({ section, colorIndex, totalSections, colors, highlightColors, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, onAddImageRequest, onOpenImage, theme, pageIndex, pageCount, onMoveToPage, sideImage = false, floatPicture = null }) {
  const [colorOpen, setColorOpen] = useState(false);
  const resizeDrag = useRef(null);
  const baseColor    = colors[colorIndex % colors.length] || '#A7D8FF';
  const accentColor  = section.accentColor || baseColor;
  const richColors    = highlightColors?.length ? highlightColors : colors;
  const headingColor = section.headingColor;
  const cardHeight = Number(section.height) || null;
  const span = section.span === 'single' ? 'half' : section.span || 'half';

  function onResizeDown(e) {
    e.preventDefault();
    e.stopPropagation();
    const card = e.currentTarget.closest('[data-canvas-card]');
    resizeDrag.current = { sy: e.clientY, sh: card?.offsetHeight || cardHeight || 180 };
    document.addEventListener('pointermove', onResizeMove);
    document.addEventListener('pointerup', onResizeUp);
  }
  function onResizeMove(e) {
    if (!resizeDrag.current) return;
    const nextHeight = Math.max(110, resizeDrag.current.sh + (e.clientY - resizeDrag.current.sy));
    onSectionChange('height', Math.round(nextHeight));
  }
  function onResizeUp() {
    resizeDrag.current = null;
    document.removeEventListener('pointermove', onResizeMove);
    document.removeEventListener('pointerup', onResizeUp);
  }

  // 10.33: a section that is only a heading (the title of a table turned into
  // per-disease cards) shows just its title, centred — no card box behind it.
  // Same rule as the app (lesson_canvas_page.dart _SectionCard). Editing keeps the card.
  const headingOnly = !editable && (!section.type || section.type === 'text') && !!section.heading
    && !(section.bullets || []).some((b) => String(b || '').trim())
    && !String(section.callout || '').trim() && !String(section.mnemonic || '').trim()
    && !String(section.sticky_note || '').trim() && !section.sectionImage
    && !(section.embedded_flow || []).length && !(section.embedded_table?.headers || []).length;

  // 10.149: with a floated picture the heading goes INSIDE the float body,
  // so the picture starts level with the chip and the card is as tall as the
  // picture row.
  const floatTop = sideImage && !editable && (section.bullets || []).length > 0 && (Boolean(section.sectionImage?.src) || Boolean(floatPicture?.src));
  const headingNode = (
      <div className={noteCanvasUi.sectionHeading}>
        {editable
          ? <EField value={section.heading} onChange={v => onSectionChange('heading', v)}
              placeholder="Section heading" className={noteCanvasUi.headingText}
              style={{
                color: headingColor || accentColor,
                background: accentColor + '18',
                border: `1px solid ${accentColor}38`,
              }}/>
          : <h3
              className={noteCanvasUi.headingText}
              style={{
                color: headingColor || readerChipInk(accentColor, theme),
                background: accentColor + '18',
                border: `1px solid ${accentColor}38`,
              }}
            >
              <ReaderChipIcon heading={section.heading} />
              {section.heading}
            </h3>}
      </div>
  );
  return (
    <div
      data-canvas-card
      className={noteCanvasUi.section}
      style={headingOnly ? {
        background: 'transparent', border: 'none', boxShadow: 'none',
        minHeight: 0, display: 'flex', justifyContent: 'center', textAlign: 'center',
      } : {
        minHeight: cardHeight || undefined,
        background: canvasCardBackground(accentColor, theme, !editable),
      }}
    >
      {!headingOnly && <MedicalMiniIcon index={colorIndex + 1} heading={section.heading} color={accentColor} theme={theme} editable={editable} />}
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}  disabled={colorIndex === 0}>↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown} disabled={colorIndex === totalSections - 1}>↓</button>
          </div>
          <div style={{ display:'flex', gap:3, position:'relative' }}>
            <div style={{ position:'relative' }}>
              <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.colorSwatchButton)} style={{ background: accentColor }}
                onClick={() => setColorOpen(v => !v)} title="Section color"/>
              {colorOpen && (
                <ColorPickerPopup current={section.accentColor} onSelect={c => onSectionChange('accentColor', c)} onClose={() => setColorOpen(false)}/>
              )}
            </div>
            <label className={cx(noteCanvasUi.sectionButton, noteCanvasUi.fontColorButton)} title="Heading text color">
              <span style={{ fontWeight:800, color: headingColor || 'var(--ink-strong)' }}>A</span>
              <input className="shrink-0" type="color" value={headingColor || '#334155'} onChange={e => onSectionChange('headingColor', e.target.value)}
                style={{ position:'absolute', inset:0, opacity:0, cursor:'pointer', width:'100%', height:'100%' }}/>
            </label>
            <button className={cx(noteCanvasUi.sectionButton, span === 'half' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'half')} title="Small card">⅓</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'wide' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'wide')} title="Wide card">⅔</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'full' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'full')} title="Full width">⬛</button>
          </div>
          {/* Add / toggle inline image */}
          <button className={cx(noteCanvasUi.sectionButton, section.sectionImage?.src && noteCanvasUi.sectionButtonOn)}
           
            onClick={onAddImageRequest}
            title={section.sectionImage?.src ? 'Replace section image' : 'Add image to this block'}
            style={{ fontSize:13 }}
          >📷</button>
          <button className={cx(noteCanvasUi.sectionButton, section.embeddedTable && noteCanvasUi.sectionButtonOn)}
            onClick={() => onSectionChange('embeddedTable', section.embeddedTable ? null : { headers: ['Column 1', 'Column 2'], rows: [['', '']] })}
            title={section.embeddedTable ? 'Remove table from this card' : 'Add a small table to this card'}
            style={{ fontSize: 11, width: 30 }}
          >▦</button>
          <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
          <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete}>✕</button>
        </div>
      )}

      {!floatTop && headingNode}

      {(() => {
        const hasImg  = !!section.sectionImage?.src;
        // 10.142: on a laptop, a card's own picture sits beside its text
        // (right side, sticky) instead of under it — same idea as 10.140.
        // 10.143: no sticky column — the picture floats right, the text wraps
        // beside it and the rest continues full width below.
        const floatIt = sideImage && !editable && (section.bullets || []).length > 0 && (hasImg || Boolean(floatPicture?.src));
        const imgPos  = section.sectionImage?.position || 'bottom';
        const isLR    = !floatIt && hasImg && (imgPos === 'left' || imgPos === 'right');

        const imgEl = (
          <SectionInlineImage
            image={section.sectionImage}
            editable={editable}
            onChange={img => onSectionChange('sectionImage', img)}
            onAddRequest={onAddImageRequest}
            onOpenImage={onOpenImage}
            inline={isLR}
            floated={floatIt}
            theme={theme}
          />
        );

        const textEl = (
          <div className={isLR ? noteCanvasUi.sectionTextCol : 'min-w-0'}>
            {editable ? (
              <BulletEditor
                bullets={section.bullets}
                accentColor={accentColor}
                onChange={next => onSectionChange('bullets', next)}
                theme={theme}
              />
            ) : (
              section.bullets?.length > 0 && <CheckableBulletList bullets={section.bullets} accentColor={accentColor} highlightColors={richColors} sectionKey={colorIndex} theme={theme}/>
            )}
            <div className={noteCanvasUi.sectionExtras}>
              {section.callout && (
                <div className={noteCanvasUi.callout} style={{ borderColor: accentColor + 'cc' }}>
                  <span className={noteCanvasUi.calloutArrow}>⚡</span>
                  {editable
                    ? <EField value={section.callout} onChange={v => onSectionChange('callout', v)} placeholder="Callout / EXAM TRAP…" style={{ flex:1 }}/>
                    : <CalloutContent text={section.callout} accentColor={accentColor} highlightColors={richColors} highlightIndex={colorIndex}/>}
                </div>
              )}
              {section.mnemonic && (
                <div className={noteCanvasUi.mnemonic}>
                  <div className={noteCanvasUi.mnemonicLabel}>MNEMONIC</div>
                  {editable
                    ? <EField value={section.mnemonic} onChange={v => onSectionChange('mnemonic', v)} placeholder="Mnemonic or acronym…" className={noteCanvasUi.mnemonicText}/>
                    : <div className={noteCanvasUi.mnemonicText}><RichText text={section.mnemonic} accentColor={accentColor} highlightColors={richColors} highlightIndex={colorIndex}/></div>}
                </div>
              )}
              {section.sticky_note && (
                <div
                  className={noteCanvasUi.sticky}
                  style={{
                    borderColor: accentColor + (theme === 'dark' ? '66' : 'cc'),
                    background: theme === 'dark' ? 'rgba(255,255,255,0.055)' : accentColor + '14',
                  }}
                >
                  <div className={noteCanvasUi.stickyPin}/>
                  {editable
                    ? <EArea value={section.sticky_note} onChange={v => onSectionChange('sticky_note', v)} placeholder="Sticky note…" className={noteCanvasUi.stickyText} style={{ background:'transparent' }}/>
                    : <p className={noteCanvasUi.stickyText}><RichText text={section.sticky_note} accentColor={accentColor} highlightColors={richColors} highlightIndex={colorIndex + 2}/></p>}
                </div>
              )}
            </div>
            {section.embeddedTable && (
              <EmbeddedTable table={section.embeddedTable} accentColor={accentColor} editable={editable} theme={theme}
                onChange={next => onSectionChange('embeddedTable', next)}/>
            )}
            {/* AI-added table/flow for a sub-part of THIS topic (e.g. a drug's
                mechanism inside "Management") — same card, divided from the
                bullets above instead of becoming its own numbered card. */}
            {section.embedded_table?.headers?.length > 0 && (
              <>
                <div className={noteCanvasUi.embeddedFlowDivider} style={{ borderTopColor: accentColor + themedAlpha(theme, '22', '3a') }}>
                  <span className={noteCanvasUi.embeddedFlowLabel} style={{ color: accentColor }}>{section.embedded_label || 'Comparison'}</span>
                </div>
                <EmbeddedTable table={section.embedded_table} accentColor={accentColor} editable={editable} theme={theme}
                  onChange={next => onSectionChange('embedded_table', next)}/>
              </>
            )}
            {section.embedded_flow?.length > 0 && (
              <>
                <div className={noteCanvasUi.embeddedFlowDivider} style={{ borderTopColor: accentColor + themedAlpha(theme, '22', '3a') }}>
                  <span className={noteCanvasUi.embeddedFlowLabel} style={{ color: accentColor }}>{section.embedded_label || 'Mechanism'}</span>
                </div>
                <div className={noteCanvasUi.embeddedFlowSteps}>
                  {section.embedded_flow.map((step, i) => (
                    <div key={i}>
                      {i > 0 && (
                        <div style={{ display:'flex', justifyContent:'center', padding:'4px 0' }} aria-hidden="true">
                          <svg width="16" height="18" viewBox="0 0 18 20" fill="none">
                            <path d="M9 1 L9 16 M3 10 L9 18 L15 10" stroke={theme === 'dark' ? 'rgba(255,255,255,0.5)' : accentColor + 'cc'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                      )}
                      {editable ? (
                        <EField value={step} onChange={v => onSectionChange('embedded_flow', section.embedded_flow.map((s, si) => si === i ? v : s))} placeholder="Step…" style={{ width: '100%' }}/>
                      ) : (
                        <div style={{ lineHeight: 1.55, fontSize: 14.5 }}>
                          <RichText text={step} accentColor={accentColor} highlightColors={richColors} highlightIndex={colorIndex}/>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        );

        if (floatIt) {
          const floatEl = hasImg ? imgEl : (
            <SectionInlineImage image={floatPicture} editable={false} onChange={() => {}} onOpenImage={onOpenImage} floated theme={theme} />
          );
          return (
            <div className={cx(noteCanvasUi.sectionBody, 'ncv-float-body', 'ncv-float-top')}>
              {floatEl}
              {headingNode}
              {textEl}
            </div>
          );
        }
        if (isLR) {
          return (
            <div className={cx(noteCanvasUi.sectionBody, imgPos === 'left' ? noteCanvasUi.sectionBodyLeft : noteCanvasUi.sectionBodyRight)}>
              {imgPos === 'left' ? imgEl : null}
              {textEl}
              {imgPos === 'right' ? imgEl : null}
            </div>
          );
        }
        return (
          <div className={noteCanvasUi.sectionBody}>
            {imgPos === 'top' && imgEl}
            {textEl}
            {(!hasImg || imgPos === 'bottom') && imgEl}
          </div>
        );
      })()}
      {editable && (
        <div className={noteCanvasUi.resizeHandle} onPointerDown={onResizeDown} title="Drag to resize card height"><span/></div>
      )}
    </div>
  );
}

// Extra plain-text points that belong to a table/flow/branch card's topic
// but aren't part of the table/flow/branch itself (e.g. "Hybrid lesions get
// two numbers" alongside a FIGO classification table) — folded here by
// groupSectionFamilies instead of becoming a second card with the same
// heading. Shown below the main content, divided, same pattern as the
// embedded_table/embedded_flow block on a text card.
function SupplementaryBullets({ section, accentColor, editable, onSectionChange, colors, colorIndex, theme }) {
  const bullets = Array.isArray(section.bullets) ? section.bullets : [];
  if (!editable && bullets.length === 0) return null;
  return (
    <>
      <div className={noteCanvasUi.embeddedFlowDivider} style={{ borderTopColor: accentColor + themedAlpha(theme, '22', '3a') }}>
        <span className={noteCanvasUi.embeddedFlowLabel} style={{ color: accentColor }}>Notes</span>
      </div>
      <div className={noteCanvasUi.embeddedFlowSteps}>
        {editable ? (
          <BulletEditor bullets={bullets} accentColor={accentColor} onChange={next => onSectionChange('bullets', next)} theme={theme}/>
        ) : (
          bullets.length > 0 && <CheckableBulletList bullets={bullets} accentColor={accentColor} highlightColors={colors} sectionKey={colorIndex} theme={theme}/>
        )}
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
   TABLE SECTION CARD
══════════════════════════════════════════════════════════════ */
function TableSectionCard({ sideImage = false, section, colorIndex, colors, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, onAddImageRequest, onOpenImage, theme, pageIndex, pageCount, onMoveToPage }) {
  const baseColor   = colors[colorIndex % colors.length] || '#A7D8FF';
  const accentColor = section.accentColor || baseColor;
  const span        = section.span === 'single' ? 'full' : section.span || 'full';

  const headers = Array.isArray(section.headers) ? section.headers : ['Column 1', 'Column 2'];
  const rows    = Array.isArray(section.rows)    ? section.rows    : [];

  function patchHeaders(next) { onSectionChange('headers', next); }
  function patchRows(next)    { onSectionChange('rows', next); }

  function updateHeader(ci, val) {
    const next = [...headers]; next[ci] = val; patchHeaders(next);
  }
  function updateCell(ri, ci, val) {
    const next = rows.map((r, i) => i === ri ? r.map((c, j) => j === ci ? val : c) : r);
    patchRows(next);
  }
  function addRow() {
    patchRows([...rows, headers.map(() => '')]);
  }
  function removeRow(ri) {
    patchRows(rows.filter((_, i) => i !== ri));
  }
  function addCol() {
    onSectionChange({ headers: [...headers, `Col ${headers.length + 1}`], rows: rows.map(r => [...r, '']) });
  }
  function removeCol(ci) {
    if (headers.length <= 1) return;
    onSectionChange({ headers: headers.filter((_, i) => i !== ci), rows: rows.map(r => r.filter((_, i) => i !== ci)) });
  }

  // 10.148: on a laptop the table's own picture sits beside the table (top
  // aligned), not under it.
  const tableSide = sideImage && !editable && Boolean(section.sectionImage?.src);
  return (
    <div
      data-canvas-card
      className={noteCanvasUi.section}
      style={{ background: canvasCardBackground(accentColor, theme, !editable) }}
    >
      <MedicalMiniIcon index={colorIndex + 1} heading={section.heading} color={accentColor} theme={theme} editable={editable} />
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}  disabled={colorIndex === 0}>↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown}>↓</button>
          </div>
          <div style={{ display:'flex', gap:3 }}>
            <button className={cx(noteCanvasUi.sectionButton, span === 'full' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'full')} title="Full width">⬛</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'wide' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'wide')} title="Wide card">⅔</button>
            <button className={cx(noteCanvasUi.sectionButton, section.sectionImage?.src && noteCanvasUi.sectionButtonOn)}
              onClick={onAddImageRequest}
              title={section.sectionImage?.src ? 'Replace table image' : 'Add image to this table'}
              style={{ fontSize:13 }}
            >📷</button>
            <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
            <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete}>✕</button>
          </div>
        </div>
      )}

      <div className={noteCanvasUi.sectionHeading}>
        {editable
          ? <EField value={section.heading} onChange={v => onSectionChange('heading', v)}
              placeholder="Table heading" className={noteCanvasUi.headingText}
              style={{ color: accentColor, background: accentColor + '18', border: `1px solid ${accentColor}38` }}/>
          : <h3 className={noteCanvasUi.headingText}
              style={{ color: readerChipInk(accentColor, theme), background: accentColor + '18', border: `1px solid ${accentColor}38` }}>
              <ReaderChipIcon heading={section.heading} />
              {section.heading}
            </h3>}
      </div>

      {!tableSide && section.sectionImage?.src && section.sectionImage?.position === 'top' && (
        <SectionInlineImage
          image={section.sectionImage}
          editable={editable}
          onChange={img => onSectionChange('sectionImage', img)}
          onAddRequest={onAddImageRequest}
          onOpenImage={onOpenImage}
          theme={theme}
        />
      )}

      <div className={tableSide ? 'ncv-table-side' : undefined}>
      <div className={noteCanvasUi.tableWrap}>
        {editable ? (
          <>
            <table className={noteCanvasUi.table}>
              <thead className={noteCanvasUi.thead}>
                <tr style={{ borderBottom: `1.5px solid ${accentColor}${themedAlpha(theme, '44', '70')}` }}>
                  {headers.map((h, ci) => (
                    <th key={ci} className={noteCanvasUi.th}
                      style={{ color: accentColor, background: accentColor + themedAlpha(theme, '14', '28'), '--ncv-th-ink': readerChipInk(accentColor, theme), '--ncv-th-bg': accentColor + themedAlpha(theme, '14', '28'), borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '2a', '48')}` : 'none' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:3 }}>
                        <EField value={h} onChange={v => updateHeader(ci, v)}
                          placeholder={`Col ${ci + 1}`} style={{ fontSize:11, fontWeight:800, width:'100%' }}/>
                        {headers.length > 1 && (
                          <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)}
                            type="button" onClick={() => removeCol(ci)}
                            style={{ flexShrink:0, width:16, height:16, fontSize:9 }}>✕</button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={noteCanvasUi.tbody}>
                {rows.map((row, ri) => (
                  <tr key={ri} className={noteCanvasUi.tr} style={{ borderBottomColor: accentColor + themedAlpha(theme, '1f', '38') }}>
                    {headers.map((_, ci) => (
                      <td key={ci} className={noteCanvasUi.td} style={{ borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '16', '2c')}` : 'none' }}>
                        <EField value={row[ci] || ''} onChange={v => updateCell(ri, ci, v)}
                          placeholder="—" style={{ width:'100%', fontSize:13 }}/>
                      </td>
                    ))}
                    <td style={{ width:20, paddingLeft:4 }}>
                      <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)}
                        type="button" onClick={() => removeRow(ri)}
                        style={{ width:16, height:16, fontSize:9 }}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display:'flex', gap:6, marginTop:4 }}>
              <button className={noteCanvasUi.tableAddRowBtn} type="button" onClick={addRow}>+ Add row</button>
              <button className={noteCanvasUi.tableAddRowBtn} type="button" onClick={addCol}>+ Add column</button>
            </div>
          </>
        ) : (
          <table className={noteCanvasUi.table}>
            <thead className={noteCanvasUi.thead}>
              <tr style={{ borderBottom: `1.5px solid ${accentColor}${themedAlpha(theme, '44', '70')}` }}>
                {headers.map((h, ci) => (
                  <th key={ci} className={noteCanvasUi.th}
                    style={{ color: accentColor, background: accentColor + themedAlpha(theme, '14', '28'), '--ncv-th-ink': readerChipInk(accentColor, theme), '--ncv-th-bg': accentColor + themedAlpha(theme, '14', '28'), borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '2a', '48')}` : 'none' }}><RichText text={h} accentColor={accentColor}/></th>
                ))}
              </tr>
            </thead>
            <tbody className={noteCanvasUi.tbody}>
              {rows.map((row, ri) => (
                <tr key={ri} className={cx(noteCanvasUi.tr, noteCanvasUi.trHover)} style={{ borderBottomColor: accentColor + themedAlpha(theme, '1f', '38') }}>
                  {headers.map((_, ci) => (
                    <td key={ci} className={noteCanvasUi.td} style={{ borderRight: ci < headers.length - 1 ? `1px solid ${accentColor}${themedAlpha(theme, '16', '2c')}` : 'none' }}><RichText text={row[ci] || ''} accentColor={accentColor} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {tableSide && (
        <SectionInlineImage
          image={section.sectionImage}
          editable={false}
          onChange={() => {}}
          onOpenImage={onOpenImage}
          theme={theme}
        />
      )}
      </div>
      {!tableSide && section.sectionImage?.src && section.sectionImage?.position !== 'top' && (
        <SectionInlineImage
          image={section.sectionImage}
          editable={editable}
          onChange={img => onSectionChange('sectionImage', img)}
          onAddRequest={onAddImageRequest}
          onOpenImage={onOpenImage}
          theme={theme}
        />
      )}
      <SupplementaryBullets section={section} accentColor={accentColor} editable={editable} onSectionChange={onSectionChange} colors={colors} colorIndex={colorIndex} theme={theme}/>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   FLOW SECTION CARD — cause → effect reasoning chain (vertical arrows)
══════════════════════════════════════════════════════════════ */
function FlowSectionCard({ section, colorIndex, colors, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, theme, pageIndex, pageCount, onMoveToPage }) {
  const baseColor   = colors[colorIndex % colors.length] || '#A7D8FF';
  const accentColor = section.accentColor || baseColor;
  const steps       = Array.isArray(section.steps) ? section.steps : [];
  const span        = section.span === 'single' ? 'half' : section.span || 'full';
  const arrowColor  = theme === 'dark' ? 'rgba(255,255,255,0.5)' : accentColor + 'cc';

  const updateStep = (idx, val) => onSectionChange('steps', steps.map((s, i) => i === idx ? val : s));
  const addStep    = () => onSectionChange('steps', [...steps, 'New step']);
  const deleteStep = (idx) => onSectionChange('steps', steps.filter((_, i) => i !== idx));

  return (
    <div data-canvas-card className={noteCanvasUi.section} style={{ background: canvasCardBackground(accentColor, theme, !editable) }}>
      <MedicalMiniIcon index={colorIndex + 1} heading={section.heading} color={accentColor} theme={theme} editable={editable} />
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}>↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown}>↓</button>
          </div>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={addStep} title="Add step" style={{ fontSize:11 }}>+Step</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'full' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'full')} title="Full width">⬛</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'wide' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'wide')} title="Wide card">⅔</button>
            <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
            <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete}>✕</button>
          </div>
        </div>
      )}

      <div className={noteCanvasUi.sectionHeading}>
        {editable
          ? <EField value={section.heading} onChange={v => onSectionChange('heading', v)}
              placeholder="Flow heading" className={noteCanvasUi.headingText}
              style={{ color: accentColor, background: accentColor + '18', border: `1px solid ${accentColor}38` }}/>
          : <h3 className={noteCanvasUi.headingText}
              style={{ color: readerChipInk(accentColor, theme), background: accentColor + '18', border: `1px solid ${accentColor}38` }}>
              <ReaderChipIcon heading={section.heading} />
              {section.heading}
            </h3>}
      </div>

      <div style={{ padding: '6px 4px 2px' }}>
        {steps.map((step, i) => (
          <div key={i}>
            {i > 0 && (
              <div style={{ display:'flex', justifyContent:'center', padding:'6px 0' }} aria-hidden="true">
                <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
                  <path d="M9 1 L9 16 M3 10 L9 18 L15 10" stroke={arrowColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
            {editable ? (
              <div style={{ display:'flex', alignItems:'flex-start', gap:6 }}>
                <EField value={step} onChange={v => updateStep(i, v)} placeholder="Step…" style={{ flex:1 }}/>
                <button className={noteCanvasUi.sectionButton} onClick={() => deleteStep(i)} title="Delete step">✕</button>
              </div>
            ) : (
              <div style={{ lineHeight:1.55 }}>
                <RichText text={step} accentColor={accentColor} highlightColors={colors} highlightIndex={colorIndex}/>
              </div>
            )}
          </div>
        ))}
      </div>
      <SupplementaryBullets section={section} accentColor={accentColor} editable={editable} onSectionChange={onSectionChange} colors={colors} colorIndex={colorIndex} theme={theme}/>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   BRANCH SECTION CARD — one main topic splitting into named
   sub-types, drawn as a horizontal root → branches diagram.
══════════════════════════════════════════════════════════════ */
function BranchSectionCard({ section, colorIndex, colors, editable, onSectionChange, onMoveUp, onMoveDown, onDelete, theme, pageIndex, pageCount, onMoveToPage }) {
  const baseColor   = colors[colorIndex % colors.length] || '#A7D8FF';
  const accentColor = section.accentColor || baseColor;
  const branches     = Array.isArray(section.branches) ? section.branches : [];
  const span         = section.span === 'single' ? 'full' : section.span || 'full';
  const lineColor    = theme === 'dark' ? 'rgba(255,255,255,0.28)' : accentColor + '80';

  const updateBranch = (idx, field, val) =>
    onSectionChange('branches', branches.map((b, i) => i === idx ? { ...b, [field]: val } : b));
  const addBranch    = () => onSectionChange('branches', [...branches, { label: 'New type', detail: '' }]);
  const deleteBranch = (idx) => onSectionChange('branches', branches.filter((_, i) => i !== idx));

  return (
    <div data-canvas-card className={noteCanvasUi.section} style={{ background: canvasCardBackground(accentColor, theme, !editable) }}>
      <MedicalMiniIcon index={colorIndex + 1} heading={section.heading} color={accentColor} theme={theme} editable={editable} />
      {editable && (
        <div className={noteCanvasUi.sectionActions}>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveUp}>↑</button>
            <button className={noteCanvasUi.sectionButton} onClick={onMoveDown}>↓</button>
          </div>
          <div style={{ display:'flex', gap:3 }}>
            <button className={noteCanvasUi.sectionButton} onClick={addBranch} title="Add branch" style={{ fontSize:11 }}>+Branch</button>
            <button className={cx(noteCanvasUi.sectionButton, span === 'full' && noteCanvasUi.sectionButtonOn)}
              style={{ fontSize:11, width:32 }} onClick={() => onSectionChange('span', 'full')} title="Full width">⬛</button>
            <MovePageMenu pageIndex={pageIndex} pageCount={pageCount} onMove={onMoveToPage} />
            <button className={cx(noteCanvasUi.sectionButton, noteCanvasUi.sectionDeleteButton)} onClick={onDelete}>✕</button>
          </div>
        </div>
      )}

      <div className={noteCanvasUi.sectionHeading}>
        {editable
          ? <EField value={section.heading} onChange={v => onSectionChange('heading', v)}
              placeholder="Classification heading" className={noteCanvasUi.headingText}
              style={{ color: accentColor, background: accentColor + '18', border: `1px solid ${accentColor}38` }}/>
          : <h3 className={noteCanvasUi.headingText}
              style={{ color: readerChipInk(accentColor, theme), background: accentColor + '18', border: `1px solid ${accentColor}38` }}>
              <ReaderChipIcon heading={section.heading} />
              {section.heading}
            </h3>}
      </div>

      <div className={noteCanvasUi.branchDiagram}>
        <div className={noteCanvasUi.branchRoot} style={{ background: accentColor, color: '#fff' }}>
          {editable
            ? <EField value={section.root || ''} onChange={v => onSectionChange('root', v)} placeholder="Main topic" style={{ color:'#fff', textAlign:'center' }}/>
            : (section.root || section.heading)}
        </div>
        {branches.length > 0 && <div className={noteCanvasUi.branchTrunk} style={{ background: lineColor }}/>}
        <div className={noteCanvasUi.branchList}>
          {branches.map((b, i) => (
            <div key={i} className={noteCanvasUi.branchRow}>
              <div className={noteCanvasUi.branchTick} style={{ background: lineColor }}/>
              <div className={noteCanvasUi.branchBox} style={{ background: accentColor + themedAlpha(theme, '14', '28'), border: `1px solid ${accentColor}38` }}>
                {editable ? (
                  <>
                    <EField value={b.label} onChange={v => updateBranch(i, 'label', v)} placeholder="Sub-type" className={noteCanvasUi.branchLabel} style={{ color: accentColor }}/>
                    <EField value={b.detail || ''} onChange={v => updateBranch(i, 'detail', v)} placeholder="Short description…" className={noteCanvasUi.branchDetail}/>
                  </>
                ) : (
                  <>
                    <div className={noteCanvasUi.branchLabel} style={{ color: accentColor }}>{b.label}</div>
                    {b.detail && <div className={noteCanvasUi.branchDetail}><RichText text={b.detail} accentColor={accentColor} highlightColors={colors} highlightIndex={colorIndex + i}/></div>}
                  </>
                )}
              </div>
              {editable && (
                <button className={noteCanvasUi.sectionButton} onClick={() => deleteBranch(i)} title="Delete branch" style={{ flexShrink:0, width:18, height:18, fontSize:9 }}>✕</button>
              )}
            </div>
          ))}
        </div>
      </div>
      <SupplementaryBullets section={section} accentColor={accentColor} editable={editable} onSectionChange={onSectionChange} colors={colors} colorIndex={colorIndex} theme={theme}/>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   STICKER PICKER POPUP
══════════════════════════════════════════════════════════════ */
function StickerPicker({ onAdd, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) onClose(); }
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);
  return (
    <div ref={ref} className={cx(noteCanvasUi.popup, noteCanvasUi.stickerPicker)}>
      {STICKER_TYPES.map(s => (
        <button key={s.id} className={noteCanvasUi.stickerButton} onClick={() => { onAdd(s.id); onClose(); }}>{s.emoji}</button>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   CANVAS TOOLBAR
══════════════════════════════════════════════════════════════ */
function CanvasToolbar({ data, onPatch, onAddTextSection, onAddTableSection, onAddImageSection, onAddImageExplained, onBgChange, onLayoutChange }) {
  const [stickerOpen,  setStickerOpen]  = useState(false);
  const [bgPickerOpen, setBgPickerOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!stickerOpen) return;
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setStickerOpen(false); }
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [stickerOpen]);

  function addSticker(type) {
    const s = {
      id: `s-${Date.now()}`,
      type,
      x: 50 + Math.random() * 180,
      y: 40 + Math.random() * 100,
      size: 52,
      rotation: Math.round(Math.random() * 30 - 15),
    };
    onPatch({ canvasStickers: [...(data.canvasStickers || []), s] });
  }

  return (
    <div ref={ref} className={noteCanvasUi.toolbar}>
      <span className={noteCanvasUi.toolbarLabel}>Lesson Tools</span>
      <div className={noteCanvasUi.toolbarDivider}/>

      <button className={cx(ui.secondaryButton, noteCanvasUi.toolbarButton)} onClick={onAddTextSection}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        Text Block
      </button>

      <button className={cx(ui.secondaryButton, noteCanvasUi.toolbarButton)} onClick={onAddTableSection}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="1" y="1" width="11" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M1 4.5h11M4.5 4.5v7.5" stroke="currentColor" strokeWidth="1.1"/>
        </svg>
        Table Block
      </button>

      <button className={cx(ui.secondaryButton, noteCanvasUi.toolbarButton)} onClick={onAddImageSection}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="1" y="2" width="11" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="4.5" cy="5.5" r="1.25" fill="currentColor" opacity="0.55"/>
          <path d="M1 10l3.5-3.5L7 9l2.5-3L12 10" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round"/>
        </svg>
        Image Block
      </button>

      {/* New: image + explanation block */}
      <button className={cx(ui.secondaryButton, noteCanvasUi.toolbarButton)} onClick={onAddImageExplained}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="1" y="1.5" width="11" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="4" cy="4.5" r="1.1" fill="currentColor" opacity="0.55"/>
          <path d="M1 7l3-2.5 2 2 2.5-3L12 7" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"/>
          <path d="M1.5 10h5M1.5 11.5h8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
        Image + Note
      </button>

      <div style={{ position:'relative' }}>
        <button className={cx(ui.secondaryButton, noteCanvasUi.toolbarButton)} onClick={() => setStickerOpen(v => !v)}>
          ✨ Sticker
        </button>
        {stickerOpen && <StickerPicker onAdd={addSticker} onClose={() => setStickerOpen(false)}/>}
      </div>

      <div style={{ position:'relative' }}>
        <button className={cx(ui.secondaryButton, noteCanvasUi.toolbarButton)} onClick={() => setBgPickerOpen(v => !v)}>
          <span className={noteCanvasUi.bgSwatch} style={{ background: data.canvasBg || '#FAFAF8' }}/>
          Background
        </button>
        {bgPickerOpen && (
          <ColorPickerPopup current={data.canvasBg} onSelect={c => { onBgChange(c); }} onClose={() => setBgPickerOpen(false)}/>
        )}
      </div>

      <div className={noteCanvasUi.toolbarDivider}/>

      {/* Layout toggle */}
      <div className={noteCanvasUi.layoutToggle}>
        <button className={cx(noteCanvasUi.layoutButton, (data.layout || '1col') === '1col' && noteCanvasUi.layoutButtonOn)}
         
          onClick={() => onLayoutChange('1col')}
          title="Single column"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="12" height="3.5" rx="1" fill="currentColor" opacity="0.85"/>
            <rect x="2" y="7" width="12" height="3.5" rx="1" fill="currentColor" opacity="0.85"/>
            <rect x="2" y="11.5" width="12" height="2.5" rx="1" fill="currentColor" opacity="0.55"/>
          </svg>
          1 Col
        </button>
        <button className={cx(noteCanvasUi.layoutButton, (data.layout || '1col') === '2col' && noteCanvasUi.layoutButtonOn)}
         
          onClick={() => onLayoutChange('2col')}
          title="Two columns"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1"  y="2" width="6" height="12" rx="1.2" fill="currentColor" opacity="0.85"/>
            <rect x="9"  y="2" width="6" height="12" rx="1.2" fill="currentColor" opacity="0.85"/>
          </svg>
          2 Col
        </button>
        <button className={cx(noteCanvasUi.layoutButton, (data.layout || '1col') === '3col' && noteCanvasUi.layoutButtonOn)}
          onClick={() => onLayoutChange('3col')}
          title="Three columns"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="2" width="3.6" height="12" rx="1" fill="currentColor" opacity="0.85"/>
            <rect x="6.2" y="2" width="3.6" height="12" rx="1" fill="currentColor" opacity="0.85"/>
            <rect x="11.4" y="2" width="3.6" height="12" rx="1" fill="currentColor" opacity="0.85"/>
          </svg>
          3 Col
        </button>
      </div>

    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN CANVAS
══════════════════════════════════════════════════════════════ */
export const NoteCanvas = memo(forwardRef(function NoteCanvas({ data, editable = false, onDataChange, pageIndex = 0, pageCount = 1, onMoveSectionToPage, lessonId = null }, ref) {
  const theme    = useThemeStore(s => s.theme);
  const colors   = theme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
  const highlightColors = normalizeVisualStyleColors(data?.visual_style?.colors);
  const sections = data.sections || [];
  const layout = data.layout || '1col';
  const firstTextSectionIndex = sections.findIndex(section => section.type !== 'image' && section.type !== 'image-explained');
  const viewportWidth = useViewportWidth();
  const isMobileCanvas = viewportWidth <= 700;
  // 10.140: on a laptop-size screen, a one-column lesson puts each picture
  // BESIDE the text card just above it (owner: "if the big screen like laptop
  // make the cards and image parallel"). Reading only; phones and tablets stay
  // one column like the app. Everything that is not such a pair stays full.
  // Global (owner: "make it globally so work together"): every saved layout.
  const pairReader = !editable && viewportWidth >= 1024;
  // 10.146 ("since it's sitting alone, put it up"): pictures float into a
  // text card from 720px (tablets, narrow laptop windows), not only ≥1024.
  const floatReader = !editable && viewportWidth >= 720;
  // 10.143 (owner: "remove the sticky one … image breaks the leftover from the
  // text card and continues in 1 row"): a plain picture right after a text
  // card goes INSIDE that card, floated right — the text runs beside it, and
  // what is left continues full width under it. Only when that card has no
  // picture of its own.
  const floatInto = useMemo(() => {
    const out = new Map();
    if (!floatReader) return out;
    const isPlainText = (s) => s && (!s.type || s.type === 'text') && (s.bullets || []).length > 0 && !s.sectionImage?.src;
    const isPictureSection = (s) => (s?.type === 'image' || s?.type === 'image-explained');
    // 10.144 ("don't keep any single big images, add them nearby"): a picture
    // goes into the text card before it, or else the one after it.
    // 10.146: if the card before is a table / flow / note (no room to float),
    // look one card further up for a free text card before trying below.
    const free = (j) => j >= 0 && j < sections.length && isPlainText(sections[j]) && !out.has(j);
    sections.forEach((s, i) => {
      if (s?.type !== 'image' || !s.src) return;
      if (free(i - 1)) { out.set(i - 1, { picture: s, from: i }); return; }
      if (i > 1 && !isPictureSection(sections[i - 1]) && free(i - 2)) { out.set(i - 2, { picture: s, from: i }); return; }
      if (free(i + 1)) { out.set(i + 1, { picture: s, from: i }); }
    });
    return out;
  }, [floatReader, sections]);
  const floatedAway = useMemo(() => new Set([...floatInto.values()].map((v) => v.from)), [floatInto]);
  const pairedIndexes = useMemo(() => {
    const out = new Set();
    if (!pairReader) return out;
    const isPicture = (s) => (s?.type === 'image' || s?.type === 'image-explained') && Boolean(s?.src);
    const isText = (s) => s && !['image', 'image-explained', 'table'].includes(s.type);
    sections.forEach((s, i) => {
      if (floatInto.has(i) || floatedAway.has(i) || floatInto.has(i - 1)) return;
      if (floatedAway.has(i - 1)) return;
      // A picture pairs with the card before it: a text card, or another
      // picture (two pictures in a row sit side by side too).
      const prev = sections[i - 1];
      if (i > 0 && isPicture(s) && (isText(prev) || isPicture(prev)) && !out.has(i - 1)) {
        out.add(i - 1);
        out.add(i);
      }
    });
    return out;
  }, [pairReader, sections, floatInto, floatedAway]);
  const usePairGrid = pairReader && pairedIndexes.size > 0;
  // 10.142: reading always uses plain auto rows (the cards are one column or
  // side-by-side pairs), 16 px apart like the app. A picture-only card that
  // follows a full-width card joins it, as in the app (_SectionCard.bareImage).
  const readerGrid = !editable;
  const isBareImage = (s) => s?.type === 'image' && Boolean(s?.src) && !String(s?.heading || '').trim();
  const joinTopAt = (i) => readerGrid && i > 0 && isBareImage(sections[i])
    && !pairedIndexes.has(i) && !pairedIndexes.has(i - 1);
  const spanFor = (i, fallback) => (usePairGrid ? (pairedIndexes.has(i) ? 'half' : 'full') : fallback);
  const columnCount = isMobileCanvas ? 1 : usePairGrid ? 2 : layout === '1col' ? 1 : layout === '3col' ? 3 : 2;

  const [selectedSticker, setSelectedSticker] = useState(null);
  const [compressing,     setCompressing]     = useState(false);
  const [fileError,       setFileError]       = useState('');
  const [draggingIndex,   setDraggingIndex]   = useState(null);
  const [focusMode]       = useState(false);
  const [lightboxImage,   setLightboxImage]   = useState(null);
  const [textMenu,        setTextMenu]        = useState(null); // right-click menu on editable text

  /* Hidden file inputs */
  const addImgRef      = useRef(null);
  const replaceImgRef  = useRef(null);
  const sectImgRef     = useRef(null); // for inline-image inside a text section
  const replaceIdxRef  = useRef(null);
  const sectImgIdxRef  = useRef(null); // which text section gets the inline image
  const addImgTypeRef  = useRef('image'); // 'image' | 'image-explained'
  const canvasRef      = useRef(null);
  const subjectLabel = data.subject || data.subtitle || '';
  const rawTags = Array.isArray(data.tags)
    ? data.tags
    : Array.isArray(data.keywords)
      ? data.keywords
      : subjectLabel
        ? [subjectLabel]
        : [];
  const canvasTags = rawTags.map(tag => String(tag).replace(/^#/, '').trim()).filter(Boolean).slice(0, 3);

  function setRefs(el) {
    canvasRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  }

  function handleCanvasClick() {
    if (editable) setSelectedSticker(null);
  }

  /* ── patch helpers ─────────────────────────────────────── */
  function patch(updates) { onDataChange?.({ ...data, ...updates }); }

  // `field` may be an object of several fields — they must land in ONE update, because two
  // back-to-back calls each start from the same stale `sections` and the second wipes the first.
  function patchSection(idx, field, value) {
    const changes = field && typeof field === 'object' ? field : { [field]: value };
    patch({ sections: sections.map((s, i) => i === idx ? { ...s, ...changes } : s) });
  }

  function patchKeyPoint(idx, value) {
    const kp = [...(data.key_points || [])]; kp[idx] = value; patch({ key_points: kp });
  }

  function openImageLightbox(image) {
    if (!image?.src) return;
    setLightboxImage(image);
  }

  /* ── section management ────────────────────────────────── */
  function addTextSection() {
    patch({ sections: [...sections, { heading:'New Section', bullets:['Enter your content here'], callout:'', mnemonic:'', sticky_note:'' }] });
  }

  function addTableSection() {
    patch({ sections: [...sections, { type:'table', heading:'New Table', headers:['Column 1','Column 2'], rows:[['',''],['','']], span:'full' }] });
  }

  function addImageSection(src = '', meta = {}) {
    patch({ sections: [...sections, { type:'image', src, caption:'', span:'half', height:200, imageFit:'contain', ...meta }] });
  }

  function addImageExplainedSection(src = '', meta = {}) {
    patch({ sections: [...sections, { type:'image-explained', src, caption:'', explanation:'', span:'full', height:220, accentColor:'', imageFit:'contain', ...meta }] });
  }

  function deleteSection(idx) {
    if (!confirmCanvasRemoval('Delete this note section?')) return;
    patch({ sections: sections.filter((_, i) => i !== idx) });
  }

  function moveSection(idx, dir) {
    const a = [...sections], swap = idx + dir;
    if (swap < 0 || swap >= a.length) return;
    [a[idx], a[swap]] = [a[swap], a[idx]];
    patch({ sections: a });
  }

  function reorderSection(from, to) {
    if (from == null || to == null || from === to) return;
    const next = [...sections];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    patch({ sections: next });
  }

  // Relocates a card to a different PAGE (not just a position within this
  // page). This canvas instance only owns one page's data, so the parent
  // (which owns the whole multi-page note) does the actual cross-page splice
  // in one atomic update — we just report which section + target page.
  function moveSectionToPage(idx, targetPageIndex) {
    if (targetPageIndex == null || targetPageIndex === pageIndex) return;
    onMoveSectionToPage?.(pageIndex, idx, targetPageIndex);
  }

  function handleCardDragStart(e, idx) {
    if (!editable) return;
    if (e.target?.closest?.('input, textarea, button, label, select')) {
      e.preventDefault();
      return;
    }
    setDraggingIndex(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  }

  function handleCardDragOver(e) {
    if (draggingIndex == null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function handleCardDrop(e, idx) {
    e.preventDefault();
    const from = Number(e.dataTransfer.getData('text/plain'));
    reorderSection(Number.isFinite(from) ? from : draggingIndex, idx);
    setDraggingIndex(null);
  }

  /* ── image file handling (with compression) ────────────── */
  async function handleAddImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    e.target.value = '';
    const validationError = validateCanvasImageFile(file);
    if (validationError) {
      setFileError(validationError);
      return;
    }
    setFileError('');
    setCompressing(true);
    try {
      const image = await compressAndStore(file, lessonId);
      if (addImgTypeRef.current === 'image-explained') {
        addImageExplainedSection(image.src, { imageWidth: image.imageWidth, imageHeight: image.imageHeight });
      } else {
        addImageSection(image.src, { imageWidth: image.imageWidth, imageHeight: image.imageHeight });
      }
    } catch {
      /* fall back to raw data URL if compression fails */
      const image = await readFileAsImage(file);
      if (addImgTypeRef.current === 'image-explained') addImageExplainedSection(image.src, { imageWidth: image.imageWidth, imageHeight: image.imageHeight });
      else addImageSection(image.src, { imageWidth: image.imageWidth, imageHeight: image.imageHeight });
    } finally {
      setCompressing(false);
    }
  }

  async function handleReplaceImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    const idx = replaceIdxRef.current;
    e.target.value = '';
    const validationError = validateCanvasImageFile(file);
    if (validationError) {
      replaceIdxRef.current = null;
      setFileError(validationError);
      return;
    }
    setFileError('');
    setCompressing(true);
    try {
      const image = await compressAndStore(file, lessonId);
      patch({ sections: sections.map((s, i) => i === idx ? { ...s, src: image.src, imageWidth: image.imageWidth, imageHeight: image.imageHeight } : s) });
    } catch {
      const image = await readFileAsImage(file);
      patch({ sections: sections.map((s, i) => i === idx ? { ...s, src: image.src, imageWidth: image.imageWidth, imageHeight: image.imageHeight } : s) });
    } finally {
      replaceIdxRef.current = null;
      setCompressing(false);
    }
  }

  function requestReplace(idx) {
    replaceIdxRef.current = idx;
    replaceImgRef.current?.click();
  }

  /* ── section inline image ──────────────────────────────── */
  async function handleSectionImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    const idx = sectImgIdxRef.current;
    e.target.value = '';
    const validationError = validateCanvasImageFile(file);
    if (validationError) {
      sectImgIdxRef.current = null;
      setFileError(validationError);
      return;
    }
    setFileError('');
    setCompressing(true);
    try {
      const image = await compressAndStore(file, lessonId);
      patchSection(idx, 'sectionImage', { src: image.src, imageWidth: image.imageWidth, imageHeight: image.imageHeight, caption: sections[idx]?.sectionImage?.caption || '', height: sections[idx]?.sectionImage?.height || 180, imageFit: sections[idx]?.sectionImage?.imageFit || 'contain' });
    } catch {
      const image = await readFileAsImage(file);
      patchSection(idx, 'sectionImage', { src: image.src, imageWidth: image.imageWidth, imageHeight: image.imageHeight, caption: '', height: 180, imageFit: 'contain' });
    } finally {
      sectImgIdxRef.current = null;
      setCompressing(false);
    }
  }

  /* ── right-click text menu: highlight / bold / add image ─────── */
  useEffect(() => {
    if (!textMenu) return undefined;
    const close = () => setTextMenu(null);
    const onKey = (event) => { if (event.key === 'Escape') close(); };
    window.addEventListener('pointerdown', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [textMenu]);

  function handleTextContextMenu(event) {
    if (!editable) return;
    const field = event.target?.closest?.('[contenteditable="true"]');
    if (!field) return; // outside editable text: keep the browser's own menu
    event.preventDefault();
    const selection = window.getSelection();
    // Nothing selected: grab the word under the pointer so a right-click alone can highlight it.
    if (selection && (!selection.rangeCount || selection.isCollapsed) && document.caretRangeFromPoint) {
      const caret = document.caretRangeFromPoint(event.clientX, event.clientY);
      if (caret && field.contains(caret.startContainer)) {
        selection.removeAllRanges();
        selection.addRange(caret);
        selection.modify?.('move', 'backward', 'word');
        selection.modify?.('extend', 'forward', 'word');
      }
    }
    const range = selection && selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    const inField = !!range && field.contains(range.commonAncestorContainer);
    const hasText = inField && !range.collapsed && !!range.toString().trim();
    const anchor = inField ? (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement) : null;
    const section = field.closest('[data-section-index]');
    setTextMenu({
      x: event.clientX,
      y: event.clientY,
      field,
      range: inField ? range : null,
      hasText,
      highlighted: !!anchor?.closest?.('mark'),
      sectionIndex: section ? Number(section.dataset.sectionIndex) : null,
    });
  }

  function runTextCommand(action) {
    const menu = textMenu;
    setTextMenu(null);
    if (!menu) return;
    if (action === 'image') {
      if (menu.sectionIndex != null && !Number.isNaN(menu.sectionIndex)) requestSectionImage(menu.sectionIndex);
      return;
    }
    if (!menu.range) return;
    menu.field.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(menu.range);
    const text = menu.range.toString();
    const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (action === 'highlight') {
      document.execCommand('insertHTML', false, `<mark class="${noteCanvasUi.highlight}">${escapeHtml(text)}</mark>`);
    } else if (action === 'unhighlight') {
      const anchor = menu.range.commonAncestorContainer.nodeType === 1 ? menu.range.commonAncestorContainer : menu.range.commonAncestorContainer.parentElement;
      const mark = anchor?.closest?.('mark');
      if (mark) {
        // Swap the <mark> for plain text and tell the field its content changed.
        mark.replaceWith(document.createTextNode(mark.textContent || ''));
        menu.field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
      }
    } else if (action === 'bold') {
      document.execCommand('bold');
    }
  }

  function requestSectionImage(idx) {
    sectImgIdxRef.current = idx;
    sectImgRef.current?.click();
  }

  /* ── sticker management ────────────────────────────────── */
  function updateSticker(updated) {
    patch({ canvasStickers: (data.canvasStickers || []).map(s => s.id === updated.id ? updated : s) });
  }
  function deleteSticker(id) {
    if (!confirmCanvasRemoval('Remove this sticker from the note canvas?')) return;
    setSelectedSticker(null);
    patch({ canvasStickers: (data.canvasStickers || []).filter(s => s.id !== id) });
  }

  /* ── canvas background ─────────────────────────────────── */
  const canvasStyle = data.canvasBg ? {
    backgroundColor: data.canvasBg,
    backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.045) 1.5px, transparent 1.5px)',
    backgroundSize: '22px 22px',
  } : {};

  return (
    <div className={cx(noteCanvasUi.wrapOuter, 'lms-ai-canvas-editor', editable && 'is-editable')} onContextMenu={editable ? handleTextContextMenu : undefined}>

      <input className="shrink-0" ref={addImgRef}     type="file" accept="image/png,image/jpeg,image/webp" style={{ display:'none' }} onChange={handleAddImage} aria-label="Add canvas image"/>
      <input className="shrink-0" ref={replaceImgRef} type="file" accept="image/png,image/jpeg,image/webp" style={{ display:'none' }} onChange={handleReplaceImage} aria-label="Replace canvas image"/>
      <input className="shrink-0" ref={sectImgRef}    type="file" accept="image/png,image/jpeg,image/webp" style={{ display:'none' }} onChange={handleSectionImage} aria-label="Add inline section image"/>

      {editable && (
        <CanvasToolbar
          data={data}
          onPatch={patch}
          onAddTextSection={addTextSection}
          onAddTableSection={addTableSection}
          onAddImageSection={() => addImageSection('')}
          onAddImageExplained={() => addImageExplainedSection('')}
          onBgChange={c => patch({ canvasBg: c })}
          onLayoutChange={col => patch({ layout: col })}
        />
      )}

      {textMenu && typeof document !== 'undefined' && createPortal(
        <div
          role="menu"
          aria-label="Text options"
          className="fixed z-[2000] grid min-w-[190px] gap-0.5 rounded-xl border border-line-soft bg-surface-card p-1.5 text-[13px] font-semibold text-ink-strong shadow-[0_16px_40px_rgba(15,23,42,0.22)]"
          style={{ left: Math.min(textMenu.x, window.innerWidth - 210), top: Math.min(textMenu.y, window.innerHeight - 190) }}
          onPointerDown={(event) => event.stopPropagation()}
          onContextMenu={(event) => event.preventDefault()}
        >
          {textMenu.hasText ? (
            textMenu.highlighted ? (
              <button type="button" role="menuitem" className="rounded-lg !border-0 px-3 py-2 text-left !shadow-none !bg-transparent hover:!bg-surface-2" onMouseDown={(event) => event.preventDefault()} onClick={() => runTextCommand('unhighlight')}>Remove highlight</button>
            ) : (
              <button type="button" role="menuitem" className="rounded-lg !border-0 px-3 py-2 text-left !shadow-none !bg-transparent hover:!bg-surface-2" onMouseDown={(event) => event.preventDefault()} onClick={() => runTextCommand('highlight')}>Highlight</button>
            )
          ) : null}
          {textMenu.hasText ? (
            <button type="button" role="menuitem" className="rounded-lg !border-0 px-3 py-2 text-left !shadow-none !bg-transparent hover:!bg-surface-2" onMouseDown={(event) => event.preventDefault()} onClick={() => runTextCommand('bold')}>Bold</button>
          ) : null}
          {textMenu.sectionIndex != null ? (
            <button type="button" role="menuitem" className="rounded-lg !border-0 px-3 py-2 text-left !shadow-none !bg-transparent hover:!bg-surface-2" onMouseDown={(event) => event.preventDefault()} onClick={() => runTextCommand('image')}>Add image to this card</button>
          ) : null}
          {!textMenu.hasText && textMenu.sectionIndex == null ? <span className="px-3 py-2 text-ink-soft">Select some text first</span> : null}
        </div>,
        document.body
      )}

      {compressing && (
        <div className={noteCanvasUi.compressToast}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={noteCanvasUi.compressSpin}>
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="22 12"/>
          </svg>
          Compressing image…
        </div>
      )}
      {fileError ? (
        <div className={cx(noteCanvasUi.compressToast, 'border-brand-error/30 bg-brand-error/10 text-brand-error')} role="alert">
          {fileError}
        </div>
      ) : null}

      <div
        ref={setRefs}
        className={cx(noteCanvasUi.canvas, 'lms-ai-canvas-surface', editable && noteCanvasUi.editable, !editable && 'ncv-reader', focusMode && 'focus-canvas')}
        data-lms-note-canvas="true"
        style={canvasStyle}
        onClick={handleCanvasClick}
      >
        {(data.canvasStickers || []).map(sticker => (
          <UserSticker
            key={sticker.id}
            sticker={sticker}
            editable={editable}
            selected={selectedSticker === sticker.id}
            onSelect={id => setSelectedSticker(id)}
            onUpdate={updateSticker}
            onDelete={deleteSticker}
            canvasRef={canvasRef}
          />
        ))}

        <div className={noteCanvasUi.header}>
          <div className={noteCanvasUi.headerInner}>
            <div className={noteCanvasUi.titleCluster}>
              <div className={noteCanvasUi.titleRow}>
                {editable && <span className={noteCanvasUi.leafMark}>🍃</span>}
                {editable
                  ? <EField value={data.title} onChange={v => patch({ title:v })} placeholder="Lesson title…" className={noteCanvasUi.title}/>
                  : (
                    <h1 className={cx(noteCanvasUi.title, noteCanvasUi.titleReadOnly, 'ncv-reader-title')}>
                      <span>{data.title}</span>
                    </h1>
                  )}
                {editable
                  ? <EField
                      value={data.subtitle}
                      onChange={v => patch({ subtitle:v })}
                      placeholder="Subject…"
                      className={noteCanvasUi.subtitle}
                      style={{ width:'auto', minWidth:110 }}
                    />
                  : null}
              </div>
              {/* 10.142: the app's title block — summary line, then a short underline. */}
              {!editable && String(data.subtitle || '').trim() ? <p className="ncv-reader-subtitle">{data.subtitle}</p> : null}
              {!editable ? <span className="ncv-reader-underline" aria-hidden="true" /> : null}
            </div>

            {editable && canvasTags.length > 0 && (
              <div className={noteCanvasUi.metaStack}>
                <div className={noteCanvasUi.metaItem}>
                  <span className={noteCanvasUi.metaIcon}>🏷</span>
                  <div className={noteCanvasUi.tagRow}>
                    {canvasTags.map(tag => <span key={tag} className={noteCanvasUi.tag}>#{tag}</span>)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {sections.length > 0 && (
          <div
            className={cx(noteCanvasUi.sectionGrid, layout === '1col' && !usePairGrid && noteCanvasUi.sectionGridOne)}
            style={{
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              gap: isMobileCanvas ? 10 : undefined,
              columnGap: usePairGrid ? 14 : undefined,
              // Paired: plain auto rows (full cards and side-by-side pairs only).
              gridAutoRows: readerGrid ? 'auto' : '8px',
              rowGap: readerGrid ? 16 : undefined,
              // Paired: no back-filling, so a picture stays beside its own text.
              gridAutoFlow: readerGrid ? 'row' : 'dense',
              alignItems: 'start',
            }}
          >
            {sections.map((section, i) => {
              if (floatedAway.has(i)) return null;
              if (section.type === 'image') {
                return (
                  <MasonryItem
                    key={i}
                    span={spanFor(i, section.span || 'half')}
                    columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                    editable={editable}
                    dragEnabled={false}
                    index={i}
                    draggingIndex={draggingIndex}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={() => setDraggingIndex(null)}
                  >
                    <ImageSectionCard
                      section={section}
                      index={i}
                      totalSections={sections.length}
                      editable={editable}
                      onSectionChange={(field, val) => patchSection(i, field, val)}
                      onMoveUp={() => moveSection(i, -1)}
                      onMoveDown={() => moveSection(i, 1)}
                      onDelete={() => deleteSection(i)}
                      onReplaceRequest={requestReplace}
                      onOpenImage={openImageLightbox}
                      theme={theme}
                      pageIndex={pageIndex}
                      pageCount={pageCount}
                      onMoveToPage={pg => moveSectionToPage(i, pg)}
                    />
                  </MasonryItem>
                );
              }
              if (section.type === 'image-explained') {
                return (
                  <MasonryItem
                    key={i}
                    span={spanFor(i, section.span || 'full')}
                    columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                    editable={editable}
                    dragEnabled={false}
                    index={i}
                    draggingIndex={draggingIndex}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={() => setDraggingIndex(null)}
                  >
                    <ImageExplainedSectionCard
                      section={section}
                      index={i}
                      totalSections={sections.length}
                      editable={editable}
                      onSectionChange={(field, val) => patchSection(i, field, val)}
                      onMoveUp={() => moveSection(i, -1)}
                      onMoveDown={() => moveSection(i, 1)}
                      onDelete={() => deleteSection(i)}
                      onReplaceRequest={requestReplace}
                      onOpenImage={openImageLightbox}
                      theme={theme}
                      pageIndex={pageIndex}
                      pageCount={pageCount}
                      onMoveToPage={pg => moveSectionToPage(i, pg)}
                    />
                  </MasonryItem>
                );
              }
              if (section.type === 'table') {
                return (
                  <MasonryItem
                    key={i}
                    span={spanFor(i, section.span || 'full')}
                    columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                    editable={editable}
                    dragEnabled={false}
                    index={i}
                    draggingIndex={draggingIndex}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={() => setDraggingIndex(null)}
                  >
                    <TableSectionCard
                      sideImage={pairReader}
                      section={section}
                      colorIndex={i}
                      colors={colors}
                      editable={editable}
                      onSectionChange={(field, val) => patchSection(i, field, val)}
                      onMoveUp={() => moveSection(i, -1)}
                      onMoveDown={() => moveSection(i, 1)}
                      onDelete={() => deleteSection(i)}
                      onAddImageRequest={() => requestSectionImage(i)}
                      onOpenImage={openImageLightbox}
                      theme={theme}
                      pageIndex={pageIndex}
                      pageCount={pageCount}
                      onMoveToPage={pg => moveSectionToPage(i, pg)}
                    />
                  </MasonryItem>
                );
              }
              if (section.type === 'flow') {
                return (
                  <MasonryItem
                    key={i}
                    span={spanFor(i, section.span || 'full')}
                    columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                    editable={editable}
                    dragEnabled={false}
                    index={i}
                    draggingIndex={draggingIndex}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={() => setDraggingIndex(null)}
                  >
                    <FlowSectionCard
                      section={section}
                      colorIndex={i}
                      colors={colors}
                      editable={editable}
                      onSectionChange={(field, val) => patchSection(i, field, val)}
                      onMoveUp={() => moveSection(i, -1)}
                      onMoveDown={() => moveSection(i, 1)}
                      onDelete={() => deleteSection(i)}
                      theme={theme}
                      pageIndex={pageIndex}
                      pageCount={pageCount}
                      onMoveToPage={pg => moveSectionToPage(i, pg)}
                    />
                  </MasonryItem>
                );
              }
              if (section.type === 'branch') {
                return (
                  <MasonryItem
                    key={i}
                    span={spanFor(i, section.span || 'full')}
                    columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                    editable={editable}
                    dragEnabled={false}
                    index={i}
                    draggingIndex={draggingIndex}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={() => setDraggingIndex(null)}
                  >
                    <BranchSectionCard
                      section={section}
                      colorIndex={i}
                      colors={colors}
                      editable={editable}
                      onSectionChange={(field, val) => patchSection(i, field, val)}
                      onMoveUp={() => moveSection(i, -1)}
                      onMoveDown={() => moveSection(i, 1)}
                      onDelete={() => deleteSection(i)}
                      theme={theme}
                      pageIndex={pageIndex}
                      pageCount={pageCount}
                      onMoveToPage={pg => moveSectionToPage(i, pg)}
                    />
                  </MasonryItem>
                );
              }
              if (section.type === 'note') {
                return (
                  <MasonryItem
                    key={i}
                    span={spanFor(i, section.span || 'half')}
                    columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                    editable={editable}
                    dragEnabled={false}
                    index={i}
                    draggingIndex={draggingIndex}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={() => setDraggingIndex(null)}
                  >
                    <NoteBoxCard
                      section={section}
                      editable={editable}
                      onSectionChange={(field, val) => patchSection(i, field, val)}
                      onMoveUp={() => moveSection(i, -1)}
                      onMoveDown={() => moveSection(i, 1)}
                      onDelete={() => deleteSection(i)}
                      theme={theme}
                      pageIndex={pageIndex}
                      pageCount={pageCount}
                      onMoveToPage={pg => moveSectionToPage(i, pg)}
                    />
                  </MasonryItem>
                );
              }
              return (
                <MasonryItem
                  key={i}
                  span={spanFor(i, !editable && i === firstTextSectionIndex ? 'full' : section.span || 'half')}
                  columns={columnCount}
                    plain={readerGrid}
                    paired={pairedIndexes.has(i)}
                    joinTop={joinTopAt(i)}
                    joinBottom={joinTopAt(i + 1)}
                    stickyFill={false}
                  editable={editable}
                  dragEnabled={false}
                  index={i}
                  draggingIndex={draggingIndex}
                  onDragStart={handleCardDragStart}
                  onDragOver={handleCardDragOver}
                  onDrop={handleCardDrop}
                  onDragEnd={() => setDraggingIndex(null)}
                >
                  <SectionCard
                    sideImage={floatReader}
                    floatPicture={floatInto.get(i)?.picture || null}
                    section={section}
                    colorIndex={i}
                    totalSections={sections.length}
                    colors={colors}
                    highlightColors={highlightColors}
                    editable={editable}
                    onSectionChange={(field, val) => patchSection(i, field, val)}
                    onMoveUp={() => moveSection(i, -1)}
                    onMoveDown={() => moveSection(i, 1)}
                    onDelete={() => deleteSection(i)}
                    onAddImageRequest={() => requestSectionImage(i)}
                    onOpenImage={openImageLightbox}
                    theme={theme}
                    pageIndex={pageIndex}
                    pageCount={pageCount}
                    onMoveToPage={pg => moveSectionToPage(i, pg)}
                  />
                </MasonryItem>
              );
            })}
          </div>
        )}

        {data.key_points?.length > 0 && (
          <div
            className={noteCanvasUi.keyPoints}
            style={{
              background: dottedCardBackground('#f59e0b', theme, theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(255,247,230,0.82)'),
              backgroundSize: 'auto, auto, 18px 18px, auto',
            }}
          >
            {!editable && <MedicalMiniIcon index={sections.length + 3} color="#f59e0b" theme={theme} />}
            <div className={noteCanvasUi.keyPointsLabel}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1L8.5 5H13L9.5 7.5L11 12L7 9.5L3 12L4.5 7.5L1 5H5.5L7 1Z" fill="currentColor"/>
              </svg>
              Key Exam Points
            </div>
            <ul className={noteCanvasUi.keyPointsList}>
              {data.key_points.map((pt, i) => (
                <li key={i} className={noteCanvasUi.keyItem}>
                  <span className={noteCanvasUi.keyDot} style={{ background: colors[i % colors.length] }} />
                  {editable ? (
                    <EField value={pt} onChange={v => patchKeyPoint(i, v)}
                      className={cx(noteCanvasUi.keyText, noteCanvasUi.keyTextEdit)}/>
                  ) : (
                    <div className={noteCanvasUi.keyText}>
                      <RichText text={pt} highlightColors={highlightColors} accentColor={colors[i % colors.length]} highlightIndex={i}/>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(data.summary_box || editable) && (
          <div
            className={noteCanvasUi.summary}
            style={{
              background: dottedCardBackground('#6366f1', theme, theme === 'dark' ? 'rgba(99,102,241,0.07)' : 'rgba(238,242,255,0.92)'),
              backgroundSize: 'auto, auto, 18px 18px, auto',
            }}
          >
            {!editable && <MedicalMiniIcon index={sections.length + 5} color="#6366f1" theme={theme} />}
            <div className={noteCanvasUi.summaryLabel}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <rect x="1" y="1" width="11" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M3.5 4.5h6M3.5 6.5h4.5M3.5 8.5h5.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
              </svg>
              Summary
            </div>
            {editable
              ? <EArea value={data.summary_box} onChange={v => patch({ summary_box:v })} placeholder="Summary (use · or | to separate fragments)…"/>
              : <SummaryFragments text={data.summary_box} highlightColors={highlightColors} accentColor="#6366f1" colors={colors} theme={theme}/>}
          </div>
        )}

      </div>

      {lightboxImage && <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />}
    </div>
  );
}));
