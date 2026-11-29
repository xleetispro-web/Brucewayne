import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePreChatDetails,
  filterAndSortLiveChats,
  formatDeliveryAvailabilityMessage,
  getCustomerInitials,
} from './chatHelpers';
import { LiveChatSession } from '../data/initialData';

test('validatePreChatDetails requires valid name, 10-digit phone, and email', () => {
  const badName = validatePreChatDetails({
    name: 'A',
    phone: '9876543210',
    email: 'aarav@example.com',
    city: 'Pune',
    enquiry: 'iPhone 18 Pro',
    requireEnquiry: true,
  });
  assert.equal(badName.valid, false);
  assert.ok(badName.error);

  const badPhone = validatePreChatDetails({
    name: 'Aarav Mehta',
    phone: '98765',
    email: 'aarav@example.com',
    city: 'Pune',
    enquiry: 'iPhone 18 Pro',
    requireEnquiry: true,
  });
  assert.equal(badPhone.valid, false);

  const badEmail = validatePreChatDetails({
    name: 'Aarav Mehta',
    phone: '9876543210',
    email: 'invalid-email',
    city: 'Pune',
    enquiry: 'iPhone 18 Pro',
    requireEnquiry: true,
  });
  assert.equal(badEmail.valid, false);

  const good = validatePreChatDetails({
    name: '  Aarav Mehta  ',
    phone: '+91 98765-43210',
    email: '  AARAV@Example.com ',
    city: 'Pune',
    enquiry: 'Need iPhone 18 Pro',
    requireEnquiry: true,
  });
  assert.equal(good.valid, true);
  assert.equal(good.error, null);
  assert.equal(good.cleaned.name, 'Aarav Mehta');
  assert.equal(good.cleaned.phone, '9876543210');
  assert.equal(good.cleaned.email, 'aarav@example.com');
});

test('filterAndSortLiveChats prioritizes unread chats and filters by query/status', () => {
  const baseChats: LiveChatSession[] = [
    {
      id: 'c1',
      customerName: 'Vikram Joshi',
      customerPhone: '9823019482',
      customerEmail: 'vikram@example.com',
      city: 'Pune',
      state: 'Maharashtra',
      ipAddress: '103.48.92.114',
      enquiryProduct: 'iPhone 18 Pro',
      onboardingComplete: true,
      status: 'active_live',
      unreadForAdmin: 0,
      unreadForCustomer: 0,
      messages: [],
      createdAtIso: '2026-11-19T08:00:00.000Z',
      updatedAtIso: '2026-11-19T09:00:00.000Z',
    },
    {
      id: 'c2',
      customerName: 'Ananya Verma',
      customerPhone: '9811223344',
      customerEmail: 'ananya.v@example.com',
      city: 'Mumbai',
      state: 'Maharashtra',
      ipAddress: '49.36.142.19',
      enquiryProduct: 'MacBook Pro M3',
      onboardingComplete: true,
      status: 'waiting_for_admin',
      unreadForAdmin: 2,
      unreadForCustomer: 0,
      messages: [],
      createdAtIso: '2026-11-19T08:10:00.000Z',
      updatedAtIso: '2026-11-19T08:30:00.000Z',
    },
    {
      id: 'c3',
      customerName: 'Rohan Deshmukh',
      customerPhone: '9820411290',
      customerEmail: 'rohan@example.com',
      city: 'Delhi',
      state: 'Delhi',
      ipAddress: '103.21.124.88',
      enquiryProduct: 'PS5 Slim',
      onboardingComplete: true,
      status: 'resolved',
      unreadForAdmin: 0,
      unreadForCustomer: 0,
      messages: [],
      createdAtIso: '2026-11-19T07:00:00.000Z',
      updatedAtIso: '2026-11-19T07:30:00.000Z',
    },
  ];

  const allSorted = filterAndSortLiveChats(baseChats, '', 'all');
  assert.equal(allSorted[0].id, 'c2');
  assert.equal(allSorted[1].id, 'c1');

  const unreadOnly = filterAndSortLiveChats(baseChats, '', 'unread');
  assert.equal(unreadOnly.length, 1);
  assert.equal(unreadOnly[0].id, 'c2');

  const byEmail = filterAndSortLiveChats(baseChats, 'ananya.v@', 'all');
  assert.equal(byEmail.length, 1);
  assert.equal(byEmail[0].customerName, 'Ananya Verma');

  const resolvedOnly = filterAndSortLiveChats(baseChats, '', 'resolved');
  assert.equal(resolvedOnly.length, 1);
  assert.equal(resolvedOnly[0].id, 'c3');
});

test('formatDeliveryAvailabilityMessage never exposes IP or session telemetry', () => {
  const msg = formatDeliveryAvailabilityMessage('Pune, Maharashtra', '411005');
  assert.equal(msg, 'Guaranteed 48-Hour Delivery available in Pune, Maharashtra (411005)');
  assert.equal(/ip|auto-detected|session/i.test(msg), false);
});

test('getCustomerInitials handles single and multi-word names', () => {
  assert.equal(getCustomerInitials('Aarav Mehta'), 'AM');
  assert.equal(getCustomerInitials('Laxmi'), 'LA');
  assert.equal(getCustomerInitials(''), 'CU');
});
