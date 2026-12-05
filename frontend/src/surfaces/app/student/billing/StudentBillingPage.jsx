import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cancelPendingSubscriptionInvoice, fetchMySubscription, readMySubscriptionCache, requestSubscription } from '../../../../shared/api/subscriptions.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { AppHeader } from '../../../../shared/layout/AppHeader.jsx';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';
import { FeedbackNotice } from '../../../../shared/ui/FeedbackNotice.jsx';
import './StudentBillingPage.css';

// "17,490.00" with thousands commas (2026-11-20; was "17490.00").
function money(value) {
  return Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function featureMessageForKey(featureKey) {
  if (featureKey === 'aiNotes' || featureKey === 'notesCanvasStudyMode') {
    return 'Lessons study mode is included with selected subscriptions.';
  }
  if (featureKey === 'advancedInsights' || featureKey === 'performanceAnalytics') {
    return 'Your current subscription does not include advanced performance analytics yet.';
  }
  if (featureKey === 'examMode') {
    return 'Your current subscription does not include exam mode yet.';
  }
  if (featureKey === 'practiceMode') {
    return 'Your current subscription does not include practice mode yet.';
  }
  if (featureKey === 'aiQuizGenerator') {
    return 'Your current subscription does not include the AI quiz generator yet.';
  }
  return '';
}

const recommendedPlanSlugs = ['quick-revision-7d', 'monthly-prep-1m', 'complete-prep-3m', 'master-prep-6m'];

const planMarketing = {
  'quick-revision-7d': {
    badge: 'Trial',
    headline: 'Best for last-minute MCQ practice.',
    cta: 'Start quick revision',
  },
  'monthly-prep-1m': {
    badge: 'Starter',
    headline: 'Best for a focused month of study.',
    cta: 'Start monthly prep',
  },
  'complete-prep-3m': {
    badge: 'Most Popular',
    headline: 'Best balance of time, price, and full preparation.',
    cta: 'Choose complete prep',
  },
  'master-prep-6m': {
    badge: 'Best Value',
    headline: 'Lowest monthly cost for long-term preparation.',
    cta: 'Choose best value',
  },
};


function getSavingsPercent(plan) {
  const regular = Number(plan?.regularPrice || 0);
  const effective = Number(plan?.effectivePrice || 0);
  if (!regular || !effective || regular <= effective) return 0;
  return Math.round(((regular - effective) / regular) * 100);
}

function getPlanEndDate(plan) {
  const days = Number(plan?.durationDays || 0);
  if (!days) return '';
  const date = new Date();
  date.setDate(date.getDate() + Math.max(1, days) - 1);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatPlanPrice(plan) {
  if (String(plan?.slug || '').toLowerCase() === 'free' || Number(plan?.effectivePrice || 0) <= 0) {
    return 'Free';
  }
  return `${plan.currency} ${money(plan.effectivePrice || 0)}`;
}

function formatBillingAmount(currency, amount) {
  return `${currency || 'LKR'} ${money(amount || 0)}`;
}

function isFreePlanSubscription(subscription) {
  const status = String(subscription?.paymentStatus || '').trim().toLowerCase();
  const planName = String(subscription?.planName || '').trim().toLowerCase();
  return Boolean(subscription?.isFreePlan)
    || status === 'free_plan'
    || status === 'free'
    || status === 'waived'
    || (planName === 'free' && Number(subscription?.planEffectivePrice || 0) <= 0);
}

function requestTone(status) {
  if (status === 'approved') {
    return {
      card: 'border-line-soft bg-surface-1',
      badge: 'bg-brand-success/12 text-brand-success',
      title: 'APPROVED',
    };
  }
  if (status === 'rejected') {
    return {
      card: 'border-brand-error/25 bg-brand-error/8',
      badge: 'bg-brand-error/10 text-brand-error',
      title: 'REJECTED',
    };
  }
  if (status === 'cancelled') {
    return {
      card: 'border-line-soft bg-surface-1',
      badge: 'bg-surface-2 text-ink-muted',
      title: 'CANCELLED',
    };
  }
  return {
    card: 'border-[color-mix(in_srgb,var(--app-warning)_28%,transparent)] bg-[var(--app-warning-soft)]',
    badge: 'bg-[var(--app-warning-soft)] text-[var(--app-warning)]',
    title: 'WAITING',
  };
}

function normalizeBillingData(data) {
  return {
    currentSubscription: data?.currentSubscription || null,
    history: Array.isArray(data?.history) ? data.history : [],
    availablePlans: Array.isArray(data?.availablePlans) ? data.availablePlans : [],
    requests: Array.isArray(data?.requests) ? data.requests : [],
    payment: data?.payment || null,
  };
}


// A section that folds to one tappable line on phones (2026-12-05). Open by
// default on wider screens; the student taps the line to show or hide it.
function BillingFold({ title, count, children }) {
  const [open, setOpen] = useState(() => (
    typeof window === 'undefined' || !window.matchMedia ? true : !window.matchMedia('(max-width: 640px)').matches
  ));
  return (
    <section className={cx(ui.panelCard, 'billing-group billing-fold max-[520px]:p-3.5', open && 'is-open')}>
      <button type="button" className="billing-fold__head" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="billing-fold__title">{title}</span>
        {count ? <span className="billing-fold__count">{count}</span> : null}
        <svg className="billing-fold__chev" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? <div className="billing-fold__body">{children}</div> : null}
    </section>
  );
}

const billingUi = {
  planCarousel:
    'grid grid-cols-4 gap-4 max-[1180px]:grid-cols-2 max-[640px]:-mx-4 max-[640px]:flex max-[640px]:snap-x max-[640px]:snap-mandatory max-[640px]:overflow-x-auto max-[640px]:overscroll-x-contain max-[640px]:scroll-smooth max-[640px]:px-4 max-[640px]:pb-3 max-[640px]:[-webkit-overflow-scrolling:touch] max-[520px]:-mx-3.5 max-[520px]:gap-3 max-[520px]:px-3.5',
  planCarouselItem:
    'min-w-0 [&>article]:h-full max-[640px]:w-[76%] max-[640px]:min-w-[240px] max-[640px]:shrink-0 max-[640px]:snap-start',
};

// "7 days", "1 month", "3 months", "1 year" from the plan's day count.
function planLengthText(days) {
  const value = Number(days || 0);
  if (!value) return '';
  if (value >= 360 && value % 365 <= 5) { const years = Math.round(value / 365); return `${years} year${years === 1 ? '' : 's'}`; }
  if (value % 30 === 0) { const months = value / 30; return `${months} month${months === 1 ? '' : 's'}`; }
  return `${value} day${value === 1 ? '' : 's'}`;
}

// Paid price with the old price struck through under it, when it was cheaper.
function PriceStack({ currency, paid, original }) {
  const paidValue = Number(paid || 0);
  const originalValue = Number(original || 0);
  return (
    <span className="billing-price">
      <span>{formatBillingAmount(currency, paidValue)}</span>
      {originalValue > paidValue ? <s>{formatBillingAmount(currency, originalValue)}</s> : null}
    </span>
  );
}

// Before any offer or coupon: the plan's regular price, or paid + coupon discount.
function requestOriginalAmount(request) {
  const paid = Number(request?.paymentAmount ?? request?.planEffectivePrice ?? 0);
  const withCoupon = paid + Number(request?.discountAmount || 0);
  const regular = request?.planOfferEnabled ? Number(request?.planRegularPrice || 0) : 0;
  return Math.max(withCoupon, regular);
}

// "Complete Prep - 3 Month" → ["Complete Prep", "3 Month"] for short rows.
function splitPlanName(name) {
  const [base, ...rest] = String(name || '').split(/\s+[-–]\s+/);
  return [base || String(name || ''), rest.join(' - ')];
}

function shortDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}

