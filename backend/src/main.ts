import { isMobileAppClient } from './common/utils/mobile-client.util';
import { requestContextMiddleware } from './common/auth/subscription-scope';
import { RideAlongInterceptor } from './common/interceptors/ride-along.interceptor';
import type { Pool } from 'mysql2/promise';
import { DATABASE_CONNECTION } from './database/database.tokens';
import { bumpContentVersion, isCatalogueWrite, watchContentVersion } from './common/utils/content-version';
import { queryTraceEnabled, queryTraceMiddleware } from './common/dev/query-trace';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { gzipSync } from 'zlib';
const express = require('express') as any;
const { json, urlencoded } = express;
const path = require('path');
import { AppModule } from './app.module';
import { DatabaseExceptionFilter, isDatabaseUnavailableError } from './common/filters/database-exception.filter';
import { DeadlockRetryInterceptor } from './common/interceptors/deadlock-retry.interceptor';
import { clearAdminReadCache, isContentWrite } from './common/utils/admin-read-cache';
import { AuthService } from './modules/auth/auth.service';
import { recordApiRequestMetric } from './performance-metrics';
import { isValidMediaSignature, uploadResource } from './common/utils/signed-media.util';

const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
const contentRateLimitBuckets = new Map<string, { count: number; resetAt: number; warnedAt: number }>();
const contentDeviceBuckets = new Map<string, { resetAt: number; ips: Set<string>; agents: Set<string> }>();
const SECURITY_BUCKET_PRUNE_INTERVAL_MS = 60_000;
let lastSecurityBucketPruneAt = 0;
const AUDITABLE_PATH_PATTERNS = [
  /^\/api\/auth\/login$/,
  /^\/api\/auth\/forgot-password$/,
  /^\/api\/auth\/reset-password$/,
  /^\/api\/questions\/import/,
  /^\/api\/ai/,
  /^\/api\/admin(?:\/|$)/,
  /^\/api\/student\/(?:lessons|ai-notes|quiz-attempts|quizzes|results|boot)(?:\/|$)/,
  /^\/api\/lessons\/(?:canvas\/student|[0-9]+\/(?:note|flashcards))(?:\/|$)/,
];

function extractCookieValue(cookieHeader: string | undefined, name: string) {
  return String(cookieHeader || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1) || '';
}

function isUnsafeMethod(method: string) {
  return !['GET', 'HEAD', 'OPTIONS'].includes(String(method || 'GET').toUpperCase());
}

function hasSessionCookie(cookieHeader: string | undefined) {
  return Boolean(extractCookieValue(cookieHeader, 'lms_session'));
}

