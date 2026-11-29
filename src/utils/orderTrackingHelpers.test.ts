import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { RentalOrder } from '../data/initialData';
import {
  computeOrderTrackingProgress,
  findMatchingTrackedOrder,
  maskTrackingPhone,
  normalizeOrderLookupCode,
  normalizeTrackingPhone10,
  validateTrackingInputs,
} from './orderTrackingHelpers';

const baseOrder: RentalOrder = {
  id: 'ord_demo_1001',
  orderCode: 'RMJ-849201',
  userId: 'usr_1',
  checkoutType: 'guest',
  customerName: 'Rohan Verma',
  customerEmail: 'rohan.verma@example.com',
  customerPhone: '+91 98201 12233',
  shippingAddress: 'Flat 604, Oberoi Woods, Goregaon East',
  city: 'Mumbai',
  pincode: '400063',
  itemsSummary: 'Apple iPhone 16 Pro Max (256GB) x1 (12M)',
  primaryProductId: 'prod_iphone_16_pro_max',
  tenureMonths: 12,
  monthlyRentTotal: 3299,
  refundableDepositTotal: 4999,
  payableNowTotal: 8298,
  utrNumber: '431900881234',
  paymentScreenshotDataUrl: 'data:image/png;base64,abc',
  paymentMethod: 'upi_qr',
  paymentStatus: 'pending_verification',
  orderStatus: 'processing',
  kycStatus: 'submitted',
  guaranteedDeliveryBy: '01 Dec 2026',
  createdAtIso: '2026-11-29T08:00:00.000Z',
};

describe('Order Tracking Normalization & Lookup Security', () => {
  it('normalizes order codes and 10-digit Indian phone numbers cleanly', () => {
    assert.equal(normalizeOrderLookupCode('  #rmj-849201  '), 'RMJ-849201');
    assert.equal(normalizeTrackingPhone10('+91 98201-12233'), '9820112233');
    assert.equal(normalizeTrackingPhone10('09820112233'), '9820112233');
    assert.equal(maskTrackingPhone('9820112233'), '+91 ••••• •2233');
  });

  it('rejects incomplete Order ID or invalid phone numbers in validateTrackingInputs', () => {
    assert.equal(validateTrackingInputs('RM', '9820112233').valid, false);
    assert.equal(validateTrackingInputs('RMJ-849201', '98201').valid, false);
    const ok = validateTrackingInputs('#rmj-849201', '+91 98201 12233');
    assert.equal(ok.valid, true);
    assert.equal(ok.normalizedCode, 'RMJ-849201');
    assert.equal(ok.normalizedPhone, '9820112233');
  });

  it('matches order strictly when BOTH Order ID and 10-digit Phone match', () => {
    const matched = findMatchingTrackedOrder([baseOrder], ' rmj-849201 ', '9820112233');
    assert.equal(matched?.id, 'ord_demo_1001');

    // Wrong phone must never return the order
    assert.equal(findMatchingTrackedOrder([baseOrder], 'RMJ-849201', '9999988888'), null);

    // Wrong order code must never return the order
    assert.equal(findMatchingTrackedOrder([baseOrder], 'RMJ-000000', '9820112233'), null);
  });
});

describe('Order Tracking Delivery Progress State Machine', () => {
  it('computes 25% progress for newly confirmed order awaiting payment & KYC verification', () => {
    const summary = computeOrderTrackingProgress(baseOrder);
    assert.equal(summary.progressPercent, 25);
    assert.equal(summary.steps.length, 5);
    assert.equal(summary.steps[0].status, 'completed');
    assert.equal(summary.steps[1].status, 'current');
    assert.equal(summary.needsAttention, false);
  });

  it('computes 65% ready-for-dispatch when payment is verified and KYC is approved', () => {
    const summary = computeOrderTrackingProgress({
      ...baseOrder,
      paymentStatus: 'verified',
      kycStatus: 'approved',
      orderStatus: 'processing',
    });
    assert.equal(summary.progressPercent, 65);
    assert.equal(summary.stageTone, 'teal');
    assert.equal(summary.steps[1].status, 'completed');
    assert.equal(summary.steps[2].status, 'completed');
    assert.equal(summary.steps[3].status, 'current');
  });

  it('computes 85% for dispatched_48h and 100% for delivered_active', () => {
    const dispatched = computeOrderTrackingProgress({
      ...baseOrder,
      paymentStatus: 'verified',
      kycStatus: 'approved',
      orderStatus: 'dispatched_48h',
    });
    assert.equal(dispatched.progressPercent, 85);
    assert.equal(dispatched.steps[3].status, 'current');
    assert.equal(dispatched.steps[4].status, 'upcoming');

    const delivered = computeOrderTrackingProgress({
      ...baseOrder,
      paymentStatus: 'verified',
      kycStatus: 'approved',
      orderStatus: 'delivered_active',
    });
    assert.equal(delivered.progressPercent, 100);
    assert.equal(delivered.etaLabel, 'Delivered');
    assert.ok(delivered.steps.every((s) => s.status === 'completed'));
  });

  it('flags attention state when payment or KYC is rejected and handles cancelled orders cleanly', () => {
    const attention = computeOrderTrackingProgress({
      ...baseOrder,
      paymentStatus: 'rejected',
    });
    assert.equal(attention.needsAttention, true);
    assert.equal(attention.stageTone, 'red');
    assert.equal(attention.steps[1].status, 'attention');

    const cancelled = computeOrderTrackingProgress({
      ...baseOrder,
      orderStatus: 'cancelled',
    });
    assert.equal(cancelled.isCancelled, true);
    assert.equal(cancelled.progressPercent, 0);
    assert.equal(cancelled.etaLabel, 'Cancelled');
  });
});
