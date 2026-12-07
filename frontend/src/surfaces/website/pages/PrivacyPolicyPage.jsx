import { Link } from 'react-router-dom';
import { XyndromeBrand } from '../../../shared/brand/XyndromeBrand.jsx';
import { PageMeta } from '../../../shared/seo/PageMeta.jsx';
import { ui } from '../../../shared/styles/tailwindClasses.js';

const sections = [
  {
    title: '1. Information We Collect',
    body: 'We collect the information needed to create and manage your student account, provide lessons and quizzes, process subscriptions, and support your learning progress.',
    list: [
      'Account details such as name, email address, password, role, status, the country and university you give when you sign up, and contact information you choose to provide.',
      'If you sign in with Google or Apple, the name and email address they share with us (Apple may give a private relay email instead of your real one). We never receive your Google or Apple password.',
      'Learning activity such as quiz attempts, answers, scores, bookmarks, lesson progress, generated study content, and subscription access history.',
      'Payment and order details such as plan, coupon code, order ID, transaction status, amount, currency, billing contact details, payment reference, and any payment proof you upload.',
      'In-app purchase details for the iOS app, such as the Apple product bought, transaction identifiers, purchase and expiry dates, and renewal or cancellation status reported by Apple. We never receive your card details or Apple ID password.',
      'Technical information such as IP address, device/browser details, login sessions, the time of your last sign-in and whether it was in the app or on the website, security logs, cookies, local storage, and usage activity needed to run xyndrome.',
      'A push notification token for your device, if you allow notifications in the app, so we can send study reminders and new-content alerts. You can turn notifications off in your device settings at any time.',
      'Text or files you choose to paste or upload into study tools such as AI Notes.',
    ],
  },
  {
    title: '2. How We Use Information',
    list: [
      'To create accounts, sign users in, and keep xyndrome secure.',
      'To deliver lessons, MCQs, quizzes, results, analytics, and subscription-based access.',
      'To create payment orders, apply coupons, verify payment notifications, and activate subscriptions after successful payment.',
      'To send account, subscription, payment, support, and important service messages.',
      'To improve question quality, platform performance, content planning, and student learning experience.',
      'To investigate misuse, protect course content, enforce terms, and comply with legal or administrative obligations.',
    ],
  },
  {
    title: '3. Payments',
    body: 'Online card and payment details are handled by the payment provider used, and in-app purchases are handled by Apple. xyndrome stores order and transaction records, but does not store full card numbers, card security codes, or sensitive card verification data on xyndrome servers.',
  },
  {
    title: '4. Coupons and Billing Details',
    body: 'When you use a coupon or complete checkout, we may collect billing name, email, phone number, address, city, and country so the order can be created correctly and sent to the payment provider.',
  },
  {
    title: '5. Cookies and Sessions',
    body: 'We may use cookies, local storage, or similar browser storage to keep you signed in, remember preferences, improve performance, and protect the platform from unauthorized access. Some parts of xyndrome may not work correctly if these are disabled.',
  },
  {
    title: '6. Sharing Information',
    body: 'We do not sell student personal information. We may share limited information only when needed to run xyndrome, process payments, provide support, protect the platform, or comply with lawful requests.',
    list: [
      'Payment processors receive the checkout and billing information needed to process payments and send payment status notifications.',
      'Apple processes in-app purchases under its own privacy policy and sends us purchase, renewal, and cancellation notifications so we can set your access correctly.',
      'Service providers process information on our behalf for hosting, security and content delivery (such as Cloudflare), email delivery, and storage.',
      'Google and Apple, if you choose to sign in with them, under their own privacy policies.',
      'AI service providers: when you use AI Notes or similar tools, the text you submit is sent to an AI provider to generate your notes. Do not paste patient-identifiable or other sensitive personal information into these tools.',
      'YouTube, when you play an embedded lesson video, under Google’s privacy policy.',
      'Admins and authorized staff may access student account, subscription, and learning records only for platform operations and support.',
    ],
  },
  {
    title: '7. Security',
    body: 'We use reasonable technical and administrative safeguards to protect account, payment, and learning data. No internet system is perfectly secure, so students should protect passwords, keep devices secure, and avoid sharing account access.',
  },
  {
    title: '8. Data Retention',
    body: 'We keep account, learning, audit, and transaction records for as long as needed to provide xyndrome, resolve disputes, maintain subscription history, improve academic support, and meet legal or accounting requirements. If you delete your account, your name, email address, profile photo, country, university, sign-in details and device push tokens are removed, and your account can no longer be identified. Payment records, such as bank-transfer and card payments, are kept with the email address used to pay for accounting and refund purposes; Apple in-app purchases are handled by Apple and are not kept this way. Signing up again later creates a new account that is not linked to the deleted one.',
  },
  {
    title: '9. Your Rights',
    body: 'Under Sri Lanka’s Personal Data Protection Act, No. 9 of 2022, and similar laws, you have rights over your personal data. To use any of them, email support@xyndrome.lk from the email address on your account.',
    list: [
      'Access: ask what personal data we hold about you and get a copy.',
      'Correction: update basic details in your profile, or ask us to correct anything that is wrong.',
      'Deletion: delete your account yourself from your Profile in the app or on the website, or ask us to do it.',
      'Withdraw consent: turn off notifications in your device settings, or ask us to stop any optional processing.',
      'Some records, such as payment, audit, security, and subscription history, may need to be retained where required for legitimate business, security, or legal reasons.',
    ],
  },
  {
    title: '10. Student Content and Public Areas',
    body: 'If xyndrome includes comments, reports, discussions, or other shared areas, avoid posting sensitive personal information. Content shared in these areas may be visible to admins or other authorized users depending on the feature.',
  },
  {
    title: '11. Children',
    body: 'xyndrome is intended for medical students and adult learners. We do not knowingly collect personal information from children.',
  },
  {
    title: '12. Changes to This Policy',
    body: 'We may update this Privacy Policy when the platform, payment flow, legal requirements, or operating practices change. The latest version will be posted on this page with the updated date.',
  },
  {
    title: '13. Contact',
    body: 'For privacy questions, account data requests, or payment record questions, email support@xyndrome.lk or message us using the WhatsApp button on our website.',
  },
];

export function PrivacyPolicyPage() {
  return (
    <main className="min-h-dvh px-[clamp(20px,4vw,40px)] py-[clamp(40px,6vw,80px)]">
      <PageMeta
        title="Privacy Policy"
        description="Privacy policy for xyndrome student accounts, learning activity, payments and Apple in-app purchases, subscriptions, security logs, and support."
        path="/privacy-policy"
      />
      <div className="mx-auto grid w-full max-w-[900px] gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <XyndromeBrand
            className="min-w-0"
            markSize={38}
            subtitle="Privacy Policy"
            textClassName="!font-extrabold"
          />

          <div className={ui.buttonRow}>
            <Link to="/terms" className={ui.secondaryAction}>Terms</Link>
            <Link to="/cookie-policy" className={ui.secondaryAction}>Cookies</Link>
          </div>
        </div>

        <section className={ui.pageCard}>
          <div className={ui.eyebrow}>Student Data Protection</div>
          <h1 className="mt-3 mb-4 font-display text-[28px] font-extrabold leading-tight text-ink-strong">Privacy Policy</h1>
          <p className="m-0 text-[14.5px] leading-[1.75] text-ink-soft">
            Last updated: December 7, 2026. This policy explains how xyndrome collects, uses, protects, and shares
            information when students use the website and iOS app, learning tools, subscriptions, coupons, checkout, and in-app purchases.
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
