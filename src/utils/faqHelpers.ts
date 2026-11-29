export type FaqCategoryId =
  | 'all'
  | 'relocation_delivery'
  | 'damage_maintenance'
  | 'payments_deposit'
  | 'kyc_returns';

export interface FaqCategoryMeta {
  id: FaqCategoryId;
  label: string;
}

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategoryId, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: readonly FaqCategoryMeta[] = [
  { id: 'all', label: 'All Questions' },
  { id: 'relocation_delivery', label: 'Relocation & Delivery' },
  { id: 'damage_maintenance', label: 'Damage & Maintenance' },
  { id: 'payments_deposit', label: 'Payments & Deposit' },
  { id: 'kyc_returns', label: 'KYC & Returns' },
];

export const STOREFRONT_FAQS: readonly FaqItem[] = [
  {
    id: 'faq-relocation',
    category: 'relocation_delivery',
    categoryLabel: 'Relocation & Delivery',
    question: 'How does relocation work?',
    answer:
      'Moving to a new home within the same city or shifting to another city in India? Simply raise a relocation request from your account or live chat at least 48 hours in advance. Our team handles disassembly, protective packing, transport, and re-installation at your new address completely free of charge.',
  },
  {
    id: 'faq-product-breaks',
    category: 'damage_maintenance',
    categoryLabel: 'Damage & Maintenance',
    question: 'What if my product breaks or stops working?',
    answer:
      'Every Rentmojo smartphone, laptop, appliance, and furniture item is covered under Mojo Secured free maintenance. Normal wear and tear, battery degradation, or hardware malfunctions are repaired or replaced at zero extra cost within 48 hours. In case of accidental physical or liquid damage, repairs are billed transparently at actuals with no hidden penalties.',
  },
  {
    id: 'faq-deposit-refund',
    category: 'payments_deposit',
    categoryLabel: 'Payments & Deposit',
    question: 'How and when is my refundable security deposit returned?',
    answer:
      'Your security deposit is 100% refundable. Once your rental tenure ends and our technician completes a quick doorstep pickup inspection, your full deposit is initiated back to your original UPI ID or bank account within 5–7 working days.',
  },
  {
    id: 'faq-delivery-speed',
    category: 'relocation_delivery',
    categoryLabel: 'Relocation & Delivery',
    question: 'How fast is doorstep delivery and installation?',
    answer:
      'We offer guaranteed 48-hour express doorstep delivery across serviceable Indian pincodes once your order payment and digital KYC are verified. Delivery, setup, and installation for appliances and furniture are included free with every plan.',
  },
  {
    id: 'faq-kyc-documents',
    category: 'kyc_returns',
    categoryLabel: 'KYC & Returns',
    question: 'What documents are required for Digital KYC?',
    answer:
      'Our paperless KYC takes under 2 minutes during checkout. You only need a clear photo of your Aadhaar Card and PAN Card. Your details remain encrypted and are used strictly for identity verification and rental agreement compliance.',
  },
  {
    id: 'faq-upgrade-return',
    category: 'kyc_returns',
    categoryLabel: 'KYC & Returns',
    question: 'Can I upgrade my device or return it if I do not like it on delivery?',
    answer:
      'Yes. You can inspect every product at your doorstep upon delivery—if anything does not match your expectations, you can return it right away with a 100% refund, no questions asked. During your subscription, you can also seamlessly upgrade to newer models or extend your rental tenure anytime.',
  },
  {
    id: 'faq-quality-sanitization',
    category: 'damage_maintenance',
    categoryLabel: 'Damage & Maintenance',
    question: 'Are rented smartphones, laptops, and appliances quality-checked?',
    answer:
      'Every product passes a strict 25-point diagnostic, battery-health, and deep sanitization check before dispatch. Smartphones and laptops are factory-reset and shipped with original certified chargers and accessories.',
  },
  {
    id: 'faq-payment-options',
    category: 'payments_deposit',
    categoryLabel: 'Payments & Deposit',
    question: 'Which payment methods can I use at checkout?',
    answer:
      'You can pay securely using Scan & Pay UPI QR (Google Pay, PhonePe, Paytm, BHIM), Direct Bank Transfer (IMPS, NEFT, RTGS), or our PCI-safe Credit & Debit Card hosted payment link with zero convenience fees on UPI and bank transfers.',
  },
];

export function filterFaqs(
  items: readonly FaqItem[],
  category: FaqCategoryId,
  searchQuery: string
): FaqItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    return (
      item.question.toLowerCase().includes(normalizedQuery) ||
      item.answer.toLowerCase().includes(normalizedQuery)
    );
  });
}
