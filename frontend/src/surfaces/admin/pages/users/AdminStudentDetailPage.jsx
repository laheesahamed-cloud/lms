import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchUserDetail } from '../../../../shared/api/users.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { AppHeader } from '../../../../shared/layout/AppHeader.jsx';
import { statusPill, ui } from '../../../../shared/styles/tailwindClasses.js';
import { StudentDetailBody } from './StudentDetailBody.jsx';
import { getAdminUserIdentifier, getAdminUserSecondaryIdentifier } from '../../../../shared/utils/userIdentity.js';

export function AdminStudentDetailPage() {
  const { userId } = useParams();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: '' });

  useEffect(() => {
    setStatus({ loading: true, error: '' });
    fetchUserDetail(userId)
      .then((next) => { setData(next); setStatus({ loading: false, error: '' }); })
      .catch((error) => setStatus({ loading: false, error: getErrorMessage(error, 'Unable to load student detail') }));
  }, [userId]);

  return (
    <main className={ui.screenShell}>
      <section className={ui.managementLayout}>
        <AppHeader title={data?.user ? getAdminUserIdentifier(data.user, 'Student detail') : 'Student detail'} subtitle="Student Profile" />
        <Link className={ui.secondaryAction} to="/users">Back to students</Link>
        {status.error ? <div className={ui.feedbackError}>{status.error}</div> : null}
        {status.loading ? <div className={ui.emptyBox}>Loading student detail...</div> : null}
        {data ? (
          <>
            <section className={ui.panelCard}>
              <div className={ui.panelTop}><div><h2>{getAdminUserIdentifier(data.user)}</h2><p>{getAdminUserSecondaryIdentifier(data.user) || 'No name on file'}</p></div><span className={statusPill(data.user.status)}>{data.user.status}</span></div>
            </section>
            <section className={ui.panelCard}><StudentDetailBody data={data} /></section>
          </>
        ) : null}
      </section>
    </main>
  );
}
