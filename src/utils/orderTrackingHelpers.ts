import type { RentalOrder } from '../data/initialData';

export type TrackingStepStatus =
  | 'completed'
  | 'current'
  | 'upcoming'
  | 'attention'
  | 'cancelled';

export interface OrderTrackingStep {
  id: 'placed' | 'payment' | 'kyc_qc' | 'dispatched' | 'delivered';
  title: string;
  description: string;
  status: TrackingStepStatus;
  metaLabel?: string;
}

export interface OrderTrackingSummary {
  progressPercent: number;
  headline: string;
  subheadline: string;
  etaLabel: string;
  etaCaption: string;
  stageLabel: string;
  stageTone: 'amber' | 'teal' | 'emerald' | 'red';
  isCancelled: boolean;
  needsAttention: boolean;
  attentionMessage: string | null;
  steps: OrderTrackingStep[];
}

export interface TrackingInputValidation {
  valid: boolean;
  error?: string;
  normalizedCode: string;
  normalizedPhone: string;
}

/**
 * Normalizes an Order ID entered by the customer (strips leading #, spaces, uppercases).
 */
export function normalizeOrderLookupCode(input?: string | null): string {
  return (input || '')
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

/**
 * Normalizes a phone number to its last 10 digits so +91, leading 0, spaces, or dashes match reliably.
 */
export function normalizeTrackingPhone10(input?: string | null): string {
  const digits = (input || '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

/**
 * Masks a 10-digit Indian mobile number for privacy in tracking headers.
 */
export function maskTrackingPhone(phone?: string | null): string {
  const clean = normalizeTrackingPhone10(phone);
  if (clean.length < 4) return '+91 ••••• •••••';
  return `+91 ••••• •${clean.slice(-4)}`;
}

/**
 * Validates Order ID and 10-digit mobile number before running a lookup.
 */
export function validateTrackingInputs(
  orderCodeInput: string,
  phoneInput: string
): TrackingInputValidation {
  const normalizedCode = normalizeOrderLookupCode(orderCodeInput);
  const normalizedPhone = normalizeTrackingPhone10(phoneInput);

  if (normalizedCode.length < 4) {
    return {
      valid: false,
      error: 'Please enter a valid Order ID (for example, RMJ-849201).',
      normalizedCode,
      normalizedPhone,
    };
  }

  if (normalizedPhone.length !== 10) {
    return {
      valid: false,
      error: 'Please enter the 10-digit mobile number used while placing this order.',
      normalizedCode,
      normalizedPhone,
    };
  }

  return {
    valid: true,
    normalizedCode,
    normalizedPhone,
  };
}

/**
 * Matches an order strictly when BOTH Order ID (orderCode or internal id) AND
 * the registered 10-digit customer phone number match. Never returns partial matches.
 */
export function findMatchingTrackedOrder(
  orders: RentalOrder[],
  orderCodeInput: string,
  phoneInput: string
): RentalOrder | null {
  const validation = validateTrackingInputs(orderCodeInput, phoneInput);
  if (!validation.valid) return null;

  const targetCode = validation.normalizedCode;
  const targetPhone = validation.normalizedPhone;

  for (const order of orders) {
    const orderCodeNorm = normalizeOrderLookupCode(order.orderCode);
    const orderIdNorm = normalizeOrderLookupCode(order.id);
    const orderPhoneNorm = normalizeTrackingPhone10(order.customerPhone);

    const codeMatches = orderCodeNorm === targetCode || orderIdNorm === targetCode;
    const phoneMatches = orderPhoneNorm.length === 10 && orderPhoneNorm === targetPhone;

    if (codeMatches && phoneMatches) {
      return order;
    }
  }

  return null;
}

function formatShortOrderDate(iso?: string): string {
  if (!iso) return 'Recorded';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Recorded';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Pure deterministic state machine converting a RentalOrder's live payment, KYC,
 * and fulfillment statuses into an estimated delivery progress score and 5-step timeline.
 */
export function computeOrderTrackingProgress(order: RentalOrder): OrderTrackingSummary {
  const placedDate = formatShortOrderDate(order.createdAtIso);
  const etaDate = order.guaranteedDeliveryBy?.trim() || 'Within 48 Hours';

  // Cancelled branch
  if (order.orderStatus === 'cancelled') {
    return {
      progressPercent: 0,
      headline: 'Order Cancelled',
      subheadline:
        'This rental order has been cancelled. Any eligible refundable amount is processed back to your original payment method.',
      etaLabel: 'Cancelled',
      etaCaption: 'Delivery stopped',
      stageLabel: 'Cancelled',
      stageTone: 'red',
      isCancelled: true,
      needsAttention: false,
      attentionMessage: null,
      steps: [
        {
          id: 'placed',
          title: 'Order Placed',
          description: `Booking ${order.orderCode} received for ${order.city}.`,
          status: 'completed',
          metaLabel: placedDate,
        },
        {
          id: 'payment',
          title: 'Payment Verification',
          description:
            order.paymentStatus === 'verified'
              ? 'Payment was verified prior to cancellation.'
              : 'Payment verification closed due to cancellation.',
          status: order.paymentStatus === 'verified' ? 'completed' : 'cancelled',
        },
        {
          id: 'kyc_qc',
          title: 'KYC & Quality Inspection',
          description: 'Verification and quality inspection halted.',
          status: 'cancelled',
        },
        {
          id: 'dispatched',
          title: 'Out for 48-Hour Express Delivery',
          description: 'Dispatch cancelled.',
          status: 'cancelled',
        },
        {
          id: 'delivered',
          title: 'Delivered & Installed',
          description: 'Order closed.',
          status: 'cancelled',
        },
      ],
    };
  }

  const paymentVerified = order.paymentStatus === 'verified';
  const paymentRejected = order.paymentStatus === 'rejected';
  const kycApproved = order.kycStatus === 'approved';
  const kycRejected = order.kycStatus === 'rejected';
  const isDispatched = order.orderStatus === 'dispatched_48h';
  const isDelivered = order.orderStatus === 'delivered_active';

  const attentionParts: string[] = [];
  if (paymentRejected) {
    attentionParts.push(
      'Payment receipt needs a clearer screenshot — please re-upload from My Orders.'
    );
  }
  if (kycRejected) {
    attentionParts.push(
      'KYC verification needs clearer Aadhaar/PAN photos — please re-upload under KYC Status.'
    );
  }
  const needsAttention = !isDelivered && attentionParts.length > 0;
  const attentionMessage = attentionParts.length > 0 ? attentionParts.join(' ') : null;

  // Step 1: Order Placed
  const stepPlaced: OrderTrackingStep = {
    id: 'placed',
    title: 'Order Placed',
    description: `Rental order ${order.orderCode} confirmed for ${order.tenureMonths} months in ${order.city}.`,
    status: 'completed',
    metaLabel: placedDate,
  };

  // Step 2: Payment Verification
  let paymentStepStatus: TrackingStepStatus = 'current';
  let paymentStepDesc = `UTR reference ${order.utrNumber ? `(${order.utrNumber}) ` : ''}received and under quick verification.`;
  let paymentMeta = 'In progress';

  if (isDelivered || isDispatched || paymentVerified) {
    paymentStepStatus = 'completed';
    paymentStepDesc = `Payment of ₹${order.payableNowTotal.toLocaleString('en-IN')} verified and locked to your rental plan.`;
    paymentMeta = 'Verified';
  } else if (paymentRejected) {
    paymentStepStatus = 'attention';
    paymentStepDesc =
      'Unable to confirm payment receipt. Please re-upload a clear screenshot in My Orders.';
    paymentMeta = 'Action needed';
  }

  const stepPayment: OrderTrackingStep = {
    id: 'payment',
    title: 'Payment Verification',
    description: paymentStepDesc,
    status: paymentStepStatus,
    metaLabel: paymentMeta,
  };

  // Step 3: KYC & 24-Point Quality Check
  let kycStepStatus: TrackingStepStatus = 'upcoming';
  let kycStepDesc = 'Aadhaar & PAN verification plus 24-point device sanitization & testing.';
  let kycMeta = 'Next up';

  if (isDelivered || isDispatched) {
    kycStepStatus = 'completed';
    kycStepDesc = 'KYC verified and item cleared 24-point quality & sanitization check.';
    kycMeta = 'Cleared';
  } else if (kycRejected) {
    kycStepStatus = 'attention';
    kycStepDesc = 'KYC document re-upload requested to unlock dispatch.';
    kycMeta = 'Re-upload needed';
  } else if (kycApproved && paymentVerified) {
    kycStepStatus = 'completed';
    kycStepDesc = 'KYC approved and item is packed & cleared for express courier pickup.';
    kycMeta = 'Ready for dispatch';
  } else if (kycApproved) {
    kycStepStatus = 'completed';
    kycStepDesc = 'KYC approved. Awaiting final payment confirmation for dispatch.';
    kycMeta = 'Approved';
  } else if (paymentVerified || order.kycStatus === 'submitted') {
    kycStepStatus = paymentStepStatus === 'completed' ? 'current' : 'upcoming';
    kycStepDesc =
      order.kycStatus === 'submitted'
        ? 'Aadhaar & PAN submitted and currently being verified alongside quality inspection.'
        : 'Submit Aadhaar & PAN documents to clear quality inspection & dispatch.';
    kycMeta = order.kycStatus === 'submitted' ? 'Under review' : 'Pending KYC';
  }

  const stepKycQc: OrderTrackingStep = {
    id: 'kyc_qc',
    title: 'KYC & Quality Check',
    description: kycStepDesc,
    status: kycStepStatus,
    metaLabel: kycMeta,
  };

  // Step 4: Out for 48-Hour Express Delivery
  let dispatchStepStatus: TrackingStepStatus = 'upcoming';
  let dispatchStepDesc = `Scheduled for doorstep delivery to ${order.city} — ${order.pincode}.`;
  let dispatchMeta = `Target: ${etaDate}`;

  if (isDelivered) {
    dispatchStepStatus = 'completed';
    dispatchStepDesc = `Express courier completed doorstep transit to ${order.city} (${order.pincode}).`;
    dispatchMeta = 'Completed';
  } else if (isDispatched) {
    dispatchStepStatus = 'current';
    dispatchStepDesc = `Your rental is packed and on the way to ${order.city} (${order.pincode}). Delivery partner will call before arrival.`;
    dispatchMeta = `Arriving by ${etaDate}`;
  } else if (paymentVerified && kycApproved) {
    dispatchStepStatus = 'current';
    dispatchStepDesc = `Assigned to our ${order.city} express hub for 48-hour dispatch.`;
    dispatchMeta = `Dispatching soon`;
  }

  const stepDispatched: OrderTrackingStep = {
    id: 'dispatched',
    title: 'Out for 48h Express Delivery',
    description: dispatchStepDesc,
    status: dispatchStepStatus,
    metaLabel: dispatchMeta,
  };

  // Step 5: Delivered & Rental Active
  const stepDelivered: OrderTrackingStep = {
    id: 'delivered',
    title: 'Delivered & Active',
    description: isDelivered
      ? `Delivered and installed. Your ${order.tenureMonths}-month rental plan is active with Mojo Secure cover.`
      : `Doorstep inspection, free installation, and rental activation upon arrival.`,
    status: isDelivered ? 'completed' : 'upcoming',
    metaLabel: isDelivered ? 'Active Rental' : `Est. ${etaDate}`,
  };

  // Compute progress percentage & summary headline
  if (isDelivered) {
    return {
      progressPercent: 100,
      headline: 'Delivered & Active',
      subheadline: `Your order has been delivered and installed in ${order.city}. Enjoy your rental with full maintenance cover.`,
      etaLabel: 'Delivered',
      etaCaption: 'Rental active',
      stageLabel: 'Delivered & Active',
      stageTone: 'emerald',
      isCancelled: false,
      needsAttention: false,
      attentionMessage: null,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (isDispatched) {
    return {
      progressPercent: 85,
      headline: 'Out for 48-Hour Express Delivery',
      subheadline: `Your package is on its way to ${order.city} (${order.pincode}). Keep your phone handy for the delivery OTP call.`,
      etaLabel: etaDate,
      etaCaption: 'Guaranteed delivery by',
      stageLabel: 'Out for 48h Delivery',
      stageTone: 'teal',
      isCancelled: false,
      needsAttention,
      attentionMessage,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (needsAttention) {
    return {
      progressPercent: paymentVerified || kycApproved ? 40 : 25,
      headline: 'Action Needed to Proceed',
      subheadline:
        attentionMessage ||
        'Please update your verification details so we can dispatch your order on schedule.',
      etaLabel: etaDate,
      etaCaption: 'Resumes after update',
      stageLabel: 'Action Required',
      stageTone: 'red',
      isCancelled: false,
      needsAttention: true,
      attentionMessage,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (paymentVerified && kycApproved) {
    return {
      progressPercent: 65,
      headline: 'Verified — Preparing Express Dispatch',
      subheadline: `Payment & KYC are approved. Your item has cleared quality checks and is queued for 48-hour dispatch to ${order.city}.`,
      etaLabel: etaDate,
      etaCaption: 'Estimated delivery by',
      stageLabel: 'Ready for Dispatch',
      stageTone: 'teal',
      isCancelled: false,
      needsAttention: false,
      attentionMessage: null,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (paymentVerified || kycApproved) {
    return {
      progressPercent: 45,
      headline: paymentVerified ? 'Payment Verified — Reviewing KYC' : 'KYC Approved — Confirming Payment',
      subheadline: paymentVerified
        ? 'Your payment is confirmed. Finalizing KYC verification and 24-point quality check.'
        : 'Your KYC is approved. Confirming your UTR payment receipt to schedule dispatch.',
      etaLabel: etaDate,
      etaCaption: 'Estimated delivery by',
      stageLabel: 'Verification in Progress',
      stageTone: 'amber',
      isCancelled: false,
      needsAttention: false,
      attentionMessage: null,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  return {
    progressPercent: 25,
    headline: 'Order Confirmed — Verification in Progress',
    subheadline:
      'We have received your order, UTR reference, and KYC details. Quick verification is underway before express dispatch.',
    etaLabel: etaDate,
    etaCaption: 'Estimated delivery by',
    stageLabel: 'Order Confirmed',
    stageTone: 'amber',
    isCancelled: false,
    needsAttention: false,
    attentionMessage: null,
    steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
  };
}
