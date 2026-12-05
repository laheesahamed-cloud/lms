import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { appleSignInConfigured, startAppleRedirect } from '../../../shared/auth/appleAuth.js';
import '../pages/try-page.css';

/**
 * "Create your free account" sheet: email, Google, Apple. Used by the demo
 * page (/try) and the landing footer's Get Started.
 */
export function GetStarted({ onClose, title = 'Create your free account', lead = '' }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const apple = appleSignInConfigured();
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function withApple() {
    setBusy('apple'); setError('');
    try {
      await startAppleRedirect(); // leaves the page; Apple returns to the login page
    } catch (err) {
      setBusy('');
      setError(err?.message || 'Apple sign-in could not open.');
    }
  }

  return (
    <div className="try-sheet-back" onClick={onClose}>
      <div className="try-sheet" role="dialog" aria-modal="true" aria-labelledby="try-sheet-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="try-sheet-title">{title}</h2>
        {lead ? <p className="try-sheet-lead">{lead}</p> : null}
        <button type="button" className="try-auth" disabled={Boolean(busy)} onClick={() => navigate('/login?start=google')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" /><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" /></svg>
          Continue with Google
        </button>
        {apple ? (
          <button type="button" className="try-auth" disabled={Boolean(busy)} onClick={withApple}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.3-.9a4.9 4.9 0 0 0-4.1 2.5c-1.8 3-.5 7.6 1.3 10.1.9 1.2 1.9 2.6 3.2 2.5 1.3 0 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.2-1.2 3.1-2.5a10 10 0 0 0 1.4-2.9 4.4 4.4 0 0 1-3-4zM14 5.1a4.4 4.4 0 0 0 1-3.2 4.5 4.5 0 0 0-2.9 1.5 4.2 4.2 0 0 0-1.1 3.1c1.1.1 2.2-.5 3-1.4z" /></svg>
            {busy === 'apple' ? 'Opening Apple…' : 'Continue with Apple'}
          </button>
        ) : null}
        <button type="button" className="try-auth" onClick={() => navigate('/register')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          Continue with email
        </button>
        {error ? <p className="try-sheet-error">{error}</p> : null}
        <p className="try-sheet-foot">Already have an account? <Link to="/login">Sign in</Link></p>
        <button type="button" className="try-sheet-x" onClick={onClose} aria-label="Close">×</button>
      </div>
    </div>
  );
}

/** The sheet portalled to <body> with the demo page's theme tokens. */
export default function GetStartedSheet({ onClose, title, lead }) {
  if (typeof document === 'undefined') return null;
  return createPortal(<div className="try-page try-layer"><GetStarted onClose={onClose} title={title} lead={lead} /></div>, document.body);
}
