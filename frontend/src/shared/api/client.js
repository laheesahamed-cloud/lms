import axios from 'axios';
import { clearStoredAuth, getAuthToken } from '../stores/authToken.js';
import { beginNetworkActivity, endNetworkActivity } from '../stores/networkActivityStore.js';
import { clearServerNotResponding, markServerNotResponding } from '../stores/serverStatusStore.js';
import { detectPlatform } from '../platform/detect.js';
import { getLoginPath, resolveApiBaseUrl, resolveApiBaseUrls } from '../platform/config.js';
import { clearStudentAccess, getStudentAccess } from '../stores/studentAccess.js';
import { requestSpaNavigation } from '../routing/spaNavigation.js';
import { getCurrentForwardPath } from '../utils/routeForwarding.js';

const LOCAL_API_BASE_URL = 'http://localhost:3000/api';
const DEFAULT_REQUEST_TIMEOUT_MS = 30000;
const API_RECOVERY_STORAGE_KEY = 'lms_api_recovery_settings';
const SERVER_RECOVERY_MAX_RETRIES = 4;
const SERVER_RECOVERY_BASE_DELAY_MS = 2000;
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

function isPrivateLanHost(hostname) {
  return /^(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)$/i.test(hostname);
}

export const API_BASE_URL = resolveApiBaseUrl();
const API_BASE_URLS = resolveApiBaseUrls();

function clampNumber(value, fallback, min, max) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, numeric));
}

