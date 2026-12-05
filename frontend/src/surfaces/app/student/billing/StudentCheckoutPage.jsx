import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  fetchMySubscription,
  initiatePayHereCheckout,
  previewSubscriptionCoupon,
  readMySubscriptionCache,
  requestCouponApproval,
  requestManualPayment,
} from '../../../../shared/api/subscriptions.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { AppHeader } from '../../../../shared/layout/AppHeader.jsx';
import { useAuthStore } from '../../../../shared/stores/authStore.js';
import { cx, ui } from '../../../../shared/styles/tailwindClasses.js';
import { FeedbackNotice } from '../../../../shared/ui/FeedbackNotice.jsx';
import { SuccessBurst } from '../../../../shared/ui/SuccessBurst.jsx';
import { hasUnsafeFileNameCharacters } from '../../../../shared/utils/fileValidation.js';
import './StudentCheckoutPage.css';

function getPlanDurationLabel(plan) {
  const days = Number(plan?.durationDays || 0);
  if (!days) return 'Plan duration is confirmed after checkout';
  if (days % 30 === 0) {
    const months = Math.round(days / 30);
    return `${months} month${months === 1 ? '' : 's'} of access`;
  }
  return `${days} day${days === 1 ? '' : 's'} of access`;
}

function getAccessScopeLabel(accessScope, courseIds, lessonIds) {
  if (accessScope === 'courses') {
    const count = courseIds.length;
    return count ? `${count} selected course${count === 1 ? '' : 's'}` : 'Selected course access';
  }
  if (accessScope === 'lessons') {
    const count = lessonIds.length;
    return count ? `${count} selected lesson${count === 1 ? '' : 's'}` : 'Selected lesson access';
  }
  return 'Full plan coverage';
}

function getCheckoutBilling(data) {
  return {
    availablePlans: Array.isArray(data?.availablePlans) ? data.availablePlans : [],
    requests: Array.isArray(data?.requests) ? data.requests : [],
    payment: data?.payment || null,
  };
}

function submitHostedCheckout(checkout) {
  if (!checkout?.actionUrl || !checkout?.fields) {
    throw new Error('PayHere checkout details were not returned by the server.');
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = checkout.actionUrl;
  form.style.display = 'none';

  Object.entries(checkout.fields).forEach(([name, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = String(value ?? '');
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}

const PAYMENT_PROOF_MAX_BYTES = 4 * 1024 * 1024;
const PAYMENT_PROOF_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);

function validatePaymentProofFile(file) {
  if (!file) return 'Please upload the bank slip or payment screenshot.';
  const name = String(file.name || 'payment-proof').trim();
  if (!PAYMENT_PROOF_TYPES.has(String(file.type || '').toLowerCase())) {
    return 'Upload a PNG, JPG, WEBP, or PDF payment proof.';
  }
  if (file.size > PAYMENT_PROOF_MAX_BYTES) {
    return 'Payment proof is too large. Please upload a file under 4MB.';
  }
  if (!name || name.length > 180 || hasUnsafeFileNameCharacters(name)) {
    return 'Rename the proof file without special path characters, then upload again.';
  }
  return '';
}

function readProofFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read payment proof file'));
    reader.readAsDataURL(file);
  });
}

