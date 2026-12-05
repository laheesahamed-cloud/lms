import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { fetchUserDetail } from '../../../../shared/api/users.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { statusPill, ui } from '../../../../shared/styles/tailwindClasses.js';
import { getAdminUserIdentifier, getAdminUserSecondaryIdentifier } from '../../../../shared/utils/userIdentity.js';
import { StudentDetailBody } from './StudentDetailBody.jsx';

// Users page popup (2026-12-05): opens when a student row is tapped and only
// then fetches that student's detail (1 request). Nothing loads for the list.
export function StudentDetailPopup({ user, onClose }) {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: '' });

  useEffect(() => {
    let alive = true;
    setData(null);
    setStatus({ loading: true, error: '' });
    fetchUserDetail(user.id)
      .then((next) => { if (alive) { setData(next); setStatus({ loading: false, error: '' }); } })
      .catch((error) => { if (alive) setStatus({ loading: false, error: getErrorMessage(error, 'Unable to load student detail') }); });
    return () => { alive = false; };
  }, [user.id]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const shown = data?.user || user;
  return createPortal(
    <div className={ui.modalBackdrop} onClick={onClose}>
      <div className={`${ui.entityModal} !w-[min(620px,100%)]`} role="dialog" aria-modal="true" aria-label="Student detail" onClick={(event) => event.stopPropagation()}>
        <div className={ui.entityModalTop}>
          <div className="min-w-0">
            <h2 className={`${ui.entityModalTitle} !text-[17px]`} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getAdminUserIdentifier(shown)}</h2>
            <p className={ui.entityModalText}>
              {getAdminUserSecondaryIdentifier(shown) || 'No name on file'}
              {shown.status ? <span className={`${statusPill(shown.status)} ml-2 align-middle`}>{shown.status}</span> : null}
            </p>
          </div>
          <button type="button" className={ui.subtleIconButton} onClick={onClose} aria-label="Close">x</button>
        </div>
        <div className="px-6 py-4 max-[640px]:px-4">
          {status.error ? <div className={ui.feedbackError}>{status.error}</div> : null}
          {status.loading ? <div className={ui.emptyBox}>Loading student...</div> : null}
          {data ? <StudentDetailBody data={data} /> : null}
          <div className="mt-4 flex justify-end">
            <Link className={`${ui.secondaryAction} !min-h-9 !px-3 text-xs`} to={`/users/${user.id}`}>Open full page</Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
