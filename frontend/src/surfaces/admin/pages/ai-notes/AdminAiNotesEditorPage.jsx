import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { NoteCanvas } from '../../../app/student/ai-notes/NoteCanvas.jsx';
import { optimizeImageFile, IMAGE_OPTIMIZER_MAX_BYTES } from '../../../../shared/utils/imageOptimizer.js';
import {
  adminCreateLessonFlashcard,
  adminDeleteLessonFlashcard,
  adminStartAiNoteGeneration,
  adminPreviewAiNoteSource,
  adminRegenerateAiNoteSection,
  adminGetAiNoteGenerationStatus,
  adminGenerateLessonFlashcards,
  adminGetAiNote,
  adminGetCourses,
  adminGetSubtopics,
  adminGetTopics,
  adminListLessonFlashcards,
  adminUpdateAiNote,
  adminUpdateLessonFlashcard,
} from '../../../../shared/api/aiNotes.api.js';
import { createLesson, updateLesson, uploadLessonPdf, removeLessonPdf, uploadLessonVideo, removeLessonVideo } from '../../../../shared/api/lessons.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';
import { BreadcrumbTrail } from '../../../../shared/ui/BreadcrumbTrail.jsx';
import { fixUnsupportedColors } from '../../../../shared/utils/html2canvasColors.js';
import { useThemeStore } from '../../../../shared/stores/themeStore.js';
import './lesson-print.css';

