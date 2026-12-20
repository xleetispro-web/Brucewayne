import { getRentByTenure, RentalProduct, TenureMonths } from '../data/initialData';

export type CheckoutStep = 1 | 2 | 3 | 4 | 5;

export interface CheckoutFlowStepMeta {
  num: 1 | 2 | 3 | 4;
  label: string;
  shortLabel: string;
}

export const CHECKOUT_FLOW_STEPS: readonly CheckoutFlowStepMeta[] = [
  { num: 1, label: 'Address', shortLabel: 'Address' },
  { num: 2, label: 'Order Summary', shortLabel: 'Summary' },
  { num: 3, label: 'Payment', shortLabel: 'Payment' },
  { num: 4, label: 'KYC', shortLabel: 'KYC' },
];

export interface CheckoutCartItem {
  product: RentalProduct;
  tenure: TenureMonths;
  quantity: number;
}

export interface CheckoutBackNavigation {
  label: string;
  targetStep: CheckoutStep | 'close';
}

export interface CheckoutTotals {
  monthlyRentTotal: number;
  refundableDepositTotal: number;
  payableNowTotal: number;
  totalUnits: number;
}

export function getCheckoutBackNavigation(step: CheckoutStep): CheckoutBackNavigation {
  switch (step) {
    case 1:
      return { label: 'Back to Store', targetStep: 'close' };
    case 2:
      return { label: 'Back to Address', targetStep: 1 };
    case 3:
      return { label: 'Back to Summary', targetStep: 2 };
    case 4:
      return { label: 'Back to Payment', targetStep: 3 };
    case 5:
      return { label: 'Back to Store', targetStep: 'close' };
  }
}

export function computeCheckoutTotals(cart: CheckoutCartItem[]): CheckoutTotals {
  const monthlyRentTotal = cart.reduce(
    (sum, item) => sum + getRentByTenure(item.product, item.tenure) * item.quantity,
    0
  );
  const refundableDepositTotal = cart.reduce(
    (sum, item) => sum + item.product.securityDeposit * item.quantity,
    0
  );
  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);

  return {
    monthlyRentTotal,
    refundableDepositTotal,
    payableNowTotal: monthlyRentTotal + refundableDepositTotal,
    totalUnits,
  };
}

export interface Step1ValidationInput {
  fullName: string;
  email: string;
  phone: string;
  flatBuilding: string;
  areaStreet: string;
  city: string;
  stateName: string;
  pincode: string;
}

export function validateStep1Details(input: Step1ValidationInput): string | null {
  const cleanName = input.fullName.trim();
  const cleanEmail = input.email.trim();
  const cleanPhone = input.phone.replace(/\D/g, '').slice(-10);
  const cleanPin = input.pincode.replace(/\D/g, '').slice(0, 6);

  if (cleanName.length < 2) {
    return 'Please enter your full name (minimum 2 characters).';
  }
  if (!cleanEmail.includes('@') || !cleanEmail.includes('.') || cleanEmail.length < 5) {
    return 'Please enter a valid email address for order & invoice updates.';
  }
  if (cleanPhone.length !== 10) {
    return 'Please enter a valid 10-digit mobile number for 48-hour delivery coordination.';
  }
  if (input.flatBuilding.trim().length < 2) {
    return 'Please enter your Flat / House No. / Building Name.';
  }
  if (input.areaStreet.trim().length < 3) {
    return 'Please enter your Street / Area / Sector / Locality.';
  }
  if (input.city.trim().length < 2) {
    return 'Please enter your City / District.';
  }
  if (!input.stateName.trim()) {
    return 'Please select your State / Union Territory.';
  }
  if (cleanPin.length !== 6) {
    return 'Please enter a valid 6-digit Indian pincode.';
  }
  return null;
}

export type CheckoutPaymentMethod = 'upi_qr' | 'bank_transfer' | 'card_payment_link';
export type CardLinkSubmissionMode = 'request_link' | 'already_paid';

