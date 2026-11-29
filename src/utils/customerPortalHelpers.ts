import type { CustomerAccountRecord, KycRecord, RentalOrder } from '../data/initialData';

export interface MinimalAuthUser {
  uid: string;
  email?: string | null;
  displayName?: string | null;
}

export interface StatusDisplayMeta {
  label: string;
  tone: 'neutral' | 'amber' | 'teal' | 'emerald' | 'red';
  description: string;
}

function normalizePhone10(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function normalizeEmail(email?: string | null): string {
  return (email || '').trim().toLowerCase();
}

/**
 * Strictly scopes rental orders to ONLY the signed-in customer or orders placed
 * in the current visitor's browser session. Never exposes other customers' or demo orders.
 */
export function filterOrdersForCustomer(
  allOrders: RentalOrder[],
  activeCustomer: CustomerAccountRecord | null,
  currentUser: MinimalAuthUser | null,
  sessionOrderIds: string[]
): RentalOrder[] {
  const sessionSet = new Set(sessionOrderIds.filter(Boolean));
  const customerId = activeCustomer?.id || '';
  const customerEmail = normalizeEmail(activeCustomer?.email || currentUser?.email);
  const customerPhone = normalizePhone10(activeCustomer?.phone);
  const firebaseUid = currentUser?.uid || '';

  const filtered = allOrders.filter((order) => {
    if (sessionSet.has(order.id)) return true;

    if (customerId && order.userId === customerId) return true;
    if (firebaseUid && order.userId === firebaseUid) return true;

    if (customerEmail && normalizeEmail(order.customerEmail) === customerEmail) return true;
    if (customerPhone && customerPhone.length === 10 && normalizePhone10(order.customerPhone) === customerPhone) {
      return true;
    }

    return false;
  });

  return [...filtered].sort(
    (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
  );
}

/**
 * Strictly scopes KYC submissions to the current customer's own orders or profile.
 */
export function filterKycForCustomer(
  allKyc: KycRecord[],
  customerOrders: RentalOrder[],
  activeCustomer: CustomerAccountRecord | null,
  currentUser: MinimalAuthUser | null
): KycRecord[] {
  const ownOrderIds = new Set(customerOrders.map((o) => o.id));
  const customerId = activeCustomer?.id || '';
  const customerEmail = normalizeEmail(activeCustomer?.email || currentUser?.email);
  const customerPhone = normalizePhone10(activeCustomer?.phone);
  const firebaseUid = currentUser?.uid || '';

  const filtered = allKyc.filter((kyc) => {
    if (ownOrderIds.has(kyc.orderId)) return true;
    if (customerId && kyc.userId === customerId) return true;
    if (firebaseUid && kyc.userId === firebaseUid) return true;
    if (customerEmail && normalizeEmail(kyc.email) === customerEmail) return true;
    if (customerPhone && customerPhone.length === 10 && normalizePhone10(kyc.phone) === customerPhone) {
      return true;
    }
    return false;
  });

  return [...filtered].sort(
    (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
  );
}

/**
 * Masks an Aadhaar number so only the last 4 digits are visible on customer-facing screens.
 */
export function maskAadhaarNumber(aadhaar?: string | null): string {
  const digits = (aadhaar || '').replace(/\D/g, '');
  if (digits.length < 4) return 'XXXX XXXX XXXX';
  return `XXXX XXXX ${digits.slice(-4)}`;
}

export function getOrderStatusMeta(status: RentalOrder['orderStatus']): StatusDisplayMeta {
  switch (status) {
    case 'delivered_active':
      return {
        label: 'Delivered & Active',
        tone: 'emerald',
        description: 'Your rental has been delivered and installed.',
      };
    case 'dispatched_48h':
      return {
        label: 'Out for 48h Delivery',
        tone: 'teal',
        description: 'Your item has been dispatched for doorstep delivery.',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        tone: 'red',
        description: 'This rental order was cancelled.',
      };
    case 'processing':
    default:
      return {
        label: 'Order Confirmed',
        tone: 'amber',
        description: 'Preparing quality check and 48-hour dispatch.',
      };
  }
}

export function getKycStatusMeta(status: RentalOrder['kycStatus']): StatusDisplayMeta {
  switch (status) {
    case 'approved':
      return {
        label: 'KYC Approved',
        tone: 'emerald',
        description: 'Your identity verification is complete.',
      };
    case 'rejected':
      return {
        label: 'Re-upload Required',
        tone: 'red',
        description: 'Please upload clear Aadhaar and PAN images.',
      };
    case 'submitted':
      return {
        label: 'Under Review',
        tone: 'amber',
        description: 'Your Aadhaar & PAN documents are being verified.',
      };
    case 'pending':
    default:
      return {
        label: 'Pending Submission',
        tone: 'neutral',
        description: 'Submit Aadhaar & PAN to complete rental verification.',
      };
  }
}

export function getPaymentStatusMeta(status: RentalOrder['paymentStatus']): StatusDisplayMeta {
  switch (status) {
    case 'verified':
      return {
        label: 'Payment Verified',
        tone: 'emerald',
        description: 'Your payment has been confirmed.',
      };
    case 'rejected':
      return {
        label: 'Payment Needs Attention',
        tone: 'red',
        description: 'Please re-upload a clear payment receipt.',
      };
    case 'pending_verification':
    default:
      return {
        label: 'Payment Verification Pending',
        tone: 'amber',
        description: 'UTR reference received and being verified.',
      };
  }
}

/**
 * Sorts customer accounts newest-first so newly created accounts always appear
 * at the top of the Admin Panel Registered Users table.
 */
export function sortAccountsNewestFirst(
  accounts: CustomerAccountRecord[]
): CustomerAccountRecord[] {
  return [...accounts].sort(
    (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
  );
}
