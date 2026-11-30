import { useEffect } from 'react';
import { useNavigate, useRouteError } from 'react-router-dom';
import { PageCrashNotice } from './AppErrorBoundary.jsx';

// A route that throws while loading or rendering. Was: a silent jump to Study
// Hub after 1.4 s, which hid the cause. Now the error is logged and shown.
export function AppRouteError() {
  const navigate = useNavigate();
  const error = useRouteError();

  useEffect(() => {
    console.error('[route error]', error);
  }, [error]);

  return <PageCrashNotice error={error} onHome={() => navigate('/dashboard', { replace: true })} />;
}
