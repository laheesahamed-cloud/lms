import { Component } from 'react';
import { detectPlatform } from '../shared/platform/detect.js';
import { requestSpaNavigation } from '../shared/routing/spaNavigation.js';

const PLATFORM = detectPlatform();
const BUILD_ASSET_RECOVERY_RELOAD_KEY = 'lms_build_asset_recovery_reload_at';
const BUILD_ASSET_RECOVERY_RELOAD_WINDOW_MS = 30_000;

function isRecoverableBuildAssetError(error) {
  const message = String(error?.message || error || '');
  return /valid JavaScript MIME type|dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(message);
}

function canReloadForBuildAssetError() {
  if (typeof window === 'undefined') return false;

  try {
    const lastReloadAt = Number(window.sessionStorage.getItem(BUILD_ASSET_RECOVERY_RELOAD_KEY) || 0);
    if (lastReloadAt && Date.now() - lastReloadAt < BUILD_ASSET_RECOVERY_RELOAD_WINDOW_MS) {
      return false;
    }
    window.sessionStorage.setItem(BUILD_ASSET_RECOVERY_RELOAD_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

// "Try again" drops the saved copies of server replies (lms.swr.*) first: a
// page that crashed on an old saved copy would otherwise crash again before the
// fresh reply arrives. They are re-downloaded on the next visit.
function retryFresh() {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith('lms.swr.'))
      .forEach((key) => window.localStorage.removeItem(key));
  } catch { /* storage blocked: plain reload */ }
  window.location.reload();
}

// Shown when a page crashes: what broke, in words someone can send us, plus a way out.
export function PageCrashNotice({ error, onHome }) {
  const detail = String(error?.message || error?.statusText || error || 'Unknown error').slice(0, 300);
  return (
    <div role="alert" className="mx-auto my-10 grid w-[min(92vw,460px)] gap-3 rounded-[var(--ds-card-radius,22px)] border border-line-soft bg-surface-card p-5 text-ink-strong shadow-xs">
      <strong className="text-[17px] font-extrabold">This page couldn't open</strong>
      <p className="m-0 text-[13.5px] leading-relaxed text-ink-soft">Something went wrong while showing this page. Please send us this message:</p>
      <code className="block break-words rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] text-ink-medium">{detail}</code>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border border-line-soft bg-surface-1 px-4 py-2 text-[13px] font-bold" onClick={retryFresh}>Try again</button>
        <button type="button" className="rounded-lg bg-brand-primary px-4 py-2 text-[13px] font-bold text-white" onClick={onHome}>Go to Study Hub</button>
      </div>
    </div>
  );
}

export class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, recovering: false };
    this.recoveryTimer = null;
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    if (isRecoverableBuildAssetError(error) && canReloadForBuildAssetError()) {
      this.setState({ recovering: true });
      window.setTimeout(() => window.location.reload(), 80);
      return;
    }

    // Was: wait 1.4 s, then jump to Study Hub with no message, so a page that
    // crashed on someone's data looked like "the page sends me back" and left
    // nothing to debug. Now the crash is logged and shown (PageCrashNotice).
    console.error('[page crash]', error, info?.componentStack || '');
  }

  goHome = () => {
    this.setState({ error: null, recovering: false });
    requestSpaNavigation('/dashboard', { replace: true });
  };

  componentWillUnmount() {
    if (this.recoveryTimer) {
      window.clearTimeout(this.recoveryTimer);
    }
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }
    if (this.state.recovering) return null;

    return <PageCrashNotice error={this.state.error} onHome={this.goHome} />;
  }
}
