/*
 * FinalMbbsPage — public SEO page for Final MBBS students at Sri Lankan
 * faculties and KDU (/final-mbbs, docs/SEO.md S7). Uses the shared
 * ExamLandingPage; all text lives in finalMbbsContent.js.
 */
import { ExamLandingPage } from './ExamLandingPage.jsx';
import { FINAL_MBBS_PAGE } from './finalMbbsContent.js';

export function FinalMbbsPage() {
  return <ExamLandingPage page={FINAL_MBBS_PAGE} />;
}

export default FinalMbbsPage;
