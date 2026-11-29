import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cancelPendingSubscriptionInvoice, fetchMySubscription, readMySubscriptionCache, requestSubscription } from '../../../../shared/api/subscriptions.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { AppHeader } from '../../../../shared/layout/AppHeader.jsx';
import { cx, statusPill, ui } from '../../../../shared/styles/tailwindClasses.js';
import { FeedbackNotice } from '../../../../shared/ui/FeedbackNotice.jsx';
import { formatPaymentStatus } from '../../../../shared/utils/paymentStatus.js';

// "17,490.00" with thousands commas (2026-11-20; was "17490.00").
function money(value) {
  return Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function daysText(count) {
  const n = Math.max(0, Number(count || 0));
  return `${n} ${n === 1 ? 'day' : 'days'}`;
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

function paymentMethodLabel(method) {
  const normalized = String(method || '').trim().toLowerCase();
  if (normalized === 'payhere') return 'Card / PayHere';
  if (normalized === 'bank_transfer') return 'Bank transfer';
  if (normalized === 'coupon') return 'Coupon approval';
  return method || '';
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

function formatRequestDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 16);
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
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

const billingUi = {
  planCard:
    'grid gap-4 rounded-xl border-line-soft bg-surface-card p-4 shadow-sm max-[520px]:gap-3 max-[520px]:rounded-lg max-[520px]:p-3.5',
  cardBadges:
    'flex min-h-7 flex-wrap items-center gap-2 max-[520px]:gap-1.5 [&_span]:max-[520px]:min-h-[24px] [&_span]:max-[520px]:px-2 [&_span]:max-[520px]:text-[11px]',
  planTitle:
    'm-0 text-lg font-extrabold leading-tight text-ink-strong max-[520px]:text-[16px]',
  planDescription:
    'm-0 mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft max-[520px]:text-[12.5px]',
  planPriceBlock:
    'grid gap-1 border-y border-line-soft py-4 max-[520px]:py-3',
  planPrice:
    'text-2xl font-extrabold leading-none text-ink-strong max-[520px]:text-[22px]',
  planFeatureList:
    'grid gap-2 text-[13px] font-semibold text-ink-medium max-[520px]:gap-1.5 max-[520px]:text-[12.5px]',
  planCarousel:
    'grid grid-cols-4 gap-4 max-[1180px]:grid-cols-2 max-[640px]:-mx-4 max-[640px]:flex max-[640px]:snap-x max-[640px]:snap-mandatory max-[640px]:overflow-x-auto max-[640px]:overscroll-x-contain max-[640px]:scroll-smooth max-[640px]:px-4 max-[640px]:pb-3 max-[640px]:[-webkit-overflow-scrolling:touch] max-[520px]:-mx-3.5 max-[520px]:gap-3 max-[520px]:px-3.5',
  planCarouselItem:
    'min-w-0 [&>article]:h-full max-[640px]:w-[76%] max-[640px]:min-w-[240px] max-[640px]:shrink-0 max-[640px]:snap-start',
  historyDesktop:
    'max-[760px]:hidden',
  historyMobile:
    'hidden gap-3 max-[760px]:grid',
};

function normalizeBillingData(data) {
  return {
    currentSubscription: data?.currentSubscription || null,
    history: Array.isArray(data?.history) ? data.history : [],
    availablePlans: Array.isArray(data?.availablePlans) ? data.availablePlans : [],
    requests: Array.isArray(data?.requests) ? data.requests : [],
    payment: data?.payment || null,
  };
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

  function optionCardClass(isSelected) {
    return cx(
      'flex min-h-[82px] cursor-pointer items-start gap-3 rounded-lg border bg-surface-1 p-3 text-left shadow-xs transition-[background,border-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-brand-primary/35 active:scale-[0.98]',
      isSelected
        ? 'border-brand-primary/60 bg-[color-mix(in_srgb,var(--surface-1)_84%,var(--color-primary-light))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_12%,transparent)]'
        : 'border-line-soft'
    );
  }

  function optionTickClass(isSelected) {
    return cx(
      'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-[11px] font-black',
      isSelected
        ? 'border-brand-primary/40 bg-[var(--color-primary-light)] text-brand-primary'
        : 'border-line-medium bg-surface-2 text-transparent'
    );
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
    const featureLabels = (Array.isArray(plan.enabledFeatures) ? plan.enabledFeatures : [])
      .map((feature) => feature?.featureName)
      .filter(Boolean)
      .slice(0, 3);

    return (
      <article className={cx(
        ui.compactPanelCard,
        billingUi.planCard,
        isRecommended && 'border-brand-primary/35',
        isCurrent && 'border-brand-success/35'
      )} key={plan.id}>
        <div className="grid gap-3">
          <div className={billingUi.cardBadges}>
            {isCurrent ? <span className={statusPill('active')}>Current</span> : null}
            {primaryBadge ? <span className={ui.tablePill}>{primaryBadge}</span> : null}
            {hasOffer ? <span className={ui.tablePill}>{savingsPercent ? `${savingsPercent}% off` : 'Offer'}</span> : null}
          </div>
          <div>
            <h3 className={billingUi.planTitle}>{plan.name}</h3>
            <p className={billingUi.planDescription}>{plan.description || 'Subscription plan description.'}</p>
          </div>
        </div>

        <div className={billingUi.planPriceBlock}>
          <div className="flex flex-wrap items-baseline gap-2">
            <strong className={billingUi.planPrice}>{formatPlanPrice(plan)}</strong>
            <span className="text-xs font-bold text-ink-muted">{isFreePlan ? 'Unlimited access' : `/ ${plan.durationDays} days`}</span>
          </div>
          {hasOffer ? (
            <span className="text-xs font-semibold text-ink-muted">
              Regular <span className="line-through">{plan.currency} {money(plan.regularPrice)}</span>
            </span>
          ) : null}
          {isCurrent && !isFreePlan && planEndDate ? <span className="text-xs font-semibold text-ink-muted">Access until {planEndDate}</span> : null}
        </div>

        <div className={billingUi.planFeatureList}>
          {(featureLabels.length ? featureLabels : [plan.slug?.includes('quick-revision') ? 'MCQ practice' : 'Lessons and practice']).map((label) => (
            <span className="flex items-center gap-2" key={label}>
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-brand-primary/10 text-[11px] font-black text-brand-primary">✓</span>
              <span className="min-w-0 truncate">{label}</span>
            </span>
          ))}
        </div>

        <div className="mt-auto grid gap-2">
          {canOpenCheckout ? (
            <button
              type="button"
              className={pendingInvoice ? ui.secondaryAction : ui.primaryAction}
              disabled={payingPlanId === plan.id}
              onClick={() => handleCheckoutPlan(plan, options.checkoutState || {})}
            >
              {pendingInvoiceProofUploaded ? 'Waiting for approval' : pendingInvoice ? 'Continue payment' : payingPlanId === plan.id ? 'Opening checkout...' : isExpiredPlan ? 'Renew' : 'Choose plan'}
            </button>
          ) : null}
          {options.requestOnly ? (
            <button
              type="button"
              className={pendingPlanIds.has(Number(plan.id)) ? ui.secondaryAction : ui.primaryAction}
              disabled={pendingPlanIds.has(Number(plan.id)) || requestingPlanId === plan.id || payingPlanId === plan.id}
              onClick={() => handleRequestPlan(plan, options.requestMessage || '', options.checkoutState || {})}
            >
              {pendingPlanIds.has(Number(plan.id)) ? 'Request pending' : requestingPlanId === plan.id ? 'Sending...' : options.requestLabel || 'Ask admin'}
            </button>
          ) : null}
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
        {pendingInvoiceRequests.length ? (
          <section className={cx(ui.panelCard, 'border-[color-mix(in_srgb,var(--app-warning)_28%,transparent)] bg-[var(--app-warning-soft)] max-[520px]:p-3.5')}>
            <div className={ui.panelTop}>
              <div>
                <h2 className={ui.panelTitle}>Pending invoice</h2>
                <p className={ui.panelText}>Complete your bank transfer or wait for admin approval. A new invoice will not be created for the same package.</p>
              </div>
            </div>
            <div className="grid gap-2">
              {pendingInvoiceRequests.map((request) => {
                const proofUploaded = Boolean(request.paymentProofDataUrl);
                return (
                  <article className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line-soft bg-surface-card px-4 py-3 shadow-xs" key={request.id}>
                    <div className="min-w-0">
                      <strong className="block text-sm text-ink-strong">{request.planName}</strong>
                      <span className="mt-1 block text-[12px] font-semibold text-ink-soft">
                        Invoice #{request.invoiceId} • {formatBillingAmount(request.paymentCurrency || request.planCurrency, request.paymentAmount || request.planEffectivePrice || 0)}
                      </span>
                      {request.couponCode ? (
                        <span className="mt-1 block text-[12px] font-semibold text-brand-primary">
                          Coupon {request.couponCode} applied
                          {Number(request.discountAmount || 0) > 0 ? ` • Saved ${formatBillingAmount(request.paymentCurrency || request.planCurrency, request.discountAmount)}` : ''}
                        </span>
                      ) : null}
                      <span className="mt-1 block text-[12px] font-semibold text-ink-soft">
                        {proofUploaded ? 'Payment proof uploaded. Waiting for admin approval.' : 'Upload your bank slip to complete this payment.'}
                      </span>
                    </div>
                    {/* One row at every width: on a phone the two buttons share the full width
                        side by side instead of wrapping onto two lines. */}
                    <div className="flex w-full flex-nowrap items-center gap-2 min-[521px]:w-auto [&>button]:min-w-0 [&>button]:flex-1 [&>button]:whitespace-nowrap">
                      <button
                        type="button"
                        className={proofUploaded ? ui.secondaryAction : ui.primaryAction}
                        disabled={proofUploaded}
                        onClick={() => navigate(`/subscriptions/checkout/${request.planId}`)}
                      >
                        {proofUploaded ? 'Waiting for approval' : 'View invoice'}
                      </button>
                      {!proofUploaded ? (
                        <button
                          type="button"
                          className={ui.secondaryAction}
                          disabled={cancellingInvoiceId === request.id}
                          onClick={() => handleRemovePendingInvoice(request)}
                        >
                          {cancellingInvoiceId === request.id ? 'Removing...' : 'Remove'}
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className={cx(ui.panelCard, 'max-[520px]:p-3.5')}>
          <div className={ui.panelTop}>
            <div>
              <h2 className={ui.panelTitle}>Current subscription</h2>
              <p className={ui.panelText}>{currentIsFreePlan ? 'Your Free Plan access is active without payment or expiry details.' : 'Your active plan, billing window, and currently enabled study features.'}</p>
            </div>
          </div>

          {loading ? <div className={ui.emptyBox}>Loading subscription info...</div> : null}
          {!loading && !current ? (
            <div className={ui.emptyBox}>No subscription has been assigned to your account yet.</div>
          ) : null}
          {!loading && current ? (
            <article className="grid gap-5 max-[520px]:gap-4">
              <div className="grid gap-5 max-[520px]:gap-4">
                <div className="flex flex-wrap items-start justify-between gap-4 max-[520px]:gap-3">
                  <div className="min-w-0">
                    <h3 className="mb-1 text-2xl font-extrabold leading-tight text-ink-strong max-[520px]:text-[20px]">{current.planName}</h3>
                    <p className="m-0 text-[13px] font-semibold text-ink-soft">
                      {currentIsFreePlan ? 'Your LMS Free Plan is active' : 'Your current LMS subscription package'}
                    </p>
                  </div>
                  {currentIsFreePlan ? (
                    <div className="min-w-[190px] text-right max-[640px]:w-full max-[640px]:text-left">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-brand-success">Free Plan</span>
                      <strong className="mt-1 block text-2xl font-extrabold text-brand-success">Unlimited days</strong>
                    </div>
                  ) : (
                    <div className="min-w-[190px] text-right max-[640px]:w-full max-[640px]:text-left">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">Paid amount</span>
                      <strong className="mt-1 block text-2xl font-extrabold text-brand-primary">
                        {current.planCurrency} {money(current.planEffectivePrice)}
                      </strong>
                      {current.planOfferEnabled && current.planOfferPrice !== null ? (
                        <span className="mt-1 block text-xs font-semibold text-ink-muted">
                          Regular <span className="line-through">{current.planCurrency} {money(current.planRegularPrice)}</span>
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                {currentIsFreePlan ? (
                  <div>
                    <strong className="block text-[14px] text-ink-strong">Free Plan access stays active.</strong>
                    <span className="mt-1 block text-[12px] font-semibold text-ink-soft">No payment, renewal, or countdown is needed for this plan.</span>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <div className="flex items-end justify-between gap-3 max-[420px]:items-start">
                      <div>
                        <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">Access remaining</span>
                        <strong className="mt-1 block text-lg text-ink-strong">
                          {current.computedStatus === 'expired' ? 'Expired' : `${daysText(currentDaysRemaining)} left`}
                        </strong>
                      </div>
                      <span className="text-xs font-bold text-ink-muted">{currentProgressPercent}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <span
                        className="block h-full w-full origin-left rounded-full bg-[linear-gradient(90deg,var(--brand-primary-start),var(--brand-primary-end))]"
                        style={{ transform: `scaleX(${currentProgressPercent / 100})` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {!currentIsFreePlan ? (
                <div className="grid grid-cols-3 gap-4 border-t border-line-soft pt-5 max-[760px]:grid-cols-1 max-[520px]:grid-cols-2 max-[520px]:gap-3 max-[520px]:pt-4">
                  <div className="hidden max-[520px]:grid max-[520px]:grid-cols-2 max-[520px]:gap-3 max-[520px]:col-span-2">
                    <div className="min-w-0 border-r border-line-soft pr-3">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">Start date</span>
                      <strong className="mt-1 block truncate text-[13px] text-ink-strong">{current.startDate || '-'}</strong>
                    </div>
                    <div className="min-w-0 pl-1">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">End date</span>
                      <strong className="mt-1 block truncate text-[13px] text-ink-strong">{current.endDate || '-'}</strong>
                    </div>
                  </div>
                  <div className="max-[520px]:hidden">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">Start date</span>
                    <strong className="mt-1 block text-sm text-ink-strong">{current.startDate || '-'}</strong>
                  </div>
                  <div className="max-[520px]:hidden">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">End date</span>
                    <strong className="mt-1 block text-sm text-ink-strong">{current.endDate || '-'}</strong>
                  </div>
                  <div className="max-[520px]:hidden">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-muted">Remaining</span>
                    <strong className="mt-1 block text-sm text-ink-strong">
                      {current.computedStatus === 'expired' ? 'Expired' : daysText(current.daysRemaining)}
                    </strong>
                  </div>
                </div>
              ) : null}

              {!currentIsFreePlan && current.computedStatus === 'expired' ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-error/20 pt-3 text-[13px] font-bold text-brand-error">
                  <span>This subscription has expired.</span>
                  {expiredPlan ? (
                    <button
                      type="button"
                      className={ui.primaryAction}
                      disabled={payingPlanId === expiredPlan.id}
                      onClick={() => handleCheckoutPlan(expiredPlan)}
                    >
                      {payingPlanId === expiredPlan.id ? 'Opening checkout...' : 'Renew'}
                    </button>
                  ) : null}
                </div>
              ) : !currentIsFreePlan && current.isExpiringSoon ? (
                <div className="border-t border-[color-mix(in_srgb,var(--app-warning)_22%,transparent)] pt-3 text-[13px] font-bold text-[var(--app-warning)] max-[520px]:hidden">
                  Expires in {daysText(currentDaysRemaining)}. Request renewal early.
                </div>
              ) : null}

            </article>
          ) : null}
        </section>

        <section className={cx(ui.panelCard, 'max-[520px]:p-3.5')}>
          <div className={ui.panelTop}>
            <div>
              <h2 className={ui.panelTitle}>Recommended plans</h2>
              <p className={ui.panelText}>Pick by study timeline. Complete Prep is the best fit for most ERPM students.</p>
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

        <section className={cx(ui.panelCard, 'max-[520px]:p-3.5')}>
          <div className={ui.panelTop}>
            <div>
              <h2 className={ui.panelTitle}>Upgrade requests</h2>
              <p className={ui.panelText}>Requests you have sent for plan upgrades or renewals.</p>
            </div>
          </div>

          {!loading && requests.length === 0 ? <div className={ui.emptyBox}>No upgrade requests yet.</div> : null}
          {requests.length ? (
            <div className="grid gap-3">
              {requests.map((request) => {
                const tone = requestTone(request.status);
                return (
                <article className={cx('rounded-lg border p-4 shadow-xs max-[520px]:p-3.5', tone.card)} key={request.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="grid min-w-0 gap-2">
                      <div>
                        <strong className="text-ink-strong">{request.planName}</strong>
                      </div>
                      <div className="grid gap-1 text-[12px] font-semibold text-ink-soft">
                        <span>Requested: {formatRequestDateTime(request.requestedAt)}</span>
                        {request.invoiceId ? <span>Invoice: #{request.invoiceId}</span> : null}
                        {request.paymentMethod ? (
                          <span>{paymentMethodLabel(request.paymentMethod)}</span>
                        ) : null}
                        {request.paymentAmount !== null && request.paymentAmount !== undefined ? (
                          <span>
                            Amount: {formatBillingAmount(request.paymentCurrency || request.planCurrency, request.paymentAmount)}
                          </span>
                        ) : null}
                        {request.couponCode ? (
                          <span>
                            Coupon: {request.couponCode}
                            {Number(request.discountAmount || 0) > 0 ? ` (${formatBillingAmount(request.paymentCurrency || request.planCurrency, request.discountAmount)} off)` : ''}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <span className={cx('rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.1em]', tone.badge)}>
                      {tone.title}
                    </span>
                  </div>
                </article>
              );
              })}
            </div>
          ) : null}
        </section>

        {loading || billableHistory.length ? (
          <section className={cx(ui.panelCard, 'max-[520px]:p-3.5')}>
            <div className={ui.panelTop}>
              <div>
                <h2 className={ui.panelTitle}>Subscription history</h2>
                <p className={ui.panelText}>Your recent paid package assignments, renewals, and status changes.</p>
              </div>
            </div>

            <div className={cx(ui.tableShell, billingUi.historyDesktop)}>
              <table className={ui.modernTable}>
                <thead>
                  <tr>
                    <th className={ui.tableHeadCell}>Plan</th>
                    <th className={ui.tableHeadCell}>Dates</th>
                    <th className={ui.tableHeadCell}>Status</th>
                    <th className={ui.tableHeadCell}>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4" className={ui.tableEmpty}>Loading history...</td>
                    </tr>
                  ) : null}
                  {!loading && billableHistory.map((subscription) => (
                    <tr key={subscription.id}>
                      <td className={ui.tableCell}>
                        <strong>{subscription.planName}</strong>
                        <div className={ui.tableSubtext}>
                          {subscription.planCurrency} {money(subscription.planEffectivePrice)}
                        </div>
                      </td>
                      <td className={ui.tableCell}>
                        <strong>{subscription.startDate}</strong>
                        <div className={ui.tableSubtext}>Ends {subscription.endDate}</div>
                      </td>
                      <td className={ui.tableCell}><span className={statusPill(subscription.status)}>{subscription.status}</span></td>
                      <td className={ui.tableCell}><span className={statusPill(subscription.paymentStatus)}>{formatPaymentStatus(subscription.paymentStatus)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {loading ? <div className={cx(ui.tableEmpty, billingUi.historyMobile)}>Loading history...</div> : null}
            {!loading && billableHistory.length ? (
              <div className={billingUi.historyMobile}>
                {billableHistory.map((subscription) => (
                  <article className="grid gap-3 rounded-xl !border-transparent bg-surface-card p-3.5 shadow-xs" key={`mobile-history-${subscription.id}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <strong className="block text-[14px] leading-tight text-ink-strong">{subscription.planName}</strong>
                        <span className="mt-1 block text-[12px] font-bold text-ink-muted">
                          {subscription.planCurrency} {money(subscription.planEffectivePrice)}
                        </span>
                      </div>
                      <span className={statusPill(subscription.status)}>{subscription.status}</span>
                    </div>
                    <div className="grid gap-1 rounded-lg border border-line-soft bg-surface-1 px-3 py-2 text-[12px] font-semibold text-ink-soft">
                      <span><strong className="text-ink-strong">Start:</strong> {subscription.startDate}</span>
                      <span><strong className="text-ink-strong">Ends:</strong> {subscription.endDate}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-muted">Payment</span>
                      <span className={statusPill(subscription.paymentStatus)}>{formatPaymentStatus(subscription.paymentStatus)}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}
      </section>
    </main>
  );
}
