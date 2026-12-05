/*
 * ErpmPage — public SEO page for ERPM candidates (/erpm, docs/SEO.md S3).
 * Uses the shared ExamLandingPage; all text lives in erpmContent.js.
 */
import { ExamLandingPage } from './ExamLandingPage.jsx';
import { ERPM_PAGE } from './erpmContent.js';

export function ErpmPage() {
  return <ExamLandingPage page={ERPM_PAGE} />;
}

export default ErpmPage;
