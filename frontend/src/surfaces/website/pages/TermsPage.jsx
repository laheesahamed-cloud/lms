import { Link } from 'react-router-dom';
import { XyndromeBrand } from '../../../shared/brand/XyndromeBrand.jsx';
import { PageMeta } from '../../../shared/seo/PageMeta.jsx';
import { ui } from '../../../shared/styles/tailwindClasses.js';

const sections = [
  {
    title: '1. Account Information',
    body: 'You must provide accurate and current information when creating your student account, registering for a package, or completing checkout. Fake names, misleading details, or duplicate accounts may be rejected, limited, or removed.',
  },
  {
    title: '2. Independent Study App',
    body: 'xyndrome is an independent study app. It is not affiliated with, endorsed by, or connected with the Sri Lanka Medical Council (SLMC) or any university or medical faculty. Our questions, mock exams and practice papers are written by our team for practice; they are not past papers and are not taken from any official examination. Mock exams do not guarantee any similarity to, or prediction of, actual examination content, and no app can guarantee that you pass an exam. For exam dates, formats and rules, always check the SLMC or your faculty.',
  },
  {
    title: '3. Account Security',
    body: 'You are responsible for keeping your login details confidential. Account sharing, credential resale, or allowing another person to use paid access may lead to suspension or cancellation without a refund.',
  },
  {
    title: '4. Respectful Use',
    list: [
      'Do not misuse the platform, attempt unauthorized access, or interfere with other users.',
      'Do not share private account credentials with others.',
      'Do not copy, resell, or redistribute course content without permission.',
      'Do not use automated scraping, bulk downloading, reverse engineering, or other activity that harms platform performance or content security.',
    ],
  },
  {
    title: '5. Course Access and Digital Delivery',
    body: 'Course availability, plan features, and learning access depend on the package purchased, payment status, account status, and admin approval settings. Paid access is delivered digitally inside your xyndrome account after the payment is approved, verified, or confirmed by Apple for in-app purchases.',
  },
  {
    title: '6. Plans, Pricing, and Availability',
    body: 'Plan names, prices, discounts, course access, and package features may change from time to time. Any active offer or coupon may have its own limits, expiry, access scope, and approval conditions.',
  },
  {
    title: '7. Orders and Payments',
    body: 'By submitting a subscription order, you confirm that the package and billing details are correct. Payments made outside the iOS app are processed by the payment provider shown at checkout, and some payments are activated only after admin verification. Purchases made inside the iOS app are covered in section 8.',
  },
  {
    title: '8. In-App Purchases (iOS App)',
    body: 'Subscriptions offered inside the xyndrome iOS app are sold as in-app purchases through the Apple App Store. These Terms apply together with Apple’s own terms for in-app purchases and auto-renewable subscriptions.',
    list: [
      'Payment is charged to your Apple ID account when you confirm the purchase. Apple, not xyndrome, processes the payment.',
      'The plan name, length, and price are shown in the app before you buy. Prices appear in your App Store currency and may include taxes.',
      'Subscriptions renew automatically at the same length and price unless you cancel at least 24 hours before the end of the current period. Your Apple ID account is charged for renewal within 24 hours before the period ends.',
      'You can manage or cancel a subscription at any time in Settings → Apple ID → Subscriptions on your device. Cancelling stops future renewals, and you keep access until the end of the period you have paid for.',
      'Deleting the app or deleting your xyndrome account does not cancel an Apple subscription. Cancel it in your Apple ID settings first, or Apple will keep billing you.',
      'Access follows the period confirmed by Apple. If a renewal payment fails, Apple may give a billing grace period, and access continues during it. When a subscription ends, your account returns to free access.',
      'Use Restore Purchases in the app to reactivate your subscription after reinstalling the app or signing in on a new device, using the same Apple ID.',
      'Apple is not a party to these Terms and is not responsible for xyndrome’s content, support, or maintenance.',
    ],
  },
  {
    title: '9. Third-Party Payment Processing',
    body: 'Payment details are handled by Apple (for in-app purchases) or by the payment provider used for the payment. xyndrome does not store full card numbers or card security codes. Payment status, order references, Apple transaction identifiers, and transaction records may be stored for subscription activation, support, accounting, and dispute handling.',
  },
  {
    title: '10. Refunds and Cancellations',
    body: 'Refund and cancellation requests for payments made outside the iOS app are reviewed under the Refund Policy. Purchases made through the Apple App Store are refunded only by Apple, so xyndrome cannot issue or reverse them; request those through reportaproblem.apple.com or Apple Support. Digital access, payment status, account activity, and usage history may affect the final decision.',
  },
  {
    title: '11. Content and Intellectual Property',
    body: 'Lessons, notes, explanations, questions, quizzes, designs, text, images, logos, and other xyndrome materials belong to xyndrome or its content owners. You may use them only for personal study unless written permission is given.',
  },
  {
    title: '12. Educational Use',
    body: 'xyndrome is an educational study platform. To ensure completeness and depth of coverage, some study materials, including some Q-Bank answers and explanations, are prepared with the help of artificial intelligence (AI) tools and then reviewed before being published. xyndrome is a preparation aid — your results will always reflect your own effort, consistency, and readiness. The platform is not a substitute for professional medical advice, clinical supervision, university requirements, or official examination guidance. Reference tools such as the Drug Reference, ECG Library, and Auscultation (heart and lung sounds) library are provided strictly for study and exam preparation. They are not intended for clinical diagnosis or treatment, are not a substitute for a qualified healthcare professional, and must never be used to make decisions about an actual patient.',
    list: [
      'No study resource is perfect. Even with careful review, some lessons, questions, answer keys, or explanations may contain mistakes, be out of date, or differ from what your university or examiners teach. xyndrome does not guarantee that every item is 100% correct.',
      'If a Q-Bank answer is marked wrong, or anything else looks incorrect, please tell us. Use the Report button on the question in the Q-Bank, or message us using the WhatsApp button on our website. We review every report and correct confirmed mistakes as soon as we can.',
      'Always check important facts against your standard textbooks, lecture notes, current clinical guidelines, and your teachers. Where xyndrome differs from them, follow your official sources.',
      'Because study material can contain errors and some of it is prepared with AI assistance, you agree that xyndrome is not responsible for an incorrect answer or explanation, and you may not make a claim against xyndrome on the basis that it taught you something wrong. You remain responsible for how you use what you learn, in exams and in practice.',
    ],
  },
  {
    title: '13. Account Decisions',
    body: 'The admin may approve, limit, suspend, or deactivate accounts when needed to protect xyndrome, course content, payments, students, or learning environment. A subscription gives you full access to the study tools, materials, and resources xyndrome provides. What you achieve with that access — your scores, your progress, your results — is shaped by your own dedication, effort, and consistency. xyndrome is here to give you the best possible environment to prepare; the journey and its outcomes are yours to own.',
  },
  {
    title: '14. Limitation of Liability',
    body: 'To the fullest extent permitted by law, xyndrome is not responsible for indirect, incidental, or consequential losses arising from platform use, delayed access, payment-provider delays, internet problems, device issues, or reliance on study material beyond its educational purpose.',
  },
  {
    title: '15. Changes to These Terms',
    body: 'These Terms and Conditions may be updated when platform features, payment flows, legal requirements, or operating practices change. The latest version will be posted on this page.',
  },
  {
    title: '16. Governing Law',
    body: 'These Terms are governed by the laws of Sri Lanka. Any dispute will first be handled through our support team, and if it cannot be settled, by the courts of Sri Lanka. Nothing in these Terms removes rights you have under consumer protection law.',
  },
  {
    title: '17. Contact',
    body: 'For account, subscription, payment, or policy questions, email support@xyndrome.lk or message us using the WhatsApp button on our website.',
  },
];