function BackIcon()    { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function SparkleIcon() { return <svg width="15" height="15" viewBox="0 0 14 14" fill="none"><path d="M7 1L8.5 5H13L9.5 7.5L11 12L7 9.5L3 12L4.5 7.5L1 5H5.5L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="none"/></svg>; }
function DownloadIcon(){ return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v7M4 6.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>; }
function PrintIcon()   { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="3" y="1" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><path d="M3 6H1.5A.5.5 0 0 0 1 6.5v5a.5.5 0 0 0 .5.5H12.5a.5.5 0 0 0 .5-.5v-5a.5.5 0 0 0-.5-.5H11" stroke="currentColor" strokeWidth="1.3"/><rect x="3" y="8" width="8" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/><circle cx="11.5" cy="7.5" r="0.75" fill="currentColor"/></svg>; }
function PublishIcon() { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4.5 7l2 2 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function EditIcon()    { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9.5 1.5L12.5 4.5L5 12H2V9L9.5 1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>; }
function DoneIcon()    { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.5l3 3 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function QuizIcon()    { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2" y="1.5" width="10" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M4.2 5h5.6M4.2 7.2h3.7M4.2 9.4h5.2" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round"/><circle cx="10.4" cy="7.2" r=".65" fill="currentColor"/></svg>; }
function TrashIcon()   { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 3.5h10M5.5 1.8h3l.6 1.7M4 3.5l.4 8.2a1 1 0 0 0 1 .9h3.2a1 1 0 0 0 1-.9l.4-8.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>; }

function normalizeNoteData(raw) {
  if (!raw) return null;
  if (raw.pages && Array.isArray(raw.pages)) return raw;
  return { pages: [raw] };
}

function cleanVideoUrl(value) {
  return String(value || '').trim() || null;
}

function cleanNoteDataForSave(data) {
  return {
    pages: (data?.pages || []).map(p => {
       
      const { illustrationData: _drop, ...clean } = p;
      if (!clean.sections) return clean;
      return {
        ...clean,
        sections: clean.sections.map(s => {
          if (s.type === 'image' && typeof s.src === 'string' && s.src.startsWith('data:')) {
            return { ...s, src: s.src };
          }
          return s;
        }),
      };
    }),
  };
}

function getNoteDataSize(data) {
  return JSON.stringify(data).length;
}

// Total length of the actual lesson TEXT (headings, bullets, sub-points, tables,
// flow steps, callouts, key points) — used to warn if generation looks too short
// vs the pasted source (i.e. content may have been dropped).
function noteDataTextLength(data) {
  let len = 0;
  for (const p of data?.pages || []) {
    len += String(p.title || '').length + String(p.subtitle || '').length + String(p.summary_box || '').length;
    for (const kp of p.key_points || []) len += String(kp).length;
    for (const s of p.sections || []) {
      len += String(s.heading || '').length + String(s.callout || '').length + String(s.sticky_note || '').length + String(s.mnemonic || '').length;
      for (const b of s.bullets || []) len += String(b).length;
      for (const st of s.steps || []) len += String(st).length;
      for (const h of s.headers || []) len += String(h).length;
      for (const r of s.rows || []) for (const c of r || []) len += String(c).length;
    }
  }
  return len;
}

const FLASHCARD_IMAGE_MAX_BYTES = IMAGE_OPTIMIZER_MAX_BYTES; // hard ceiling (backend enforces this too)
const FLASHCARD_IMAGE_LIMIT = 3;

function normalizeFlashcardImageUrls(card) {
  const rawItems = Array.isArray(card?.imageUrls) ? card.imageUrls : [card?.imageUrl];
  const urls = rawItems
    .map((item) => String(item || '').trim())
    .filter(Boolean);
  return Array.from(new Set(urls)).slice(0, FLASHCARD_IMAGE_LIMIT);
}

// Shrinks the picked image to WebP under ~240 KB before we store it inline.
const optimizeFlashcardImage = (file) => optimizeImageFile(file);

function flashcardStatusClass(status) {
  if (status === 'approved') return 'border-brand-success/28 bg-[var(--color-success-light)] text-brand-success';
  if (status === 'rejected') return 'border-brand-error/24 bg-brand-error/8 text-brand-error';
  return 'border-brand-primary/20 bg-[var(--color-primary-light)] text-brand-primary';
}

function flashcardStatusLabel(status) {
  if (status === 'approved') return 'Approved';
  if (status === 'rejected') return 'Rejected';
  return 'Draft';
}

const editorUi = {
  layout:
    'grid min-h-0 flex-1 grid-cols-[380px_1fr] overflow-hidden max-[900px]:grid-cols-1 max-[900px]:grid-rows-[auto_1fr]',
  inputPanel: 'flex flex-col overflow-hidden border-r border-line-soft bg-surface-1',
  inputTitle:
    'flex items-center justify-between border-b border-line-soft px-[18px] pb-2.5 pt-3.5 text-xs font-bold uppercase tracking-[0.8px] text-ink-muted',
  textarea:
    'min-h-0 flex-1 resize-none border-0 bg-surface-1 px-[18px] py-4 font-sans text-[13.5px] leading-[1.65] text-ink-body outline-none placeholder:text-ink-muted',
  inputFooter: 'flex items-center justify-between gap-3 border-t border-line-soft px-[18px] py-3',
  charCount: 'text-[11px] text-ink-muted',
  editorShell: 'flex h-full flex-col',
  topBar:
    'z-20 flex shrink-0 flex-wrap items-center gap-2.5 border-b border-line-soft bg-surface-glass-strong px-5 py-2.5 backdrop-blur-[12px] max-[700px]:gap-2 max-[700px]:px-3',
  titleInput:
    'min-w-[140px] flex-1 max-[700px]:basis-full max-[700px]:order-2 border-0 border-b border-line-soft bg-transparent px-0 py-1.5 text-[15px] font-semibold text-ink-strong shadow-none outline-none focus:border-brand-primary focus:bg-transparent focus:shadow-none',
  smallAction:
    'shrink-0 !w-auto gap-[5px] whitespace-nowrap px-[11px] py-[5px] text-xs',
  publishAction:
    'shrink-0 !w-auto gap-[5px] whitespace-nowrap px-[13px] py-[5px] text-xs',
  toolbarActions: 'flex flex-wrap items-center gap-1.5 max-[700px]:order-3 max-[700px]:w-full',
  statusText: 'max-w-[320px] text-xs',
  unsavedText: 'text-xs text-ink-muted opacity-60',
  exportText: 'self-center text-xs text-ink-muted',
  editorError: 'mx-5 mt-2.5 shrink-0',
  categoryPanel: 'mt-3 border-t border-line-soft pt-3',
  categoryTitle: 'mb-2 text-[11px] font-bold uppercase tracking-[0.06em] text-ink-muted',
  categoryStack: 'flex flex-col gap-1.5',
  compactInput: 'px-2 py-[5px] text-[13px]',
  statusRow: 'mt-0.5 flex items-center gap-2',
  statusLabel: 'flex-1 text-xs font-semibold text-ink-muted',
  freeLabel: 'mt-1 flex items-center gap-2 text-xs font-semibold text-ink-muted',
  settingsButton: 'mt-0.5 px-3 py-[5px] text-xs',
  flashcardOverlay:
    'fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px] max-[640px]:p-2',
  flashcardModal:
    'flex max-h-[92vh] w-[min(980px,100%)] flex-col gap-3 overflow-y-auto rounded-[var(--ds-card-radius-compact)] border border-line-soft bg-surface-card p-4 shadow-[var(--ds-card-shadow)] max-[640px]:p-3',
  flashcardModalHeader:
    'sticky -top-4 z-10 -mx-4 -mt-4 grid gap-3 border-b border-line-soft bg-surface-card px-4 pb-3 pt-4 max-[640px]:-top-3 max-[640px]:-mx-3 max-[640px]:-mt-3 max-[640px]:px-3 max-[640px]:pt-3',
  flashcardHead:
    'flex flex-wrap items-start justify-between gap-3',
  flashcardKicker:
    'm-0 text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-primary',
  flashcardTitle:
    'm-0 mt-1 text-[15px] font-extrabold text-ink-strong',
  flashcardText:
    'm-0 mt-1 text-[12px] leading-relaxed text-ink-soft',
  flashcardActions:
    'flex flex-wrap items-center gap-2',
  flashcardCountInput:
    'min-h-9 w-20 rounded-[var(--radius-sm)] border border-line-soft bg-surface-1 px-2 text-sm font-bold text-ink-strong outline-none focus:border-brand-primary',
  flashcardGrid:
    'grid gap-3',
  flashcardItem:
    'grid gap-2 rounded-[var(--radius-sm)] border border-line-soft bg-surface-1 p-3',
  flashcardItemHead:
    'flex flex-wrap items-center justify-between gap-2',
  flashcardStatus:
    'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em]',
  flashcardFields:
    'grid gap-2 md:grid-cols-2',
  flashcardLabel:
    'grid gap-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-muted',
  flashcardTextarea:
    'min-h-[86px] resize-y rounded-[var(--radius-sm)] border border-line-soft bg-surface-card px-3 py-2 text-[13px] font-semibold leading-relaxed text-ink-strong outline-none transition-colors focus:border-brand-primary',
  flashcardSource:
    'text-[11px] font-semibold leading-relaxed text-ink-muted',
  flashcardImagePreview:
    'mt-2 aspect-video w-full rounded-[var(--radius-sm)] border border-line-soft bg-surface-card p-1',
  flashcardEmpty:
    'rounded-[var(--radius-sm)] border border-dashed border-line-medium bg-surface-1 p-4 text-center text-[13px] font-semibold leading-relaxed text-ink-soft',
  loadingFallback: 'p-12 text-center text-ink-muted',
  notFoundFallback: 'p-12 text-center',
  outputPanel:
    'flex min-w-0 flex-col overflow-y-auto bg-[radial-gradient(ellipse_55%_38%_at_14%_22%,color-mix(in_srgb,var(--color-primary)_10%,transparent)_0%,transparent_70%),radial-gradient(ellipse_45%_55%_at_86%_72%,color-mix(in_srgb,var(--color-secondary)_9%,transparent)_0%,transparent_70%),var(--surface-0)] print:overflow-visible',
  emptyState:
    'flex min-h-[300px] flex-1 flex-col items-center justify-center gap-3.5 px-10 py-[60px] text-center text-ink-muted [&_h3]:m-0 [&_h3]:text-base [&_h3]:text-ink-body [&_p]:m-0 [&_p]:text-[13px]',
  loadingState:
    'flex min-h-[300px] flex-1 flex-col items-center justify-center gap-3.5 px-10 py-[60px] text-center text-ink-muted [&_p]:m-0 [&_p]:text-sm [&_p]:font-semibold [&_p]:text-ink-body [&_span]:text-xs',
  loadingSpinner:
    'size-10 animate-[spin_0.8s_linear_infinite] rounded-full border-[3px] border-line-medium border-t-primary',
  progressLogList:
    'flex max-h-[220px] w-full max-w-[420px] flex-col gap-1.5 overflow-y-auto rounded-xl border border-line-soft bg-surface-card px-4 py-3 text-left [&_li]:list-none [&_li]:text-xs [&_li]:leading-snug [&_li]:text-ink-muted [&_li]:before:mr-1.5 [&_li]:before:content-["✓"] [&_li]:before:text-green-600',
  progressLogCurrent:
    '!text-ink-body !font-semibold [&::before]:!content-["›"] [&::before]:!text-primary',
  book: 'flex flex-col px-2.5 pb-7 pt-4',
  bookPage: 'flex flex-col',
  pageTurn: 'my-9 mb-8 flex select-none items-center gap-3.5',
  pageTurnLine: 'h-px flex-1 bg-[linear-gradient(90deg,transparent,var(--line-soft)_20%,var(--line-soft)_80%,transparent)]',
  pageTurnBadge:
    'whitespace-nowrap rounded-full border border-line-soft bg-surface-card px-3.5 py-[5px] text-[11px] font-semibold tracking-[0.02em] text-ink-muted shadow-[var(--ds-card-shadow)]',
  spinner:
    'inline-flex items-center gap-2 text-[13px] text-primary before:size-3.5 before:rounded-full before:border-2 before:border-current before:border-t-transparent before:content-[""] before:animate-[spin_0.7s_linear_infinite]',
  statusPill:
    'inline-flex shrink-0 cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border border-transparent bg-transparent px-2 py-[3px] text-[11px] font-semibold tracking-[0.02em] transition-opacity disabled:cursor-default disabled:opacity-50',
  statusActive:
    'border-green-600/30 bg-green-600/10 text-green-600 dark:border-green-400/25 dark:bg-green-400/[0.12] dark:text-green-400',
  statusInactive:
    'border-border-base bg-bg-card text-ink-muted',
  statusDot: 'inline-block size-1.5 rounded-full bg-current',
};

export function AdminAiNotesEditorPage({
  engineKey = 'gemini',
  // Lessons are listed on the Structure page ("Courses" in the menu).
  listPath = '/structure',
  listLabel = 'Courses',
  generatorLabel = 'active AI provider',
}) {
  const { id }    = useParams();
  const navigate  = useNavigate();
  // Set when the lesson was opened from the Courses page, so Back returns to that folder.
  const locationState = useLocation().state;
  const returnTo  = locationState?.returnTo || null;
  // Lists handed over by the Structure page (courses, the course's subjects, the
  // subject's topics), so the dropdowns don't need fetching again.
  const structureContext = locationState?.structureContext || null;
  const bookRef   = useRef(null);
  const [printing, setPrinting] = useState(false);
  const saveTimer = useRef(null);
  const saveStatusTimer = useRef(null);
  const exportMsgTimer = useRef(null);

  const [note,       setNote]       = useState(null);
  const [linkedLessonId, setLinkedLessonId] = useState(null);
  const [title,      setTitle]      = useState('');
  const [rawText,    setRawText]    = useState('');
  // 'text' or 'html' — the same choice the bulk question importer offers
  // between pasted text and JSON. HTML is cleaned server-side before it
  // reaches the model, which keeps headings, lists and tables intact without
  // the tag noise eating the source-length budget.
  const [sourceFormat, setSourceFormat] = useState('text');
  // What the model will actually be handed — length after HTML cleaning, how
  // many passes it takes, and whether the tail falls past the completeness
  // check. Fetched from the backend so it can never disagree with the run.
  const [sourceInfo, setSourceInfo] = useState(null);
  const [sourcePreviewOpen, setSourcePreviewOpen] = useState(false);
  const [rewriteHeading, setRewriteHeading] = useState('');
  const [rewriting, setRewriting] = useState(false);
  // Ticks while a generation runs. Without a clock a four-minute model call and
  // a hung request look identical, which is what made a long wait feel like
  // nothing was happening.
  const [nowTs, setNowTs] = useState(Date.now());
  const [videoUrl,   setVideoUrl]   = useState('');
  const [noteData,   setNoteData]   = useState(null);
  const [showSource, setShowSource] = useState(false);
  const [savedData,  setSavedData]  = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [processing, setProcessing] = useState(false);
  const [processMsg, setProcessMsg] = useState('');
  const [progressLog, setProgressLog] = useState([]);
  const [saveStatus, setSaveStatus] = useState('');
  const [saving,     setSaving]     = useState(false);
  const [editMode,   setEditMode]   = useState(false);
  const [error,      setError]      = useState('');
  const [exportMsg,  setExportMsg]  = useState('');

  // Hierarchy
  const [courses,     setCourses]    = useState([]);
  const [topics,      setTopics]     = useState([]);
  const [subtopics,   setSubtopics]  = useState([]);
  const [selCourse,   setSelCourse]  = useState('');
  const [selTopic,    setSelTopic]   = useState('');
  const [selSubtopic, setSelSubtopic]= useState('');
  const [status,      setStatus]     = useState('active');
  const [isFree,      setIsFree]     = useState(false);
  // 10.158: ticked = the website never receives this lesson's video (no link,
  // id or key), even when the lesson is free; only the app plays it.
  const [videoAppOnly, setVideoAppOnly] = useState(false);
  const [metaSaving,  setMetaSaving] = useState(false);
  const [flashcards, setFlashcards] = useState([]);
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);

  useEffect(() => {
    if (!flashcardsOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setFlashcardsOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flashcardsOpen]);
  const [flashcardsGenerating, setFlashcardsGenerating] = useState(false);
  const [flashcardCount, setFlashcardCount] = useState(24);
  const [flashcardMessage, setFlashcardMessage] = useState('');
  const [savingCardId, setSavingCardId] = useState(null);
  const [bulkApprovingFlashcards, setBulkApprovingFlashcards] = useState(false);
  const [lessonPdfUrl, setLessonPdfUrl] = useState('');
  const [pdfUploading, setPdfUploading] = useState(false);
  const [pdfRemoving,  setPdfRemoving]  = useState(false);
  const [pdfMessage,   setPdfMessage]   = useState('');
  const [videoUploading, setVideoUploading] = useState(false);
  // null while idle; a 0–100 number, or -1 when the browser won't report a total.
  const [videoProgress,  setVideoProgress]  = useState(null);
  const [videoRemoving,  setVideoRemoving]  = useState(false);
  const [videoMessage,   setVideoMessage]   = useState('');

  useEffect(() => (
    () => {
      clearTimeout(saveTimer.current);
      clearTimeout(saveStatusTimer.current);
      clearTimeout(exportMsgTimer.current);
    }
  ), []);

  useEffect(() => {
    let cancelled = false;
    adminGetAiNote(Number(id), { engine: engineKey })
      .then(data => {
        if (cancelled) return;
        setNote(data);
        setTitle(data.title || '');
        setRawText(data.rawText || '');
        setVideoUrl(data.videoUrl || '');
        const nd = normalizeNoteData(data.noteData);
        setNoteData(nd);
        setSavedData(nd);
        setStatus(data.status || 'active');
        setIsFree(Boolean(data.isFree));
        setVideoAppOnly(Boolean(data.videoAppOnly));
        setSelCourse(data.courseId ? String(data.courseId) : '');
        setSelTopic(data.topicId ? String(data.topicId) : '');
        setSelSubtopic(data.subtopicId ? String(data.subtopicId) : '');
        setLinkedLessonId(data.lessonId || Number(id) || null);
        setLessonPdfUrl(data.lessonPdfUrl || '');
      })
      .catch(() => setError('Failed to load lesson.'))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [engineKey, id]);

  useEffect(() => {
    let cancelled = false;
    setFlashcardsLoading(true);
    adminListLessonFlashcards(Number(id), { engine: engineKey })
      .then((items) => {
        if (!cancelled) setFlashcards(Array.isArray(items) ? items : []);
      })
      .catch(() => {
        if (!cancelled) setFlashcardMessage('Flashcards could not be loaded yet.');
      })
      .finally(() => {
        if (!cancelled) setFlashcardsLoading(false);
      });
    return () => { cancelled = true; };
  }, [engineKey, id]);

  // Load courses once on mount — unless the Structure page handed them over.
  useEffect(() => {
    if (Array.isArray(structureContext?.courses) && structureContext.courses.length) {
      setCourses(structureContext.courses);
      return;
    }
    adminGetCourses().then(setCourses).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load topics when course changes (but don't reset if we're loading initial data)
  const initialLoad = useRef(true);
  useEffect(() => {
    if (initialLoad.current) return;
    setSelTopic(''); setSelSubtopic(''); setTopics([]); setSubtopics([]);
    if (!selCourse) return;
    adminGetTopics(Number(selCourse)).then(setTopics).catch(() => {});
  }, [selCourse]);

  useEffect(() => {
    if (initialLoad.current) return;
    setSelSubtopic(''); setSubtopics([]);
    if (!selTopic) return;
    adminGetSubtopics(Number(selTopic)).then(setSubtopics).catch(() => {});
  }, [selTopic]);

  // After initial note loads, populate dropdowns then allow cascade
  useEffect(() => {
    if (!note) return;
    // Use the Structure page's lists when they are for this lesson's course and
    // subject; otherwise (opened directly, or the lesson lives elsewhere) fetch.
    const ctx = structureContext;
    const loadDropdowns = async () => {
      if (note.courseId) {
        const t = ctx && String(ctx.courseId) === String(note.courseId) && Array.isArray(ctx.topics)
          ? ctx.topics
          : await adminGetTopics(note.courseId).catch(() => []);
        setTopics(t);
        if (note.topicId) {
          const s = ctx && String(ctx.topicId) === String(note.topicId) && Array.isArray(ctx.subtopics)
            ? ctx.subtopics
            : await adminGetSubtopics(note.topicId).catch(() => []);
          setSubtopics(s);
        }
      }
      initialLoad.current = false;
    };
    loadDropdowns();
    // Runs once per loaded note; the handed-over lists are fixed for the visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note]);

  const clearSaveStatusLater = useCallback((delay) => {
    clearTimeout(saveStatusTimer.current);
    saveStatusTimer.current = setTimeout(() => {
      setSaveStatus('');
      saveStatusTimer.current = null;
    }, delay);
  }, []);

  const clearExportMsgLater = useCallback((delay) => {
    clearTimeout(exportMsgTimer.current);
    exportMsgTimer.current = setTimeout(() => {
      setExportMsg('');
      exportMsgTimer.current = null;
    }, delay);
  }, []);

  const scheduleSave = useCallback((patch) => {
    clearTimeout(saveTimer.current);
    setSaveStatus('saving…');
    saveTimer.current = setTimeout(async () => {
      try {
        await adminUpdateAiNote(Number(id), patch, undefined, { engine: engineKey });
        if (linkedLessonId && selCourse && selTopic) {
          await updateLesson(linkedLessonId, {
            courseId: Number(selCourse),
            topicId: Number(selTopic),
            subtopicId: selSubtopic ? Number(selSubtopic) : null,
            lessonTitle: (patch.title ?? title).trim() || 'Untitled Lesson',
            lessonContent: typeof patch.rawText === 'string' ? patch.rawText : rawText,
            videoUrl: cleanVideoUrl(typeof patch.videoUrl === 'string' ? patch.videoUrl : videoUrl),
            isFree: isFree ? 1 : 0,
            status,
          });
        }
        setSaveStatus('saved');
        clearSaveStatusLater(2000);
      } catch (err) {
        setSaveStatus(`save failed: ${getErrorMessage(err, 'Could not save')}`);
      }
    }, 800);
  }, [clearSaveStatusLater, engineKey, id, isFree, linkedLessonId, rawText, selCourse, selSubtopic, selTopic, status, title, videoUrl]);

  function handleTitleChange(e) {
    setTitle(e.target.value);
    scheduleSave({ title: e.target.value, rawText });
  }
  function handleRawChange(e) {
    setRawText(e.target.value);
    scheduleSave({ title, rawText: e.target.value });
  }

  async function ensureLinkedLesson({
    nextTitle = title,
    nextRawText = rawText,
    nextStatus = status,
    nextCourse = selCourse,
    nextTopic = selTopic,
    nextSubtopic = selSubtopic,
  } = {}) {
    if (!nextCourse || !nextTopic) return linkedLessonId;

    const payload = {
      courseId: Number(nextCourse),
      topicId: Number(nextTopic),
      subtopicId: nextSubtopic ? Number(nextSubtopic) : null,
      lessonTitle: nextTitle.trim() || 'Untitled Lesson',
      lessonContent: nextRawText,
      videoUrl: cleanVideoUrl(videoUrl),
      isFree: isFree ? 1 : 0,
      status: nextStatus,
    };

    if (linkedLessonId) {
      await updateLesson(linkedLessonId, payload);
      return linkedLessonId;
    }

    const created = await createLesson(payload);
    const nextLessonId = created.id;
    setLinkedLessonId(nextLessonId);
    setNote(current => (current ? { ...current, lessonId: nextLessonId } : current));
    await adminUpdateAiNote(Number(id), { lessonId: nextLessonId }, undefined, { engine: engineKey });
    return nextLessonId;
  }

  async function handleSaveMeta() {
    setMetaSaving(true);
    try {
      let lessonId = linkedLessonId;
      if (selCourse && selTopic) {
        lessonId = await ensureLinkedLesson();
      } else if (selCourse && linkedLessonId) {
        lessonId = linkedLessonId;
      } else {
        lessonId = null;
        setLinkedLessonId(null);
      }
      await adminUpdateAiNote(Number(id), {
        status,
        courseId:   selCourse   ? Number(selCourse)   : null,
        topicId:    selTopic    ? Number(selTopic)     : null,
        subtopicId: selSubtopic ? Number(selSubtopic)  : null,
        lessonId: lessonId ?? null,
        videoUrl: cleanVideoUrl(videoUrl),
        isFree: isFree ? 1 : 0,
        videoAppOnly: videoAppOnly ? 1 : 0,
      }, undefined, { engine: engineKey });
      setSaveStatus('settings saved');
      clearSaveStatusLater(2000);
    } catch (err) {
      setSaveStatus(`save failed: ${getErrorMessage(err, 'Could not save settings')}`);
    }
    finally { setMetaSaving(false); }
  }

  // Polls the background generation job until it finishes, appending each new
  // stage to the visible progress log instead of one long blind wait.
  async function pollGenerationJob(jobId) {
    // The editor used to poll a 'running' job for ever, trusting the server to
    // end it. That trust is misplaced: the timers that fail a run live in the
    // Node process, so a restart mid-generation leaves the row saying 'running'
    // with nothing left to finish it — which is how a log sat untouched for
    // sixteen minutes while this kept asking. Silence is now evidence.
    // 240s, NOT the 150s this was. The server waits up to FIRST_BYTE_MS for a
    // model to start, then fails over to the next one, and none of that waiting
    // writes a log line — so a 150s limit here gave up on runs the server was
    // still working through, which is precisely how two finished parts got
    // thrown away. This must stay comfortably above the server's own longest
    // silent gap; it is a backstop for a dead job, not a second deadline.
    const QUIET_LIMIT_MS = 240_000;
    let lastChange = Date.now();
    let lastSeen = '';

    for (;;) {
      const job = await adminGetAiNoteGenerationStatus(jobId, { engine: engineKey });
      // Take the server's list wholesale instead of appending whatever is new
      // past a seen count. The live "is writing… N characters" line UPDATES its
      // own last entry rather than adding one, so a length comparison never
      // noticed it changing — the counter was being written and then ignored.
      const stages = job.stages || [];
      if (stages.length) {
        setProgressLog(stages);
        setProcessMsg(stages[stages.length - 1].message);
      }
      // Compared by content, not length: the live writing line rewrites its own
      // last entry, so its message changing IS progress.
      const fingerprint = `${stages.length}|${stages[stages.length - 1]?.message || ''}`;
      if (fingerprint !== lastSeen) { lastSeen = fingerprint; lastChange = Date.now(); }

      if (job.status === 'done') {
        // Finished with banked work rather than a clean run: the content is
        // real, the finishing passes did not run. Say so, but keep it — those
        // parts cost tokens whether or not the ending went wrong.
        if (job.partial) setSaveStatus(job.error || 'Generation ended early — keeping what was written.');
        return job.result;
      }
      if (job.status === 'error') throw new Error(job.error || 'Generation failed');
      if (Date.now() - lastChange > QUIET_LIMIT_MS) {
        // One last read before giving up: a draft may have been banked between
        // polls, and throwing it away for a timing accident is the one outcome
        // worth avoiding.
        const final = await adminGetAiNoteGenerationStatus(jobId, { engine: engineKey }).catch(() => null);
        if (final?.result) {
          setSaveStatus('Generation stopped early — keeping what was written.');
          return final.result;
        }
        throw new Error(
          `Generation stopped reporting ${Math.round((Date.now() - lastChange) / 1000)}s ago `
          + `and was given up on. Last step: ${stages[stages.length - 1]?.message || 'connecting'}`,
        );
      }
      // 1.2s, NOT the 600ms this briefly used. Admin requests are capped at
      // 240/minute and 600ms spends 100 of them on polling alone — with
      // autosave and the source preview alongside, that tripped the limiter
      // and the run died with "Too many content requests". The live line is
      // rewritten about once a second, so polling slightly slower costs
      // nothing visible.
      await new Promise(resolve => setTimeout(resolve, 1200));
    }
  }

  useEffect(() => {
    if (rawText.trim().length < 10) { setSourceInfo(null); return; }
    let cancelled = false;
    const t = setTimeout(() => {
      adminPreviewAiNoteSource(rawText, { engine: engineKey, sourceFormat })
        .then((info) => { if (!cancelled) setSourceInfo(info); })
        .catch(() => { if (!cancelled) setSourceInfo(null); });
    }, 600);
    return () => { cancelled = true; clearTimeout(t); };
  }, [rawText, sourceFormat, engineKey]);

  // Rewrites ONE card from the lesson's saved source, leaving the rest alone —
  // a lesson that is 90% right no longer costs a full regeneration, and the
  // 90% that was fine does not come back different.
  useEffect(() => {
    if (!processing) return undefined;
    setNowTs(Date.now());
    const t = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [processing]);

  async function handleRewriteSection() {
    if (!rewriteHeading) return;
    setError(''); setRewriting(true);
    try {
      const result = await adminRegenerateAiNoteSection(Number(id), rewriteHeading, { engine: engineKey });
      const nd = normalizeNoteData(result);
      const cleanData = cleanNoteDataForSave(nd);
      setNoteData(cleanData);
      await adminUpdateAiNote(Number(id), { noteData: cleanData }, { timeout: 60000 }, { engine: engineKey });
      setSaveStatus(`"${rewriteHeading}" rewritten.`);
      clearSaveStatusLater();
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not rewrite that card.');
    } finally {
      setRewriting(false);
    }
  }

  async function handleGenerate() {
    if (rawText.trim().length < 10) { setError('Add at least a few lines of text first.'); return; }
    setError(''); setProcessing(true); setProcessMsg(`Sending to ${generatorLabel}…`); setProgressLog([]);
    try {
      await adminUpdateAiNote(Number(id), { title, rawText }, undefined, { engine: engineKey });
      const { jobId } = await adminStartAiNoteGeneration(rawText, { engine: engineKey, sourceFormat });
      const result = await pollGenerationJob(jobId);
      const nd = normalizeNoteData(result);
      const cleanData = cleanNoteDataForSave(nd);
      const roughSize = getNoteDataSize(cleanData);
      if (roughSize > 55 * 1024 * 1024) {
        setSaveStatus('save failed: lesson is too large (>55 MB). Remove some large images and try again.');
        return;
      }

      setNoteData(cleanData);
      const firstTitle = nd.pages[0]?.title || title;
      if (nd.pages[0]?.title && (title === 'Untitled Lesson' || title === 'Untitled Canvas' || !title)) setTitle(firstTitle);
      setProcessMsg('Saving generated lesson…');
      let lessonId = linkedLessonId;
      if (selCourse && selTopic) {
        lessonId = await ensureLinkedLesson({ nextTitle: firstTitle, nextRawText: rawText });
      }
      await adminUpdateAiNote(Number(id), { title: firstTitle, rawText, noteData: cleanData, lessonId: lessonId ?? null, videoUrl: cleanVideoUrl(videoUrl) }, { timeout: 60000 }, { engine: engineKey });
      setSavedData(cleanData);
      const genLen = noteDataTextLength(cleanData);
      const srcLen = rawText.trim().length;
      if (srcLen > 400 && genLen < srcLen * 0.5) {
        setSaveStatus('generated & saved — ⚠ looks shorter than your notes; check nothing was skipped or Generate again');
        clearSaveStatusLater(10000);
      } else {
        setSaveStatus('generated and saved');
        clearSaveStatusLater(3500);
      }
    } catch (err) {
      const msg = err?.response?.data?.message
        || (err?.code === 'ECONNABORTED' ? 'Request timed out — try again.' : null)
        || err?.message
        || `Generation failed — check ${generatorLabel} API key in Settings.`;
      setError(msg);
    } finally { setProcessing(false); setProcessMsg(''); }
  }

  async function handlePublish() {
    if (!noteData?.pages?.length) return;
    setSaving(true); setSaveStatus('');
    try {
      const cleanData = cleanNoteDataForSave(noteData);
      const roughSize = getNoteDataSize(cleanData);
      if (roughSize > 55 * 1024 * 1024) {
        setSaveStatus('save failed: lesson is too large (>55 MB). Remove some large images and try again.');
        return;
      }

      let lessonId = linkedLessonId;
      if (selCourse && selTopic) {
        lessonId = await ensureLinkedLesson();
      }
      await adminUpdateAiNote(Number(id), { title, noteData: cleanData, lessonId: lessonId ?? null, videoUrl: cleanVideoUrl(videoUrl) }, { timeout: 60000 }, { engine: engineKey });
      setNoteData(cleanData);
      setSavedData(cleanData);
      setSaveStatus('published — students can see this');
      clearSaveStatusLater(3500);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not save — check server is running');
      setSaveStatus(`save failed: ${msg}`);
    }
    finally { setSaving(false); }
  }

  async function handleCreateQuiz() {
    setError('');
    setSaveStatus('');
    try {
      let lessonId = linkedLessonId;
      if (selCourse && selTopic) {
        lessonId = await ensureLinkedLesson();
      }

      if (!lessonId || !selCourse || !selTopic) {
        setError('Choose at least a course and subject, then save the lesson before creating a quiz.');
        return;
      }

      const cleanData = noteData ? cleanNoteDataForSave(noteData) : null;
      await adminUpdateAiNote(Number(id), {
        title,
        rawText,
        noteData: cleanData,
        lessonId,
        videoUrl: cleanVideoUrl(videoUrl),
      }, { timeout: 60000 }, { engine: engineKey });
      if (cleanData) {
        setNoteData(cleanData);
        setSavedData(cleanData);
      }

      navigate('/ai/gemini', {
        state: {
          lessonQuiz: {
            noteId: Number(id),
            lessonId,
            courseId: selCourse ? Number(selCourse) : null,
            subjectId: selTopic ? Number(selTopic) : null,
            topicId: selSubtopic ? Number(selSubtopic) : null,
            title: title || note?.title || 'Lesson',
            rawText,
            noteData: cleanData,
          },
        },
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not prepare this lesson for quiz generation'));
    }
  }

  function handleFlashcardField(cardId, field, value) {
    setFlashcards((current) => current.map((card) => (
      String(card.id) === String(cardId)
        ? { ...card, [field]: value, dirty: true }
        : card
    )));
  }

  function handleFlashcardImageAt(cardId, index, value) {
    setFlashcards((current) => current.map((card) => {
      if (String(card.id) !== String(cardId)) return card;
      const nextImages = normalizeFlashcardImageUrls(card);
      nextImages[index] = value;
      const imageUrls = nextImages.map((item) => String(item || '').trim()).filter(Boolean).slice(0, FLASHCARD_IMAGE_LIMIT);
      return { ...card, imageUrl: imageUrls[0] || '', imageUrls, dirty: true };
    }));
  }

  function handleRemoveFlashcardImage(cardId, index) {
    handleFlashcardImageAt(cardId, index, '');
  }

  async function handleFlashcardImageFile(cardId, file) {
    if (!file) return;
    if (!file.type?.startsWith('image/')) {
      setFlashcardMessage('Choose a PNG, JPG, WebP, or GIF image for the flashcard.');
      return;
    }
    setFlashcardMessage('Optimizing flashcard image...');
    try {
      const image = await optimizeFlashcardImage(file);
      if (!image.src || image.size > FLASHCARD_IMAGE_MAX_BYTES) {
        setFlashcardMessage('Could not reduce this image below 1 MB. Try a simpler JPG/WebP around 1200 x 800 px.');
        return;
      }
      setFlashcards((current) => current.map((card) => {
        if (String(card.id) !== String(cardId)) return card;
        const imageUrls = normalizeFlashcardImageUrls(card);
        const targetIndex = imageUrls.length < FLASHCARD_IMAGE_LIMIT ? imageUrls.length : FLASHCARD_IMAGE_LIMIT - 1;
        imageUrls[targetIndex] = image.src;
        return { ...card, imageUrl: imageUrls[0] || '', imageUrls, dirty: true };
      }));
      setFlashcardMessage(image.optimized
        ? `Image compressed to ${Math.max(1, Math.round(image.size / 1024))} KB. Save the flashcard to keep it.`
        : `Image kept at ${Math.max(1, Math.round(image.size / 1024))} KB (already compact). Save the flashcard to keep it.`);
    } catch {
      setFlashcardMessage('Could not optimize that image. Try a PNG, JPG, WebP, or GIF under 1 MB.');
    }
  }

  function handleAddFlashcard() {
    const tempId = `new-${Date.now()}`;
    setFlashcards((current) => [
      {
        id: tempId,
        question: '',
        answer: '',
        sourceHint: title || note?.title || '',
        status: 'draft',
        generatedBy: 'manual',
        dirty: true,
        isNew: true,
      },
      ...current,
    ]);
    setFlashcardMessage('Draft card added. Write the question and answer, then approve it.');
  }

  function buildFlashcardPayload(card, nextStatus) {
    const statusValue = nextStatus || card.status || 'draft';
    const payload = {
      question: String(card.question || '').trim(),
      answer: String(card.answer || '').trim(),
      sourceHint: String(card.sourceHint || '').trim(),
      status: statusValue,
    };
    const imageUrls = normalizeFlashcardImageUrls(card);
    payload.imageUrls = imageUrls;
    if (imageUrls.length) {
      payload.imageUrl = imageUrls[0];
    }
    payload.imageFit = card.imageFit === 'cover' ? 'cover' : 'contain';
    return payload;
  }

  async function handleSaveFlashcard(card, nextStatus) {
    const payload = buildFlashcardPayload(card, nextStatus);
    setSavingCardId(card.id);
    setFlashcardMessage('');
    try {
      const saved = card.isNew
        ? await adminCreateLessonFlashcard(Number(id), payload, { engine: engineKey })
        : await adminUpdateLessonFlashcard(Number(id), card.id, payload, { engine: engineKey });
      setFlashcards((current) => current.map((item) => (
        String(item.id) === String(card.id) ? { ...saved, dirty: false, isNew: false } : item
      )));
      setFlashcardMessage(payload.status === 'approved' ? 'Flashcard approved for students.' : 'Flashcard saved.');
    } catch (err) {
      setFlashcardMessage(getErrorMessage(err, 'Could not save flashcard'));
    } finally {
      setSavingCardId(null);
    }
  }

  async function handleBulkApproveFlashcards() {
    const drafts = flashcards.filter((card) => card.status === 'draft');
    if (!drafts.length || bulkApprovingFlashcards) return;
    setBulkApprovingFlashcards(true);
    setSavingCardId('bulk');
    setFlashcardMessage(`Approving ${drafts.length} flashcard${drafts.length === 1 ? '' : 's'}...`);
    const savedCards = [];
    try {
      for (const card of drafts) {
        const payload = buildFlashcardPayload(card, 'approved');
        const saved = card.isNew
          ? await adminCreateLessonFlashcard(Number(id), payload, { engine: engineKey })
          : await adminUpdateLessonFlashcard(Number(id), card.id, payload, { engine: engineKey });
        savedCards.push({ previousId: card.id, saved });
      }
      setFlashcards((current) => current.map((item) => {
        const match = savedCards.find((row) => String(row.previousId) === String(item.id));
        return match ? { ...match.saved, dirty: false, isNew: false } : item;
      }));
      setFlashcardMessage(`${savedCards.length} flashcard${savedCards.length === 1 ? '' : 's'} approved for students.`);
    } catch (err) {
      setFlashcardMessage(getErrorMessage(err, 'Could not bulk approve flashcards'));
    } finally {
      setSavingCardId(null);
      setBulkApprovingFlashcards(false);
    }
  }

  async function handleDeleteFlashcard(card) {
    if (!window.confirm('Delete this flashcard?')) return;
    if (card.isNew) {
      setFlashcards((current) => current.filter((item) => String(item.id) !== String(card.id)));
      return;
    }

    setSavingCardId(card.id);
    setFlashcardMessage('');
    try {
      await adminDeleteLessonFlashcard(Number(id), card.id, { engine: engineKey });
      setFlashcards((current) => current.filter((item) => String(item.id) !== String(card.id)));
      setFlashcardMessage('Flashcard removed.');
    } catch (err) {
      setFlashcardMessage(getErrorMessage(err, 'Could not delete flashcard'));
    } finally {
      setSavingCardId(null);
    }
  }

  async function handleGenerateFlashcards() {
    if (rawText.trim().length < 10 && !noteData?.pages?.length) {
      setFlashcardMessage('Add lesson notes before generating Q&A flashcards.');
      return;
    }

    setFlashcardsGenerating(true);
    setFlashcardMessage(`Creating Q&A drafts with ${generatorLabel}...`);
    try {
      let lessonId = linkedLessonId;
      if (selCourse && selTopic) {
        lessonId = await ensureLinkedLesson();
      }
      const cleanData = noteData ? cleanNoteDataForSave(noteData) : null;
      await adminUpdateAiNote(Number(id), {
        title,
        rawText,
        noteData: cleanData,
        lessonId: lessonId ?? linkedLessonId ?? null,
        videoUrl: cleanVideoUrl(videoUrl),
      }, { timeout: 60000 }, { engine: engineKey });
      if (cleanData) {
        setNoteData(cleanData);
        setSavedData(cleanData);
      }
      const result = await adminGenerateLessonFlashcards(Number(id), {
        count: Math.max(6, Math.min(60, Number(flashcardCount) || 24)),
      }, { engine: engineKey });
      setFlashcards(Array.isArray(result?.items) ? result.items : []);
      setFlashcardMessage(result?.createdCount
        ? `${result.createdCount} draft Q&A flashcard${result.createdCount === 1 ? '' : 's'} created. Review before students see them.`
        : 'No new drafts were added because matching flashcards already exist.');
    } catch (err) {
      setFlashcardMessage(getErrorMessage(err, 'Could not generate Q&A flashcards'));
    } finally {
      setFlashcardsGenerating(false);
    }
  }

  // PDF: print a clean copy of just the lesson (not the editor around it) laid out as a
  // spiral-bound notebook — see lesson-print.css. The copy is drawn off-screen first so cards
  // and images have their real size, then the browser's print dialog opens.
  async function handlePrintPdf() {
    if (printing || !hasCanvas) return;
    const themeApi = useThemeStore.getState();
    const previousTheme = themeApi.theme;
    if (previousTheme === 'dark') themeApi.setThemeInstant('light');
    setPrinting(true);
    setExportMsg('Preparing PDF…');
    // let React render the print copy and the cards measure themselves
    await new Promise((resolve) => setTimeout(resolve, 900));
    const images = Array.from(document.querySelectorAll('#lesson-print-root img'));
    await Promise.all(images.map((img) => (img.complete ? null : new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    }))));
    document.body.classList.add('printing-lesson');
    const finish = () => {
      window.removeEventListener('afterprint', finish);
      document.body.classList.remove('printing-lesson');
      if (previousTheme === 'dark') useThemeStore.getState().setThemeInstant('dark');
      setPrinting(false);
      setExportMsg('');
    };
    window.addEventListener('afterprint', finish);
    window.print();
    // some browsers never fire afterprint when the dialog is cancelled
    window.setTimeout(() => { if (document.body.classList.contains('printing-lesson')) finish(); }, 60000);
  }

  async function handleExportPng() {
    if (!bookRef.current) return;
    setExportMsg('Capturing…');
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(bookRef.current, { scale: 2, useCORS: true, backgroundColor: '#0d0f1a', logging: false, onclone: (clonedDocument) => fixUnsupportedColors(clonedDocument) });
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${(title || 'canvas').replace(/\s+/g, '-').toLowerCase()}.png`;
      a.click();
      setExportMsg('PNG saved!');
    } catch { setExportMsg('Export failed'); }
    finally { clearExportMsgLater(2500); }
  }

  function handlePageDataChange(idx, newPageData) {
    setNoteData(prev => ({
      ...prev,
      pages: prev.pages.map((p, i) => i === idx ? newPageData : p),
    }));
  }

  // Relocates one card from one page to another — e.g. content that landed
  // on the wrong page (a "surgery" card sitting under a different subject's
  // page) gets moved to the page it actually belongs on, instead of being
  // stuck wherever it was first generated.
  function handleMoveSectionToPage(fromPageIndex, sectionIndex, toPageIndex) {
    setNoteData(prev => {
      const pages = prev.pages || [];
      const fromPage = pages[fromPageIndex];
      const toPage = pages[toPageIndex];
      if (!fromPage || !toPage || fromPageIndex === toPageIndex) return prev;
      const fromSections = [...(fromPage.sections || [])];
      const [moved] = fromSections.splice(sectionIndex, 1);
      if (!moved) return prev;
      const toSections = [...(toPage.sections || []), moved];
      return {
        ...prev,
        pages: pages.map((p, i) => {
          if (i === fromPageIndex) return { ...fromPage, sections: fromSections };
          if (i === toPageIndex) return { ...toPage, sections: toSections };
          return p;
        }),
      };
    });
  }

  // Lessons generate as a single page now (see backend splitIntoPages), so
  // "move card to another page" has nothing to move to unless an admin adds
  // one manually — this is that manual add.
  function handleAddPage() {
    setNoteData(prev => ({
      ...prev,
      pages: [...(prev?.pages || []), { title: '', subtitle: '', sections: [], summary_box: '', key_points: [] }],
    }));
  }

  // Only removes a page that's actually empty — moving cards off it first
  // (via the move-to-page menu) is what makes it safe to delete; never
  // silently discards content.
  function handleDeletePage(idx) {
    setNoteData(prev => {
      const pages = prev?.pages || [];
      const page = pages[idx];
      if (!page || (page.sections || []).length > 0 || pages.length <= 1) return prev;
      return { ...prev, pages: pages.filter((_, i) => i !== idx) };
    });
  }

  function handleVideoUrlChange(e) {
    const next = e.target.value;
    setVideoUrl(next);
    scheduleSave({ title, rawText, videoUrl: cleanVideoUrl(next) });
  }

  const pages     = noteData?.pages || [];
  const isUnsaved = noteData && noteData !== savedData;
  const hasCanvas = pages.length > 0;
  const approvedFlashcardCount = flashcards.filter((card) => card.status === 'approved').length;
  const draftFlashcardCount = flashcards.filter((card) => card.status === 'draft').length;
  // Once the lesson has generated content the pasted source is just clutter, so it folds away
  // (with a toggle) and the category/status and rewrite controls stay in view.
  const lessonCreated = (noteData?.pages || []).some((pg) => (pg.sections || []).length > 0);

  if (loading) return <div className={editorUi.loadingFallback}>Loading…</div>;
  if (!note)   return <div className={editorUi.notFoundFallback}>Not found. <button className={ui.secondaryAction} onClick={() => navigate(returnTo || listPath)}>Back</button></div>;

  return (
    <div className={editorUi.editorShell}>

      {/* top bar */}
      <div className={editorUi.topBar}>
        <button className={cx(ui.secondaryAction, 'shrink-0 !w-auto px-3 py-1.5 text-[13px]')}
                onClick={() => navigate(returnTo || listPath)}><BackIcon/> {returnTo ? 'Back' : listLabel}</button>
        <BreadcrumbTrail
          className="lms-editor-breadcrumb max-[700px]:hidden"
          items={[
            { label: listLabel, to: listPath },
            { label: title || note?.title || 'Lesson' },
          ]}
        />
        <input className={editorUi.titleInput}
               aria-label="Lesson title"
               value={title} onChange={handleTitleChange} placeholder="Lesson title" maxLength={255}/>

        {saveStatus && (
          <span
            className={cx(
            editorUi.statusText,
            saveStatus.startsWith('save failed')
              ? 'text-brand-error'
              : saveStatus.includes('published') || saveStatus === 'saved'
                ? 'text-brand-success'
                : 'text-ink-muted'
            )}
            role="status"
            aria-live="polite"
          >
            {saveStatus}
          </span>
        )}
        {isUnsaved && !saveStatus && (
          <span className={editorUi.unsavedText}>unsaved lesson</span>
        )}

        <button
          className={cx(ui.secondaryAction, editorUi.smallAction)}
          type="button"
          onClick={() => setFlashcardsOpen(true)}
        >
          <SparkleIcon/> Flashcards
          {flashcards.length > 0 && (
            <span className="ml-1 text-[11px] font-extrabold text-ink-muted">
              {approvedFlashcardCount}/{flashcards.length}
            </span>
          )}
          {draftFlashcardCount > 0 && (
            <span className="ml-1 size-2 rounded-full bg-brand-primary" aria-label={`${draftFlashcardCount} drafts waiting`} />
          )}
        </button>

        {hasCanvas && (
          <div className={editorUi.toolbarActions}>
            <button className={cx(editMode ? ui.primaryAction : ui.secondaryAction, editorUi.smallAction)}
              onClick={() => setEditMode(m => !m)}
            >
              {editMode ? <><DoneIcon/> Done</> : <><EditIcon/> Edit Lesson</>}
            </button>
            <button className={cx(isUnsaved ? ui.primaryAction : ui.secondaryAction, editorUi.publishAction)}
              onClick={handlePublish}
              disabled={saving || !isUnsaved}
            >
              <PublishIcon/>
              {saving ? 'Publishing…' : isUnsaved ? 'Publish to Students' : 'Published'}
            </button>
            <button className={cx(ui.secondaryAction, editorUi.smallAction)}
              type="button"
              onClick={handleCreateQuiz}
            >
              <QuizIcon/> Create Quiz
            </button>
            <button className={cx(ui.secondaryAction, editorUi.smallAction)}
                    onClick={handleExportPng}><DownloadIcon/> PNG</button>
            <button className={cx(ui.secondaryAction, editorUi.smallAction)}
                    onClick={handlePrintPdf} disabled={printing}><PrintIcon/> PDF</button>
            {exportMsg && <span className={editorUi.exportText}>{exportMsg}</span>}
          </div>
        )}
      </div>

      {error && (
        <div className={cx(ui.feedbackError, editorUi.editorError)}>
          {error}
          <button className="ml-2.5 cursor-pointer border-0 bg-transparent font-bold text-inherit"
                  onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className={editorUi.layout}>

        {/* input panel */}
        <div className={editorUi.inputPanel}>
          {lessonCreated && !showSource ? (
            <div className="flex items-center justify-between gap-3 border-b border-line-soft px-[18px] py-3">
              <span className="text-[12.5px] font-semibold text-ink-soft">Source is hidden</span>
              <button type="button"
                onClick={() => setShowSource(true)}
                className="text-[12px] font-extrabold text-primary hover:underline">
                Show source
              </button>
            </div>
          ) : (
            <>
            <div className="flex items-center justify-between gap-3">
              <div className={editorUi.inputTitle}>Source</div>
              <div className="flex items-center gap-1.5">
                {[['text', 'Text'], ['html', 'HTML']].map(([value, label]) => (
                  <button key={value} type="button"
                    onClick={() => setSourceFormat(value)}
                    aria-pressed={sourceFormat === value}
                    className={cx(
                      'rounded-full px-3 py-1 text-[12px] font-extrabold transition',
                      sourceFormat === value
                        ? 'bg-primary text-white'
                        : 'bg-surface-2 text-ink-soft hover:text-ink-strong',
                    )}>{label}</button>
                ))}
              </div>
            </div>
            <textarea className={editorUi.textarea}
              aria-label="Source text for generated lesson"
              placeholder={sourceFormat === 'html'
                ? `Paste the lesson's HTML here…\n\nHeadings, lists and tables are kept; styles, classes and scripts are stripped before the AI sees it.`
                : `Paste the topic text here…\n\ne.g. Lecture notes, textbook content, clinical guidelines…`}
              value={rawText} onChange={handleRawChange}
            />
            {sourceInfo?.completenessCapped && (
              <div className="mt-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-[12px] leading-relaxed text-amber-200">
                <b>Past {sourceInfo.completenessLimit.toLocaleString()} characters.</b>{' '}
                The completeness pass — the check that catches anything the AI dropped —
                only re-reads the first {sourceInfo.completenessLimit.toLocaleString()}.
                Content beyond that still gets written, but nothing verifies it was kept.
                Consider splitting this into two lessons.
              </div>
            )}
            {sourceInfo?.wasHtml && (
              <button type="button"
                onClick={() => setSourcePreviewOpen((v) => !v)}
                className="mt-2 self-start text-[12px] font-bold text-primary hover:underline">
                {sourcePreviewOpen ? 'Hide' : 'See'} what the AI will read
              </button>
            )}
            {sourcePreviewOpen && sourceInfo?.preview && (
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-surface-2 p-3 text-[11.5px] leading-relaxed text-ink-soft">
                {sourceInfo.preview}
                {sourceInfo.truncatedPreview ? '\n\n… (preview truncated)' : ''}
              </pre>
            )}
            <div className={editorUi.inputFooter}>
              <span className={editorUi.charCount}>
                {(sourceInfo?.cleanedLength ?? rawText.length).toLocaleString()} characters
                {sourceInfo?.wasHtml && rawText.length !== sourceInfo.cleanedLength
                  ? ` (from ${rawText.length.toLocaleString()} of HTML)`
                  : ''}
                {sourceInfo?.chunks > 1 ? ` · ${sourceInfo.chunks} AI passes` : ''}
                {sourceInfo?.chunks > 1 && sourceInfo?.budgetMinutes ? ` · up to ${sourceInfo.budgetMinutes} min` : ''}
              </span>
              <button className={cx(ui.primaryAction, 'gap-[7px]')} onClick={handleGenerate} disabled={processing}>
                {processing
                  ? <span className={editorUi.spinner}>{processMsg || 'Working…'}</span>
                  : <><SparkleIcon/> Generate Lesson</>}
              </button>
            </div>
              {lessonCreated ? (
                <div className="border-t border-line-soft px-[18px] py-2">
                  <button type="button"
                    onClick={() => setShowSource(false)}
                    className="text-[12px] font-extrabold text-primary hover:underline">
                    Hide source
                  </button>
                </div>
              ) : null}
            </>
          )}

          {/* Rewrite one card — cheaper than regenerating the whole lesson */}
          {(noteData?.pages || []).some((pg) => (pg.sections || []).length > 0) && (
            <div className="mt-3 flex items-center gap-2 border-t border-line-soft pt-3">
              <select
                className={cx(ui.input, 'min-w-0 flex-1 text-[12.5px]')}
                value={rewriteHeading}
                onChange={(e) => setRewriteHeading(e.target.value)}>
                <option value="">Rewrite one card…</option>
                {(noteData?.pages || [])
                  .flatMap((pg) => pg.sections || [])
                  .map((sec) => String(sec.heading || '').trim())
                  .filter(Boolean)
                  .map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
              <button className={cx(ui.secondaryAction, 'shrink-0 !w-auto')}
                onClick={handleRewriteSection}
                disabled={!rewriteHeading || rewriting}>
                {rewriting ? 'Rewriting…' : 'Rewrite'}
              </button>
            </div>
          )}

          {/* Category & status panel */}
          <div className={editorUi.categoryPanel}>
            <div className={editorUi.categoryTitle}>Category &amp; Status</div>
            <div className={editorUi.categoryStack}>
              <select className={cx(ui.input, editorUi.compactInput)} value={selCourse}
                      aria-label="Lesson course"
                      onChange={e => { initialLoad.current = false; setSelCourse(e.target.value); }}
              >
                <option value="">— Course (optional) —</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className={cx(ui.input, editorUi.compactInput)} value={selTopic} disabled={!selCourse}
                      aria-label="Lesson subject"
                      onChange={e => { initialLoad.current = false; setSelTopic(e.target.value); }}
              >
                <option value="">— Subject (optional) —</option>
                {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select className={cx(ui.input, editorUi.compactInput)} value={selSubtopic} disabled={!selTopic}
                      aria-label="Lesson topic"
                      onChange={e => { initialLoad.current = false; setSelSubtopic(e.target.value); }}
              >
                <option value="">— Topic (optional) —</option>
                {subtopics.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {/* Video: uploaded file takes priority; otherwise show text input + upload button */}
              {videoUrl && videoUrl.startsWith('/uploads/video/') ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-line-soft bg-surface-1 px-3 py-2 text-[12px]">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 text-brand-primary"><rect x="1" y="3" width="9" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 5.5l3-2v7l-3-2V5.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink-medium">{videoUrl.split('/').pop()}</span>
                    <button type="button" disabled={videoRemoving}
                      className="ml-1 shrink-0 text-[11px] font-bold text-brand-error opacity-70 hover:opacity-100 disabled:opacity-40"
                      onClick={async () => {
                        if (!confirm('Remove this video?')) return;
                        setVideoRemoving(true); setVideoMessage('');
                        try {
                          await removeLessonVideo(linkedLessonId);
                          setVideoUrl('');
                          scheduleSave({ videoUrl: '' });
                          setVideoMessage('Video removed.');
                        } catch { setVideoMessage('Failed to remove video.'); }
                        finally { setVideoRemoving(false); }
                      }}>
                      {videoRemoving ? 'Removing…' : 'Remove'}
                    </button>
                  </div>
                  {videoMessage && <p className="mt-1 text-[11px] font-semibold text-ink-soft">{videoMessage}</p>}
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <input className={cx(ui.input, editorUi.compactInput)}
                    type="url"
                    value={videoUrl}
                    onChange={handleVideoUrlChange}
                    placeholder="YouTube / Vimeo / external link"
                    aria-label="Student video link"
                  />
                  {linkedLessonId && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-line-medium bg-surface-1 px-3 py-2 text-[12px] font-semibold text-ink-soft hover:border-brand-primary hover:text-brand-primary transition-colors">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v7M4 6l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                      {videoUploading
                        ? (videoProgress == null || videoProgress < 0
                            ? 'Uploading…'
                            : `Uploading… ${videoProgress}%`)
                        : 'Or upload an MP4 / WebM video'}
                      <input type="file" accept="video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.webm,.mov,.ogg" className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;

                          // Check the size here rather than letting the server
                          // reject it after the whole file has been sent.
                          const maxBytes = 500 * 1024 * 1024;
                          if (file.size > maxBytes) {
                            setVideoMessage(
                              `That file is ${(file.size / 1048576).toFixed(0)} MB. The limit is 500 MB.`);
                            return;
                          }

                          setVideoUploading(true);
                          setVideoProgress(0);
                          setVideoMessage('');
                          try {
                            const res = await uploadLessonVideo(
                              linkedLessonId, file,
                              ({ percent }) => setVideoProgress(percent ?? -1));
                            const url = res.videoUrl || '';
                            setVideoUrl(url);
                            scheduleSave({ videoUrl: url });
                            setVideoMessage('Video uploaded.');
                          } catch (err) {
                            // Say what actually went wrong. This used to always
                            // blame the 500 MB limit, which sent you looking at
                            // the file when the real cause was a 30s timeout.
                            setVideoMessage(getErrorMessage(err) || 'Upload failed.');
                          } finally {
                            setVideoUploading(false);
                            setVideoProgress(null);
                          }
                        }}
                        disabled={videoUploading}
                      />
                    </label>
                  )}
                  {videoMessage && <p className="mt-1 text-[11px] font-semibold text-ink-soft">{videoMessage}</p>}
                </div>
              )}
              {videoUrl ? (
                <label className={editorUi.freeLabel} title="When ticked, the website gets nothing about this video, even for a free lesson. The app still plays it.">
                  <input className="shrink-0" type="checkbox" checked={videoAppOnly}
                    onChange={(event) => {
                      const next = event.target.checked;
                      setVideoAppOnly(next);
                      scheduleSave({ videoAppOnly: next ? 1 : 0 });
                    }} />
                  Video only in the app (hidden on the website)
                </label>
              ) : null}
              <div className={editorUi.statusRow}>
                <label className={editorUi.statusLabel}>Status</label>
                <button className={cx(editorUi.statusPill, status === 'active' ? editorUi.statusActive : editorUi.statusInactive)}
                 
                  onClick={() => setStatus(s => s === 'active' ? 'inactive' : 'active')}
                  type="button"
                >
                  <span className={editorUi.statusDot}/>
                  {status === 'active' ? 'Active' : 'Inactive'}
                </button>
              </div>
              <label className={editorUi.freeLabel}>
                <input className="shrink-0" type="checkbox" checked={isFree} onChange={(event) => setIsFree(event.target.checked)} />
                Mark as free content
              </label>
              <button className={cx(ui.secondaryAction, editorUi.settingsButton)}
                      onClick={handleSaveMeta} disabled={metaSaving}>
                {metaSaving ? 'Saving…' : 'Save Settings'}
              </button>

              {/* PDF upload */}
              {linkedLessonId && (
                <div className={cx(editorUi.categoryPanel, 'mt-3')}>
                  <p className={editorUi.categoryTitle}>PDF Lesson (optional)</p>
                  {lessonPdfUrl ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-line-soft bg-surface-1 px-3 py-2 text-[12px]">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 text-brand-error"><rect x="2" y="1" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4.5 4.5h5M4.5 6.5h5M4.5 8.5h3" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/></svg>
                        <a href={lessonPdfUrl} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate font-semibold text-brand-primary hover:underline">
                          {lessonPdfUrl.split('/').pop()}
                        </a>
                        <button type="button" disabled={pdfRemoving}
                          className="ml-1 shrink-0 text-[11px] font-bold text-brand-error opacity-70 hover:opacity-100 disabled:opacity-40"
                          onClick={async () => {
                            if (!confirm('Remove this PDF?')) return;
                            setPdfRemoving(true); setPdfMessage('');
                            try {
                              await removeLessonPdf(linkedLessonId);
                              setLessonPdfUrl('');
                              setPdfMessage('PDF removed.');
                            } catch { setPdfMessage('Failed to remove PDF.'); }
                            finally { setPdfRemoving(false); }
                          }}>
                          {pdfRemoving ? 'Removing…' : 'Remove'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-line-medium bg-surface-1 px-3 py-2 text-[12px] font-semibold text-ink-soft hover:border-brand-primary hover:text-brand-primary transition-colors">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v7M4 6l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                      {pdfUploading ? 'Uploading…' : 'Upload PDF for this lesson'}
                      <input type="file" accept=".pdf,application/pdf" className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setPdfUploading(true); setPdfMessage('');
                          try {
                            const res = await uploadLessonPdf(linkedLessonId, file);
                            setLessonPdfUrl(res.pdfUrl || '');
                            setPdfMessage('PDF uploaded.');
                          } catch { setPdfMessage('Upload failed. Max 50 MB.'); }
                          finally { setPdfUploading(false); e.target.value = ''; }
                        }}
                        disabled={pdfUploading}
                      />
                    </label>
                  )}
                  {pdfMessage && <p className="mt-1 text-[11px] font-semibold text-ink-soft">{pdfMessage}</p>}
                  <p className="mt-1 text-[11px] text-ink-muted">When a PDF is attached, students see the PDF viewer instead of the AI canvas for this lesson.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* canvas panel */}
        <div className={editorUi.outputPanel}>
          {flashcardsOpen && (
          <div
            className={editorUi.flashcardOverlay}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setFlashcardsOpen(false); }}
          >
          <section className={editorUi.flashcardModal} role="dialog" aria-modal="true" aria-labelledby="lesson-flashcards-title">
            <div className={editorUi.flashcardModalHeader}>
            <div className={editorUi.flashcardHead}>
              <div>
                <p className={editorUi.flashcardKicker}>Reviewed Q&amp;A flashcards</p>
                <h2 id="lesson-flashcards-title" className={editorUi.flashcardTitle}>Question and answer cards from this lesson</h2>
                <p className={editorUi.flashcardText}>
                  Students see approved cards only. Drafts stay here until the question and answer are checked.
                </p>
              </div>
              <div className={editorUi.flashcardActions}>
                <input
                  className={editorUi.flashcardCountInput}
                  type="number"
                  min="6"
                  max="60"
                  value={flashcardCount}
                  aria-label="Number of Q&A flashcards to generate"
                  onChange={(event) => setFlashcardCount(event.target.value)}
                />
                <button
                  className={cx(ui.primaryAction, editorUi.smallAction)}
                  type="button"
                  onClick={handleGenerateFlashcards}
                  disabled={flashcardsGenerating}
                >
                  <SparkleIcon/> {flashcardsGenerating ? 'Creating...' : 'Generate Q&A'}
                </button>
                <button
                  className={cx(ui.secondaryAction, editorUi.smallAction)}
                  type="button"
                  onClick={handleAddFlashcard}
                  disabled={flashcardsGenerating}
                >
                  <EditIcon/> Add Draft
                </button>
                <button
                  className={cx(ui.secondaryAction, editorUi.smallAction)}
                  type="button"
                  onClick={() => setFlashcardsOpen(false)}
                  aria-label="Close flashcards"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold text-ink-muted">
              <span className={cx(editorUi.flashcardStatus, 'border-brand-success/28 bg-[var(--color-success-light)] text-brand-success')}>
                {approvedFlashcardCount} approved
              </span>
              <span className={cx(editorUi.flashcardStatus, 'border-brand-primary/20 bg-[var(--color-primary-light)] text-brand-primary')}>
                {draftFlashcardCount} draft
              </span>
              <button
                className={cx(ui.successAction, 'ml-auto min-h-9 px-3.5 py-1 text-xs')}
                type="button"
                onClick={handleBulkApproveFlashcards}
                disabled={bulkApprovingFlashcards || flashcardsGenerating || savingCardId || draftFlashcardCount === 0}
              >
                <DoneIcon/> {bulkApprovingFlashcards ? 'Approving...' : `Approve all${draftFlashcardCount ? ` (${draftFlashcardCount})` : ''}`}
              </button>
            </div>
            </div>

            {flashcardMessage && (
              <div className={cx(
                flashcardMessage.toLowerCase().includes('could not') || flashcardMessage.toLowerCase().includes('failed')
                  ? ui.feedbackError
                  : ui.feedbackSuccess,
                'py-2 text-xs'
              )}>
                {flashcardMessage}
              </div>
            )}

            {flashcardsLoading ? (
              <div className={editorUi.flashcardEmpty}>Loading Q&amp;A flashcards...</div>
            ) : flashcards.length === 0 ? (
              <div className={editorUi.flashcardEmpty}>
                No Q&amp;A flashcards yet. Generate drafts from the lesson notes, then approve the accurate ones.
              </div>
            ) : (
              <div className={editorUi.flashcardGrid}>
                {flashcards.map((card, index) => {
                  const isSaving = String(savingCardId) === String(card.id);
                  const imageUrls = normalizeFlashcardImageUrls(card);
                  return (
                    <article key={card.id} className={editorUi.flashcardItem}>
                      <div className={editorUi.flashcardItemHead}>
                        <span className={cx(editorUi.flashcardStatus, flashcardStatusClass(card.status))}>
                          {flashcardStatusLabel(card.status)}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            className={cx(ui.secondaryAction, 'min-h-9 px-3 py-1 text-xs')}
                            type="button"
                            onClick={() => handleSaveFlashcard(card)}
                            disabled={isSaving || flashcardsGenerating || (!card.dirty && !card.isNew)}
                          >
                            {isSaving ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            className={cx(card.status === 'approved' ? ui.successAction : ui.primaryAction, 'min-h-9 px-3 py-1 text-xs')}
                            type="button"
                            onClick={() => handleSaveFlashcard(card, 'approved')}
                            disabled={isSaving || flashcardsGenerating}
                          >
                            <DoneIcon/> {card.status === 'approved' ? 'Approved' : 'Approve'}
                          </button>
                          {card.status !== 'rejected' && (
                            <button
                              className={cx(ui.ghostSmallDanger, 'min-h-9 px-3 py-1 text-xs')}
                              type="button"
                              onClick={() => handleSaveFlashcard(card, 'rejected')}
                              disabled={isSaving || flashcardsGenerating}
                            >
                              Reject
                            </button>
                          )}
                          <button
                            className={cx(ui.dangerIconButton, 'size-9 min-h-9')}
                            type="button"
                            aria-label={`Delete flashcard ${index + 1}`}
                            onClick={() => handleDeleteFlashcard(card)}
                            disabled={isSaving || flashcardsGenerating}
                          >
                            <TrashIcon/>
                          </button>
                        </div>
                      </div>
                      <div className={editorUi.flashcardFields}>
                        <label className={editorUi.flashcardLabel}>
                          Question
                          <textarea
                            className={editorUi.flashcardTextarea}
                            value={card.question || ''}
                            onChange={(event) => handleFlashcardField(card.id, 'question', event.target.value)}
                            placeholder="What is the key mechanism of mitral stenosis?"
                          />
                        </label>
                        <label className={editorUi.flashcardLabel}>
                          Answer
                          <textarea
                            className={editorUi.flashcardTextarea}
                            value={card.answer || ''}
                            onChange={(event) => handleFlashcardField(card.id, 'answer', event.target.value)}
                            placeholder="The narrowed mitral valve obstructs left atrial emptying during diastole..."
                          />
                        </label>
                      </div>
                      <label className={editorUi.flashcardLabel}>
                        Source hint
                        <input
                          className={cx(ui.input, 'min-h-9 py-1.5 text-xs')}
                          value={card.sourceHint || ''}
                          onChange={(event) => handleFlashcardField(card.id, 'sourceHint', event.target.value)}
                          placeholder="Pathophysiology"
                        />
                      </label>
                      <div className={editorUi.flashcardLabel}>
                        Images
                        {Array.from({ length: FLASHCARD_IMAGE_LIMIT }).map((_, imageIndex) => (
                          <div key={imageIndex} className="flex items-center gap-2">
                            <input
                              className={cx(ui.input, 'min-h-9 py-1.5 text-xs')}
                              value={imageUrls[imageIndex] || ''}
                              onChange={(event) => handleFlashcardImageAt(card.id, imageIndex, event.target.value)}
                              placeholder={`Image ${imageIndex + 1} URL`}
                            />
                            {imageUrls[imageIndex] ? (
                              <button
                                type="button"
                                className={cx(ui.ghostSmallDanger, 'min-h-8 px-2 text-[11px]')}
                                onClick={() => handleRemoveFlashcardImage(card.id, imageIndex)}
                              >
                                Remove
                              </button>
                            ) : null}
                          </div>
                        ))}
                        <input
                          className="text-[11px] font-semibold normal-case tracking-normal text-ink-muted file:mr-3 file:min-h-8 file:rounded-[var(--radius-sm)] file:border file:border-line-soft file:bg-surface-card file:px-3 file:text-xs file:font-extrabold file:text-ink-strong"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(event) => handleFlashcardImageFile(card.id, event.target.files?.[0])}
                        />
                        <span className={editorUi.flashcardSource}>
                          Add up to 3 images. Recommended: 1200 x 675 px or 16:9, WebP/JPG under 500 KB. Upload any shape, then choose fit full image or crop to fill.
                        </span>
                        <div className="inline-flex w-fit rounded-[var(--radius-sm)] border border-line-soft bg-surface-card p-1 normal-case tracking-normal">
                          {[
                            ['contain', 'Fit full image'],
                            ['cover', 'Crop to fill'],
                          ].map(([value, label]) => (
                            <button
                              key={value}
                              type="button"
                              className={cx(
                                'min-h-8 rounded-[var(--radius-xs)] px-3 text-[11px] font-extrabold transition-colors',
                                (card.imageFit || 'contain') === value
                                  ? 'bg-brand-primary text-white'
                                  : 'text-ink-muted hover:bg-surface-2 hover:text-ink-strong'
                              )}
                              onClick={() => handleFlashcardField(card.id, 'imageFit', value)}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        {imageUrls.length ? (
                          <div className="grid gap-2 sm:grid-cols-3">
                            {imageUrls.map((imageUrl, imageIndex) => (
                              <div key={`${imageUrl.slice(0, 30)}-${imageIndex}`} className={editorUi.flashcardImagePreview}>
                                <img
                                  className={cx('h-full w-full rounded-[calc(var(--radius-sm)-2px)]', (card.imageFit || 'contain') === 'cover' ? 'object-cover' : 'object-contain')}
                                  src={imageUrl}
                                  alt=""
                                  loading="lazy"
                                />
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
          </div>
          )}

          {processing && (
            <div className={editorUi.loadingState}>
              <div className={editorUi.loadingSpinner}/>
              <p>{processMsg || 'Generating…'}</p>
              {progressLog.length > 0 ? (
                <>
                  <ol className={editorUi.progressLogList}>
                    {progressLog.map((entry, i) => {
                      const last = i === progressLog.length - 1;
                      // A finished step shows how long it took; the one still
                      // running counts up, so you can see it is alive.
                      const endedAt = last ? nowTs : progressLog[i + 1].at;
                      const secs = Math.max(0, Math.round((endedAt - entry.at) / 1000));
                      return (
                        <li key={`${entry.at}-${i}`} className={last ? editorUi.progressLogCurrent : ''}>
                          {entry.message}
                          {secs > 0 && (
                            <span className="ml-1.5 tabular-nums opacity-60">
                              {last ? `${secs}s…` : `${secs}s`}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                  <div className="mt-1.5 text-[11px] tabular-nums opacity-60">
                    {Math.round((nowTs - progressLog[0].at) / 1000)}s elapsed
                    {sourceInfo?.budgetMinutes ? ` · capped at ${sourceInfo.budgetMinutes} minutes for this source` : ''}
                  </div>
                </>
              ) : (
                <span>Connecting…</span>
              )}
            </div>
          )}

          {!processing && !hasCanvas && lessonPdfUrl && (
            <iframe
              src={lessonPdfUrl}
              title="Lesson PDF"
              style={{ width: '100%', minHeight: '80vh', border: 'none', borderRadius: 12 }}
            />
          )}

          {!processing && !hasCanvas && !lessonPdfUrl && (
            <div className={editorUi.emptyState}>
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
                <rect x="8"  y="8"  width="24" height="24" rx="5" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.4"/>
                <rect x="40" y="8"  width="24" height="24" rx="5" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.6"/>
                <rect x="8"  y="40" width="24" height="24" rx="5" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.6"/>
                <rect x="40" y="40" width="24" height="24" rx="5" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.9"/>
                <path d="M52 46v8M48 50h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <h3>Lesson is empty</h3>
              <p>Paste the topic text on the left then click <strong>Generate Lesson</strong></p>
            </div>
          )}

          {!processing && hasCanvas && (
            <div ref={bookRef} className={editorUi.book}>
              {pages.map((pageData, i) => (
                <div key={i} className={editorUi.bookPage}>
                  {/* page turn divider between pages */}
                  {i > 0 && (
                    <div className={editorUi.pageTurn}>
                      <div className={editorUi.pageTurnLine}/>
                      <div className={editorUi.pageTurnBadge}>
                        Page {i + 1} of {pages.length}
                        {pageData.title ? ` · ${pageData.title}` : ''}
                      </div>
                      {editMode && !(pageData.sections || []).length && (
                        <button className={cx(ui.secondaryAction, editorUi.smallAction)}
                          onClick={() => handleDeletePage(i)} title="Delete this empty page">
                          Delete empty page
                        </button>
                      )}
                      <div className={editorUi.pageTurnLine}/>
                    </div>
                  )}
                  <NoteCanvas
                    data={{
                      ...pageData,
                      layout: pageData.layout || '1col',
                    }}
                    editable={editMode}
                    // Lets a pasted or picked figure be stored as a file
                    // against this lesson instead of as base64 in its row.
                    lessonId={id}
                    onDataChange={newData => handlePageDataChange(i, newData)}
                    pageIndex={i}
                    pageCount={pages.length}
                    onMoveSectionToPage={(fromPageIndex, sectionIndex, toPageIndex) =>
                      handleMoveSectionToPage(fromPageIndex, sectionIndex, toPageIndex)}
                  />
                </div>
              ))}
              {editMode && (
                <div className={editorUi.pageTurn}>
                  <div className={editorUi.pageTurnLine}/>
                  <button className={cx(ui.secondaryAction, editorUi.smallAction)} onClick={handleAddPage}>
                    + Add page
                  </button>
                  <div className={editorUi.pageTurnLine}/>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
      {printing && hasCanvas && typeof document !== 'undefined' && createPortal(
        <div id="lesson-print-root" aria-hidden="true">
          <div className="lesson-print-spiral" />
          <table className="lesson-print-sheet">
            <thead><tr><td><div className="lesson-print-gap" /></td></tr></thead>
            <tfoot><tr><td><div className="lesson-print-gap" /></td></tr></tfoot>
            <tbody>
              <tr>
                <td className="lesson-print-body">
                  {pages.map((pageData, i) => (
                    <section key={i} className="lesson-print-page">
                      <NoteCanvas
                        data={{ ...pageData, layout: '1col' }}
                        editable={false}
                        lessonId={id}
                        pageIndex={i}
                        pageCount={pages.length}
                      />
                    </section>
                  ))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>,
        document.body
      )}
    </div>
  );
}