function getStoredApiRecoverySettings() {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    return JSON.parse(window.localStorage.getItem(API_RECOVERY_STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function getEnvNumber(name, fallback) {
  return import.meta.env[name] === undefined ? fallback : Number(import.meta.env[name]);
}

export function getApiRecoverySettings() {
  const stored = getStoredApiRecoverySettings();
  const timeoutMs = clampNumber(
    stored.timeoutMs ?? getEnvNumber('VITE_API_REQUEST_TIMEOUT_MS', DEFAULT_REQUEST_TIMEOUT_MS),
    DEFAULT_REQUEST_TIMEOUT_MS,
    1000,
    120000
  );
  const timeoutRetryCount = clampNumber(
    stored.timeoutRetryCount ?? getEnvNumber('VITE_API_TIMEOUT_RETRY_COUNT', 2),
    2,
    0,
    5
  );
  const retryDelayMs = clampNumber(
    stored.retryDelayMs ?? getEnvNumber('VITE_API_TIMEOUT_RETRY_DELAY_MS', 500),
    500,
    0,
    10000
  );
  const retryWriteRequests =
    stored.retryWriteRequests === undefined
      ? import.meta.env.VITE_API_TIMEOUT_RETRY_WRITES !== 'false'
      : Boolean(stored.retryWriteRequests);

  return {
    timeoutMs,
    timeoutRetryCount,
    retryDelayMs,
    retryWriteRequests,
  };
}

export function saveApiRecoverySettings(settings) {
  if (typeof window === 'undefined') {
    return getApiRecoverySettings();
  }

  const normalized = {
    timeoutMs: clampNumber(settings?.timeoutMs, DEFAULT_REQUEST_TIMEOUT_MS, 1000, 120000),
    timeoutRetryCount: clampNumber(settings?.timeoutRetryCount, 2, 0, 5),
    retryDelayMs: clampNumber(settings?.retryDelayMs, 500, 0, 10000),
    retryWriteRequests: Boolean(settings?.retryWriteRequests),
  };
  window.localStorage.setItem(API_RECOVERY_STORAGE_KEY, JSON.stringify(normalized));
  apiClient.defaults.timeout = normalized.timeoutMs;
  return normalized;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeApiPath(url) {
  return String(url || '')
    .split('?')[0]
    .replace(/^https?:\/\/[^/]+\/api/i, '')
    .replace(/\/\d+(?=\/|$)/g, '/:id');
}

function redactSensitiveValue(value) {
  const text = String(value || '');
  if (!text) return text;

  return text
    .replace(
      /([?&](?:access_?token|api_?key|authorization|code|password|refresh_?token|reset_?token|secret|session_?token|token)=)[^&#\s]+/gi,
      '$1[redacted]'
    )
    .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, '$1[redacted]')
    .replace(
      /\b(access_?token|api_?key|authorization|password|refresh_?token|reset_?token|secret|session_?token|token)\b\s*[:=]\s*['"]?[^'",\s&}]+/gi,
      '$1=[redacted]'
    );
}

function shouldClearServerStatusAfterSuccess(response) {
  const path = normalizeApiPath(response?.config?.url || '');
  return path !== '/health' && path !== '/health/client-performance';
}

function canRetryTimeoutRequest(config, settings) {
  if (config?.__skipTimeoutRetry) {
    return false;
  }

  const method = String(config?.method || 'get').toLowerCase();
  return settings.retryWriteRequests || ['get', 'head', 'options'].includes(method);
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: getApiRecoverySettings().timeoutMs,
});

function finalizeNetworkActivity(config) {
  if (!config || config.__networkActivityFinalized || !config.__networkActivityStarted) {
    return;
  }

  config.__networkActivityFinalized = true;
  endNetworkActivity();
}

apiClient.interceptors.request.use((config) => {
  if (config.timeout === DEFAULT_REQUEST_TIMEOUT_MS || config.timeout === apiClient.defaults.timeout) {
    config.timeout = getApiRecoverySettings().timeoutMs;
  }

  if (!config.__skipNetworkActivity) {
    beginNetworkActivity();
    config.__networkActivityStarted = true;
    config.__networkActivityFinalized = false;
  }

  const token = getAuthToken();

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    // 10.22 (W6): student requests carry the signed access token, so the server
    // knows the student without database work. Sign-in, start-up and token
    // renewal keep using the session cookie.
    const access = getStudentAccess();
    const url = String(config.url || '');
    if (access && !/^\/?(auth\/|app\/start)/.test(url.replace(/^https?:\/\/[^/]+\/api/, ''))) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${access}`;
      config.__studentAccess = true;
    }
  }

  return config;
});

function redirectToLoginIfNeeded() {
  if (typeof window === 'undefined') {
    return;
  }

  const publicPath = getNormalizedPublicPathname(window.location.pathname || '');
  if (
    publicPath === '/' ||
    publicPath === '/login' ||
    publicPath === '/register' ||
    publicPath === '/terms' ||
    publicPath === '/privacy-policy' ||
    publicPath === '/delete-account' ||
    publicPath === '/support' ||
    publicPath === '/erpm' ||
    publicPath === '/final-mbbs' ||
    publicPath.startsWith('/launch-preview/') ||
    publicPath === '/auth/login' ||
    publicPath === '/auth/register' ||
    publicPath === '/auth/forgot-password' ||
    publicPath === '/auth/reset-password'
  ) {
    return;
  }

  const from = getCurrentForwardPath();
  const forwardQuery = from ? `?from=${encodeURIComponent(from)}` : '';
  const loginPath = getLoginPath(detectPlatform());
  requestSpaNavigation(`${loginPath}${forwardQuery}`, { replace: true });
}

function getNormalizedPublicPathname(pathname) {
  return String(pathname || '/')
    .replace(/^\/lms(?:\/frontend\/dist)?(?=\/|$)/, '')
    .replace(/\/+$/, '') || '/';
}

function isApiFreePreviewRoute() {
  if (typeof window === 'undefined') return false;
  const path = getNormalizedPublicPathname(window.location.pathname || '');
  return /^\/lms\/(?:ai\/|auth\/|login|register|terms|privacy-policy|refund-policy|cookie-policy|delete-account|support|$)/i.test(path) ||
    /^\/lms\/launch-preview\//i.test(path) ||
    /^\/(?:ai\/|auth\/|login|register|terms|privacy-policy|refund-policy|cookie-policy|delete-account|support|$)/i.test(path) ||
    /^\/launch-preview\//i.test(path);
}

function responseHasDatabaseUnavailableSignal(response) {
  const data = response?.data;
  return data?.code === 'DATABASE_UNAVAILABLE' ||
    data?.checks?.database?.ok === false ||
    data?.service === 'lms-api' && data?.checks?.database?.ok === false;
}

function isUnavailableProxyStatus(status) {
  return status === 502 || status === 504;
}

function getNextApiFallbackUrl(currentBaseUrl, triedBaseUrls = []) {
  const tried = new Set([currentBaseUrl, ...triedBaseUrls].map((url) => String(url || '')));
  return API_BASE_URLS.find((url) => !tried.has(url)) || '';
}

function formatApiBaseUrlList() {
  return API_BASE_URLS.map((url) => redactSensitiveValue(url)).join(', ');
}

apiClient.interceptors.response.use(
  (response) => {
    const responseBaseUrl = String(response?.config?.baseURL || '');
    if (responseBaseUrl && API_BASE_URLS.includes(responseBaseUrl) && apiClient.defaults.baseURL !== responseBaseUrl) {
      apiClient.defaults.baseURL = responseBaseUrl;
    }
    finalizeNetworkActivity(response?.config);
    if (shouldClearServerStatusAfterSuccess(response)) {
      clearServerNotResponding();
    }
    return response;
  },
  async (error) => {
    const requestConfig = error?.config;
    // An expired or revoked access token: drop it and ask again once with the
    // session cookie (the next page load renews the token).
    if (requestConfig?.__studentAccess && error?.response?.status === 401 && !requestConfig.__studentAccessRetried) {
      clearStudentAccess();
      requestConfig.__studentAccessRetried = true;
      requestConfig.__studentAccess = false;
      if (requestConfig.headers) delete requestConfig.headers.Authorization;
      return apiClient(requestConfig);
    }
    const currentBaseUrl = String(requestConfig?.baseURL || API_BASE_URL);
    const currentHost =
      typeof window !== 'undefined' && window.location ? window.location.hostname : '';
    const allowLocalhostRetry =
      !detectPlatform().isNative &&
      (currentHost === 'localhost' || currentHost === '127.0.0.1' || isPrivateLanHost(currentHost));
    const shouldRetryAgainstLocalhost =
      allowLocalhostRetry &&
      (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') &&
      requestConfig &&
      !requestConfig.__retriedWithLocalhost &&
      currentBaseUrl !== LOCAL_API_BASE_URL;
    const canUseApiBaseFallback =
      error?.code === 'ECONNABORTED' ||
      error?.code === 'ERR_NETWORK' ||
      error?.message === 'Network Error' ||
      !error?.response;
    const nextApiFallbackUrl =
      canUseApiBaseFallback &&
      requestConfig &&
      !requestConfig.__skipApiBaseFallback &&
      getNextApiFallbackUrl(currentBaseUrl, requestConfig.__triedApiBaseUrls);

    finalizeNetworkActivity(requestConfig);

    if (error?.code === 'ECONNABORTED' && requestConfig) {
      const recoverySettings = getApiRecoverySettings();
      const timeoutRetryCount = Number(requestConfig.__timeoutRetryCount || 0);

      if (
        timeoutRetryCount < recoverySettings.timeoutRetryCount &&
        canRetryTimeoutRequest(requestConfig, recoverySettings)
      ) {
        if (recoverySettings.retryDelayMs > 0) {
          await wait(recoverySettings.retryDelayMs);
        }

        return apiClient.request({
          ...requestConfig,
          timeout: Math.min(Number(requestConfig.timeout || recoverySettings.timeoutMs) * 2, 120000),
          __timeoutRetryCount: timeoutRetryCount + 1,
          __networkActivityFinalized: false,
        });
      }
    }

    const status = error?.response?.status;
    const isDatabaseUnavailable = responseHasDatabaseUnavailableSignal(error?.response);
    const isServerRecoveryResponse =
      !requestConfig?.__skipServerRecoveryRetry &&
      requestConfig &&
      (isDatabaseUnavailable || isUnavailableProxyStatus(status));
    const serverRecoveryRetryCount = Number(requestConfig?.__serverRecoveryRetryCount || 0);

    if (isServerRecoveryResponse && serverRecoveryRetryCount < SERVER_RECOVERY_MAX_RETRIES) {
      // A little randomness so many open tabs don't all retry on the same tick.
      const delay = SERVER_RECOVERY_BASE_DELAY_MS * Math.pow(2, serverRecoveryRetryCount) +
        Math.floor(Math.random() * 1000);
      await wait(delay);
      return apiClient.request({
        ...requestConfig,
        __serverRecoveryRetryCount: serverRecoveryRetryCount + 1,
        __networkActivityFinalized: false,
      });
    }

    if (nextApiFallbackUrl) {
      return apiClient.request({
        ...requestConfig,
        baseURL: nextApiFallbackUrl,
        __triedApiBaseUrls: [
          ...(requestConfig.__triedApiBaseUrls || []),
          currentBaseUrl,
        ],
        __networkActivityFinalized: false,
      });
    }

    if (shouldRetryAgainstLocalhost) {
      return apiClient.request({
        ...requestConfig,
        baseURL: LOCAL_API_BASE_URL,
        __retriedWithLocalhost: true,
        __networkActivityFinalized: false,
      });
    }

    const isLikelyServerNotResponding =
      !requestConfig?.__suppressServerStatus &&
      typeof navigator !== 'undefined' &&
      navigator.onLine &&
      (
        error?.code === 'ECONNABORTED' ||
        error?.code === 'ERR_NETWORK' ||
        error?.message === 'Network Error' ||
        !error?.response ||
        isDatabaseUnavailable ||
        isUnavailableProxyStatus(status)
      );

    if (isLikelyServerNotResponding) {
      markServerNotResponding();
    }

    const serverMessage = error?.response?.data?.message;
    const normalizedMessage = Array.isArray(serverMessage)
      ? redactSensitiveValue(serverMessage.join(' '))
      : redactSensitiveValue(serverMessage || '');
    const requestUrl = redactSensitiveValue(error?.config?.url || '');
    const isAuthPageRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/forgot-password') ||
      requestUrl.includes('/auth/reset-password');
    const isRoleScopeMismatch =
      status === 401 &&
      /(?:admin|student) access is required/i.test(normalizedMessage);
    // An older server answered a refused database connection with 401 and the
    // MySQL message as the text. That is "busy", not "signed out": never throw
    // the login away for it.
    const isDatabaseBusy401 =
      status === 401 &&
      (isDatabaseUnavailable ||
        /max_user_connections|queue limit reached|too many connections/i.test(normalizedMessage));

    if (status === 401 && !isAuthPageRequest && !isRoleScopeMismatch && !isDatabaseBusy401) {
      clearStoredAuth();
      const handledUnauthorized = !requestConfig?.__suppressUnauthorizedSessionNotice && unauthorizedHandler?.() === true;
      if (!handledUnauthorized) {
        redirectToLoginIfNeeded();
      }
    }

    return Promise.reject(error);
  }
);

// Premium quiz/lesson/flashcard content is app-only, permanently — the
// backend refuses to serve it to the website and returns this machine-
// readable code (see backend/src/common/exceptions/app-only-content.exception.ts).
// Callers use this to branch to the "Open in the App" gate instead of a
// generic error or the old "View plans" upgrade flow.
export function isAppOnlyContentError(error) {
  return error?.response?.data?.code === 'APP_ONLY_CONTENT';
}

export function getErrorMessage(error, fallback = 'Something went wrong') {
  const serverMessage = error?.response?.data?.message;
  const platform = detectPlatform();
  const apiBaseUrl = redactSensitiveValue(API_BASE_URL);
  const nativeApiMessage = () => {
    if (platform.isIos) {
      return `Cannot reach the LMS API at ${apiBaseUrl}. Check your internet connection, then reopen the app.`;
    }
    if (platform.isAndroid) {
      return `Cannot reach the LMS API at ${apiBaseUrl}. On Android, use your computer or server LAN address for local testing, not localhost, then rebuild the app.`;
    }
    return `Cannot reach the LMS API at ${apiBaseUrl}. Check your internet connection, then reopen the app.`;
  };

  if (Array.isArray(serverMessage)) {
    return redactSensitiveValue(serverMessage.join(', '));
  }

  if (typeof serverMessage === 'string' && serverMessage.trim() !== '') {
    return redactSensitiveValue(serverMessage);
  }

  if (error?.code === 'ECONNABORTED') {
    if (platform.isNative) {
      return nativeApiMessage();
    }

    return "Can't reach the server. Please check your connection and try again.";
  }

  if (error?.code === 'ERR_CANCELED' || error?.name === 'AbortError') {
    return platform.isNative
      ? nativeApiMessage()
      : "Can't reach the server. Please check your connection and try again.";
  }

  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    if (isApiFreePreviewRoute()) {
      return fallback;
    }
    if (platform.isNative) {
      return nativeApiMessage();
    }

    return "Can't reach the server. Please check your connection and try again.";
  }

  return redactSensitiveValue(error?.message || fallback);
}