function isLocalOrigin(origin: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function isPrivateLanOrigin(origin: string) {
  return /^https?:\/\/(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/i.test(origin);
}

const CAPACITOR_NATIVE_ORIGINS = new Set([
  'capacitor://localhost',
  'ionic://localhost',
  'https://localhost',
]);

function isCapacitorOrigin(origin: string) {
  return CAPACITOR_NATIVE_ORIGINS.has(String(origin || '').toLowerCase());
}

function splitUrlList(value: string | undefined) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toOrigin(value: string | undefined) {
  const clean = String(value || '').trim();
  if (!clean) return '';
  if (['null', 'undefined'].includes(clean.toLowerCase())) return '';

  try {
    return new URL(clean).origin;
  } catch {
    return '';
  }
}

function cspJoin(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).join(' ');
}

function getConfiguredFrontendOrigins(configService: ConfigService) {
  return Array.from(new Set([
    configService.get<string>('frontendUrl'),
    configService.get<string>('FRONTEND_URL'),
    configService.get<string>('APP_PUBLIC_URL'),
    ...splitUrlList(configService.get<string>('FRONTEND_URLS')),
  ].map(toOrigin).filter(Boolean)));
}

function isPublicOrigin(origin: string) {
  return Boolean(origin) && !isLocalOrigin(origin) && !isPrivateLanOrigin(origin) && !isCapacitorOrigin(origin);
}

function isProductionLikeRuntime(nodeEnv: string, frontendOrigins: string[], apiOrigin: string) {
  if (nodeEnv === 'production') return true;
  return [...frontendOrigins, apiOrigin].some((origin) =>
    origin.startsWith('https://') && isPublicOrigin(origin)
  );
}

function isTruthyEnv(value: string | undefined) {
  return ['true', '1', 'yes', 'on'].includes(String(value || '').trim().toLowerCase());
}

function isFalsyEnv(value: string | undefined) {
  return ['false', '0', 'no', 'off'].includes(String(value || '').trim().toLowerCase());
}

function shouldAllowLanOrigins(configService: ConfigService, nodeEnv: string, productionLikeRuntime: boolean) {
  const setting = configService.get<string>('ALLOW_LAN_ORIGINS');
  if (isTruthyEnv(setting)) return !productionLikeRuntime;
  if (isFalsyEnv(setting)) return false;
  return !productionLikeRuntime && nodeEnv !== 'production';
}

function buildContentSecurityPolicy(frontendOrigins: string[], apiOrigin: string, allowLanOrigins: boolean) {
  const runtimeOrigins = Array.from(new Set([...frontendOrigins, apiOrigin].filter(Boolean)));
  const nativeSources = Array.from(CAPACITOR_NATIVE_ORIGINS);
  const localDevSources = allowLanOrigins
    ? ['http:', 'http://localhost:*', 'http://127.0.0.1:*']
    : [];

  return [
    "default-src 'none'",
    `connect-src ${cspJoin(["'self'", ...runtimeOrigins, ...localDevSources, ...nativeSources])}`,
    `script-src ${cspJoin(["'self'", ...nativeSources])}`,
    `frame-src ${cspJoin(["'self'", ...nativeSources])}`,
    `img-src ${cspJoin(["'self'", 'data:', 'blob:', ...runtimeOrigins, ...localDevSources])}`,
    `style-src ${cspJoin(["'self'", "'unsafe-inline'", ...nativeSources])}`,
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

function assertProductionConfig(configService: ConfigService, frontendOrigins: string[], allowLanOrigins: boolean, productionLikeRuntime: boolean) {
  const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
  if (!productionLikeRuntime) return;

  const failures: string[] = [];
  const hasPublicFrontendOrigin = frontendOrigins.some((origin) =>
    !isLocalOrigin(origin) && !isPrivateLanOrigin(origin)
  );
  const settingsEncryptionKey = String(configService.get<string>('SETTINGS_ENCRYPTION_KEY') || '').trim();
  const dbPassword = String(configService.get<string>('database.password') || '').trim();

  if (!hasPublicFrontendOrigin) {
    failures.push('Set FRONTEND_URL or FRONTEND_URLS to the live HTTPS frontend origin before production startup.');
  }

  if (allowLanOrigins) {
    failures.push('ALLOW_LAN_ORIGINS must be false in production.');
  }

  if (settingsEncryptionKey.length < 32 || /^change-this/i.test(settingsEncryptionKey)) {
    failures.push('SETTINGS_ENCRYPTION_KEY must be a long random production secret.');
  }

  if (!dbPassword) {
    failures.push('DB_PASSWORD must be set for the production database user.');
  }

  if (failures.length) {
    throw new Error(`Production configuration is not safe to start:\n- ${failures.join('\n- ')}`);
  }
}

function isAllowedOrigin(origin: string, configuredFrontendOrigins: string[], allowLanOrigins: boolean) {
  return configuredFrontendOrigins.includes(origin) ||
    isCapacitorOrigin(origin) ||
    (allowLanOrigins && (isLocalOrigin(origin) || isPrivateLanOrigin(origin)));
}

function isAuditablePath(path: string) {
  return AUDITABLE_PATH_PATTERNS.some((pattern) => pattern.test(path));
}

function isStudentContentPath(path: string) {
  return /^\/api\/(?:student\/)?(?:lessons(?:\/student|\/canvas\/student|\/[0-9]+\/(?:note|flashcards))?|ai-notes(?:\/student)?|quiz-attempts|courses\/student|dashboard\/student\/activity)(?:\/|$)/.test(path) ||
    /^\/api\/student\/(?:lessons|ai-notes|quiz-attempts|quizzes|results|courses|boot)(?:\/|$)/.test(path);
}

function normalizeRateLimitPath(path: string) {
  return path
    .replace(/\?.*$/, '')
    .replace(/\/\d+(?=\/|$)/g, '/:id');
}

function extractRouteItemId(path: string) {
  const match = path.match(/\/(\d+)(?:\/|$)/);
  return match ? Number(match[1]) : null;
}

function getRequestIp(req: any) {
  return String(req.ip || req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

function pruneExpiringBucketMap<T extends { resetAt: number }>(map: Map<string, T>, now: number) {
  for (const [key, bucket] of map) {
    if (bucket.resetAt <= now) {
      map.delete(key);
    }
  }
}

function pruneSecurityBuckets(now = Date.now()) {
  if (now - lastSecurityBucketPruneAt < SECURITY_BUCKET_PRUNE_INTERVAL_MS) {
    return;
  }

  lastSecurityBucketPruneAt = now;
  pruneExpiringBucketMap(rateLimitBuckets, now);
  pruneExpiringBucketMap(contentRateLimitBuckets, now);
  pruneExpiringBucketMap(contentDeviceBuckets, now);
}

function stableRequestActor(value: string) {
  const clean = String(value || '').trim();
  if (!clean) return '';
  return createHash('sha256').update(clean).digest('hex').slice(0, 16);
}

/// A generation's progress endpoint. Polled for minutes by design, so it gets
/// its own allowance rather than the ordinary content budget.
function isGenerationStatusPath(path: string) {
  return /^\/api\/lessons\/canvas\/generate\/status\//.test(
    normalizeRateLimitPath(path.replace(/\?.*$/, '')),
  );
}

function getAuthRateLimitPolicy(path: string) {
  const normalizedPath = normalizeRateLimitPath(path.replace(/\?.*$/, ''));
  if (normalizedPath === '/api/auth/login' || normalizedPath === '/api/auth/google') {
    return { windowMs: 15 * 60_000, maxRequests: 8 };
  }
  if (normalizedPath === '/api/auth/forgot-password') {
    return { windowMs: 60 * 60_000, maxRequests: 5 };
  }
  if (normalizedPath === '/api/auth/reset-password') {
    return { windowMs: 15 * 60_000, maxRequests: 10 };
  }
  // A generation's progress is polled for minutes on end by design; it is a
  // tiny read of one row, and counting it against the ordinary content budget
  // is what let a long lesson exhaust the allowance and fail with "Too many
  // content requests" partway through writing itself.
  if (/^\/api\/lessons\/canvas\/generate\/status\//.test(normalizedPath)) {
    return { windowMs: 60_000, maxRequests: 300 };
  }
  return { windowMs: 60_000, maxRequests: 20 };
}

function getConfigNumber(configService: ConfigService, key: string, fallback: number) {
  const value = Number(configService.get<string>(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function updateContentDeviceAudit(userId: string, ip: string, userAgent: string) {
  const now = Date.now();
  const windowMs = 15 * 60_000;
  const existing = contentDeviceBuckets.get(userId);
  const bucket = !existing || existing.resetAt <= now
    ? { resetAt: now + windowMs, ips: new Set<string>(), agents: new Set<string>() }
    : existing;

  bucket.ips.add(ip);
  if (userAgent) bucket.agents.add(userAgent.slice(0, 120));
  contentDeviceBuckets.set(userId, bucket);

  if (bucket.ips.size > 3 || bucket.agents.size > 5) {
    console.warn(JSON.stringify({
      event: 'content_multi_device_warning',
      userId,
      ipCount: bucket.ips.size,
      userAgentCount: bucket.agents.size,
    }));
  }
}

function rewriteApiBoundary(path: string, method: string) {
  const suffix = path.replace(/^\/api\/(?:admin|student)\/?/, '');
  const parts = suffix.split('/').filter(Boolean);
  const [resource, ...rest] = parts;
  const restPath = rest.length ? `/${rest.join('/')}` : '';

  if (path === '/api/admin' || path === '/api/admin/') return '/api/dashboard/admin';
  if (path === '/api/student' || path === '/api/student/') return '/api/dashboard/student';

  if (path.startsWith('/api/admin/')) {
    if (resource === 'dashboard') return `/api/dashboard/admin${restPath}`;
    if (resource === 'ai-notes') {
      if (rest[0] === 'generate') {
        // /admin/ai-notes/generate -> /api/lessons/canvas/generate (unchanged)
        // /admin/ai-notes/generate/start|status/:id -> same path, sub-path kept
        const sub = rest.length > 1 ? `/${rest.slice(1).join('/')}` : '';
        return `/api/lessons/canvas/generate${sub}`;
      }
      if (rest[0] === 'hierarchy') return `/api/lessons/canvas${restPath}`;
      // /admin/ai-notes/source/preview -> /api/lessons/canvas/source/preview
      if (rest[0] === 'source') return `/api/lessons/canvas${restPath}`;
      // /admin/ai-notes/:id/section/regenerate -> /api/lessons/canvas/:id/section/regenerate
      if (rest[1] === 'section') return `/api/lessons/canvas${restPath}`;
      return `/api/lessons/canvas/admin${restPath}`;
    }
    if (resource === 'announcements') return `/api/announcements/admin${restPath}`;
    if (resource === 'reports') return `/api/reports/admin${restPath}`;
    if (resource === 'question-reports') return `/api/question-reports/admin${restPath}`;
    if (resource === 'push') return `/api/push/admin${restPath}`;
    if (resource === 'subscriptions') {
      if (rest[0] === 'assign') return '/api/subscriptions/assign';
      if (rest[0] === 'requests' && rest[2] === 'resolve') return `/api/subscriptions/requests/${rest[1]}/resolve`;
      if (rest[0] && ['extend', 'renew', 'cancel', 'payment'].includes(rest[1] || '')) {
        return `/api/subscriptions/${rest[0]}/${rest[1]}`;
      }
      return `/api/subscriptions/admin${restPath}`;
    }
    if (resource === 'plans') {
      return method === 'GET' && !rest.length ? '/api/plans/admin' : `/api/plans${restPath}`;
    }
    if (resource === 'lessons') {
      return method === 'GET' && !rest.length ? '/api/lessons/admin' : `/api/lessons${restPath}`;
    }
    if (resource === 'drugs') return `/api/admin/drugs${restPath}`;
    if (resource === 'ecg') return `/api/admin/ecg${restPath}`;
    if (resource === 'auscultation') return `/api/admin/auscultation${restPath}`;
    if (resource === 'osce') return `/api/admin/osce${restPath}`;
    if (resource && ['courses', 'topics', 'subtopics', 'questions', 'quizzes', 'users', 'settings', 'papers', 'theory-recap', 'ai'].includes(resource)) {
      return `/api/${resource}${restPath}`;
    }
  }

  if (path.startsWith('/api/student/')) {
    if (resource === 'dashboard') {
      if (rest[0] === 'activity') return '/api/dashboard/student/activity';
      if (rest[0] === 'sync') return '/api/dashboard/student/sync'; // 10.28: practices after 12 h
      // Study Hub in two parts (design A): the top, and the lower cards.
      if (rest[0] === 'top') return '/api/dashboard/student/top';
      if (rest[0] === 'more') return '/api/dashboard/student/more';
      if (rest[0] === 'question') return '/api/dashboard/student/question'; // 10.31
      return '/api/dashboard/student';
    }
    if (resource === 'boot') return '/api/boot/student';
    // Shared catalogue + the student's own progress (OPTIMIZE 10 step 5).
    if (resource === 'catalogue') {
      if (rest[0] === 'index') return '/api/catalogue/student/index';
      if (rest[0] === 'parts') return '/api/catalogue/student/parts';
      return '/api/catalogue/student';
    }
    if (resource === 'progress') return '/api/catalogue/student/progress';
    if (resource === 'courses') {
      if (rest[0] === 'lessons' && rest[2] === 'progress') return `/api/courses/student/lessons/${rest[1]}/progress`;
      return `/api/courses/student${restPath}`;
    }
    if (resource === 'lessons') return `/api/lessons/student${restPath}`;
    if (resource === 'ai-notes') {
      if (rest[0] === 'lesson' && rest[1]) return `/api/lessons/${rest[1]}/note`;
      if (rest[1] === 'flashcards') return `/api/lessons/${rest[0]}/flashcards`;
      if (rest[0] && !rest[1]) return `/api/lessons/${rest[0]}/note`;
      return '/api/lessons/canvas/student/notes';
    }
    if (resource === 'quizzes') {
      return rest.length ? `/api/quiz-attempts/quiz/${rest[0]}` : '/api/quiz-attempts/quizzes';
    }
    if (resource === 'quiz-attempts') return `/api/quiz-attempts${restPath}`;
    if (resource === 'results') {
      return `/api/results${restPath}`;
    }
    if (resource === 'subscriptions') {
      if (!rest.length) return '/api/subscriptions/me';
      if (rest[0] === 'request') return '/api/subscriptions/request';
      if (rest[0] === 'payhere' && rest[1] === 'initiate') return '/api/subscriptions/payhere/initiate';
      if (rest[0] === 'manual-payment' && rest[1] === 'request') return '/api/subscriptions/manual-payment/request';
      return `/api/subscriptions${restPath}`;
    }
    if (resource === 'flashcards') return `/api/flashcards${restPath}`;
    if (resource === 'drugs') return `/api/drugs${restPath}`;
    if (resource === 'ecg') return `/api/ecg${restPath}`;
    if (resource === 'auscultation') return `/api/auscultation${restPath}`;
    if (resource === 'notifications') return `/api/notifications${restPath}`;
    if (resource === 'planner') return `/api/study-planner${restPath}`;
    if (resource === 'question-reports') return `/api/question-reports${restPath}`;
    if (resource === 'push') return `/api/push${restPath}`;
    if (resource === 'theory-recap') return `/api/theory-recap${restPath}`;
  }

  return '';
}

function rewriteRequestUrl(req: any, targetPath: string) {
  const originalUrl = String(req.url || '');
  const queryIndex = originalUrl.indexOf('?');
  const query = queryIndex >= 0 ? originalUrl.slice(queryIndex) : '';
  req.url = `${targetPath}${query}`;
}

function restoreApiPrefixForMountedApp(req: any, _res: any, next: any) {
  const path = String(req.path || req.url || '');
  if (path === '/' || path.startsWith('/api') || path.startsWith('/uploads')) {
    next();
    return;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  rewriteRequestUrl(req, `/api${normalizedPath}`);
  next();
}

/**
 * Which proxies in front of the app may tell it the real client address.
 *
 * Without this, Express reports the PROXY's address as `req.ip` for every
 * request, so every per-IP limit (login, password reset, content) counted all
 * visitors as one: 8 login attempts by anyone blocked everyone. Trusting the
 * forwarded header from a direct peer is what makes `req.ip` the client.
 *
 * `loopback` (the default) trusts `X-Forwarded-For` only when the connection
 * itself comes from this machine, which is how the web server reaches the app;
 * a visitor connecting straight to the app cannot spoof it. Set TRUST_PROXY to a
 * hop count (e.g. `1`) or an address list when the proxy is on another host, or
 * to `false` to switch it off.
 */
export function resolveTrustProxy(raw: string | undefined): boolean | number | string {
  const value = String(raw ?? '').trim();
  if (!value) return 'loopback';
  if (/^(false|off|0|no)$/i.test(value)) return false;
  if (/^\d+$/.test(value)) return Number(value);
  return value;
}

export async function configureApp(app: INestApplication) {
  // One small context per request (signed-token subscription scopes).
  app.use(requestContextMiddleware);
  // Dev load monitor only (DEV_QUERY_TRACE=1, never in production).
  if (queryTraceEnabled) app.use(queryTraceMiddleware);
  const contentDb = app.get<Pool>(DATABASE_CONNECTION);
  // Pick up catalogue changes saved by another process or by SQL (2026-11-18).
  watchContentVersion(contentDb);
  const configService = app.get(ConfigService);
  const authService = app.get(AuthService);
  (app.getHttpAdapter().getInstance() as any).set(
    'trust proxy',
    resolveTrustProxy(configService.get<string>('TRUST_PROXY')),
  );
  const bodyLimit = configService.get<string>('bodyLimit') || configService.get<string>('BODY_LIMIT') || '8mb';
  const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
  const enableAccessLogs = nodeEnv !== 'production' || configService.get<string>('ENABLE_ACCESS_LOGS') === 'true';
  const enableSecurityAccessLogs = enableAccessLogs || configService.get<string>('ENABLE_SECURITY_ACCESS_LOGS') === 'true';
  const enableContentAccessLogs = enableAccessLogs || configService.get<string>('ENABLE_CONTENT_ACCESS_LOGS') === 'true';
  const configuredFrontendOrigins = getConfiguredFrontendOrigins(configService);
  const configuredApiOrigin = toOrigin(configService.get<string>('API_PUBLIC_URL')) || toOrigin(configService.get<string>('APP_PUBLIC_URL'));
  const productionLikeRuntime = isProductionLikeRuntime(nodeEnv, configuredFrontendOrigins, configuredApiOrigin);
  const allowLanOrigins = shouldAllowLanOrigins(configService, nodeEnv, productionLikeRuntime);
  assertProductionConfig(configService, configuredFrontendOrigins, allowLanOrigins, productionLikeRuntime);
  const uploadsRoot = path.join(process.cwd(), 'uploads');
  const contentSecurityPolicy = buildContentSecurityPolicy(configuredFrontendOrigins, configuredApiOrigin, allowLanOrigins);

  app.use('/uploads/payment-proofs', (_req: any, res: any) => {
    res.status(404).json({ message: 'File not found' });
  });

  // Only file types that have to render in place (lesson PDFs, images, audio/video)
  // may be served inline. Anything else — notably HTML and SVG, which execute
  // script in our own origin — is forced to download instead.
  const INLINE_SAFE_UPLOAD_EXTENSIONS = new Set([
    'pdf',
    'png', 'jpg', 'jpeg', 'webp', 'gif',
    'mp4', 'webm', 'mov',
    'mp3', 'wav', 'm4a', 'ogg',
  ]);

  const uploadsStaticOpts = {
    index: false,
    dotfiles: 'deny' as const,
    setHeaders: (res: any, filePath: string) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      const extension = path.extname(String(filePath || '')).slice(1).toLowerCase();
      res.setHeader(
        'Content-Disposition',
        INLINE_SAFE_UPLOAD_EXTENSIONS.has(extension) ? 'inline' : 'attachment'
      );
      // 10.26 P1: lesson pictures are kept by browsers and the app. A
      // content-hashed name (16 hex, how the editor saves images) never
      // changes, so it's kept for a year; other lesson pictures for a day,
      // then re-checked with their ETag (304, no body when unchanged).
      const file = String(filePath || '').replace(/\\/g, '/');
      // ECG Library media: content-hashed names (<slot>-<12 hex>.<ext>) never change.
      if (/\/ecg\/[A-Za-z0-9_-]+-[0-9a-f]{12}\.[a-z0-9]+$/i.test(file)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      if (/\/lesson-notes\//.test(file) && ['webp', 'png', 'jpg', 'jpeg', 'gif'].includes(extension)) {
        res.setHeader(
          'Cache-Control',
          /\/[0-9a-f]{16}\.[a-z]+$/i.test(file) ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
        );
      }
    },
  };
  // Payment proofs are financial documents and must only ever be reachable through
  // the permission-checked uploads controller. The static mount would serve them to
  // anyone who knows a filename, so skip them here and let the request fall through
  // to Nest — /uploads/payment-proofs is already 404'd outright above.
  const serveUploads = express.static(uploadsRoot, uploadsStaticOpts);
  // Lesson PDFs and videos must be requested with the signature the API put on
  // their URL. Rolled out in two steps so a client that still holds an old,
  // unsigned link isn't broken the moment this ships: until
  // ENFORCE_SIGNED_UPLOADS=true an unsigned request is served as before and
  // logged (once per file per hour), so the logs show when it is safe to switch on.
  const enforceSignedUploads = configService.get<string>('ENFORCE_SIGNED_UPLOADS') === 'true';
  const unsignedUploadSeen = new Map<string, number>();
  const checkUploadSignature = (req: any, res: any) => {
    const match = /^\/(pdf|video|ecg)\/([A-Za-z0-9._-]+)$/.exec(req.path);
    if (!match) return true; // not a signed folder
    const storedPath = `/uploads/${match[1]}/${match[2]}`;
    if (isValidMediaSignature(uploadResource(storedPath), req.query?.s)) return true;
    if (enforceSignedUploads) {
      res.status(404).json({ message: 'File not found' });
      return false;
    }
    const now = Date.now();
    if ((unsignedUploadSeen.get(storedPath) || 0) < now - 3_600_000) {
      unsignedUploadSeen.set(storedPath, now);
      console.warn(`[uploads] unsigned request for ${storedPath} (served; set ENFORCE_SIGNED_UPLOADS=true to block)`);
    }
    return true;
  };
  const serveNonSensitiveUploads = (req: any, res: any, next: any) => {
    // OSCE pictures and auscultation clips are reachable only through their
    // signed routes (/api/osce/media, /api/osce/sound, the auscultation library).
    // Served from here they'd bypass both the signature and the login.
    if (/^\/(?:payment-proofs|osce|sound-clips)(?:\/|$)/i.test(req.path)) {
      return next();
    }
    if (!checkUploadSignature(req, res)) return;
    return serveUploads(req, res, next);
  };

  app.use('/uploads', serveNonSensitiveUploads);
  // Also serve under /api/uploads so mobile apps can reach files through
  // the API proxy path (which is always forwarded to this backend process).
  app.use('/api/uploads', serveNonSensitiveUploads);

  app.use(restoreApiPrefixForMountedApp);

  // Admin reads that scan the question bank are remembered briefly
  // (admin-read-cache.ts). Any content save forgets them once it has finished,
  // so admins see their change at once.
  // (Structure-page counts are no longer recounted here: each save adjusts its
  // own counts in its transaction — see common/utils/structure-counts.ts.)
  app.use((req: any, res: any, next: any) => {
    const path = String(req.path || req.url || '').split('?')[0];
    const method = String(req.method || 'GET').toUpperCase();
    if (isContentWrite(method, path)) {
      res.on('finish', () => clearAdminReadCache());
    }
    // Phones' saved lists follow the catalogue version (admin saves only).
    if (isCatalogueWrite(method, path)) {
      res.on('finish', () => {
        if (res.statusCode < 400) bumpContentVersion(contentDb).catch(() => {});
      });
    }
    next();
  });

  app.use((req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    // The phone app's JSON replies get the short API policy (OWASP REST
    // guidance): nothing may load and nothing may frame it. The full page
    // policy (~765 bytes listing allowed sites) only matters to web pages, and
    // was sent on every phone reply (OPTIMIZE 10 step 5: data sent).
    const appJson = isMobileAppClient(req.headers?.['x-app-client']) && !/^\/api\/embed(?:\/|$)/.test(String(req.path || ''));
    res.setHeader(
      'Content-Security-Policy',
      appJson ? "default-src 'none'; frame-ancestors 'none'" : contentSecurityPolicy
    );
    res.removeHeader('X-Powered-By');
    next();
  });

  // Gzip JSON responses above 1 KB (Card 4a). Implemented with Node's zlib so
  // no new dependency ships. BREACH hygiene (report §13.5): session tokens
  // never appear in JSON bodies (they live in the httpOnly lms_session
  // cookie) and attacker-controlled request input is not reflected alongside
  // secrets in any compressed response.
  const GZIP_MIN_BYTES = 1024;
  app.use((req: any, res: any, next: any) => {
    if (!/\bgzip\b/i.test(String(req.headers?.['accept-encoding'] || ''))) {
      next();
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      let payload = '';
      try {
        payload = JSON.stringify(body);
      } catch {
        return originalJson(body);
      }

      if (!payload || Buffer.byteLength(payload) <= GZIP_MIN_BYTES || res.headersSent) {
        return originalJson(body);
      }

      const compressed = gzipSync(Buffer.from(payload), { level: 5 });
      res.setHeader('Content-Encoding', 'gzip');
      if (!res.getHeader('Content-Type')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.setHeader('Content-Length', String(compressed.length));
      const vary = String(res.getHeader('Vary') || '');
      if (!/Accept-Encoding/i.test(vary)) {
        res.setHeader('Vary', vary ? `${vary}, Accept-Encoding` : 'Accept-Encoding');
      }
      res.end(compressed);
      return res;
    };
    next();
  });

  app.use((req: any, res: any, next: any) => {
    const startedAt = Date.now();
    const path = String(req.path || req.url || '');
    if (!path.startsWith('/api/health/client-performance')) {
      res.on('finish', () => {
        recordApiRequestMetric({
          method: String(req.method || 'GET').toUpperCase(),
          path,
          statusCode: Number(res.statusCode || 0),
          durationMs: Date.now() - startedAt,
        });
      });
    }
    next();
  });

  app.use((req: any, res: any, next: any) => {
    const startedAt = Date.now();
    const path = String(req.path || req.url || '');
    if (!enableSecurityAccessLogs || !isAuditablePath(path)) {
      next();
      return;
    }

    res.on('finish', () => {
      const ip = String(req.ip || req.socket?.remoteAddress || 'unknown');
      const method = String(req.method || 'GET').toUpperCase();
      const statusCode = Number(res.statusCode || 0);
      const durationMs = Date.now() - startedAt;
      console.info(JSON.stringify({
        event: 'security_access',
        method,
        path,
        statusCode,
        durationMs,
        ip,
        userAgent: String(req.headers?.['user-agent'] || '').slice(0, 160),
      }));
    });

    next();
  });

  app.use((req: any, _res: any, next: any) => {
    if (!req.headers?.authorization) {
      const cookieToken = extractCookieValue(req.headers?.cookie, 'lms_session');
      if (cookieToken) {
        req.headers.authorization = `Bearer ${decodeURIComponent(cookieToken)}`;
        req.lmsAuthFromCookie = true;
      }
    }
    next();
  });

  app.use((req: any, res: any, next: any) => {
    const origin = String(req.headers?.origin || '');
    if (origin && isAllowedOrigin(origin, configuredFrontendOrigins, allowLanOrigins)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        String(req.headers?.['access-control-request-headers'] || 'Authorization,Content-Type')
      );
      res.setHeader('Vary', 'Origin');
    }

    if (String(req.method || '').toUpperCase() === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  app.use((req: any, res: any, next: any) => {
    // Sign in with Apple (web) form-POSTs to /api/auth/apple/callback from
    // appleid.apple.com — a legitimate cross-site origin. That request is
    // authenticated by the Apple-signed identity token plus a state cookie, so
    // it must bypass the same-origin CSRF guard below (which would 403 it).
    if (String(req.path || req.url || '').endsWith('/auth/apple/callback')) {
      next();
      return;
    }

    const method = String(req.method || 'GET').toUpperCase();
    const unsafeMethod = isUnsafeMethod(method);
    const origin = String(req.headers?.origin || '');
    const secFetchSite = String(req.headers?.['sec-fetch-site'] || '').toLowerCase();

    if (unsafeMethod && origin && !isAllowedOrigin(origin, configuredFrontendOrigins, allowLanOrigins)) {
      res.status(403).json({ message: 'Request origin is not allowed' });
      return;
    }

    if (unsafeMethod && (req.lmsAuthFromCookie || hasSessionCookie(req.headers?.cookie))) {
      if (!origin && secFetchSite && !['same-origin', 'same-site', 'none'].includes(secFetchSite)) {
        res.status(403).json({ message: 'Cross-site cookie request was blocked' });
        return;
      }

      if (origin && !isAllowedOrigin(origin, configuredFrontendOrigins, allowLanOrigins)) {
        res.status(403).json({ message: 'Cross-site cookie request was blocked' });
        return;
      }
    }

    next();
  });

  app.use(async (req: any, res: any, next: any) => {
    const path = String(req.path || req.url || '');
    const isAdminPath = path.startsWith('/api/admin/');
    const isSensitivePath =
      isAdminPath ||
      path.startsWith('/api/auth/') ||
      path.startsWith('/api/ai') ||
      // Purchase redemption is an abuse target (receipt replay probing). Apple's
      // own notification webhook is deliberately NOT included: it is
      // signature-gated, and throttling it would delay renewals.
      path.startsWith('/api/subscriptions/apple/verify') ||
      path.includes('/import') ||
      path.includes('/generate');

    if (!isSensitivePath) {
      next();
      return;
    }

    // The generation-status path is included so its own, larger allowance is
    // actually consulted — this function is otherwise only reached for
    // /api/auth/, which is where the first attempt at this silently did
    // nothing at all.
    const authPolicy = path.startsWith('/api/auth/') || isGenerationStatusPath(path)
      ? getAuthRateLimitPolicy(path)
      : null;
    let rateLimitUser: any = null;
    if (!authPolicy && req.headers?.authorization) {
      try {
        rateLimitUser = await authService.requireAdmin(req.headers.authorization);
        req.lmsUser = rateLimitUser;
      } catch {
        rateLimitUser = null;
      }
    }

    const windowMs = authPolicy?.windowMs || 60_000;
    const adminMaxRequests = getConfigNumber(configService, 'ADMIN_RATE_LIMIT_PER_MINUTE', 240);
    const maxRequests = authPolicy?.maxRequests || (rateLimitUser ? adminMaxRequests : (isAdminPath ? 60 : 10));
    const method = String(req.method || 'GET').toUpperCase();
    const ip = getRequestIp(req);
    const normalizedPath = normalizeRateLimitPath(path);
    const actorKey = rateLimitUser?.id ? `admin:${rateLimitUser.id}` : `ip:${ip}`;
    const key = `${actorKey}:${method}:${normalizedPath}`;
    const now = Date.now();
    pruneSecurityBuckets(now);
    const bucket = rateLimitBuckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    bucket.count += 1;
    if (bucket.count > maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      console.warn(JSON.stringify({
        event: 'api_rate_limited',
        actor: rateLimitUser?.id ? `admin:${rateLimitUser.id}` : 'anonymous',
        method,
        path: normalizedPath,
        count: bucket.count,
        maxRequests,
        retryAfterSeconds,
        ip,
      }));
      res.status(429).json({ message: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    next();
  });

  app.use(async (req: any, res: any, next: any) => {
    const path = String(req.path || req.url || '');
    const method = String(req.method || 'GET').toUpperCase();
    const isAdminBoundary = path === '/api/admin' || path.startsWith('/api/admin/');
    const isStudentBoundary = path === '/api/student' || path.startsWith('/api/student/');

    if (!isAdminBoundary && !isStudentBoundary) {
      next();
      return;
    }

    try {
      if (isAdminBoundary) {
        const admin = req.lmsUser || await authService.requireAdmin(req.headers?.authorization);
        req.lmsUser = admin;
      } else {
        const student = await authService.requireStudent(req.headers?.authorization);
        req.lmsUser = student;
      }

      const rewrittenPath = rewriteApiBoundary(path, method);
      if (!rewrittenPath) {
        res.status(404).json({ message: 'API boundary route was not found' });
        return;
      }

      rewriteRequestUrl(req, rewrittenPath);
      next();
    } catch (error: any) {
      // A refused or lost database connection is not a bad login. Answering 401
      // here made the web and the app throw away a perfectly good session
      // whenever the host briefly capped our connections. Say "busy" instead.
      if (isDatabaseUnavailableError(error)) {
        res.setHeader('Retry-After', '3');
        res.status(503).json({
          statusCode: 503,
          code: 'DATABASE_UNAVAILABLE',
          message: 'The server is busy. Please try again in a moment.',
        });
        return;
      }
      const statusCode = Number(error?.status || error?.statusCode || 401);
      // Keep the error's own code (ACCESS_TOKEN_EXPIRED): the app renews its
      // access token on that code and only signs out without it. Dropping it here
      // signed every student out after the welcome screen (it revokes tokens).
      const body = typeof error?.getResponse === 'function' ? error.getResponse() : null;
      const code = body && typeof body === 'object' ? (body as any).code : undefined;
      res.status(statusCode).json(code ? { statusCode, code, message: error?.message || 'Access denied' } : { message: error?.message || 'Access denied' });
    }
  });

  app.use((req: any, res: any, next: any) => {
    const path = String(req.path || req.url || '');
    if (!isStudentContentPath(path)) {
      next();
      return;
    }

    const method = String(req.method || 'GET').toUpperCase();
    const ip = getRequestIp(req);
    const userAgent = String(req.headers?.['user-agent'] || '');
    const authenticatedUserId = req.lmsUser?.id ? String(req.lmsUser.id) : '';
    const authorizationFingerprint = stableRequestActor(String(req.headers?.authorization || ''));
    const actorKey = authenticatedUserId
      ? `user:${authenticatedUserId}`
      : authorizationFingerprint
        ? `auth:${authorizationFingerprint}`
        : 'anonymous';
    const userId = authenticatedUserId || 'anonymous';
    const normalizedPath = normalizeRateLimitPath(path);
    const now = Date.now();
    pruneSecurityBuckets(now);
    const windowMs = 60_000;
    const maxRequests = method === 'GET' ? 70 : 100;
    const key = `${actorKey}:${ip}:${method}:${normalizedPath}`;
    const bucket = contentRateLimitBuckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      contentRateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs, warnedAt: 0 });
    } else {
      bucket.count += 1;
      if (bucket.count > Math.floor(maxRequests * 0.75) && now - bucket.warnedAt > 15_000) {
        bucket.warnedAt = now;
        console.warn(JSON.stringify({
          event: 'content_rapid_access_warning',
          userId,
          actor: authenticatedUserId ? `user:${authenticatedUserId}` : actorKey === 'anonymous' ? 'anonymous' : 'authenticated-token',
          method,
          path: normalizedPath,
          count: bucket.count,
          ip,
        }));
      }

      if (bucket.count > maxRequests) {
        console.warn(JSON.stringify({
          event: 'content_rate_limited',
          userId,
          actor: authenticatedUserId ? `user:${authenticatedUserId}` : actorKey === 'anonymous' ? 'anonymous' : 'authenticated-token',
          method,
          path: normalizedPath,
          count: bucket.count,
          ip,
        }));
        res.status(429).json({ message: 'Too many content requests. Please wait a moment and try again.' });
        return;
      }
    }

    if (authenticatedUserId) {
      updateContentDeviceAudit(userId, ip, userAgent);
    }

    if (enableContentAccessLogs) {
      const startedAt = Date.now();
      res.on('finish', () => {
        console.info(JSON.stringify({
          event: 'content_access',
          userId,
          method,
          path: normalizedPath,
          itemId: extractRouteItemId(path),
          statusCode: Number(res.statusCode || 0),
          durationMs: Date.now() - startedAt,
          ip,
          userAgent: userAgent.slice(0, 160),
        }));
      });
    }

    next();
  });

  app.use(json({ limit: bodyLimit, strict: true }));
  app.use(urlencoded({ limit: bodyLimit, extended: true, parameterLimit: 1000 }));
  const corsOrigin = (
    origin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void,
  ) => {
    if (!origin) {
      callback(null, true);
      return;
    }

    if (isAllowedOrigin(origin, configuredFrontendOrigins, allowLanOrigins)) {
      callback(null, true);
      return;
    }

    // Do NOT throw for a disallowed origin — throwing turns every cross-origin
    // request into a 500, including Apple's legitimate Sign in with Apple
    // form-POST from https://appleid.apple.com. Returning `false` simply omits
    // the CORS headers (the browser still blocks disallowed XHR responses), and
    // the CSRF origin guard already 403s cross-origin *unsafe* requests.
    callback(null, false);
  };

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });
  app.useGlobalFilters(new DatabaseExceptionFilter(app.get(HttpAdapterHost)));
  // A save that loses a database deadlock is undone by MariaDB; run it again.
  app.useGlobalInterceptors(new DeadlockRetryInterceptor());
  // 10.28: practices riding along with any student request.
  app.useGlobalInterceptors(new RideAlongInterceptor(app.get(DATABASE_CONNECTION)));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    })
  );
}

export async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  // Runs onApplicationShutdown (which closes the database pool) on SIGTERM/SIGINT.
  app.enableShutdownHooks();
  await configureApp(app);
  const configService = app.get(ConfigService);

  await app.listen(configService.get<number>('port') || 3000, '0.0.0.0');
}

if (require.main === module) {
  bootstrap();
}