export interface PaymentMethodOptionMeta {
  id: CheckoutPaymentMethod;
  title: string;
  subtitle: string;
  badge: string;
}

export const PAYMENT_METHOD_OPTIONS: readonly PaymentMethodOptionMeta[] = [
  {
    id: 'upi_qr',
    title: 'Scan & Pay (UPI)',
    subtitle: 'GPay, PhonePe, Paytm, BHIM QR & UPI ID',
    badge: 'Instant',
  },
  {
    id: 'bank_transfer',
    title: 'Bank Transfer',
    subtitle: 'IMPS, NEFT or RTGS to verified bank account',
    badge: 'Zero Fee',
  },
  {
    id: 'card_payment_link',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay & Credit / Debit EMI',
    badge: 'PCI Safe',
  },
];

export function formatPaymentMethodLabel(method: CheckoutPaymentMethod | string): string {
  switch (method) {
    case 'upi_qr':
      return 'Scan & Pay (UPI QR)';
    case 'bank_transfer':
      return 'Bank Transfer (IMPS/NEFT)';
    case 'card_payment_link':
      return 'Card Payment Link (Pending Approval)';
    default:
      return String(method || 'UPI');
  }
}

export function generateCardPaymentLinkRef(cardNetwork = 'CARD'): string {
  const cleanNet =
    cardNetwork
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6) || 'CARD';
  const suffix = String(Math.floor(100000 + Math.random() * 900000));
  return `CARDLINK-${cleanNet}-${suffix}`;
}

export function generatePaymentReceiptRef(method: CheckoutPaymentMethod = 'upi_qr'): string {
  const prefix =
    method === 'bank_transfer'
      ? 'BANKPAY'
      : method === 'card_payment_link'
      ? 'CARDPAY'
      : 'UPIPAY';
  const suffix = String(Math.floor(100000 + Math.random() * 900000));
  return `${prefix}-${suffix}`;
}

export function sanitizeCheckoutPaymentNote(note: string): string {
  const raw = String(note || '').trim();
  if (!raw) return '';
  return raw
    .replace(/and\s+enter\s+your\s+(?:12-digit\s+)?utr(?:\s+number)?\s*\+\s*/gi, 'and ')
    .replace(/enter\s+your\s+(?:12-digit\s+)?utr(?:\s+number)?\s*(?:\+|and)\s*/gi, '')
    .replace(/,?\s*and\s+enter\s+your\s+(?:12-digit\s+)?utr(?:\s+number)?/gi, '')
    .replace(/\b12-digit\s+UTR\s*(?:number)?\b/gi, 'payment screenshot')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function validateStep2Payment(
  _utrNumber: string,
  paymentScreenshotDataUrl: string,
  paymentMethod: CheckoutPaymentMethod = 'upi_qr',
  cardMode: CardLinkSubmissionMode = 'request_link'
): string | null {
  if (paymentMethod === 'card_payment_link' && cardMode === 'request_link') {
    return null;
  }

  if (!paymentScreenshotDataUrl) {
    return 'Please upload your payment confirmation screenshot to place your order.';
  }
  return null;
}

export function validateStep3Kyc(
  aadhaarNumber: string,
  panNumber: string,
  aadhaarPhotoDataUrl: string,
  panPhotoDataUrl: string
): string | null {
  const cleanAadhaar = aadhaarNumber.replace(/\D/g, '');
  const cleanPan = panNumber.trim().toUpperCase();

  if (!/^[0-9]{12}$/.test(cleanAadhaar)) {
    return 'Please enter a valid 12-digit Aadhaar number (numbers only).';
  }
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
    return 'Please enter a valid 10-character PAN number (e.g., ABCDE1234F).';
  }
  if (!aadhaarPhotoDataUrl) {
    return 'Please upload a clear photo of your Aadhaar Card.';
  }
  if (!panPhotoDataUrl) {
    return 'Please upload a clear photo of your PAN Card.';
  }
  return null;
}
