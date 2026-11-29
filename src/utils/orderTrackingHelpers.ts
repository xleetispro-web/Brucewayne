import type { OrderTrackingStage, RentalOrder } from '../data/initialData';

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
  currentLocationLabel: string | null;
  liveNote: string | null;
  steps: OrderTrackingStep[];
}

export interface TrackingInputValidation {
  valid: boolean;
  error?: string;
  normalizedCode: string;
  normalizedPhone: string;
}

export interface TrackingStageMeta {
  id: OrderTrackingStage;
  label: string;
  shortLabel: string;
  defaultOrderStatus: RentalOrder['orderStatus'];
  progressPercent: number;
  tone: 'amber' | 'teal' | 'emerald' | 'red';
  description: string;
}

export const ORDER_TRACKING_STAGES: readonly TrackingStageMeta[] = [
  {
    id: 'order_confirmed',
    label: 'Order Confirmed',
    shortLabel: 'Confirmed',
    defaultOrderStatus: 'processing',
    progressPercent: 20,
    tone: 'amber',
    description: 'Booking received and queued for payment & KYC verification.',
  },
  {
    id: 'payment_under_review',
    label: 'Payment Verification',
    shortLabel: 'Payment Check',
    defaultOrderStatus: 'processing',
    progressPercent: 30,
    tone: 'amber',
    description: 'UTR reference and payment receipt are being confirmed.',
  },
  {
    id: 'kyc_qc_in_progress',
    label: 'KYC & Quality Check',
    shortLabel: 'KYC & QC',
    defaultOrderStatus: 'processing',
    progressPercent: 50,
    tone: 'amber',
    description: 'Identity verification and 40-point device sanitization & inspection underway.',
  },
  {
    id: 'packed_ready',
    label: 'Packed & Ready to Ship',
    shortLabel: 'Packed',
    defaultOrderStatus: 'processing',
    progressPercent: 68,
    tone: 'teal',
    description: 'Item passed quality inspection and is sealed for express hub pickup.',
  },
  {
    id: 'in_transit',
    label: 'In Transit Between Hubs',
    shortLabel: 'In Transit',
    defaultOrderStatus: 'dispatched_48h',
    progressPercent: 80,
    tone: 'teal',
    description: 'Dispatched via 48-hour express logistics and moving toward your city hub.',
  },
  {
    id: 'out_for_delivery',
    label: 'Out for Doorstep Delivery',
    shortLabel: 'Out for Delivery',
    defaultOrderStatus: 'dispatched_48h',
    progressPercent: 92,
    tone: 'teal',
    description: 'Assigned to local delivery executive for doorstep delivery and free setup.',
  },
  {
    id: 'delivered_installed',
    label: 'Delivered & Installed',
    shortLabel: 'Delivered',
    defaultOrderStatus: 'delivered_active',
    progressPercent: 100,
    tone: 'emerald',
    description: 'Delivered, inspected at doorstep, and rental subscription is active.',
  },
  {
    id: 'on_hold',
    label: 'On Hold — Action Needed',
    shortLabel: 'On Hold',
    defaultOrderStatus: 'processing',
    progressPercent: 35,
    tone: 'red',
    description: 'Temporarily paused pending customer verification or delivery confirmation.',
  },
  {
    id: 'cancelled',
    label: 'Order Cancelled',
    shortLabel: 'Cancelled',
    defaultOrderStatus: 'cancelled',
    progressPercent: 0,
    tone: 'red',
    description: 'Order cancelled and closed.',
  },
] as const;

export const INDIAN_STATES_AND_UTS: readonly string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const CITY_TO_STATE_MAP: Record<string, string> = {
  mumbai: 'Maharashtra',
  pune: 'Maharashtra',
  nagpur: 'Maharashtra',
  thane: 'Maharashtra',
  nashik: 'Maharashtra',
  bengaluru: 'Karnataka',
  bangalore: 'Karnataka',
  mysuru: 'Karnataka',
  delhi: 'Delhi',
  'new delhi': 'Delhi',
  hyderabad: 'Telangana',
  chennai: 'Tamil Nadu',
  coimbatore: 'Tamil Nadu',
  kolkata: 'West Bengal',
  ahmedabad: 'Gujarat',
  surat: 'Gujarat',
  vadodara: 'Gujarat',
  jaipur: 'Rajasthan',
  udaipur: 'Rajasthan',
  lucknow: 'Uttar Pradesh',
  noida: 'Uttar Pradesh',
  ghaziabad: 'Uttar Pradesh',
  kanpur: 'Uttar Pradesh',
  gurugram: 'Haryana',
  gurgaon: 'Haryana',
  faridabad: 'Haryana',
  indore: 'Madhya Pradesh',
  bhopal: 'Madhya Pradesh',
  patna: 'Bihar',
  chandigarh: 'Chandigarh',
  kochi: 'Kerala',
  thiruvananthapuram: 'Kerala',
  bhubaneswar: 'Odisha',
  guwahati: 'Assam',
  dehradun: 'Uttarakhand',
  ranchi: 'Jharkhand',
  raipur: 'Chhattisgarh',
  visakhapatnam: 'Andhra Pradesh',
  vijayawada: 'Andhra Pradesh',
  panaji: 'Goa',
};

