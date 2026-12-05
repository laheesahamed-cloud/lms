import { ui } from '../../../../shared/styles/tailwindClasses.js';

// Student detail content (2026-12-05), shared by the full page and the Users
// popup. Data comes from GET /users/:id/detail, fetched only when a student is
// opened.

function signInText(profile) {
  if (!profile?.lastLoginAt) return 'Not recorded yet';
  const where = profile.lastLoginClient === 'app' ? 'App' : profile.lastLoginClient === 'web' ? 'Website' : '';
  const when = new Date(String(profile.lastLoginAt).replace(' ', 'T'));
  const whenText = Number.isNaN(when.getTime()) ? '' : when.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return [where, whenText].filter(Boolean).join(' · ');
}

function appDevicesText(devices) {
  if (!devices?.length) return 'None';
  return devices.map((d) => (d === 'ios' ? 'iPhone / iPad' : 'Android')).join(', ');
}

function Fact({ label, value }) {
  return (
    <div className="grid min-w-0 gap-0.5 py-2">
      <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-ink-soft">{label}</span>
      <strong className="truncate text-sm font-semibold text-ink-strong">{value}</strong>
    </div>
  );
}

function SectionTitle({ children }) {
  return <h3 className="!m-0 !mt-4 !text-[12px] !font-bold uppercase !tracking-wide !text-ink-soft first:!mt-0">{children}</h3>;
}

export function StudentDetailBody({ data }) {
  const { profile, progress, subscriptions = [], attempts = [] } = data;
  return (
    <div className="grid">
      <SectionTitle>Profile</SectionTitle>
      <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        <Fact label="University country" value={profile?.universityCountry || 'Not given'} />
        <Fact label="University" value={profile?.university || 'Not given'} />
        <Fact label="Last sign-in" value={signInText(profile)} />
        <Fact label="App installed on" value={appDevicesText(profile?.appDevices)} />
      </div>

      <SectionTitle>Study</SectionTitle>
      <div className="grid grid-cols-3 gap-x-3">
        <Fact label="Lessons" value={`${progress.completedLessons}/${progress.trackedLessons}`} />
        <Fact label="Progress" value={`${progress.averageProgress}%`} />
        <Fact label="Results" value={attempts.length} />
      </div>

      <SectionTitle>Subscriptions</SectionTitle>
      {subscriptions.length ? (
        <div className="grid divide-y divide-line-soft">
          {subscriptions.map((s) => (
            <p key={s.id} className="m-0 py-2 text-sm text-ink-medium"><strong className="text-ink-strong">{s.planName}</strong> · {s.status} · ends {s.endDate}</p>
          ))}
        </div>
      ) : <div className={ui.emptyBox}>No subscriptions found.</div>}

      <SectionTitle>Recent quizzes</SectionTitle>
      {attempts.length ? (
        <div className="grid divide-y divide-line-soft">
          {attempts.map((a) => (
            <p key={a.id} className="m-0 py-2 text-sm text-ink-medium"><strong className="text-ink-strong">{a.quizTitle}</strong> · {a.score}% · {a.passStatus}</p>
          ))}
        </div>
      ) : <div className={ui.emptyBox}>No results yet.</div>}
    </div>
  );
}