export function TermsPage() {
  return (
    <main className="min-h-dvh px-[clamp(20px,4vw,40px)] py-[clamp(40px,6vw,80px)]">
      <PageMeta
        title="Terms and Conditions"
        description="Terms and conditions for xyndrome student accounts, digital course access, Apple in-app subscriptions, refunds, and platform rules."
        path="/terms"
      />
      <div className="mx-auto grid w-full max-w-[900px] gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <XyndromeBrand
            className="min-w-0"
            markSize={38}
            subtitle="Terms and Conditions"
            textClassName="!font-extrabold"
          />

          <div className={ui.buttonRow}>
            <Link to="/privacy-policy" className={ui.secondaryAction}>Privacy</Link>
            <Link to="/refund-policy" className={ui.secondaryAction}>Refunds</Link>
          </div>
        </div>

        <section className={ui.pageCard}>
          <div className={ui.eyebrow}>Student Agreement</div>
          <h1 className="mt-3 mb-4 font-display text-[28px] font-extrabold leading-tight text-ink-strong">Terms &amp; Conditions</h1>
          <p className="m-0 text-[14.5px] leading-[1.75] text-ink-soft">
            Last updated: December 7, 2026. These terms explain the rules for using xyndrome, creating an account,
            buying digital subscription access, and paying for it, including by in-app purchase through the Apple App Store.
            {' '}Read the <Link to="/privacy-policy" className="font-bold text-brand-primary no-underline">Privacy Policy</Link> and <Link to="/refund-policy" className="font-bold text-brand-primary no-underline">Refund Policy</Link> for more details.
          </p>

          {sections.map((section) => (
            <div key={section.title} className="mt-7 grid gap-2">
              <h2 className="m-0 text-lg font-extrabold text-ink-strong">{section.title}</h2>
              {section.body ? <p className="m-0 text-[14.5px] leading-[1.75] text-ink-soft">{section.body}</p> : null}
              {section.list ? (
                <ul className="m-0 grid gap-2 pl-5">
                  {section.list.map((item) => (
                    <li className="list-disc text-[14.5px] leading-[1.75] text-ink-soft" key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
