import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS } from '../data/initialData';
import {
  CHECKOUT_FLOW_STEPS,
  PAYMENT_METHOD_OPTIONS,
  computeCheckoutTotals,
  formatPaymentMethodLabel,
  generateCardPaymentLinkRef,
  generatePaymentReceiptRef,
  getCheckoutBackNavigation,
  sanitizeCheckoutPaymentNote,
  validateStep1Details,
  validateStep2Payment,
  validateStep3Kyc,
} from './checkoutHelpers';

test('CHECKOUT_FLOW_STEPS enforces separate sequential pages: Address -> Order Summary -> Payment -> KYC', () => {
  assert.deepEqual(
    CHECKOUT_FLOW_STEPS.map((s) => s.label),
    ['Address', 'Order Summary', 'Payment', 'KYC']
  );
  assert.deepEqual(
    CHECKOUT_FLOW_STEPS.map((s) => s.num),
    [1, 2, 3, 4]
  );
});

test('PAYMENT_METHOD_OPTIONS exposes all 3 checkout payment options with clean labels', () => {
  assert.deepEqual(
    PAYMENT_METHOD_OPTIONS.map((opt) => opt.id),
    ['upi_qr', 'bank_transfer', 'card_payment_link']
  );
  assert.equal(formatPaymentMethodLabel('upi_qr'), 'Scan & Pay (UPI QR)');
  assert.equal(formatPaymentMethodLabel('bank_transfer'), 'Bank Transfer (IMPS/NEFT)');
  assert.equal(
    formatPaymentMethodLabel('card_payment_link'),
    'Card Payment Link (Pending Approval)'
  );
  for (const opt of PAYMENT_METHOD_OPTIONS) {
    assert.equal(/admin/i.test(`${opt.title} ${opt.subtitle} ${opt.badge}`), false);
  }
  assert.match(generateCardPaymentLinkRef('Visa'), /^CARDLINK-VISA-\d{6}$/);
  assert.match(generatePaymentReceiptRef('upi_qr'), /^UPIPAY-\d{6}$/);
  assert.match(generatePaymentReceiptRef('bank_transfer'), /^BANKPAY-\d{6}$/);
  assert.match(generatePaymentReceiptRef('card_payment_link'), /^CARDPAY-\d{6}$/);
});

test('sanitizeCheckoutPaymentNote strips legacy UTR prompts cleanly', () => {
  const legacy =
    'Scan the UPI QR code with any UPI app (GPay, PhonePe, Paytm, BHIM) or transfer via IMPS/NEFT and enter your 12-digit UTR number + upload payment screenshot below for instant order & 48-hour dispatch confirmation.';
  const cleaned = sanitizeCheckoutPaymentNote(legacy);
  assert.equal(/\butr\b/i.test(cleaned), false);
  assert.match(cleaned, /upload payment screenshot below/i);
});

test('getCheckoutBackNavigation provides a valid back destination for every step', () => {
  assert.deepEqual(getCheckoutBackNavigation(1), {
    label: 'Back to Store',
    targetStep: 'close',
  });
  assert.deepEqual(getCheckoutBackNavigation(2), {
    label: 'Back to Address',
    targetStep: 1,
  });
  assert.deepEqual(getCheckoutBackNavigation(3), {
    label: 'Back to Summary',
    targetStep: 2,
  });
  assert.deepEqual(getCheckoutBackNavigation(4), {
    label: 'Back to Payment',
    targetStep: 3,
  });
  assert.deepEqual(getCheckoutBackNavigation(5), {
    label: 'Back to Store',
    targetStep: 'close',
  });
});

test('computeCheckoutTotals accurately sums monthly rent, deposit, and payable total', () => {
  const prod = INITIAL_PRODUCTS[0];
  const totals = computeCheckoutTotals([{ product: prod, tenure: 12, quantity: 2 }]);
  assert.equal(totals.totalUnits, 2);
  assert.equal(totals.monthlyRentTotal, prod.rent12m * 2);
  assert.equal(totals.refundableDepositTotal, prod.securityDeposit * 2);
  assert.equal(totals.payableNowTotal, (prod.rent12m + prod.securityDeposit) * 2);
});

test('step validations reject missing or malformed inputs and do not require UTR on payment step', () => {
  const err1 = validateStep1Details({
    fullName: 'A',
    email: 'invalid',
    phone: '123',
    flatBuilding: '',
    areaStreet: '',
    city: '',
    stateName: 'Maharashtra',
    pincode: '411',
  });
  assert.ok(err1);

  const valid1 = validateStep1Details({
    fullName: 'Aarav Kulkarni',
    email: 'aarav@example.com',
    phone: '9820112233',
    flatBuilding: 'Flat 402, Baner Towers',
    areaStreet: 'Baner High Street',
    city: 'Pune',
    stateName: 'Maharashtra',
    pincode: '411045',
  });
  assert.equal(valid1, null);

  const err2 = validateStep2Payment('', '', 'upi_qr');
  assert.ok(err2);
  assert.equal(/demo|sample|utr/i.test(err2!), false);
  // Proceeds with uploaded screenshot and no manual UTR entry
  assert.equal(validateStep2Payment('', 'data:image/png;base64,abc', 'upi_qr'), null);
  assert.equal(validateStep2Payment('', 'data:image/png;base64,abc', 'bank_transfer'), null);
  assert.equal(
    validateStep2Payment('', 'data:image/png;base64,abc', 'card_payment_link', 'already_paid'),
    null
  );
  // Safe Card Payment Link request needs no raw card number, CVV, or screenshot
  assert.equal(validateStep2Payment('', '', 'card_payment_link', 'request_link'), null);
  assert.ok(validateStep2Payment('', '', 'card_payment_link', 'already_paid'));

  const err3 = validateStep3Kyc('482910384756', 'ABCDE1234F', '', '');
  assert.ok(err3);
  assert.equal(/demo|sample/i.test(err3!), false);
  assert.equal(
    validateStep3Kyc(
      '482910384756',
      'ABCDE1234F',
      'data:image/png;base64,a',
      'data:image/png;base64,b'
    ),
    null
  );
});
