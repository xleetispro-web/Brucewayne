import test from 'node:test';
import assert from 'node:assert/strict';
import { FAQ_CATEGORIES, STOREFRONT_FAQS, filterFaqs } from './faqHelpers';

test('STOREFRONT_FAQS includes core trust questions on relocation and broken products', () => {
  assert.ok(STOREFRONT_FAQS.length >= 6);
  assert.ok(
    STOREFRONT_FAQS.some((item) => /relocation/i.test(item.question)),
    'Expected a relocation FAQ'
  );
  assert.ok(
    STOREFRONT_FAQS.some((item) => /breaks|stops working/i.test(item.question)),
    'Expected a broken product / maintenance FAQ'
  );
  for (const item of STOREFRONT_FAQS) {
    assert.ok(item.question.trim().length > 10);
    assert.ok(item.answer.trim().length > 40);
  }
});

test('filterFaqs filters accurately by category and case-insensitive search query', () => {
  assert.equal(filterFaqs(STOREFRONT_FAQS, 'all', '').length, STOREFRONT_FAQS.length);

  const maintenanceItems = filterFaqs(STOREFRONT_FAQS, 'damage_maintenance', '');
  assert.ok(maintenanceItems.length >= 2);
  assert.ok(maintenanceItems.every((i) => i.category === 'damage_maintenance'));

  const relocationHits = filterFaqs(STOREFRONT_FAQS, 'all', 'RELOCATION');
  assert.ok(relocationHits.length >= 1);
  assert.equal(relocationHits[0].id, 'faq-relocation');

  const depositHits = filterFaqs(STOREFRONT_FAQS, 'payments_deposit', 'deposit');
  assert.equal(depositHits.length, 1);
  assert.equal(depositHits[0].id, 'faq-deposit-refund');

  const emptyHits = filterFaqs(STOREFRONT_FAQS, 'all', 'zzzz-nonexistent-term');
  assert.equal(emptyHits.length, 0);

  assert.equal(FAQ_CATEGORIES[0].id, 'all');
});
