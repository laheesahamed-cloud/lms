import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore.js';
import { preloadRouteByPath } from '../../app/routePreloading.js';
import { isStaffUser, roleRouteMode, userHasPermissions } from '../auth/roleAccess.js';
import { XyndromeLogoMark } from '../brand/XyndromeBrand.jsx';
import { ProfileAvatar } from '../ui/ProfileAvatar.jsx';
import { cx } from '../styles/tailwindClasses.js';
import { nativeSelection } from '../utils/nativeHaptics.js';
import { LAUNCH_FLAGS } from '../config/launchFlags.js';

/* ── Icon Set (16×16) — standard stroke-based icons ──────────── */
const Icons = {
  Dashboard: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  ),
  Courses: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 5C5.5 5 8 5.5 10 7C12 5.5 14.5 5 16.5 5V15.5C14.5 15.5 12 16 10 17.5C8 16 5.5 15.5 3.5 15.5V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M10 7V17.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  Structure: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="7.5" y="2" width="5" height="4" rx="1.25" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="2" y="14" width="5" height="4" rx="1.25" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="13" y="14" width="5" height="4" rx="1.25" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M10 6V9.5M10 9.5H4.5V14M10 9.5H15.5V14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Lessons: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="2" y="4.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M14 8L18 6V14L14 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Questions: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M8 8.5C8 7.12 8.9 6.25 10 6.25C11.1 6.25 12 7.12 12 8.5C12 9.75 10.75 10.25 10.25 11C10.1 11.25 10 11.5 10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="10" cy="14.25" r="0.9" fill="currentColor"/>
    </svg>
  ),
  Quizzes: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M7.5 2.5H7C5.9 2.5 5 3.4 5 4.5V16C5 17.1 5.9 18 7 18H13C14.1 18 15 17.1 15 16V4.5C15 3.4 14.1 2.5 13 2.5H12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <rect x="7.5" y="1.5" width="5" height="3" rx="1.25" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M7.5 9.5L9.5 11.5L13 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7.5 14.5H12.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Exams: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M11.5 2.5H7C5.9 2.5 5 3.4 5 4.5V15.5C5 16.6 5.9 17.5 7 17.5H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M11.5 2.5L14.5 5.5M11.5 2.5V5.5H14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 9H10M7 12H9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      <circle cx="15" cy="15.5" r="3" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M15 14V15.5L16 16.25" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Users: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <circle cx="7.5" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M1.5 17.5C1.5 14.46 4.19 12 7.5 12C10.81 12 13.5 14.46 13.5 17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="14.5" cy="7" r="2.25" stroke="currentColor" strokeWidth="1.35"/>
      <path d="M16.5 17.5C16.5 15.56 15.64 14 14.5 14C13.75 14 13.1 14.5 12.75 15.25" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round"/>
    </svg>
  ),
  Settings: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="2.75" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M10 3.5V5M10 15V16.5M16.5 10H15M5 10H3.5M14.6 5.4L13.54 6.46M6.46 13.54L5.4 14.6M14.6 14.6L13.54 13.54M6.46 6.46L5.4 5.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  Setup: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 6.5H16.5M3.5 10H16.5M3.5 13.5H16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="7" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.4"/>
      <circle cx="13" cy="10" r="2" stroke="currentColor" strokeWidth="1.4"/>
      <circle cx="7" cy="13.5" r="2" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  ),
  Bell: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M5 9C5 6.24 7.24 4 10 4C12.76 4 15 6.24 15 9V12.5L17 15H3L5 12.5V9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M10 2.5V4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M8 16.5C8.45 17.38 9.17 18 10 18C10.83 18 11.55 17.38 12 16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  Mission: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M10 3L18 7.5L10 12L2 7.5L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M5 10V14.5C7 16 13 16 15 14.5V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18 7.5V12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  Notes: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M5 2.5H15C15.83 2.5 16.5 3.17 16.5 4V14L12.5 17.5H5C4.17 17.5 3.5 16.83 3.5 16V4C3.5 3.17 4.17 2.5 5 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M12.5 14V17.5L16.5 14" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M7 8H13M7 11H10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Results: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M3 17H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <rect x="3.5" y="12" width="3" height="5" rx="0.75" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="8.5" y="8" width="3" height="9" rx="0.75" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="13.5" y="4.5" width="3" height="12.5" rx="0.75" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  ),
  AI: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M10 2.5L11.5 7H16.5L12.5 9.75L14 14.25L10 11.5L6 14.25L7.5 9.75L3.5 7H8.5L10 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M16 16L16.75 17.75L18.5 16.75L16.75 15.75L16 14L15.25 15.75L13.5 16.75L15.25 17.75L16 16Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"/>
    </svg>
  ),
  Billing: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="2" y="5" width="16" height="10.5" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M2 9H18" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M5 13H9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="15" cy="13" r="1.25" stroke="currentColor" strokeWidth="1.3"/>
    </svg>
  ),
  Analytics: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M3 16.5H17" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round"/>
      <path d="M4 13L8 9L11 11.5L16 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="16" cy="5.5" r="1.4" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M13.5 2.5L14 3.6L15.1 4.1L14 4.6L13.5 5.7L13 4.6L11.9 4.1L13 3.6L13.5 2.5Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round"/>
    </svg>
  ),
  Finance: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 16.5H16.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round"/>
      <rect x="4" y="9.5" width="2.75" height="7" rx="0.8" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="8.625" y="6.75" width="2.75" height="9.75" rx="0.8" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="13.25" y="4" width="2.75" height="12.5" rx="0.8" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M4 6.5C6.5 6.25 8.4 5.45 10.1 4.35C11.35 3.55 12.55 2.85 16 2.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14.25 1.75L16.5 2.75L14.45 4.05" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Bookmarks: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M5 2.5H15C15.55 2.5 16 2.95 16 3.5V17.5L10 14.25L4 17.5V3.5C4 2.95 4.45 2.5 5 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  ),
  AiNotes: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 5C5.5 5 8 5.5 10 7C12 5.5 14.5 5 16.5 5V15.5C14.5 15.5 12 16 10 17.5C8 16 5.5 15.5 3.5 15.5V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M10 7V17.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M5.5 9H8.5M5.5 11.5H8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  ),
  Planner: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="4.5" width="14" height="13" rx="1.75" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M3 9H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M7 2.5V5.5M13 2.5V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M6.5 12.5H10.5M6.5 15H9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Flashcards: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="4.5" y="7" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="2" y="4.5" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M5.5 10.5H11M5.5 13H8.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Drugs: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <rect x="3.5" y="9" width="13" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="10" cy="13.25" r="1.5" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  ),
  Ecg: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M2 10.5H5L6.5 6L9 14L11.5 8L13 10.5H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Osce: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="4.2" r="2.2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M6 17.5v-3.8a4 4 0 0 1 8 0v3.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="13.4" cy="10.4" r="1.5" fill="currentColor"/>
    </svg>
  ),
  Auscultation: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <path d="M5 2.5V7a3.5 3.5 0 0 0 7 0V2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M8.5 10.2V12a4 4 0 0 0 8 0v-1.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="16.5" cy="9.5" r="1.6" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  ),
};

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/* ── Nav data ─────────────────────────────────────────────────── */
const adminLinks = [
  { to: '/dashboard',     label: 'Admin Hub',     icon: 'Dashboard' },

  { section: 'Content' },
  { to: '/structure',     label: 'Courses',       icon: 'Courses', requiredPermissions: ['content.manage'] },
  { to: '/questions',     label: 'Questions',     icon: 'Questions', requiredPermissions: ['questions.manage'] },
  { to: '/question-reports', label: 'Question Reports', icon: 'Questions', requiredPermissions: ['questions.manage'] },
  { to: '/quizzes',       label: 'Assessments',   icon: 'Quizzes', requiredPermissions: ['quizzes.manage'] },
  {
    label: 'AI Tools',
    icon: 'AI',
    group: true,
    requiredPermissions: ['ai.manage'],
    children: [
      { to: '/ai/gemini',   label: 'Gemini AI', requiredPermissions: ['ai.manage'] },
      { to: '/ai/chatgpt',  label: 'ChatGPT AI', requiredPermissions: ['ai.manage'] },
    ],
  },

  { section: 'Clinical tools' },
  { to: '/drugs',         label: 'Drug Randomizer', icon: 'Drugs', requiredPermissions: ['content.manage'] },
  { to: '/ecg',           label: 'ECG Library',   icon: 'Ecg', requiredPermissions: ['content.manage'] },
  { to: '/auscultation',  label: 'Auscultation',  icon: 'Auscultation', requiredPermissions: ['content.manage'] },
  { to: '/osce',          label: 'OSCE Clinical', icon: 'Osce', requiredPermissions: ['content.manage'] },

  { section: 'People & billing' },
  { to: '/users',         label: 'Users',         icon: 'Users', requiredPermissions: ['students.manage'] },
  { to: '/roles',         label: 'Roles & Access', icon: 'Users', requiredPermissions: ['students.manage'] },
  { to: '/subscriptions', label: 'Subscriptions', icon: 'Billing', requiredPermissions: ['subscriptions.manage'] },
  { to: '/finance',       label: 'Finance',       icon: 'Finance', requiredPermissions: ['subscriptions.manage', 'reports.view'] },
  { to: '/analytics',     label: 'Analytics',     icon: 'Analytics', requiredPermissions: ['subscriptions.manage', 'reports.view'] },

  { section: 'Engagement' },
  { to: '/announcements', label: 'Announcements', icon: 'Bell', requiredPermissions: ['notifications.manage'] },
  { to: '/reports',       label: 'Reports',       icon: 'Results', requiredPermissions: ['reports.view'] },

  { section: 'System' },
  { to: '/settings',      label: 'Settings',      icon: 'Settings', requiredPermissions: ['settings.manage'] },
];