export type AdminOrderUpdatePayload = Partial<
  Pick<
    RentalOrder,
    | 'paymentStatus'
    | 'orderStatus'
    | 'kycStatus'
    | 'trackingState'
    | 'deliveryState'
    | 'city'
    | 'pincode'
    | 'shippingAddress'
    | 'guaranteedDeliveryBy'
    | 'trackingLocation'
    | 'trackingNote'
    | 'trackingUpdatedAtIso'
  >
>;

export function inferIndianStateFromCity(city?: string | null): string {
  const clean = (city || '').trim().toLowerCase();
  if (!clean) return '';
  if (CITY_TO_STATE_MAP[clean]) return CITY_TO_STATE_MAP[clean];
  for (const [key, state] of Object.entries(CITY_TO_STATE_MAP)) {
    if (clean.includes(key)) return state;
  }
  return '';
}

/**
 * Formats city and state without duplicating the state when city already includes it
 * (e.g. "Pune, Maharashtra" + "Maharashtra" -> "Pune, Maharashtra").
 */
export function formatCityAndState(city?: string | null, state?: string | null): string {
  const cleanCity = (city || '').trim();
  const cleanState = (state || '').trim();
  if (!cleanCity) return cleanState;
  if (!cleanState) return cleanCity;
  if (cleanCity.toLowerCase().includes(cleanState.toLowerCase())) {
    return cleanCity;
  }
  return `${cleanCity}, ${cleanState}`;
}

export function getTrackingStageMeta(stage?: OrderTrackingStage | null): TrackingStageMeta | null {
  if (!stage) return null;
  return ORDER_TRACKING_STAGES.find((item) => item.id === stage) || null;
}

export function inferDefaultTrackingStage(order: RentalOrder): OrderTrackingStage {
  if (order.trackingState && getTrackingStageMeta(order.trackingState)) {
    return order.trackingState;
  }
  if (order.orderStatus === 'cancelled') return 'cancelled';
  if (order.orderStatus === 'delivered_active') return 'delivered_installed';
  if (order.orderStatus === 'dispatched_48h') return 'out_for_delivery';
  if (order.paymentStatus === 'rejected' || order.kycStatus === 'rejected') return 'on_hold';
  if (order.paymentStatus === 'verified' && order.kycStatus === 'approved') return 'packed_ready';
  if (order.paymentStatus === 'verified' || order.kycStatus === 'approved') {
    return 'kyc_qc_in_progress';
  }
  return 'order_confirmed';
}

export function validateAdminOrderUpdate(
  draft: AdminOrderUpdatePayload
): { valid: boolean; error?: string; sanitized: AdminOrderUpdatePayload } {
  const sanitized: AdminOrderUpdatePayload = { ...draft };

  if (typeof sanitized.city === 'string') {
    sanitized.city = sanitized.city.trim();
    if (sanitized.city.length < 2 || sanitized.city.length > 80) {
      return {
        valid: false,
        error: 'City must be between 2 and 80 characters.',
        sanitized,
      };
    }
  }

  if (typeof sanitized.pincode === 'string') {
    sanitized.pincode = sanitized.pincode.replace(/\D/g, '').slice(0, 6);
    if (sanitized.pincode.length !== 6) {
      return {
        valid: false,
        error: 'Pincode must be a valid 6-digit Indian pincode.',
        sanitized,
      };
    }
  }

  if (typeof sanitized.shippingAddress === 'string') {
    sanitized.shippingAddress = sanitized.shippingAddress.trim();
    if (sanitized.shippingAddress.length < 5 || sanitized.shippingAddress.length > 500) {
      return {
        valid: false,
        error: 'Delivery address must be between 5 and 500 characters.',
        sanitized,
      };
    }
  }

  if (typeof sanitized.guaranteedDeliveryBy === 'string') {
    sanitized.guaranteedDeliveryBy = sanitized.guaranteedDeliveryBy.trim();
    if (sanitized.guaranteedDeliveryBy.length < 4 || sanitized.guaranteedDeliveryBy.length > 80) {
      return {
        valid: false,
        error: 'Estimated delivery date must be between 4 and 80 characters.',
        sanitized,
      };
    }
  }

  if (typeof sanitized.deliveryState === 'string') {
    sanitized.deliveryState = sanitized.deliveryState.trim().slice(0, 80);
  }

  if (typeof sanitized.trackingLocation === 'string') {
    sanitized.trackingLocation = sanitized.trackingLocation.trim().slice(0, 160);
  }

  if (typeof sanitized.trackingNote === 'string') {
    sanitized.trackingNote = sanitized.trackingNote.trim().slice(0, 400);
  }

  return { valid: true, sanitized };
}

