import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterKycForCustomer,
  filterOrdersForCustomer,
  getKycStatusMeta,
  getOrderStatusMeta,
  maskAadhaarNumber,
  sortAccountsNewestFirst,
} from './customerPortalHelpers';
import type { CustomerAccountRecord, KycRecord, RentalOrder } from '../data/initialData';

const demoOrder: RentalOrder = {
  id: 'ord_demo_1001',
  orderCode: 'RMJ-847291',
  userId: 'demo_guest_user',
  checkoutType: 'guest',
  customerName: 'Rohan Verma',
  customerEmail: 'rohan.verma@example.in',
  customerPhone: '9820411290',
  shippingAddress: 'Flat 402, Baner',
  city: 'Pune',
  pincode: '411045',
  itemsSummary: 'iPhone 18 Pro',
  primaryProductId: 'prod_iphone_18_pro_256',
  tenureMonths: 12,
  monthlyRentTotal: 3699,
  refundableDepositTotal: 5499,
  payableNowTotal: 9198,
  utrNumber: '429103847561',
  paymentScreenshotDataUrl: '',
  paymentMethod: 'upi_qr',
  paymentStatus: 'pending_verification',
  orderStatus: 'processing',
  kycStatus: 'submitted',
  guaranteedDeliveryBy: '24 Nov 2026',
  createdAtIso: '2026-11-20T10:00:00.000Z',
};

const userOrder: RentalOrder = {
  ...demoOrder,
  id: 'ord_user_2002',
  orderCode: 'RMJ-551199',
  userId: 'usr_neha_1',
  checkoutType: 'account',
  customerName: 'Neha Kulkarni',
  customerEmail: 'neha@example.in',
  customerPhone: '9876543210',
  createdAtIso: '2026-11-21T12:00:00.000Z',
};

const nehaAccount: CustomerAccountRecord = {
  id: 'usr_neha_1',
  fullName: 'Neha Kulkarni',
  email: 'neha@example.in',
  phone: '9876543210',
  passwordPlain: 'Pass@123',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411005',
  ipAddress: '103.21.124.88',
  userAgent: 'Chrome',
  createdAtIso: '2026-11-21T11:30:00.000Z',
  lastLoginIso: '2026-11-21T11:30:00.000Z',
  loginCount: 1,
  status: 'active',
};

test('filterOrdersForCustomer strictly isolates customer orders and hides other users demo orders', () => {
  const guestEmpty = filterOrdersForCustomer([demoOrder, userOrder], null, null, []);
  assert.equal(guestEmpty.length, 0);

  const guestOwnSession = filterOrdersForCustomer([demoOrder, userOrder], null, null, [
    'ord_user_2002',
  ]);
  assert.equal(guestOwnSession.length, 1);
  assert.equal(guestOwnSession[0].id, 'ord_user_2002');

  const signedInNeha = filterOrdersForCustomer([demoOrder, userOrder], nehaAccount, null, []);
  assert.equal(signedInNeha.length, 1);
  assert.equal(signedInNeha[0].customerEmail, 'neha@example.in');
});

test('filterKycForCustomer scopes KYC records strictly to own orders/account', () => {
  const demoKyc: KycRecord = {
    id: 'kyc_demo',
    userId: 'demo_guest_user',
    orderId: 'ord_demo_1001',
    fullName: 'Rohan Verma',
    email: 'rohan.verma@example.in',
    phone: '9820411290',
    fullAddress: 'Baner, Pune',
    pincode: '411045',
    aadhaarNumber: '528491034756',
    panNumber: 'ABCDE1234F',
    aadhaarPhotoDataUrl: 'data:image/png;base64,abc',
    panPhotoDataUrl: 'data:image/png;base64,xyz',
    status: 'submitted',
    adminRemarks: '',
    createdAtIso: '2026-11-20T10:00:00.000Z',
  };
  const nehaKyc: KycRecord = {
    ...demoKyc,
    id: 'kyc_neha',
    userId: 'usr_neha_1',
    orderId: 'ord_user_2002',
    fullName: 'Neha Kulkarni',
    email: 'neha@example.in',
    phone: '9876543210',
    aadhaarNumber: '998877661234',
  };

  const scoped = filterKycForCustomer([demoKyc, nehaKyc], [userOrder], nehaAccount, null);
  assert.equal(scoped.length, 1);
  assert.equal(scoped[0].id, 'kyc_neha');
});

test('maskAadhaarNumber masks first 8 digits and preserves last 4 digits', () => {
  assert.equal(maskAadhaarNumber('528491034756'), 'XXXX XXXX 4756');
  assert.equal(maskAadhaarNumber('5284-9103-4756'), 'XXXX XXXX 4756');
  assert.equal(maskAadhaarNumber('12'), 'XXXX XXXX XXXX');
});

test('status meta labels and newest-first account sorting work cleanly', () => {
  assert.equal(getOrderStatusMeta('dispatched_48h').label, 'Out for 48h Delivery');
  assert.equal(getKycStatusMeta('approved').tone, 'emerald');

  const olderAcc: CustomerAccountRecord = {
    ...nehaAccount,
    id: 'usr_old',
    createdAtIso: '2026-11-18T08:00:00.000Z',
  };
  const newerAcc: CustomerAccountRecord = {
    ...nehaAccount,
    id: 'usr_new',
    createdAtIso: '2026-11-21T20:00:00.000Z',
  };
  const sorted = sortAccountsNewestFirst([olderAcc, newerAcc]);
  assert.equal(sorted[0].id, 'usr_new');
  assert.equal(sorted[1].id, 'usr_old');
});