const studentLinks = [
  { to: '/dashboard',     label: 'Study Hub',     icon: 'Dashboard'  },
  { to: '/courses',       label: 'Courses',       icon: 'Courses'    },
  { to: '/quizzes',       label: 'Q-Bank',        icon: 'Quizzes'    },
  { to: '/results',       label: 'Results',       icon: 'Results'    },
  { section: 'Study' },
  { to: '/lessons',       label: 'Lessons',       icon: 'AiNotes'    },
  { to: '/flashcards',    label: 'Flashcards',    icon: 'Flashcards' },
  { to: '/planner',       label: 'Planner',       icon: 'Planner'    },
  { to: '/bookmarks',     label: 'Saved',         icon: 'Bookmarks'  },
  ...(LAUNCH_FLAGS.drugs ? [{ to: '/drugs', label: 'Drugs', icon: 'Drugs' }] : []),
  ...(LAUNCH_FLAGS.ecg ? [{ to: '/ecg', label: 'ECG', icon: 'Ecg' }] : []),
  ...(LAUNCH_FLAGS.auscultation ? [{ to: '/auscultation', label: 'Auscultation', icon: 'Auscultation' }] : []),
  // Plans (2026-12-05): students couldn't find Subscriptions (only in the profile menu).
  { section: 'Account' },
  { to: '/subscriptions', label: 'Plans',         icon: 'Billing'    },
];