export function buildHumanOrderUpdateSummary(
  updates: AdminOrderUpdatePayload,
  orderCode: string
): string {
  const parts: string[] = [];

  if (updates.trackingState) {
    const stageMeta = getTrackingStageMeta(updates.trackingState);
    if (stageMeta) parts.push(`Stage: ${stageMeta.label}`);
  } else if (updates.orderStatus) {
    const statusMap: Record<RentalOrder['orderStatus'], string> = {
      processing: 'Order Processing',
      dispatched_48h: 'Out for 48h Express Delivery',
      delivered_active: 'Delivered & Active',
      cancelled: 'Order Cancelled',
    };
    parts.push(`Status: ${statusMap[updates.orderStatus]}`);
  }

  if (updates.paymentStatus) {
    const payMap: Record<RentalOrder['paymentStatus'], string> = {
      pending_verification: 'Payment Under Review',
      verified: 'Payment Verified',
      rejected: 'Payment Receipt Needs Re-upload',
    };
    parts.push(payMap[updates.paymentStatus]);
  }

  if (updates.kycStatus) {
    const kycMap: Record<RentalOrder['kycStatus'], string> = {
      pending: 'KYC Pending',
      submitted: 'KYC Under Review',
      approved: 'KYC Approved',
      rejected: 'KYC Re-upload Needed',
    };
    parts.push(kycMap[updates.kycStatus]);
  }

  if (updates.trackingLocation) {
    parts.push(`Location: ${updates.trackingLocation}`);
  } else if (updates.deliveryState) {
    parts.push(`State: ${updates.deliveryState}`);
  }

  if (updates.guaranteedDeliveryBy) {
    parts.push(`ETA: ${updates.guaranteedDeliveryBy}`);
  }

  if (parts.length === 0) {
    return `Order ${orderCode} details have been updated.`;
  }

  return `Order ${orderCode} updated — ${parts.join(' · ')}`;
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
 * fulfillment status, and granular trackingState/location into an estimated delivery
 * progress score and 5-step timeline.
 */
export function computeOrderTrackingProgress(order: RentalOrder): OrderTrackingSummary {
  const placedDate = formatShortOrderDate(order.createdAtIso);
  const etaDate = order.guaranteedDeliveryBy?.trim() || 'Within 48 Hours';
  const resolvedState = order.deliveryState?.trim() || inferIndianStateFromCity(order.city);
  const locationParts = [
    order.trackingLocation?.trim(),
    !order.trackingLocation?.trim() ? order.city?.trim() : '',
    resolvedState &&
    !(order.trackingLocation || '').toLowerCase().includes(resolvedState.toLowerCase())
      ? resolvedState
      : '',
  ].filter(Boolean);
  const currentLocationLabel = locationParts.length > 0 ? locationParts.join(' · ') : null;
  const liveNote = order.trackingNote?.trim() || null;

  const explicitStage = order.trackingState ? getTrackingStageMeta(order.trackingState) : null;

  // Cancelled branch
  if (order.orderStatus === 'cancelled' || order.trackingState === 'cancelled') {
    return {
      progressPercent: 0,
      headline: 'Order Cancelled',
      subheadline:
        liveNote ||
        'This rental order has been cancelled. Any eligible refundable amount is processed back to your original payment method.',
      etaLabel: 'Cancelled',
      etaCaption: 'Delivery stopped',
      stageLabel: 'Cancelled',
      stageTone: 'red',
      isCancelled: true,
      needsAttention: false,
      attentionMessage: null,
      currentLocationLabel,
      liveNote,
      steps: [
        {
          id: 'placed',
          title: 'Order Placed',
          description: `Booking ${order.orderCode} received for ${formatCityAndState(order.city, resolvedState)}.`,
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
  const isDispatched =
    order.orderStatus === 'dispatched_48h' ||
    order.trackingState === 'in_transit' ||
    order.trackingState === 'out_for_delivery';
  const isDelivered =
    order.orderStatus === 'delivered_active' || order.trackingState === 'delivered_installed';
  const isPackedReady = order.trackingState === 'packed_ready';
  const isOnHold = order.trackingState === 'on_hold';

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
  if (isOnHold && attentionParts.length === 0) {
    attentionParts.push(
      liveNote ||
        'Your order is temporarily on hold while our verification team confirms delivery details.'
    );
  }
  const needsAttention = !isDelivered && attentionParts.length > 0;
  const attentionMessage = attentionParts.length > 0 ? attentionParts.join(' ') : null;

  // Step 1: Order Placed
  const stepPlaced: OrderTrackingStep = {
    id: 'placed',
    title: 'Order Placed',
    description: `Rental order ${order.orderCode} confirmed for ${order.tenureMonths} months in ${formatCityAndState(order.city, resolvedState)}.`,
    status: 'completed',
    metaLabel: placedDate,
  };

  // Step 2: Payment Verification
  let paymentStepStatus: TrackingStepStatus = 'current';
  let paymentStepDesc = `UTR reference ${order.utrNumber ? `(${order.utrNumber}) ` : ''}received and under quick verification.`;
  let paymentMeta = 'In progress';

  if (isDelivered || isDispatched || isPackedReady || paymentVerified) {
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

  // Step 3: KYC & 40-Point Quality Check
  let kycStepStatus: TrackingStepStatus = 'upcoming';
  let kycStepDesc = 'Aadhaar & PAN verification plus device sanitization & testing.';
  let kycMeta = 'Next up';

  if (isDelivered || isDispatched || isPackedReady) {
    kycStepStatus = 'completed';
    kycStepDesc = 'KYC verified and item cleared quality & sanitization inspection.';
    kycMeta = isPackedReady ? 'Packed & Cleared' : 'Cleared';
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
  } else if (
    paymentVerified ||
    order.kycStatus === 'submitted' ||
    order.trackingState === 'kyc_qc_in_progress'
  ) {
    kycStepStatus =
      paymentStepStatus === 'completed' || order.trackingState === 'kyc_qc_in_progress'
        ? 'current'
        : 'upcoming';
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
  let dispatchStepDesc = `Scheduled for doorstep delivery to ${formatCityAndState(order.city, resolvedState)} — ${order.pincode}.`;
  let dispatchMeta = `Target: ${etaDate}`;

  if (isDelivered) {
    dispatchStepStatus = 'completed';
    dispatchStepDesc = `Express courier completed doorstep transit to ${order.city} (${order.pincode}).`;
    dispatchMeta = 'Completed';
  } else if (order.trackingState === 'out_for_delivery') {
    dispatchStepStatus = 'current';
    dispatchStepDesc = order.trackingLocation
      ? `Out for doorstep delivery from ${order.trackingLocation}. Delivery partner will call before arrival.`
      : `Out for doorstep delivery to ${order.city} (${order.pincode}). Delivery partner will call before arrival.`;
    dispatchMeta = `Arriving by ${etaDate}`;
  } else if (order.trackingState === 'in_transit') {
    dispatchStepStatus = 'current';
    dispatchStepDesc = order.trackingLocation
      ? `In transit — currently at ${order.trackingLocation}. Moving toward ${order.city} (${order.pincode}).`
      : `Dispatched and moving in transit toward ${order.city} (${order.pincode}).`;
    dispatchMeta = `In transit · ${etaDate}`;
  } else if (isDispatched) {
    dispatchStepStatus = 'current';
    dispatchStepDesc = `Your rental is packed and on the way to ${order.city} (${order.pincode}). Delivery partner will call before arrival.`;
    dispatchMeta = `Arriving by ${etaDate}`;
  } else if (isPackedReady || (paymentVerified && kycApproved)) {
    dispatchStepStatus = 'current';
    dispatchStepDesc = `Packed and assigned to our ${order.trackingLocation || order.city} express hub for 48-hour dispatch.`;
    dispatchMeta = 'Dispatching soon';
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
      subheadline:
        liveNote ||
        `Your order has been delivered and installed in ${order.city}. Enjoy your rental with full maintenance cover.`,
      etaLabel: 'Delivered',
      etaCaption: 'Rental active',
      stageLabel: 'Delivered & Active',
      stageTone: 'emerald',
      isCancelled: false,
      needsAttention: false,
      attentionMessage: null,
      currentLocationLabel,
      liveNote,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (isDispatched) {
    const isOutForDelivery = order.trackingState === 'out_for_delivery';
    const isInTransit = order.trackingState === 'in_transit';
    return {
      progressPercent: isOutForDelivery ? 92 : isInTransit ? 80 : 85,
      headline: isOutForDelivery
        ? 'Out for Doorstep Delivery'
        : isInTransit
          ? 'In Transit — 48-Hour Express'
          : 'Out for 48-Hour Express Delivery',
      subheadline:
        liveNote ||
        `Your package is on its way to ${order.city} (${order.pincode}). Keep your phone handy for the delivery OTP call.`,
      etaLabel: etaDate,
      etaCaption: 'Guaranteed delivery by',
      stageLabel: explicitStage ? explicitStage.label : 'Out for 48h Delivery',
      stageTone: 'teal',
      isCancelled: false,
      needsAttention,
      attentionMessage,
      currentLocationLabel,
      liveNote,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (needsAttention) {
    return {
      progressPercent: explicitStage ? explicitStage.progressPercent : paymentVerified || kycApproved ? 40 : 25,
      headline: isOnHold ? 'Order On Hold — Action Needed' : 'Action Needed to Proceed',
      subheadline:
        attentionMessage ||
        'Please update your verification details so we can dispatch your order on schedule.',
      etaLabel: etaDate,
      etaCaption: 'Resumes after update',
      stageLabel: isOnHold ? 'On Hold' : 'Action Required',
      stageTone: 'red',
      isCancelled: false,
      needsAttention: true,
      attentionMessage,
      currentLocationLabel,
      liveNote,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (isPackedReady || (paymentVerified && kycApproved)) {
    return {
      progressPercent: isPackedReady ? 68 : 65,
      headline: isPackedReady ? 'Packed & Ready for Express Dispatch' : 'Verified — Preparing Express Dispatch',
      subheadline:
        liveNote ||
        `Payment & KYC are approved. Your item has cleared quality checks and is queued for 48-hour dispatch to ${order.city}.`,
      etaLabel: etaDate,
      etaCaption: 'Estimated delivery by',
      stageLabel: isPackedReady ? 'Packed & Ready' : 'Ready for Dispatch',
      stageTone: 'teal',
      isCancelled: false,
      needsAttention: false,
      attentionMessage: null,
      currentLocationLabel,
      liveNote,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  if (order.trackingState === 'kyc_qc_in_progress' || paymentVerified || kycApproved) {
    return {
      progressPercent: order.trackingState === 'kyc_qc_in_progress' ? 50 : 45,
      headline:
        order.trackingState === 'kyc_qc_in_progress'
          ? 'KYC & Quality Inspection Underway'
          : paymentVerified
            ? 'Payment Verified — Reviewing KYC'
            : 'KYC Approved — Confirming Payment',
      subheadline:
        liveNote ||
        (paymentVerified
          ? 'Your payment is confirmed. Finalizing KYC verification and quality check.'
          : 'Your KYC is approved. Confirming your UTR payment receipt to schedule dispatch.'),
      etaLabel: etaDate,
      etaCaption: 'Estimated delivery by',
      stageLabel: explicitStage ? explicitStage.label : 'Verification in Progress',
      stageTone: 'amber',
      isCancelled: false,
      needsAttention: false,
      attentionMessage: null,
      currentLocationLabel,
      liveNote,
      steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
    };
  }

  return {
    progressPercent: explicitStage ? explicitStage.progressPercent : 25,
    headline: 'Order Confirmed — Verification in Progress',
    subheadline:
      liveNote ||
      'We have received your order, UTR reference, and KYC details. Quick verification is underway before express dispatch.',
    etaLabel: etaDate,
    etaCaption: 'Estimated delivery by',
    stageLabel: explicitStage ? explicitStage.label : 'Order Confirmed',
    stageTone: 'amber',
    isCancelled: false,
    needsAttention: false,
    attentionMessage: null,
    currentLocationLabel,
    liveNote,
    steps: [stepPlaced, stepPayment, stepKycQc, stepDispatched, stepDelivered],
  };
}