function titleWord(value) {
  const text = String(value || '').replace(/_/g, ' ').trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

export function StudentBillingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [billing, setBilling] = useState(() => normalizeBillingData(readMySubscriptionCache()));
  const [loading, setLoading] = useState(() => readMySubscriptionCache() === undefined);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [requestingPlanId, setRequestingPlanId] = useState(null);
  const [payingPlanId, setPayingPlanId] = useState(null);
  const [cancellingInvoiceId, setCancellingInvoiceId] = useState(null);
  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      // 10.50 F3: while the saved copy shows a request waiting for the admin,
      // ask the server (≤ 4 rows) instead of showing the 1-hour saved copy —
      // so an approval or rejection shows on the next visit or reload.
      const saved = readMySubscriptionCache();
      const waiting = Array.isArray(saved?.requests) && saved.requests.some((request) => request?.status === 'pending');
      const data = await fetchMySubscription({ force: waiting });
      setBilling(normalizeBillingData(data));
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load subscription details'));
    } finally {
      setLoading(false);
    }
  }

  const current = billing.currentSubscription;
  // An ended plan is no longer "current": its card must offer Renew, not hide the button.
  const currentExpired = current?.computedStatus === 'expired';
  const availablePlans = (Array.isArray(billing.availablePlans) ? billing.availablePlans : []).filter(Boolean);
  // The plan to offer a Renew button for: the expired one, if it's still sold and paid.
  const expiredPlan = currentExpired
    ? availablePlans.find((plan) => plan?.id === current?.planId && Number(plan.effectivePrice || 0) > 0) || null
    : null;
  const history = (Array.isArray(billing.history) ? billing.history : []).filter(Boolean);
  const billableHistory = useMemo(() => history.filter((subscription) => !isFreePlanSubscription(subscription)), [history]);
  const requests = (Array.isArray(billing.requests) ? billing.requests : []).filter(Boolean);
  const lockedFeature = location.state?.lockedFeature || '';
  const purchaseScope = location.state?.accessScope || '';
  const paymentNotice = String(location.state?.paymentNotice || '').trim();
  const purchaseCourseIds = useMemo(
    () => (Array.isArray(location.state?.courseIds) ? location.state.courseIds.map(Number).filter(Boolean) : []),
    [location.state?.courseIds]
  );
  const purchaseLessonIds = useMemo(
    () => (Array.isArray(location.state?.lessonIds) ? location.state.lessonIds.map(Number).filter(Boolean) : []),
    [location.state?.lessonIds]
  );
  const purchaseSelectionNote = String(location.state?.customSelectionNote || '').trim();
  const upgradeMessage = featureMessageForKey(lockedFeature);

  const recommendedPlanId = useMemo(() => {
    const recommended = availablePlans.find((plan) => plan?.recommended);
    return recommended?.id || availablePlans.find((plan) => plan?.slug === 'complete-prep-3m')?.id || null;
  }, [availablePlans]);

  const recommendedPlans = useMemo(() => {
    return recommendedPlanSlugs
      .map((slug) => availablePlans.find((plan) => plan?.slug === slug))
      .filter(Boolean);
  }, [availablePlans]);

  const recommendedCarouselPlans = recommendedPlans.length ? recommendedPlans : availablePlans.filter((plan) => plan.slug !== 'free').slice(0, 4);

  const pendingPlanIds = useMemo(() => new Set(
    requests
      .filter((request) => request?.status === 'pending')
      .map((request) => Number(request.planId))
  ), [requests]);
  const pendingInvoiceRequests = useMemo(() => (
    requests.filter((request) => (
      request?.status === 'pending'
      && request?.invoiceId
      && (request?.paymentMethod === 'bank_transfer' || request?.paymentMethod === 'payhere')
    ))
  ), [requests]);
  // 2026-12-05: "Pending invoices" = still needs a slip; slips already sent sit
  // in their own "Waiting for approval" group.
  const unpaidInvoiceRequests = useMemo(() => pendingInvoiceRequests.filter((request) => !request.paymentProofDataUrl), [pendingInvoiceRequests]);
  const awaitingApprovalRequests = useMemo(() => pendingInvoiceRequests.filter((request) => request.paymentProofDataUrl), [pendingInvoiceRequests]);
  const pendingInvoiceByPlanId = useMemo(() => new Map(
    pendingInvoiceRequests.map((request) => [Number(request.planId), request])
  ), [pendingInvoiceRequests]);
  const currentIsFreePlan = isFreePlanSubscription(current);
  const currentDaysRemaining = currentIsFreePlan ? 0 : Math.max(0, Number(current?.daysRemaining || 0));
  const currentDurationDays = Math.max(1, Number(current?.planDurationDays || 0));
  const currentProgressPercent = current && !currentIsFreePlan
    ? Math.max(0, Math.min(100, Math.round((currentDaysRemaining / currentDurationDays) * 100)))
    : 0;

  async function handleRequestPlan(plan, messageOverride = '', extraState = {}) {
    setError('');
    setSuccess('');
    setRequestingPlanId(plan.id);
    try {
      await requestSubscription({
        planId: plan.id,
        message: messageOverride || (current ? `Requesting upgrade from ${current.planName || 'current plan'} to ${plan.name}.` : `Requesting subscription to ${plan.name}.`),
        accessScope: extraState.accessScope || 'all',
        courseIds: extraState.accessScope === 'courses' ? extraState.courseIds || [] : [],
        lessonIds: extraState.accessScope === 'lessons' ? extraState.lessonIds || [] : [],
      });
      setSuccess(`Request sent for ${plan.name}. An admin can review and activate it.`);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to send subscription request'));
    } finally {
      setRequestingPlanId(null);
    }
  }

  const purchaseCheckoutState = useMemo(() => {
    if (purchaseScope === 'courses' && purchaseCourseIds.length) {
      return {
        accessScope: 'courses',
        courseIds: purchaseCourseIds,
        lessonIds: [],
        customSelectionNote: purchaseSelectionNote || `Selected courses: ${purchaseCourseIds.join(', ')}`,
      };
    }
    if (purchaseScope === 'lessons' && purchaseLessonIds.length) {
      return {
        accessScope: 'lessons',
        courseIds: [],
        lessonIds: purchaseLessonIds,
        customSelectionNote: purchaseSelectionNote || `Selected lessons: ${purchaseLessonIds.join(', ')}`,
      };
    }
    return {};
  }, [purchaseCourseIds, purchaseLessonIds, purchaseScope, purchaseSelectionNote]);

  function handleCheckoutPlan(plan, extraState = {}) {
    const pendingInvoice = pendingInvoiceByPlanId.get(Number(plan.id));
    if (pendingInvoice?.paymentProofDataUrl) {
      setSuccess('Payment proof already uploaded. Waiting for admin approval.');
      setPayingPlanId(null);
      return;
    }

    setPayingPlanId(plan.id);
    navigate(`/subscriptions/checkout/${plan.id}`, {
      state: {
        ...purchaseCheckoutState,
        ...extraState,
        createManualInvoice: false,
        paymentCartNotice: pendingInvoice?.invoiceId
          ? `This package is already in your payment cart. Invoice #${pendingInvoice.invoiceId} is ready. Upload your bank slip to continue.`
          : '',
      },
    });
  }

  async function handleRemovePendingInvoice(request) {
    if (!request?.id || request?.status !== 'pending') return;
    if (request.paymentProofDataUrl) {
      setError('Payment proof is already uploaded. Please wait for admin approval or contact support.');
      return;
    }

    const invoiceId = String(request.invoiceId || '').trim();
    const confirmed = window.confirm(
      invoiceId
        ? `Remove pending invoice #${invoiceId}? You can create a new invoice for this package afterwards.`
        : 'Remove this pending invoice? You can create a new invoice for this package afterwards.'
    );
    if (!confirmed) return;

    setError('');
    setSuccess('');
    setCancellingInvoiceId(request.id);
    try {
      await cancelPendingSubscriptionInvoice(request.id);
      setSuccess(invoiceId ? `Invoice #${invoiceId} removed.` : 'Pending invoice removed.');
      await load();
    } catch (cancelError) {
      setError(getErrorMessage(cancelError, 'Unable to remove pending invoice'));
    } finally {
      setCancellingInvoiceId(null);
    }
  }

  function renderPlanCard(plan, options = {}) {
    const isExpiredPlan = currentExpired && current?.planId === plan.id;
    const isCurrent = current?.planId === plan.id && !currentExpired;
    const isFreePlan = String(plan?.slug || '').toLowerCase() === 'free' || Number(plan?.effectivePrice || 0) <= 0;
    const isRecommended = recommendedPlanId === plan.id || options.highlight;
    const hasOffer = Boolean(plan.offerEnabled && plan.offerPrice !== null && Number(plan.regularPrice || 0) > Number(plan.effectivePrice || 0));
    const savingsPercent = getSavingsPercent(plan);
    const planEndDate = getPlanEndDate(plan);
    const marketing = planMarketing[plan.slug] || {};
    const primaryBadge = options.badge || marketing.badge || (isRecommended ? 'Most Popular' : '');
    const canOpenCheckout = !options.requestOnly && !isCurrent && Number(plan.effectivePrice || 0) > 0;
    const pendingInvoice = pendingInvoiceByPlanId.get(Number(plan.id));
    const pendingInvoiceProofUploaded = Boolean(pendingInvoice?.paymentProofDataUrl);

    // Same five rows on every card (2026-12-05): badge · name · length · price · button.
    const shortName = String(plan.name || '').split(/\s+[-–]\s+/)[0] || plan.name;
    const badgeText = isCurrent ? 'Current plan' : primaryBadge;
    const buttonLabel = pendingInvoiceProofUploaded ? 'Waiting for approval'
      : pendingInvoice ? 'Continue payment'
      : payingPlanId === plan.id ? 'Opening...'
      : isExpiredPlan ? 'Renew' : 'Choose plan';

    return (
      <article
        className={cx('plan-card', isRecommended && !isCurrent && 'is-popular', isCurrent && 'is-current')}
        key={plan.id}
      >
        <div className="plan-card__top">
          <span className={cx('plan-card__badge', !badgeText && 'is-empty')}>{badgeText || ' '}</span>
          {hasOffer ? <span className="plan-card__off">{savingsPercent ? `${savingsPercent}% off` : 'Offer'}</span> : null}
        </div>
        <h3 className="plan-card__name">{shortName}</h3>
        <span className="plan-card__length">
          {isFreePlan ? 'No expiry' : isCurrent && planEndDate ? `Until ${planEndDate}` : planLengthText(plan.durationDays)}
        </span>
        <div className="plan-card__price">
          <strong>{formatPlanPrice(plan)}</strong>
          <s className={hasOffer ? '' : 'is-empty'}>{hasOffer ? `${plan.currency} ${money(plan.regularPrice)}` : ' '}</s>
        </div>
        <div className="plan-card__action">
          {canOpenCheckout ? (
            <button
              type="button"
              className={cx('plan-card__button', !pendingInvoice && isRecommended && 'is-primary', pendingInvoiceProofUploaded && 'is-waiting')}
              disabled={payingPlanId === plan.id || pendingInvoiceProofUploaded}
              onClick={() => handleCheckoutPlan(plan, options.checkoutState || {})}
            >
              {buttonLabel}
            </button>
          ) : options.requestOnly ? (
            <button
              type="button"
              className="plan-card__button"
              disabled={pendingPlanIds.has(Number(plan.id)) || requestingPlanId === plan.id || payingPlanId === plan.id}
              onClick={() => handleRequestPlan(plan, options.requestMessage || '', options.checkoutState || {})}
            >
              {pendingPlanIds.has(Number(plan.id)) ? 'Request pending' : requestingPlanId === plan.id ? 'Sending...' : options.requestLabel || 'Ask admin'}
            </button>
          ) : (
            <span className="plan-card__button is-static">{isCurrent ? 'Your plan' : 'Included'}</span>
          )}
        </div>
      </article>
    );
  }

  return (
    <main className="dashboard-page study-hub-page student-billing-page">
      <section className="study-hub-shell grid">
        <AppHeader
          title="Subscriptions"
          breadcrumbPlacement="below"
          breadcrumbInteractive={false}
          breadcrumbUppercaseCurrent
        />

        {error ? <FeedbackNotice tone="error">{error}</FeedbackNotice> : null}
        {success ? <FeedbackNotice tone="success">{success}</FeedbackNotice> : null}
        {upgradeMessage ? <FeedbackNotice tone="error">{upgradeMessage}</FeedbackNotice> : null}
        {purchaseSelectionNote ? <FeedbackNotice tone="success">{purchaseSelectionNote}</FeedbackNotice> : null}
        {paymentNotice ? <FeedbackNotice tone="success">{paymentNotice}</FeedbackNotice> : null}
        <div className="billing-layout">
        {/* Current plan, short (2026-12-05): name + price, then days left and end date. */}
        <section className={cx(ui.panelCard, 'billing-group max-[520px]:p-3.5')}>
          <h2 className="current-plan__label">Current plan</h2>
          {loading ? <div className={ui.emptyBox}>Loading subscription info...</div> : null}
          {!loading && !current ? <p className="billing-row__meta">No plan yet.</p> : null}
          {!loading && current ? (
            // Grouped (2026-12-05): plan + price · facts row · progress.
            <div className="current-plan">
              <div className="current-plan__head">
                <div className="min-w-0">
                  <strong className="current-plan__name">{splitPlanName(current.planName)[0]}</strong>
                  <span className="current-plan__length">{splitPlanName(current.planName)[1] || (currentIsFreePlan ? 'Free plan' : '')}</span>
                </div>
                {currentIsFreePlan ? (
                  <span className="billing-row__free">Free</span>
                ) : (
                  <PriceStack
                    currency={current.planCurrency}
                    paid={current.planEffectivePrice}
                    original={current.planOfferEnabled && current.planOfferPrice !== null ? current.planRegularPrice : 0}
                  />
                )}
              </div>

              {currentIsFreePlan ? (
                <p className="current-plan__note">No expiry. Pick a plan below to open everything.</p>
              ) : (
                <>
                  <div className="current-plan__facts">
                    <div>
                      <span>Status</span>
                      <strong className={current.computedStatus === 'expired' ? 'is-bad' : current.isExpiringSoon ? 'is-warn' : 'is-good'}>
                        {current.computedStatus === 'expired' ? 'Expired' : current.isExpiringSoon ? 'Ending soon' : 'Active'}
                      </strong>
                    </div>
                    <div>
                      <span>Days left</span>
                      <strong>{current.computedStatus === 'expired' ? '0' : Number(currentDaysRemaining || 0).toLocaleString('en-US')}</strong>
                    </div>
                    <div>
                      <span>{current.computedStatus === 'expired' ? 'Ended' : 'Ends'}</span>
                      <strong>{shortDate(current.endDate) || '-'}</strong>
                    </div>
                  </div>
                  {current.computedStatus === 'expired' ? (
                    expiredPlan ? (
                      <button
                        type="button"
                        className={cx(ui.primaryAction, 'current-plan__renew')}
                        disabled={payingPlanId === expiredPlan.id}
                        onClick={() => handleCheckoutPlan(expiredPlan)}
                      >
                        {payingPlanId === expiredPlan.id ? 'Opening...' : 'Renew plan'}
                      </button>
                    ) : null
                  ) : (
                    <div className="billing-row__bar current-plan__bar" aria-label={`${currentProgressPercent}% of the plan left`}>
                      <span style={{ transform: `scaleX(${currentProgressPercent / 100})` }} />
                    </div>
                  )}
                </>
              )}
            </div>
          ) : null}
        </section>

        <section className={cx(ui.panelCard, 'billing-group max-[520px]:p-3.5')}>
          <div className={ui.panelTop}>
            <div>
              <h2 className={ui.panelTitle}>Recommended plans</h2>
              <p className={ui.panelText}>Pick by how long you need to study. Complete Prep suits most students.</p>
            </div>
          </div>

          {loading ? <div className={ui.emptyBox}>Loading plans...</div> : null}
          {!loading && availablePlans.length === 0 ? (
            <div className={ui.emptyBox}>No subscription plans are available right now.</div>
          ) : null}
          {!loading ? (
            <div className={billingUi.planCarousel} aria-label="Recommended subscription plans" tabIndex={0}>
              {recommendedCarouselPlans.map((plan) => (
                <div className={billingUi.planCarouselItem} key={`recommended-${plan.id}`}>
                  {renderPlanCard(plan, {
                    highlight: plan.slug === 'complete-prep-3m',
                    badge: plan.slug === 'complete-prep-3m' ? 'Most Popular' : undefined,
                  })}
                </div>
              ))}
            </div>
          ) : null}
        </section>

        {[
          { key: 'unpaid', title: `Pending invoice${unpaidInvoiceRequests.length === 1 ? '' : 's'}`, list: unpaidInvoiceRequests },
          { key: 'waiting', title: 'Waiting for approval', list: awaitingApprovalRequests },
        ].map((group) => (group.list.length ? (
          <BillingFold key={group.key} title={group.title} count={group.list.length}>
            <div className="billing-list">
              {group.list.map((request) => {
                const proofUploaded = Boolean(request.paymentProofDataUrl);
                return (
                  // Tap the row to open the invoice; X removes it (asks first). 2026-12-05:
                  // no "View invoice" / "Remove" buttons.
                  <article
                    className={cx('billing-invoice-row', !proofUploaded && 'is-tappable')}
                    key={request.id}
                    role={proofUploaded ? undefined : 'button'}
                    tabIndex={proofUploaded ? undefined : 0}
                    aria-label={proofUploaded ? undefined : `Open invoice #${request.invoiceId} for ${request.planName}`}
                    onClick={proofUploaded ? undefined : () => navigate(`/subscriptions/checkout/${request.planId}`)}
                    onKeyDown={proofUploaded ? undefined : (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        navigate(`/subscriptions/checkout/${request.planId}`);
                      }
                    }}
                  >
                    {/* Two short lines: short plan name + price, then length · invoice · status. */}
                    <div className="billing-invoice-row__body">
                      <div className="billing-invoice-row__line">
                        <strong>{splitPlanName(request.planName)[0]}</strong>
                        <PriceStack
                          currency={request.paymentCurrency || request.planCurrency}
                          paid={request.paymentAmount || request.planEffectivePrice || 0}
                          original={requestOriginalAmount(request)}
                        />
                      </div>
                      <span className="billing-invoice-row__meta">
                        {[splitPlanName(request.planName)[1], `#${request.invoiceId}`, request.couponCode].filter(Boolean).join(' · ')}
                        {' · '}
                        <span className={proofUploaded ? 'billing-waiting' : undefined}>{proofUploaded ? 'Slip uploaded' : 'Tap to upload slip'}</span>
                      </span>
                    </div>
                    {proofUploaded ? null : (
                      <>
                        <button
                          type="button"
                          className="billing-invoice-row__x"
                          aria-label={`Remove invoice #${request.invoiceId}`}
                          disabled={cancellingInvoiceId === request.id}
                          onClick={(event) => { event.stopPropagation(); handleRemovePendingInvoice(request); }}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </button>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </BillingFold>
        ) : null))}

        {/* Activity: requests and history grouped in one card (2026-12-05). */}
        {requests.length || (!loading && billableHistory.length) ? (
          <BillingFold title="Activity" count={requests.length + (loading ? 0 : billableHistory.length)}>
            {requests.length ? (
              <>
                <h3 className="billing-subtitle">Requests</h3>
            <div className="billing-list">
              {requests.map((request) => {
                const tone = requestTone(request.status);
                const currency = request.paymentCurrency || request.planCurrency;
                const [baseName, length] = splitPlanName(request.planName);
                return (
                  <div className="billing-row is-plain" key={request.id}>
                    <div className="billing-row__line">
                      <strong>{baseName}</strong>
                      {request.paymentAmount !== null && request.paymentAmount !== undefined ? (
                        <PriceStack currency={currency} paid={request.paymentAmount} original={requestOriginalAmount(request)} />
                      ) : null}
                    </div>
                    <span className="billing-row__meta">
                      <b className={cx('billing-status', `is-${String(request.status || '').toLowerCase()}`)}>{titleWord(String(tone.title || '').toLowerCase())}</b>
                      {[length, request.invoiceId ? `#${request.invoiceId}` : '', request.couponCode, shortDate(request.requestedAt)].filter(Boolean).map((part) => ` · ${part}`).join('')}
                    </span>
                  </div>
                );
              })}
            </div>
              </>
            ) : null}
            {!loading && billableHistory.length ? (
              <>
                <h3 className="billing-subtitle">History</h3>
            <div className="billing-list">
              {billableHistory.map((subscription) => {
                const [baseName, length] = splitPlanName(subscription.planName);
                return (
                  <div className="billing-row is-plain" key={subscription.id}>
                    <div className="billing-row__line">
                      <strong>{baseName}</strong>
                      <PriceStack
                        currency={subscription.planCurrency}
                        paid={subscription.planEffectivePrice}
                        original={subscription.planOfferEnabled ? subscription.planRegularPrice : 0}
                      />
                    </div>
                    <span className="billing-row__meta">
                      <b className={cx('billing-status', `is-${String(subscription.computedStatus || subscription.status || '').toLowerCase()}`)}>
                        {titleWord(subscription.computedStatus || subscription.status)}
                      </b>
                      {[length, `${subscription.startDate || '-'} → ${subscription.endDate || '-'}`].filter(Boolean).map((part) => ` · ${part}`).join('')}
                    </span>
                  </div>
                );
              })}
            </div>
              </>
            ) : null}
          </BillingFold>
        ) : null}
        </div>
      </section>
    </main>
  );
}