const END_EXACT = new Set([
  '/dashboard',
  '/bookmarks', '/subscriptions', '/finance', '/analytics', '/exams', '/flashcards',
  '/structure', '/users', '/roles', '/settings', '/announcements',
  '/question-reports',
  '/reports', '/notifications', '/planner',
  '/ai/gemini', '/ai/chatgpt',
]);

function isExactNavPath(path) {
  const cleanPath = path.replace(/^\/(?:admin|app|student)(?=\/|$)/, '') || '/dashboard';
  return END_EXACT.has(cleanPath);
}

function normalizeNavPath(path) {
  const rawPath = String(path || '').split(/[?#]/)[0].trim();
  const withSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const withoutTrailingSlash = withSlash.replace(/\/+$/, '');
  return withoutTrailingSlash || '/';
}

function getRouteComparablePath(path) {
  const normalizedPath = normalizeNavPath(path);
  return normalizedPath.replace(/^\/(?:admin|app|student)(?=\/|$)/, '') || '/dashboard';
}

function pathMatchesNavPath(pathname, navPath) {
  const currentPath = getRouteComparablePath(pathname);
  const targetPath = getRouteComparablePath(navPath);

  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
}

const sidebarUi = {
  shell:
    'app-drawer fixed inset-y-0 left-0 z-[820] flex w-[var(--sidebar-w)] flex-col overflow-hidden rounded-none border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] transition-[width,transform,opacity] duration-[var(--lms-sidebar-duration,220ms)] ease-[var(--lms-ease-soft,cubic-bezier(0.22,1,0.36,1))] [contain:layout_paint] [height:100dvh] [min-height:100dvh] shadow-[var(--ds-nav-shadow)] before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(180deg,rgba(37,99,235,0.035),transparent_36%)] before:content-[""]',
  shellLight:
    '',
  open: 'max-[900px]:translate-x-0',
  collapsed: 'min-[901px]:w-[var(--sidebar-w-collapsed)]',
  mobileClose:
    'ml-auto hidden size-9 min-h-9 items-center justify-center rounded-full border border-line-soft bg-surface-2 p-0 text-ink-soft shadow-none transition-[transform,background,color] duration-150 ease-[var(--ease-out)] hover:bg-surface-3 hover:text-ink-strong active:scale-[0.98] max-[900px]:inline-flex',
  logoRow:
    'relative flex min-h-[var(--admin-header-h)] items-center gap-3 border-b border-[var(--line-soft)] px-4 py-3',
  logoRowCollapsed:
    'min-[901px]:justify-center min-[901px]:gap-0 min-[901px]:px-0 min-[901px]:py-3',
  brandIcon:
    'grid size-[42px] shrink-0 place-items-center text-[var(--xyndrome-logo-scope)]',
  brandIconCollapsed: 'min-[901px]:size-[38px]',
  wordmark: 'grid min-w-0 gap-0.5',
  wordmarkName: 'truncate text-[14.5px] font-extrabold tracking-normal text-ink-strong',
  wordmarkRole: 'truncate text-[11px] font-semibold text-ink-soft',
  navLabel:
    'mx-5 mb-1.5 mt-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-muted transition-[opacity,transform] duration-200 ease-out',
  nav:
    'flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-1.5 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden',
  navCollapsed:
    'min-[901px]:overflow-visible min-[901px]:gap-2 min-[901px]:px-2 min-[901px]:py-3',
  group:
    'relative flex flex-col gap-1',
  link:
    'group relative flex h-[42px] min-h-[42px] items-center gap-2.5 rounded-[var(--ds-nav-radius)] border border-transparent px-3 text-[13.5px] font-semibold text-ink-soft no-underline shadow-none transition-[background,border-color,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-surface-2 hover:text-ink-strong active:scale-[0.985]',
  linkActive:
    'nav-active-glow border-transparent text-brand-primary shadow-[var(--ds-nav-active-shadow)] hover:bg-transparent',
  linkCollapsed: 'min-[901px]:h-[48px] min-[901px]:min-h-[48px] min-[901px]:justify-center min-[901px]:px-0',
  icon:
    'grid size-[30px] min-h-[30px] min-w-[30px] shrink-0 place-items-center rounded-[10px] text-ink-soft transition-[background,color] duration-150 ease-[var(--ease-out)] group-hover:bg-[var(--color-primary-light)] group-hover:text-brand-primary',
  iconActive:
    '!bg-[var(--color-primary-light)] !text-brand-primary shadow-[var(--ds-nav-active-shadow)]',
  iconCollapsed:
    'min-[901px]:size-[42px] min-[901px]:min-h-[42px] min-[901px]:min-w-[42px] min-[901px]:rounded-[14px]',
  label: 'min-w-0 truncate text-[13.5px] font-semibold transition-[opacity,transform] duration-200 ease-out',
  collapsedTag: 'hidden',
  collapsedTagActive: '',
  arrow: 'ml-auto flex shrink-0 items-center text-ink-muted transition-transform duration-200',
  arrowOpen: 'rotate-180 text-brand-primary',
  tooltip:
    'lms-sidebar-tooltip lms-floating-panel pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-[900] hidden -translate-y-1/2 translate-x-[-6px] scale-95 whitespace-nowrap rounded-full border border-line-soft bg-surface-card-elevated px-3.5 py-2 text-[12px] font-extrabold text-ink-strong opacity-0 shadow-[var(--ds-floating-shadow)] transition-[transform,opacity] duration-150 before:absolute before:left-[-5px] before:top-1/2 before:size-2.5 before:-translate-y-1/2 before:rotate-45 before:border-b before:border-l before:border-line-soft before:bg-surface-card-elevated before:content-[""] group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 min-[901px]:group-[.is-collapsed]/sidebar:block',
  submenu:
    'ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-brand-primary/18 py-1.5 pl-3',
  submenuItem:
    'flex min-h-[36px] items-center gap-2.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium text-ink-soft no-underline transition-[background,color] duration-150 hover:bg-[var(--color-primary-light)] hover:text-ink-strong',
  submenuItemActive:
    'bg-[linear-gradient(90deg,var(--color-primary-light),color-mix(in_srgb,var(--color-secondary)_8%,transparent))] font-bold text-brand-primary',
  submenuDot:
    'size-[5px] shrink-0 rounded-full bg-ink-muted/50',
  flyout:
    'lms-floating-panel motion-smooth absolute left-[calc(100%+10px)] top-[-2px] z-[600] min-w-[186px] origin-top-left rounded-[var(--radius-lg)] border border-line-soft bg-surface-card-elevated p-2 shadow-[var(--ds-floating-shadow)] animate-dropdownIn',
  flyoutHead:
    'px-2.5 pb-2 pt-1 text-[11px] font-extrabold uppercase tracking-[0.11em] text-ink-muted',
  flyoutItem:
    'flex min-h-[38px] items-center whitespace-nowrap rounded-[10px] px-3 py-1.5 text-[13px] font-medium text-ink-soft no-underline transition-[background,color] duration-150 hover:bg-[var(--color-primary-light)] hover:text-ink-strong',
  flyoutItemActive:
    'bg-[linear-gradient(90deg,var(--color-primary-light),color-mix(in_srgb,var(--color-secondary)_8%,transparent))] font-bold text-brand-primary',
  searchButton:
    'mx-3 mt-2 flex min-h-[38px] items-center gap-2 rounded-[var(--ds-nav-radius)] border border-line-soft bg-[var(--btn-secondary-bg)] px-3 text-[13px] font-semibold text-ink-soft shadow-[var(--ds-card-shadow)] transition-[background,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)] hover:bg-surface-2 hover:border-line-medium hover:text-ink-strong active:scale-[0.98]',
  kbd:
    'ml-auto rounded-[8px] border border-brand-primary/14 bg-[var(--color-primary-light)] px-1.5 py-0.5 text-[11px] font-bold text-brand-primary',
  studyCard:
    'relative mx-3 mt-2.5 mb-3 grid min-h-[128px] shrink-0 overflow-hidden rounded-[var(--ds-card-radius-compact)] border border-line-soft bg-[linear-gradient(145deg,color-mix(in_srgb,#0ea5e9_9%,var(--surface-card)),color-mix(in_srgb,var(--color-primary)_7%,var(--surface-card)))] p-3 shadow-[var(--ds-card-shadow)] before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_82%_16%,color-mix(in_srgb,var(--color-primary)_18%,transparent),transparent_34%),radial-gradient(circle_at_10%_100%,color-mix(in_srgb,#0ea5e9_14%,transparent),transparent_38%)] before:content-[""] dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(14,165,233,0.10),rgba(37,99,235,0.08),rgba(255,255,255,0.04))] max-[900px]:hidden',
  studyIcon:
    'absolute right-2 top-1 grid h-[82px] w-[92px] place-items-center text-[var(--color-teal)]',
  studyCopy:
    'relative z-[1] mt-auto grid max-w-[150px] gap-1 [&_p]:m-0 [&_p]:line-clamp-3 [&_p]:text-[11px] [&_p]:leading-snug [&_p]:text-ink-soft [&_strong]:text-[13px] [&_strong]:font-extrabold [&_strong]:text-ink-strong',
};

/* ── Flyout panel (collapsed mode submenu) ─────────────────────── */
function FlyoutPanel({ group, role, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div className={sidebarUi.flyout} ref={panelRef}>
      <div className={sidebarUi.flyoutHead}>{group.label}</div>
      {group.children.map((child) => (
        <NavLink
          key={child.to}
          to={child.to}
          end={isExactNavPath(child.to)}
          className={({ isActive }) => cx(sidebarUi.flyoutItem, isActive && sidebarUi.flyoutItemActive)}
          onPointerDown={() => preloadRouteByPath(child.to, role)}
          onTouchStart={() => preloadRouteByPath(child.to, role)}
          onFocus={() => preloadRouteByPath(child.to, role)}
          onClick={onClose}
        >
          {child.label}
        </NavLink>
      ))}
    </div>
  );
}

/* ── Group nav item (expandable submenu) ───────────────────────── */
function GroupNavItem({ item, index, role, isCollapsed, isGroupOpen, onToggle, onClose }) {
  const location = useLocation();
  const IconComp = Icons[item.icon] || Icons.AI;
  const isActive = item.children.some((c) => location.pathname.startsWith(c.to));
  const [flyoutOpen, setFlyoutOpen] = useState(false);

  const itemRef = useRef(null);

  function handlePreloadGroup() {
    item.children?.forEach((child) => preloadRouteByPath(child.to, role));
    if (isCollapsed) setFlyoutOpen(true);
  }
  function handleMouseLeave(e) {
    if (isCollapsed) {
      if (itemRef.current?.contains(e.relatedTarget)) return;
      setFlyoutOpen(false);
    }
  }

  return (
    <div
      className={sidebarUi.group}
      style={{ '--li': index }}
      ref={itemRef}
      onMouseLeave={handleMouseLeave}
    >
      <button className={cx(
          'group',
          'lms-sidebar-link',
          sidebarUi.link,
          isActive && sidebarUi.linkActive,
          isCollapsed && sidebarUi.linkCollapsed
        )}
        type="button"
       
        onClick={() => {
          if (isCollapsed) {
            setFlyoutOpen((v) => !v);
          } else {
            onToggle(item.label);
          }
        }}
        onPointerDown={handlePreloadGroup}
        onTouchStart={handlePreloadGroup}
        onMouseEnter={handlePreloadGroup}
        onFocus={handlePreloadGroup}
        aria-expanded={isGroupOpen || flyoutOpen}
        aria-current={isActive ? 'page' : undefined}
      >
        <span className={cx('lms-sidebar-link-icon', sidebarUi.icon, isActive && sidebarUi.iconActive, isCollapsed && sidebarUi.iconCollapsed)}><IconComp /></span>
        <span className={cx('lms-sidebar-link-text', sidebarUi.label)}>{item.label}</span>
        <span className={cx('lms-sidebar-link-arrow', sidebarUi.arrow, isGroupOpen && !isCollapsed && sidebarUi.arrowOpen)} aria-hidden="true"><ChevronIcon /></span>
        <span className={sidebarUi.tooltip} aria-hidden="true">{item.label}</span>
      </button>

      {/* Expanded mode: inline accordion */}
      {!isCollapsed && isGroupOpen && (
        <div className={sidebarUi.submenu}>
          {item.children.map((child) => (
            <NavLink
              key={child.to}
              to={child.to}
              end={isExactNavPath(child.to)}
              className={({ isActive: a }) => cx(sidebarUi.submenuItem, a && sidebarUi.submenuItemActive)}
              onPointerDown={() => preloadRouteByPath(child.to, role)}
              onTouchStart={() => preloadRouteByPath(child.to, role)}
              onMouseEnter={() => preloadRouteByPath(child.to, role)}
              onFocus={() => preloadRouteByPath(child.to, role)}
              onClick={onClose}
            >
              <span className={sidebarUi.submenuDot} aria-hidden="true" />
              <span>{child.label}</span>
            </NavLink>
          ))}
        </div>
      )}

      {/* Collapsed mode: flyout panel */}
      {isCollapsed && flyoutOpen && (
        <FlyoutPanel group={item} role={role} onClose={() => setFlyoutOpen(false)} />
      )}
    </div>
  );
}

/* ── Main sidebar ──────────────────────────────────────────────── */
export function AppSidebar({
  isOpen = false,
  isCollapsed = false,
  isAnimating = false,
  isOverlayNav = false,
  isExamFocusMode = false,
  onClose = () => {},
  onSearchOpen: _onSearchOpen = () => {},
}) {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const isAdminConsole = isStaffUser(user);
  const links = prefixLinks(filterLinksByAccess(isAdminConsole ? adminLinks : studentLinks, user), user?.role);
  const isStudent = user?.role === 'student';
  const studentName = user?.fullName || 'Student';

  const [openGroups, setOpenGroups] = useState(() => {
    return links
      .filter((l) => l.group && l.children?.some((c) => location.pathname.startsWith(c.to)))
      .map((l) => l.label);
  });

  function toggleGroup(label) {
    setOpenGroups((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  }

  const sidebar = (
    <aside
      className={cx(
        'lms-sidebar',
        isAdminConsole && 'lms-sidebar--admin-model',
        isStudent && 'lms-sidebar--student-model',
        sidebarUi.shell,
        sidebarUi.shellLight,
        isOpen && sidebarUi.open,
        isOpen && 'is-open',
        isCollapsed && sidebarUi.collapsed,
        isCollapsed && 'is-collapsed',
        isAnimating && 'is-animating',
        isOverlayNav && 'is-overlay-nav',
        isExamFocusMode && 'exam-focus',
        isCollapsed && 'min-[901px]:overflow-visible group/sidebar is-collapsed',
      )}
    >
      {/* ── Logo row ──────────────────────────────────────────────── */}
      <div className={cx('lms-sidebar-brand', sidebarUi.logoRow, isCollapsed && sidebarUi.logoRowCollapsed)}>
        <XyndromeLogoMark
          className={cx('lms-sidebar-brand-mark', sidebarUi.brandIcon, isCollapsed && sidebarUi.brandIconCollapsed)}
          size={isCollapsed ? 40 : 44}
          logoVariant="auto"
        />

        <div className={cx('lms-sidebar-wordmark', sidebarUi.wordmark)}>
          <span className={cx('lms-sidebar-brand-name', sidebarUi.wordmarkName)}>
            <span className="sr-only">xyndrome</span>
            <span aria-hidden="true">xyndrome</span>
          </span>
          <span className={cx('lms-sidebar-brand-sub', sidebarUi.wordmarkRole)}>
            {isAdminConsole ? 'Admin Console' : 'Student Portal'}
          </span>
        </div>

        <button className={sidebarUi.mobileClose}
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1.5 1.5L12.5 12.5M12.5 1.5L1.5 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </button>

      </div>


      {/* ── Nav ───────────────────────────────────────────────────── */}
      <nav
        className={cx('lms-sidebar-nav', sidebarUi.nav, isCollapsed && sidebarUi.navCollapsed)}
        aria-label={isAdminConsole ? 'Admin navigation' : 'Student navigation'}
      >
        {links.map((item, i) => {
          if (item.section) {
            return (
              // 10.76: shrink-0. The label has overflow:hidden, so in the
              // flex column a short window squashed it to ~1.5px and the
              // "Study" / "Account" headings vanished. Now the nav scrolls.
              <p
                key={item.section}
                className={cx('lms-sidebar-section-label', sidebarUi.navLabel, 'mt-4 shrink-0', isCollapsed && 'min-[901px]:hidden')}
              >
                {item.section}
              </p>
            );
          }

          if (item.group) {
            return (
              <GroupNavItem
                key={item.label}
                item={item}
                index={i}
                role={user?.role}
                isCollapsed={isCollapsed}
                isGroupOpen={openGroups.includes(item.label)}
                onToggle={toggleGroup}
                onClose={onClose}
              />
            );
          }

          const IconComp = Icons[item.icon] || Icons.Dashboard;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={isExactNavPath(item.to)}
              style={{ '--li': i }}
              className={({ isActive }) => cx(
                'group',
                'lms-sidebar-link',
                sidebarUi.link,
                isActive && sidebarUi.linkActive,
                isCollapsed && sidebarUi.linkCollapsed
              )}
              onPointerDown={() => preloadRouteByPath(item.to, user?.role)}
              onTouchStart={() => preloadRouteByPath(item.to, user?.role)}
              onMouseEnter={() => preloadRouteByPath(item.to, user?.role)}
              onFocus={() => preloadRouteByPath(item.to, user?.role)}
              onClick={onClose}
            >
              {({ isActive }) => (
                <>
                  <span className={cx('lms-sidebar-link-icon', sidebarUi.icon, isActive && sidebarUi.iconActive, isCollapsed && sidebarUi.iconCollapsed)}><IconComp /></span>
                  <span className={cx('lms-sidebar-link-text', sidebarUi.label)}>{item.label}</span>
                  <span className={sidebarUi.tooltip} aria-hidden="true">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {isStudent && (
        <div className="lms-sidebar-student-footer">
          {/* 10.136: the same picture as the top bar (owner: "JL — add the
              avatar in the nav bar"), not two initials on a gradient. */}
          <div className="lms-sidebar-student-avatar" aria-hidden="true">
            <ProfileAvatar user={user} size="lg" className="!size-9 !rounded-full !border-0 !shadow-none !ring-0" />
          </div>
          <div className="lms-sidebar-student-copy">
            <strong>{studentName}</strong>
            <span>Medical Student</span>
          </div>
        </div>
      )}

    </aside>
  );

  if (typeof document === 'undefined') {
    return sidebar;
  }

  return createPortal(sidebar, document.body);
}

/* ── Mobile bottom navigation bar (students only, ≤900px) ──────── */
const mobileNavItems = [
  { to: '/courses',   label: 'Courses',   icon: 'Courses' },
  {
    to: '/quizzes',
    label: 'Q-Bank',
    icon: 'Quizzes',
    // Exams have no bottom tab of their own — they're reached from the Q-Bank
    // tab via the in-page Q-Bank ⇄ Exams switch, so keep this tab active on both.
    matchPaths: ['/quizzes', '/exams'],
    preloadPaths: ['/quizzes', '/exams'],
  },
  { to: '/dashboard', label: 'Study Hub', icon: 'Dashboard' },
  {
    to: '/study',
    label: 'Study',
    icon: 'AiNotes',
    matchPaths: ['/study', '/planner', '/flashcards', '/bookmarks', '/lessons', '/ai-notes', '/ecg', '/drugs', '/auscultation'],
    preloadPaths: ['/study', '/planner', '/flashcards', '/bookmarks', '/lessons'],
  },
  { to: '/results',   label: 'Results',   icon: 'Results' },
];

const mobileNavPrimaryPaths = new Set(mobileNavItems.map((item) => item.to));
mobileNavPrimaryPaths.delete('/dashboard');
const MOBILE_TOP_NAV_EXIT_MS = 190;

function withRolePrefix(path, role) {
  if (!path || path.startsWith('/admin') || path.startsWith('/app')) return path;
  if (path.startsWith('/ai/')) return path;
  return `${roleRouteMode(role) === 'admin' ? '/admin' : '/app'}${path}`;
}

function canAccessNavItem(item, user) {
  const requiredPermissions = item.requiredPermissions || [];
  return requiredPermissions.length === 0 || userHasPermissions(user, requiredPermissions);
}

function filterLinksByAccess(items, user) {
  return items
    .map((item) => {
      if (item.children) {
        const children = item.children.filter((child) => canAccessNavItem(child, user));
        return {
          ...item,
          children,
        };
      }

      return item;
    })
    .filter((item) => {
      if (!canAccessNavItem(item, user)) return false;
      if (item.children) return item.children.length > 0;
      return true;
    })
    // A category heading with nothing under it (every link in it is off-limits for
    // this user) would just be an empty label, so drop it.
    .filter((item, index, list) => {
      if (!item.section) return true;
      const next = list[index + 1];
      return Boolean(next) && !next.section;
    });
}

function prefixLinks(items, role) {
  return items.map((item) => {
    const prefixPath = (path) => withRolePrefix(path, role);

    if (item.children) {
      return {
        ...item,
        children: item.children.map((child) => ({
          ...child,
          to: prefixPath(child.to),
        })),
      };
    }

    return {
      ...item,
      to: prefixPath(item.to),
      matchPaths: item.matchPaths?.map(prefixPath),
      preloadPaths: item.preloadPaths?.map(prefixPath),
    };
  });
}

function isNavItemActive(item, pathname) {
  const paths = item.matchPaths?.length ? item.matchPaths : [item.to];
  return paths.some((path) => pathMatchesNavPath(pathname, path));
}

export function MobileTopNav({ isOpen = false, isExamFocusMode = false, onClose = () => {} }) {
  const user = useAuthStore((state) => state.user);
  const [shouldRender, setShouldRender] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [geometry, setGeometry] = useState(null);
  const isVisible = Boolean(isOpen && !isExamFocusMode && user);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      setIsClosing(false);
      return undefined;
    }

    if (!shouldRender) return undefined;

    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
      setIsClosing(false);
    }, MOBILE_TOP_NAV_EXIT_MS);

    return () => window.clearTimeout(timer);
  }, [isVisible, shouldRender]);

  useLayoutEffect(() => {
    if (!shouldRender || typeof window === 'undefined' || typeof document === 'undefined') return undefined;

    function syncGeometry() {
      const trigger = document.querySelector('.app-shell .lms-topbar-menu-button, .study-hub-topbar .lms-topbar-menu-button');
      if (!trigger) return;

      const triggerRect = trigger.getBoundingClientRect();
      const shell = trigger.closest('.study-hub-shell, .management-layout, .lms-route-page, .student-app-shell, .admin-app-shell');
      const shellRect = shell?.getBoundingClientRect();
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 390;
      const viewportPadding = viewportWidth <= 380 ? 9 : 12;
      const left = Math.max(viewportPadding, Math.round(triggerRect.left));
      const maxWidth = Math.max(triggerRect.width, viewportWidth - left - viewportPadding);
      const shellWidth = shellRect?.width ? Math.round(shellRect.width) : maxWidth;
      const menuWidth = Math.min(shellWidth, maxWidth, Math.max(230, Math.round(viewportWidth * 0.64)));
      const styles = window.getComputedStyle(trigger);
      const radius = parseFloat(styles.borderTopLeftRadius) || 14;

      setGeometry({
        left,
        top: Math.max(0, Math.round(triggerRect.top)),
        width: menuWidth,
        size: Math.round(Math.max(triggerRect.width, triggerRect.height)),
        radius: Math.round(radius),
      });
    }

    syncGeometry();
    window.addEventListener('resize', syncGeometry);
    window.addEventListener('orientationchange', syncGeometry);

    return () => {
      window.removeEventListener('resize', syncGeometry);
      window.removeEventListener('orientationchange', syncGeometry);
    };
  }, [shouldRender]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;

    function handleEscape(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!shouldRender || !user) return null;

  const role = user.role;
  const isAdminConsole = isStaffUser(user);
  const sourceLinks = isAdminConsole ? adminLinks : studentLinks;
  const accessibleLinks = filterLinksByAccess(sourceLinks, user);
  const menuLinks =
    role === 'student'
      ? accessibleLinks.filter((item) => item.group || !mobileNavPrimaryPaths.has(item.to))
      : accessibleLinks;
  const items = prefixLinks(menuLinks, role);
  const isStudentMenu = role === 'student';
  const title = isAdminConsole ? 'Admin Console' : 'Student Portal';
  const geometryStyle = geometry
    ? {
        '--mobile-top-nav-left': `${geometry.left}px`,
        '--mobile-top-nav-top': `${geometry.top}px`,
        '--mobile-top-nav-width': `${geometry.width}px`,
        '--mobile-top-nav-trigger-size': `${geometry.size}px`,
        '--mobile-top-nav-trigger-radius': `${geometry.radius}px`,
      }
    : undefined;

  const panel = (
    <div
      className={cx('lms-mobile-top-nav-layer', isClosing && 'is-closing')}
      style={geometryStyle}
    >
      <section
        className={cx('lms-mobile-top-nav', isStudentMenu && 'lms-mobile-top-nav--plain')}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        {!isStudentMenu && (
          <header className="lms-mobile-top-nav__head">
            <XyndromeLogoMark className="lms-mobile-top-nav__mark" size={38} logoVariant="auto" />

            <div className="lms-mobile-top-nav__brand">
              <strong>
                <span className="sr-only">xyndrome</span>
                <span aria-hidden="true">xyndrome</span>
              </strong>
              <span>{title}</span>
            </div>

            <button
              type="button"
              className="lms-mobile-top-nav__close"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </header>
        )}

        {isStudentMenu && (
          <button
            type="button"
            className="lms-mobile-top-nav__plain-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        )}

        <nav className="lms-mobile-top-nav__list">
          {items.map((item) => {
            if (item.section) {
              return (
                <span className="lms-mobile-top-nav__group-label" key={item.section}>
                  {item.section}
                </span>
              );
            }

            if (item.group) {
              const ParentIcon = Icons[item.icon] || Icons.AI;
              return (
                <div className="lms-mobile-top-nav__group" key={item.label}>
                  <span className="lms-mobile-top-nav__group-label">
                    <ParentIcon />
                    {item.label}
                  </span>
                  {item.children.map((child) => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      end={isExactNavPath(child.to)}
                      onPointerDown={() => preloadRouteByPath(child.to, role)}
                      onTouchStart={() => preloadRouteByPath(child.to, role)}
                      onFocus={() => preloadRouteByPath(child.to, role)}
                      onClick={onClose}
                      className={({ isActive }) => cx('lms-mobile-top-nav__item is-child', isActive && 'is-active')}
                    >
                      <span className="lms-mobile-top-nav__child-dot" aria-hidden="true" />
                      <span>{child.label}</span>
                    </NavLink>
                  ))}
                </div>
              );
            }

            const IconComp = Icons[item.icon] || Icons.Dashboard;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={isExactNavPath(item.to)}
                onPointerDown={() => preloadRouteByPath(item.to, role)}
                onTouchStart={() => preloadRouteByPath(item.to, role)}
                onFocus={() => preloadRouteByPath(item.to, role)}
                onClick={onClose}
                className={({ isActive }) => cx('lms-mobile-top-nav__item', isActive && 'is-active')}
              >
                <span className="lms-mobile-top-nav__icon" aria-hidden="true">
                  <IconComp />
                </span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </section>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(panel, document.body);
}

export function MobileBottomNav({ isExamFocusMode = false, onNavigate = () => {} }) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (user?.role !== 'student' || isExamFocusMode) return null;

  const items = prefixLinks(mobileNavItems, user?.role);

  // Compute active tab index for the iOS 18 floating pill
  const activeIndex = items.findIndex((item) => isNavItemActive(item, location.pathname));
  const hasActiveTab = activeIndex >= 0;
  const pillIndex = hasActiveTab ? activeIndex : 0;

  const nav = (
    <nav
      className="lms-mobile-bottom-nav lms-mobile-bottom-nav--student fixed inset-x-0 bottom-0 z-[9999] isolate pointer-events-none min-[901px]:hidden"
      aria-label="Mobile navigation"
    >
      <div
        className={cx('lms-mobile-bottom-nav__inner pointer-events-auto', !hasActiveTab && 'has-no-active-tab')}
        style={{ '--pill-index': pillIndex }}
      >
        {/* iOS 18-style floating pill — slides behind the active tab */}
        <span className="lms-mobile-bottom-nav__pill" aria-hidden="true" />
        {items.map((item, idx) => {
          const IconComp = Icons[item.icon] || Icons.Mission;
          const isItemActive = isNavItemActive(item, location.pathname);
          const preloadPaths = item.preloadPaths?.length ? item.preloadPaths : [item.to];
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={isExactNavPath(item.to)}
              onPointerDown={() => preloadPaths.forEach((path) => preloadRouteByPath(path, user?.role))}
              onTouchStart={() => preloadPaths.forEach((path) => preloadRouteByPath(path, user?.role))}
              onClick={(e) => {
                // Set slide direction before navigation so the keyframe picks it up
                const dir = idx >= pillIndex ? '1' : '-1';
                document.documentElement.style.setProperty('--lms-slide-dir', dir);
                // NAT-017: subtle selection tick on tab change, matching iOS tab bars.
                // Only fire when moving to a different tab so re-tapping is silent.
                if (!isItemActive) nativeSelection();
                onNavigate(e);
              }}
              aria-label={item.label}
              aria-current={isItemActive ? 'page' : undefined}
              className={({ isActive }) => cx('lms-mobile-bottom-nav__tab', (isActive || isItemActive) && 'is-active')}
            >
              {() => (
                <>
                  <span className="lms-mobile-bottom-nav__icon">
                    <IconComp />
                  </span>
                  <span className="lms-mobile-bottom-nav__label">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(nav, document.body);
}