// "LKR 7,490.00" — same comma format as the Subscriptions page (2026-12-05).
function formatCheckoutAmount(currency, amount) {
  const value = Number(amount || 0);
  return `${currency || 'LKR'} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function StudentCheckoutPage() {
  const { planId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const customSelectionNote = String(location.state?.customSelectionNote || '').trim();
  const paymentCartNotice = String(location.state?.paymentCartNotice || '').trim();
  const shouldCreateManualInvoice = Boolean(location.state?.createManualInvoice);
  const accessScope = location.state?.accessScope || 'all';
  const courseIds = useMemo(
    () => (Array.isArray(location.state?.courseIds) ? location.state.courseIds.map(Number).filter(Boolean) : []),
    [location.state?.courseIds]
  );
  const lessonIds = useMemo(
    () => (Array.isArray(location.state?.lessonIds) ? location.state.lessonIds.map(Number).filter(Boolean) : []),
    [location.state?.lessonIds]
  );
  const [billing, setBilling] = useState(() => getCheckoutBilling(readMySubscriptionCache()));
  const [loading, setLoading] = useState(() => readMySubscriptionCache() === undefined);
  const [submitting, setSubmitting] = useState(false);
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [manualInvoice, setManualInvoice] = useState(null);
  const [manualInvoiceLoading, setManualInvoiceLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [approvalSubmitting, setApprovalSubmitting] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [couponOpen, setCouponOpen] = useState(false);
  // Slip upload feedback (2026-12-05): null = idle, 0–100 = uploading.
  const [uploadProgress, setUploadProgress] = useState(null);
  const [uploadDone, setUploadDone] = useState(false);
  // Centred "sent for approval" popup after a slip upload (2026-12-05).
  const [approvalPopup, setApprovalPopup] = useState(null);
  const invoiceAutoCreatePlanRef = useRef('');
  const [form, setForm] = useState({
    billingName: user?.fullName || '',
    // Billing email is NOT pre-filled from the account — the student types the
    // address they want the invoice/receipt sent to.
    billingEmail: '',
    phone: '',
    address: '',
    city: 'Colombo',
    country: 'Sri Lanka',
  });

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      billingName: current.billingName || user?.fullName || '',
    }));
  }, [user?.fullName]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMySubscription({ force: true });
      setBilling(getCheckoutBilling(data));
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load checkout details'));
    } finally {
      setLoading(false);
    }
  }

  const plan = useMemo(() => {
    return billing.availablePlans.find((item) => String(item?.id) === String(planId)) || null;
  }, [billing.availablePlans, planId]);
  const accessScopeLabel = useMemo(() => getAccessScopeLabel(accessScope, courseIds, lessonIds), [accessScope, courseIds, lessonIds]);
  const bankTransferDetails = String(billing.payment?.bankTransferDetails || '').trim();
  // Card checkout needs PayHere switched on AND its merchant details saved. When
  // either is missing the card option is locked and bank transfer takes over.
  const cardAvailable = Boolean(billing.payment?.enabled && billing.payment?.configured);
  const bankOnly = !loading && !cardAvailable;
  const pendingManualRequest = useMemo(() => {
    return (Array.isArray(billing.requests) ? billing.requests : []).find((request) => (
      request?.status === 'pending'
      && Number(request?.planId) === Number(planId)
      && (request?.paymentMethod === 'bank_transfer' || !request?.paymentMethod)
      && (request?.invoiceId || request?.paymentMethod === 'bank_transfer')
    )) || null;
  }, [billing.requests, planId]);
  const pendingProofUploaded = Boolean(pendingManualRequest?.paymentProofDataUrl);
  const checkoutCurrency = appliedCoupon?.currency || plan?.currency || 'LKR';
  const originalAmount = Number(appliedCoupon?.originalAmount ?? plan?.effectivePrice ?? 0);
  const discountAmount = Number(appliedCoupon?.discountAmount || 0);
  const payableAmount = Number(appliedCoupon?.amount ?? plan?.effectivePrice ?? 0);
  const hasAppliedCoupon = Boolean(appliedCoupon?.couponCode);
  const couponRequiresApproval = Boolean(appliedCoupon?.requiresApproval);
  const couponChangedAfterApply = hasAppliedCoupon && couponCode.trim().toUpperCase() !== String(appliedCoupon.couponCode || '').toUpperCase();
  const appliedCouponCode = hasAppliedCoupon && !couponChangedAfterApply ? appliedCoupon.couponCode : '';
  const manualInvoiceAmount = appliedCouponCode ? payableAmount : Number(manualInvoice?.amount ?? payableAmount);

  const buildCheckoutPayload = useCallback((extra = {}) => {
    return {
      planId: plan.id,
      couponCode: appliedCouponCode || undefined,
      message: customSelectionNote || undefined,
      accessScope,
      courseIds: accessScope === 'courses' ? courseIds : [],
      lessonIds: accessScope === 'lessons' ? lessonIds : [],
      ...extra,
    };
  }, [accessScope, appliedCouponCode, courseIds, customSelectionNote, lessonIds, plan]);

  useEffect(() => {
    if (!pendingManualRequest?.invoiceId || manualInvoice?.invoiceId) return;
    setManualInvoice({
      id: pendingManualRequest.id,
      invoiceId: pendingManualRequest.invoiceId,
      amount: pendingManualRequest.paymentAmount,
      currency: pendingManualRequest.paymentCurrency || pendingManualRequest.planCurrency,
      proofUploaded: Boolean(pendingManualRequest.paymentProofDataUrl),
    });
    if (pendingManualRequest.couponCode) {
      const amount = Number(pendingManualRequest.paymentAmount || 0);
      const discountAmount = Number(pendingManualRequest.discountAmount || 0);
      const currency = pendingManualRequest.paymentCurrency || pendingManualRequest.planCurrency;
      setCouponCode(pendingManualRequest.couponCode);
      setAppliedCoupon({
        couponCode: pendingManualRequest.couponCode,
        couponMode: '',
        originalAmount: Number(amount + discountAmount).toFixed(2),
        discountAmount: discountAmount.toFixed(2),
        amount: amount.toFixed(2),
        currency,
        requiresApproval: amount <= 0,
      });
    }
    setPaymentMode('manual');
  }, [manualInvoice?.invoiceId, pendingManualRequest]);

  const ensureCouponReady = useCallback(() => {
    if (couponCode.trim() && !appliedCouponCode) {
      setCouponError('Apply the coupon code before continuing.');
      return false;
    }
    return true;
  }, [appliedCouponCode, couponCode]);

  const createManualInvoice = useCallback(async () => {
    if (!plan) return null;
    if (pendingManualRequest?.invoiceId) {
      const invoice = {
        id: pendingManualRequest.id,
        invoiceId: pendingManualRequest.invoiceId,
        amount: pendingManualRequest.paymentAmount,
        currency: pendingManualRequest.paymentCurrency || pendingManualRequest.planCurrency,
        proofUploaded: Boolean(pendingManualRequest.paymentProofDataUrl),
      };
      setManualInvoice(invoice);
      return invoice;
    }
    setManualInvoiceLoading(true);
    setError('');
    try {
      if (!ensureCouponReady()) return null;
      if (couponRequiresApproval) {
        setError('This coupon covers the full amount. Request admin approval instead of creating a bank transfer invoice.');
        return null;
      }
      const invoice = await requestManualPayment(buildCheckoutPayload());
      setManualInvoice(invoice);
      return invoice;
    } catch (invoiceError) {
      setError(getErrorMessage(invoiceError, 'Unable to create bank transfer invoice'));
      return null;
    } finally {
      setManualInvoiceLoading(false);
    }
  }, [buildCheckoutPayload, couponRequiresApproval, ensureCouponReady, pendingManualRequest, plan]);

  useEffect(() => {
    if (!(shouldCreateManualInvoice || bankOnly) || loading || !plan || pendingProofUploaded || manualInvoice?.invoiceId || manualInvoiceLoading) return;
    const autoCreatePlanKey = String(plan.id);
    if (invoiceAutoCreatePlanRef.current === autoCreatePlanKey) return;
    invoiceAutoCreatePlanRef.current = autoCreatePlanKey;
    setPaymentMode('manual');
    createManualInvoice().then((invoice) => {
      if (!invoice?.invoiceId) {
        invoiceAutoCreatePlanRef.current = '';
      }
    });
  }, [bankOnly, createManualInvoice, loading, manualInvoice?.invoiceId, manualInvoiceLoading, pendingProofUploaded, plan, shouldCreateManualInvoice]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleCouponChange(event) {
    const nextValue = event.target.value;
    setCouponCode(nextValue);
    setCouponError('');
    if (appliedCoupon && nextValue.trim().toUpperCase() !== String(appliedCoupon.couponCode || '').toUpperCase()) {
      setAppliedCoupon(null);
    }
  }

  async function handleApplyCoupon(event) {
    event.preventDefault();
    if (!plan) return;
    const nextCode = couponCode.trim();
    if (!nextCode) {
      setCouponError('Enter a coupon code before applying it.');
      return;
    }

    setCouponApplying(true);
    setCouponError('');
    setError('');
    try {
      const quote = await previewSubscriptionCoupon(buildCheckoutPayload({ couponCode: nextCode }));
      setAppliedCoupon(quote);
      setCouponCode(quote.couponCode || nextCode.toUpperCase());
    } catch (applyError) {
      setAppliedCoupon(null);
      setCouponError(getErrorMessage(applyError, 'Unable to apply coupon code'));
    } finally {
      setCouponApplying(false);
    }
  }

  function handleRemoveCoupon() {
    setCouponCode('');
    setAppliedCoupon(null);
    setCouponError('');
  }

  async function handleCouponApprovalRequest() {
    if (!plan || !appliedCouponCode) return;
    setApprovalSubmitting(true);
    setError('');
    setSuccess('');
    setCouponError('');
    try {
      const result = await requestCouponApproval(buildCheckoutPayload());
      const successMessage = `Coupon ${result.couponCode || appliedCouponCode} covers the full amount. Your access request is waiting for admin approval.`;
      setSuccess(successMessage);
      await load();
      navigate('/subscriptions', { state: { paymentNotice: successMessage } });
    } catch (approvalError) {
      setError(getErrorMessage(approvalError, 'Unable to request coupon approval'));
    } finally {
      setApprovalSubmitting(false);
    }
  }

  function goBackToPlans() {
    navigate('/subscriptions', {
      state: { fromCheckout: true },
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!plan) return;
    if (!ensureCouponReady()) return;
    if (couponRequiresApproval) {
      setError('This coupon covers the full amount. Request admin approval instead of starting card checkout.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const checkout = await initiatePayHereCheckout({
        ...buildCheckoutPayload(),
        ...form,
      });
      submitHostedCheckout(checkout);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'Unable to create PayHere order'));
      setSubmitting(false);
    }
  }

  async function handleManualSubmit(event) {
    event.preventDefault();
    if (!plan) return;
    if (!ensureCouponReady()) return;
    if (couponRequiresApproval) {
      await handleCouponApprovalRequest();
      return;
    }
    const proofError = validatePaymentProofFile(proofFile);
    if (proofError) {
      setError(proofError);
      return;
    }

    setManualSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const invoice = manualInvoice || await createManualInvoice();
      if (!invoice?.invoiceId) {
        throw new Error('Unable to create invoice before uploading proof');
      }
      setUploadDone(false);
      setUploadProgress(0);
      const proofDataUrl = await readProofFile(proofFile);
      const result = await requestManualPayment({
        ...buildCheckoutPayload(),
        paymentReference: paymentReference.trim() || undefined,
        proofFileName: proofFile.name,
        proofMimeType: proofFile.type,
        proofDataUrl,
      }, { onUploadProgress: setUploadProgress });
      setManualInvoice(result);
      // Show "Slip uploaded" in place, then a centred popup explaining approval.
      setUploadProgress(100);
      setUploadDone(true);
      setPaymentReference('');
      setCouponCode('');
      setApprovalPopup({ invoiceId: result?.invoiceId || invoice.invoiceId });
      load();
    } catch (submitError) {
      setUploadProgress(null);
      setUploadDone(false);
      setError(getErrorMessage(submitError, 'Unable to upload bank transfer proof'));
    } finally {
      setManualSubmitting(false);
    }
  }

  // Layout (2026-12-05): one column — plan and price, "Choose the payment method",
  // then only the steps for the chosen method. Payment logic is unchanged.
  const savedAmount = discountAmount > 0
    ? discountAmount
    : (plan?.offerEnabled ? Math.max(0, Number(plan.regularPrice || 0) - Number(plan.effectivePrice || 0)) : 0);
  const strikeAmount = discountAmount > 0 ? originalAmount : (savedAmount > 0 ? Number(plan?.regularPrice || 0) : 0);
  const showCoupon = couponOpen || hasAppliedCoupon || Boolean(couponCode) || Boolean(couponError);
  const busy = submitting || manualSubmitting || approvalSubmitting;
  const durationText = plan ? getPlanDurationLabel(plan).replace(/ of access$/, '') : '';
  // "Quick Revision - 7 Days" → "Quick Revision"; the length shows on its own line.
  const shortPlanName = plan ? (String(plan.name || '').split(/\s+[-–]\s+/)[0] || plan.name) : '';

  return (
    <main className="dashboard-page study-hub-page student-checkout-page">
      <section className="study-hub-shell">
        <AppHeader
          title="Checkout"
          breadcrumbPlacement="below"
          breadcrumbInteractive={false}
          breadcrumbUppercaseCurrent
          back
          backTo="/app/subscriptions"
        />

        <div className="checkout-flow">
          {error ? <FeedbackNotice tone="error">{error}</FeedbackNotice> : null}
          {/* The open invoice now shows in step 2, so the old "already in your
              payment cart" pop-up is gone; only a notice passed in by the
              previous page still shows. */}
          {paymentCartNotice ? <FeedbackNotice tone="info">{paymentCartNotice}</FeedbackNotice> : null}
          {pendingProofUploaded && !uploadDone ? (
            <FeedbackNotice tone="success">Payment proof already uploaded. Waiting for admin approval.</FeedbackNotice>
          ) : null}
          {success ? (
            <div className="flex flex-col items-center gap-3 py-2">
              <SuccessBurst />
              <FeedbackNotice tone="success">{success}</FeedbackNotice>
            </div>
          ) : null}
          {loading ? <div className={ui.emptyBox}>Loading checkout...</div> : null}
          {!loading && !plan ? (
            <div className={ui.emptyBox}>This plan is not available. Please choose another subscription plan.</div>
          ) : null}

          {!loading && plan ? (
            <>
              <section className="checkout-card checkout-summary is-strip" aria-label="Order summary">
                {/* One strip (2026-12-05): the student already chose this plan, so just
                    name · length, price and a way back. */}
                <div className="checkout-strip-grid">
                  <span className="checkout-strip__label">Plan</span>
                  <span className="checkout-strip__label is-right">To pay</span>
                  <strong className="checkout-strip-grid__name">{shortPlanName}</strong>
                  <strong className="checkout-strip-grid__price">{formatCheckoutAmount(checkoutCurrency, payableAmount)}</strong>
                  <span className="checkout-strip-grid__length">
                    {durationText}{accessScope !== 'all' ? `${durationText ? ' · ' : ''}${accessScopeLabel}` : ''}
                  </span>
                  {savedAmount > 0 ? <s className="checkout-strip-grid__strike">{formatCheckoutAmount(checkoutCurrency, strikeAmount)}</s> : <span />}
                  <button type="button" className="checkout-strip__change" onClick={goBackToPlans}>Change</button>
                </div>
                {customSelectionNote ? <p className="checkout-note">{customSelectionNote}</p> : null}

                {showCoupon ? (
                  <form className="checkout-coupon" onSubmit={handleApplyCoupon}>
                    <div className="checkout-coupon__row">
                      <input
                        className={ui.input}
                        value={couponCode}
                        onChange={handleCouponChange}
                        placeholder="Coupon code"
                        aria-label="Coupon code"
                        autoComplete="off"
                        disabled={couponApplying || busy}
                      />
                      <button className={ui.secondaryAction} type="submit" disabled={couponApplying || !couponCode.trim() || busy}>
                        {couponApplying ? 'Applying...' : 'Apply'}
                      </button>
                    </div>
                    {couponError ? <FeedbackNotice tone="error">{couponError}</FeedbackNotice> : null}
                    {hasAppliedCoupon ? (
                      <div className="checkout-coupon__applied">
                        <span><b>{appliedCoupon.couponCode}</b> applied · −{formatCheckoutAmount(checkoutCurrency, discountAmount)}</span>
                        <button type="button" onClick={handleRemoveCoupon} disabled={busy}>Remove</button>
                      </div>
                    ) : null}
                    {couponRequiresApproval ? (
                      <p className="checkout-note">This coupon covers the full amount. An admin approves it before access starts.</p>
                    ) : null}
                  </form>
                ) : (
                  <div className="checkout-strip__links">
                    <button type="button" className="checkout-link" onClick={() => setCouponOpen(true)}>Have a coupon code?</button>
                  </div>
                )}
              </section>

              {couponRequiresApproval ? (
                <section className="checkout-card">
                  <h3 className="checkout-section-title">No payment needed</h3>
                  <p className="checkout-muted">An admin will check the coupon and start your plan.</p>
                  <div className="checkout-actions">
                    <button className={ui.primaryAction} type="button" onClick={handleCouponApprovalRequest} disabled={approvalSubmitting}>
                      {approvalSubmitting ? 'Sending request...' : 'Request admin approval'}
                    </button>
                    <button className={ui.secondaryAction} type="button" onClick={goBackToPlans} disabled={approvalSubmitting}>Change plan</button>
                  </div>
                </section>
              ) : (
                <>
                  <h3 className="checkout-question">Choose the payment method</h3>
                  <div className="checkout-methods" role="group" aria-label="Payment method">
                    <button
                      type="button"
                      className={cx('checkout-method', paymentMode === 'card' && 'is-active')}
                      aria-pressed={paymentMode === 'card'}
                      disabled={!cardAvailable}
                      onClick={() => setPaymentMode('card')}
                    >
                      Card
                    </button>
                    <button
                      type="button"
                      className={cx('checkout-method', paymentMode === 'manual' && 'is-active')}
                      aria-pressed={paymentMode === 'manual'}
                      disabled={pendingProofUploaded}
                      onClick={() => {
                        setPaymentMode('manual');
                        if (!manualInvoice && !manualInvoiceLoading) createManualInvoice();
                      }}
                    >
                      {pendingProofUploaded ? 'Waiting for approval' : 'Bank transfer'}
                    </button>
                  </div>
                  {bankOnly ? <p className="checkout-muted checkout-methods__note">Card payments aren't available right now.</p> : null}

                  {paymentMode === 'card' && cardAvailable ? (
                    <section className="checkout-card">
                      <h3 className="checkout-section-title">Your details</h3>
                      <p className="checkout-muted">Used for your payment receipt.</p>
                      <form className={cx(ui.stackForm, 'mt-3')} onSubmit={handleSubmit}>
                        <div className={ui.formGrid}>
                          <label className={ui.formLabel}>
                            Full name
                            <input className={ui.input} name="billingName" value={form.billingName} onChange={handleChange} required autoComplete="name" />
                          </label>
                          <label className={ui.formLabel}>
                            Email
                            <input className={ui.input} name="billingEmail" type="email" value={form.billingEmail} onChange={handleChange} required autoComplete="email" />
                          </label>
                          <label className={ui.formLabel}>
                            Phone
                            <input className={ui.input} name="phone" type="tel" value={form.phone} onChange={handleChange} required placeholder="0771234567" autoComplete="tel" />
                          </label>
                          <label className={ui.formLabel}>
                            City
                            <input className={ui.input} name="city" value={form.city} onChange={handleChange} autoComplete="address-level2" />
                          </label>
                        </div>
                        <label className={ui.formLabel}>
                          Address
                          <input className={ui.input} name="address" value={form.address} onChange={handleChange} placeholder="Optional" autoComplete="street-address" />
                        </label>
                        <label className={ui.formLabel}>
                          Country
                          <input className={ui.input} name="country" value={form.country} onChange={handleChange} autoComplete="country-name" />
                        </label>
                        <div className="checkout-actions">
                          <button className={ui.primaryAction} type="submit" disabled={submitting || !billing.payment?.enabled || !billing.payment?.configured}>
                            {submitting ? 'Opening payment...' : `Pay ${formatCheckoutAmount(checkoutCurrency, payableAmount)}`}
                          </button>
                        </div>
                      </form>
                    </section>
                  ) : null}

                  {paymentMode === 'manual' ? (
                    <section className="checkout-card">
                      <div className="checkout-bank-head">
                        <h3 className="checkout-section-title">Bank transfer</h3>
                        <span>3 steps</span>
                      </div>
                      <form className="checkout-steps" onSubmit={handleManualSubmit}>
                        <div className="checkout-step">
                          <span className="checkout-step__num">1</span>
                          <div className="min-w-0 flex-1">
                            <p className="checkout-step__title">Transfer {formatCheckoutAmount(manualInvoice?.currency || checkoutCurrency, manualInvoiceAmount)} to</p>
                            <p className="checkout-bank">
                              {bankTransferDetails || 'Bank details will be shown here soon. Please contact support to pay by bank transfer.'}
                            </p>
                          </div>
                        </div>
                        <div className="checkout-step">
                          <span className="checkout-step__num">2</span>
                          <div className="min-w-0 flex-1">
                            {manualInvoiceLoading ? (
                              <p className="checkout-step__title">Creating your invoice...</p>
                            ) : manualInvoice?.invoiceId ? (
                              <>
                                <p className="checkout-step__title">Write invoice <b>#{manualInvoice.invoiceId}</b> as the reference on the bank slip</p>
                                <p className="checkout-muted checkout-step__hint">Use the bank's reference box when you transfer, so we can match your payment.</p>
                              </>
                            ) : (
                              <p className="checkout-step__title">Write your invoice number as the reference on the bank slip</p>
                            )}
                            <input
                              className={cx(ui.input, 'checkout-step__input')}
                              value={paymentReference}
                              onChange={(event) => setPaymentReference(event.target.value)}
                              placeholder="Bank transaction ID (optional)"
                              aria-label="Bank transaction ID"
                              autoComplete="off"
                            />
                          </div>
                        </div>
                        <div className="checkout-step">
                          <span className="checkout-step__num">3</span>
                          <div className="min-w-0 flex-1">
                            <p className="checkout-step__title">Upload your slip</p>
                            <label className={cx('checkout-drop', proofFile && 'has-file', uploadProgress !== null && 'is-uploading', uploadDone && 'is-done')}>
                              <input
                                type="file"
                                className="sr-only"
                                disabled={manualSubmitting || uploadDone}
                                accept="image/png,image/jpeg,image/webp,application/pdf"
                                onChange={(event) => {
                                  const nextFile = event.target.files?.[0] || null;
                                  const proofError = validatePaymentProofFile(nextFile);
                                  if (proofError && nextFile) {
                                    setError(proofError);
                                    setProofFile(null);
                                    event.target.value = '';
                                    return;
                                  }
                                  setError('');
                                  setProofFile(nextFile);
                                }}
                              />
                              {uploadDone ? (
                                <>
                                  <span className="checkout-drop__done">
                                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    Slip uploaded
                                  </span>
                                  <small>Waiting for admin approval</small>
                                </>
                              ) : uploadProgress !== null ? (
                                <>
                                  <span>{proofFile?.name}</span>
                                  <span className="checkout-drop__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress}>
                                    <span style={{ transform: `scaleX(${uploadProgress / 100})` }} />
                                  </span>
                                  <small>Uploading {uploadProgress}%</small>
                                </>
                              ) : (
                                <>
                                  <span>{proofFile ? proofFile.name : 'Tap to upload a slip photo or PDF'}</span>
                                  <small>{proofFile ? 'Tap to change' : 'PNG, JPG, WEBP or PDF, under 4 MB'}</small>
                                </>
                              )}
                            </label>
                          </div>
                        </div>
                        <div className="checkout-actions">
                          <button className={ui.primaryAction} type="submit" disabled={uploadDone || pendingProofUploaded || manualSubmitting || submitting || manualInvoiceLoading}>
                            {uploadDone ? 'Sent' : pendingProofUploaded ? 'Waiting for approval' : manualSubmitting ? (uploadProgress !== null && uploadProgress < 100 ? `Uploading ${uploadProgress}%` : 'Sending...') : 'Send for approval'}
                          </button>
                        </div>
                        <p className="checkout-muted checkout-steps__foot">Your plan starts once an admin checks the slip.</p>
                      </form>
                    </section>
                  ) : null}
                </>
              )}
            </>
          ) : null}
        </div>
      </section>
      {approvalPopup ? createPortal(
        <div className="checkout-approval-backdrop" role="presentation">
          <div className="checkout-approval" role="dialog" aria-modal="true" aria-labelledby="checkout-approval-title">
            <span className="checkout-approval__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <h2 id="checkout-approval-title">Thank you!</h2>
            <p>Your slip is uploaded. Your plan opens once it's checked.</p>
            <p className="checkout-approval__time">Takes a few minutes to a few hours, within a day</p>
            {approvalPopup.invoiceId ? <p className="checkout-approval__meta">Invoice #{approvalPopup.invoiceId}</p> : null}
            <button type="button" className="checkout-approval__ok" onClick={() => navigate('/subscriptions')}>OK</button>
          </div>
        </div>,
        document.body,
      ) : null}
    </main>
  );
}
