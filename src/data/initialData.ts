export type ProductCategory =
  | 'mobiles'
  | 'laptops'
  | 'gadgets'
  | 'packages'
  | 'furniture'
  | 'appliances';

export type TenureMonths = 3 | 6 | 12 | 24;

export interface RentalProduct {
  id: string;
  name: string;
  category: ProductCategory;
  subCategory?: string;
  brand: string;
  shortSpec: string;
  description: string;
  imageUrl: string;
  galleryImages?: string[];
  dimensions?: string;
  material?: string;
  capacity?: string;
  starRating?: string;
  highlights?: string[];
  rent3m: number;
  rent6m: number;
  rent12m: number;
  rent24m: number;
  originalRent3m?: number;
  originalRent6m?: number;
  originalRent12m?: number;
  originalRent24m?: number;
  securityDeposit: number;
  originalSecurityDeposit?: number;
  specialOfferBadge?: string;
  stockCount: number;
  featured: boolean;
  deliveryHours: number;
  updatedBy?: string;
}

export interface PaymentConfigData {
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  upiId: string;
  qrImageUrl: string;
  paymentNote: string;
  updatedBy: string;
}

export type OrderTrackingStage =
  | 'order_confirmed'
  | 'payment_under_review'
  | 'kyc_qc_in_progress'
  | 'packed_ready'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered_installed'
  | 'on_hold'
  | 'cancelled';

export interface RentalOrder {
  id: string;
  orderCode: string;
  userId: string;
  checkoutType: 'account' | 'guest';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  deliveryState?: string;
  pincode: string;
  itemsSummary: string;
  primaryProductId: string;
  tenureMonths: TenureMonths;
  monthlyRentTotal: number;
  refundableDepositTotal: number;
  payableNowTotal: number;
  utrNumber: string;
  paymentScreenshotDataUrl: string;
  paymentMethod: 'upi_qr' | 'bank_transfer' | 'card_payment_link';
  paymentStatus: 'pending_verification' | 'verified' | 'rejected';
  orderStatus: 'processing' | 'dispatched_48h' | 'delivered_active' | 'cancelled';
  kycStatus: 'pending' | 'submitted' | 'approved' | 'rejected';
  trackingState?: OrderTrackingStage;
  trackingLocation?: string;
  trackingNote?: string;
  trackingUpdatedAtIso?: string;
  guaranteedDeliveryBy: string;
  createdAtIso: string;
}

export interface KycRecord {
  id: string;
  userId: string;
  orderId: string;
  fullName: string;
  email: string;
  phone: string;
  fullAddress: string;
  pincode: string;
  aadhaarNumber: string;
  panNumber: string;
  aadhaarPhotoDataUrl: string;
  panPhotoDataUrl: string;
  status: 'submitted' | 'approved' | 'rejected';
  adminRemarks: string;
  createdAtIso: string;
}

export interface AppNotification {
  id: string;
  targetUserId: string;
  actorId: string;
  title: string;
  message: string;
  type: 'order' | 'payment' | 'kyc' | 'shipping' | 'promo';
  read: boolean;
  createdAtIso: string;
}

export interface UserActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  details: string;
  category: 'auth' | 'checkout' | 'kyc' | 'payment' | 'admin';
  createdAtIso: string;
}

export const RENTMOJO_LOGO_URL =
  '/assets/aistudio/rentomojo-logo-9hy026_2054e9ad.png';

export const HERO_IMAGE_URL =
  'https://m.media-amazon.com/images/I/81dT7CUY6GL._SL1500_.jpg';

// Legacy aliases kept for AdminConsole default imports
export const IMG_IPHONE =
  'https://m.media-amazon.com/images/I/81dT7CUY6GL._SL1500_.jpg';
export const IMG_MACBOOK =
  'https://m.media-amazon.com/images/I/61RJn0ofUsL._SL1500_.jpg';
export const IMG_GADGETS =
  'https://m.media-amazon.com/images/I/51mWHXY8hyL._SL1500_.jpg';
export const IMG_FURNITURE =
  'https://m.media-amazon.com/images/I/81OmhFfS-hL._SL1500_.jpg';

export const INDIAN_CITIES = [
  { name: 'All Over India', city: '', state: '', samplePin: '110001' },
  { name: 'Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka', samplePin: '560001' },
  { name: 'Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra', samplePin: '400001' },
  { name: 'New Delhi, Delhi', city: 'New Delhi', state: 'Delhi', samplePin: '110001' },
  { name: 'Hyderabad, Telangana', city: 'Hyderabad', state: 'Telangana', samplePin: '500081' },
  { name: 'Chennai, Tamil Nadu', city: 'Chennai', state: 'Tamil Nadu', samplePin: '600001' },
  { name: 'Kolkata, West Bengal', city: 'Kolkata', state: 'West Bengal', samplePin: '700001' },
  { name: 'Pune, Maharashtra', city: 'Pune', state: 'Maharashtra', samplePin: '411001' },
  { name: 'Ahmedabad, Gujarat', city: 'Ahmedabad', state: 'Gujarat', samplePin: '380001' },
  { name: 'Jaipur, Rajasthan', city: 'Jaipur', state: 'Rajasthan', samplePin: '302001' },
  { name: 'Lucknow, Uttar Pradesh', city: 'Lucknow', state: 'Uttar Pradesh', samplePin: '226001' },
  { name: 'Gurugram, Haryana', city: 'Gurugram', state: 'Haryana', samplePin: '122001' },
  { name: 'Noida, Uttar Pradesh', city: 'Noida', state: 'Uttar Pradesh', samplePin: '201301' },
  { name: 'Indore, Madhya Pradesh', city: 'Indore', state: 'Madhya Pradesh', samplePin: '452001' },
  { name: 'Surat, Gujarat', city: 'Surat', state: 'Gujarat', samplePin: '395003' },
  { name: 'Patna, Bihar', city: 'Patna', state: 'Bihar', samplePin: '800001' },
  { name: 'Chandigarh, Chandigarh', city: 'Chandigarh', state: 'Chandigarh', samplePin: '160017' },
  { name: 'Kochi, Kerala', city: 'Kochi', state: 'Kerala', samplePin: '682001' },
];

export const DEFAULT_PAYMENT_CONFIG: PaymentConfigData = {
  bankName: 'HDFC Bank Corporate',
  accountHolderName: 'Rentmojo Smart Rentals Pvt Ltd',
  accountNumber: '50200089412763',
  ifscCode: 'HDFC0001248',
  branchName: 'Koramangala 80 Feet Road, Bengaluru',
  upiId: 'rentmojo.pay@hdfcbank',
  qrImageUrl: '',
  paymentNote:
    'Scan the UPI QR code with any UPI app (GPay, PhonePe, Paytm, BHIM) or transfer via IMPS/NEFT and upload your payment screenshot below to place your order for 48-hour dispatch confirmation.',
  updatedBy: 'system',
};

export const INITIAL_PRODUCTS: RentalProduct[] = [
  // ============================================================================
  // 1. MOBILES & IPHONES (11 Distinct Models — iPhone 18 Pro Max down to iPhone 15 + Android Flagships)
  // Every single model uses its own unique verified Amazon.in (m.media-amazon.com) images & specs
  // ============================================================================
  {
    id: 'prod_iphone_18_pro_max_512',
    name: 'Apple iPhone 18 Pro Max (512GB, Desert Gold Titanium)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A20 Pro 2nm Chip · 6.9" ProMotion 120Hz XDR · Triple 48MP Periscope 10x Zoom · Wi-Fi 7',
    description:
      'Ultra-flagship Apple iPhone 18 Pro Max (512GB) in Desert Gold Titanium featuring the 2nm A20 Pro neural engine, triple 48MP Pro camera array with 10x optical tetraprism zoom, ProRes 8K video, and AppleCare+ accidental damage cover included.',
    imageUrl: 'https://m.media-amazon.com/images/I/71MXmswILHL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71MXmswILHL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/91SWrX1VreL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71buxhRwIcL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 5699,
    originalRent6m: 4999,
    originalRent12m: 4199,
    originalRent24m: 3599,
    securityDeposit: 0,
    originalSecurityDeposit: 5999,
    specialOfferBadge: 'Special Offer',
    stockCount: 9,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_18_pro_256',
    name: 'Apple iPhone 18 Pro (256GB, Stealth Black Titanium)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A20 Pro Chip · 6.3" Super Retina XDR 120Hz · 48MP Fusion + 5x Telephoto · Action Button',
    description:
      'Rent the Apple iPhone 18 Pro (256GB, Stealth Black Titanium) with Grade-5 brushed titanium frame, solid-state haptic Camera Control button, 48MP Spatial Video capture, and guaranteed 48-hour delivery with MagSafe charger & case.',
    imageUrl: 'https://m.media-amazon.com/images/I/71znxpGpOjL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71znxpGpOjL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71zk6LXuaxL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61US5EYUrJL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 4999,
    originalRent6m: 4399,
    originalRent12m: 3699,
    originalRent24m: 3149,
    securityDeposit: 0,
    originalSecurityDeposit: 5499,
    specialOfferBadge: 'Special Offer',
    stockCount: 12,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_17_pro_max_256',
    name: 'Apple iPhone 17 Pro Max (256GB, Deep Titanium Blue)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A19 Pro Chip · 6.9" Always-On ProMotion · 48MP Triple Camera · 4K 120fps Dolby Vision',
    description:
      'Flagship Apple iPhone 17 Pro Max in Deep Titanium Blue with 12GB RAM for Apple Intelligence, anti-reflective Ceramic Shield display, 33-hour battery life, and zero maintenance cost on Rentmojo.',
    imageUrl: 'https://m.media-amazon.com/images/I/618vU2qKXQL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/618vU2qKXQL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/91JZmCrB9aL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71FKiQAdCKL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 4799,
    originalRent6m: 4199,
    originalRent12m: 3499,
    originalRent24m: 2999,
    securityDeposit: 0,
    originalSecurityDeposit: 5200,
    specialOfferBadge: 'Special Offer',
    stockCount: 15,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_17_pro_256',
    name: 'Apple iPhone 17 Pro (256GB, White Silver Titanium)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A19 Pro Bionic · 6.3" 120Hz OLED · 5x Optical Zoom · Thunderbolt USB-C 10Gbps',
    description:
      'Compact powerhouse Apple iPhone 17 Pro (256GB) in White Silver Titanium featuring 120Hz ProMotion OLED, 48MP Ultra-Wide macro photography, and studio-grade 4-mic spatial audio recording.',
    imageUrl: 'https://m.media-amazon.com/images/I/71VG1Qmy2eL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71VG1Qmy2eL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61mmqw7BPSL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71lodrPm-lL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 4399,
    originalRent6m: 3799,
    originalRent12m: 3199,
    originalRent24m: 2699,
    securityDeposit: 0,
    originalSecurityDeposit: 4800,
    specialOfferBadge: 'Special Offer',
    stockCount: 11,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_17_plus_256',
    name: 'Apple iPhone 17 Plus (256GB, Alpine Emerald Green)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A19 Bionic · 6.7" Super Retina XDR · 48MP 2x Optical Telephoto · 32h Battery Life',
    description:
      'Big-screen Apple iPhone 17 Plus (256GB) with aerospace aluminum enclosure, programmable Action Button, Dynamic Island live activities, and 35W fast USB-C charging.',
    imageUrl: 'https://m.media-amazon.com/images/I/61eYPkT2zZL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61eYPkT2zZL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51jWPC1ejwL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/8111xWtl-PL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 3799,
    originalRent6m: 3299,
    originalRent12m: 2699,
    originalRent24m: 2249,
    securityDeposit: 0,
    originalSecurityDeposit: 4200,
    specialOfferBadge: 'Special Offer',
    stockCount: 14,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_17_128',
    name: 'Apple iPhone 17 (128GB, Ultramarine Mist Blue)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A19 Chip · 6.1" Dynamic Island OLED · 48MP Dual Fusion Camera · 5G Dual eSIM',
    description:
      'Lightweight everyday flagship Apple iPhone 17 (128GB) in Ultramarine Mist Blue with 2000-nit outdoor peak brightness, Next-Gen Portraits, and free tempered glass + case.',
    imageUrl: 'https://m.media-amazon.com/images/I/712SuRmHG4L._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/712SuRmHG4L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51g2H4pmpwL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81PMoPfbWKL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1799,
    originalRent3m: 3399,
    originalRent6m: 2899,
    originalRent12m: 2399,
    originalRent24m: 1999,
    securityDeposit: 0,
    originalSecurityDeposit: 3800,
    specialOfferBadge: 'Special Offer',
    stockCount: 18,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_16_pro_max',
    name: 'Apple iPhone 16 Pro Max (256GB, Natural Titanium)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A18 Pro Chip · 6.9" Super Retina XDR · 48MP Pro Camera · Camera Control · 5G',
    description:
      'Rent the flagship Apple iPhone 16 Pro Max (256GB, Natural Titanium) with AppleCare+ protection, zero maintenance cost, free tempered glass & MagSafe case, and easy upgrade after 6 months.',
    imageUrl: 'https://m.media-amazon.com/images/I/616-Eh2FbPL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/616-Eh2FbPL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81pFrOzKE-L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61JmJ3L90ML._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 4199,
    originalRent6m: 3699,
    originalRent12m: 3099,
    originalRent24m: 2599,
    securityDeposit: 0,
    originalSecurityDeposit: 4699,
    specialOfferBadge: 'Special Offer',
    stockCount: 14,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_16_pro_256',
    name: 'Apple iPhone 16 Pro (256GB, Deep Purple Titanium)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A18 Pro 6-Core GPU · 6.3" ProMotion 120Hz · 48MP Macro & 5x Telephoto · MagSafe',
    description:
      'Pro camera system and hardware-accelerated ray tracing in a sleek 6.3-inch Deep Purple Titanium chassis. Delivered sanitized with 100% battery health guarantee.',
    imageUrl: 'https://m.media-amazon.com/images/I/71lm2VKd5pL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71lm2VKd5pL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71JyGM2dTVL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71INFZ7S5IL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 3899,
    originalRent6m: 3399,
    originalRent12m: 2799,
    originalRent24m: 2349,
    securityDeposit: 0,
    originalSecurityDeposit: 4399,
    specialOfferBadge: 'Special Offer',
    stockCount: 10,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_iphone_15_128',
    name: 'Apple iPhone 15 (128GB, Matte Black)',
    category: 'mobiles',
    brand: 'Apple',
    shortSpec: 'A16 Bionic · Dynamic Island · 48MP Main Camera · USB-C · Matte Textured Glass',
    description:
      'Rent the popular Apple iPhone 15 in matte Black featuring Dynamic Island, 48MP high-resolution camera, and USB-C connectivity with MagSafe case & fast adapter included.',
    imageUrl: 'https://m.media-amazon.com/images/I/71657TiFeHL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71657TiFeHL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51brdXeugJL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/712CBkmhLhL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1599,
    rent24m: 1399,
    originalRent3m: 2899,
    originalRent6m: 2499,
    originalRent12m: 1999,
    originalRent24m: 1649,
    securityDeposit: 0,
    originalSecurityDeposit: 3499,
    specialOfferBadge: 'Special Offer',
    stockCount: 19,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_samsung_s24_ultra',
    name: 'Samsung Galaxy S24 Ultra 5G (256GB, Titanium Gray)',
    category: 'mobiles',
    brand: 'Samsung',
    shortSpec: 'Snapdragon 8 Gen 3 · Built-in S-Pen · 200MP Quad Telephoto · Galaxy AI',
    description:
      'Experience the ultimate Android flagship with integrated S-Pen, titanium frame, and 200MP camera system. Includes accidental damage cover and 48-hour doorstep delivery.',
    imageUrl: 'https://m.media-amazon.com/images/I/71Nwtop9jtL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71Nwtop9jtL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71cJwSFddoL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71vd04cwoPL._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    originalRent3m: 3999,
    originalRent6m: 3499,
    originalRent12m: 2899,
    originalRent24m: 2449,
    securityDeposit: 0,
    originalSecurityDeposit: 4499,
    specialOfferBadge: 'Special Offer',
    stockCount: 11,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_oneplus_12_5g',
    name: 'OnePlus 12 5G (16GB RAM, 512GB, Flowy Emerald)',
    category: 'mobiles',
    brand: 'OnePlus',
    shortSpec: 'Snapdragon 8 Gen 3 · Hasselblad Camera · 100W SUPERVOOC Charger Included',
    description:
      'Ultra-fast performance with 16GB RAM, Hasselblad 4th-Gen camera system, and 100W red-cable SUPERVOOC charger included in the Rentmojo box.',
    imageUrl: 'https://m.media-amazon.com/images/I/61stdfzNogL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61stdfzNogL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61ptsu89faL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51rqarW1X-L._SL1500_.jpg',
    ],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1499,
    rent24m: 1299,
    originalRent3m: 2599,
    originalRent6m: 2199,
    originalRent12m: 1799,
    originalRent24m: 1499,
    securityDeposit: 0,
    originalSecurityDeposit: 2999,
    specialOfferBadge: 'Special Offer',
    stockCount: 9,
    featured: false,
    deliveryHours: 48,
  },

  // ============================================================================
  // 2. LAPTOPS & WORKSTATIONS (7 Distinct Laptops — MacBook Pro 14/16, MacBook Air M2/M3, Dell XPS, ASUS ROG, HP OLED)
  // Every laptop has its own verified Amazon.in (m.media-amazon.com) images & complete details
  // ============================================================================
  {
    id: 'prod_macbook_pro_m3',
    name: 'Apple MacBook Pro 14" (M3 Pro, 18GB Unified RAM, 512GB SSD, Space Black)',
    category: 'laptops',
    brand: 'Apple',
    shortSpec: 'Apple M3 Pro 11-Core · 14.2" Liquid Retina XDR 120Hz · 18h Battery · MagSafe 3',
    description:
      'Studio-grade Space Black MacBook Pro 14-inch for developers, creators, and founders. Pre-tested battery health >95%, original 70W MagSafe 3 charger, HDMI + SDXC ports, and free replacement support.',
    imageUrl: 'https://m.media-amazon.com/images/I/61+jOMbYhYL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61+jOMbYhYL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61koBlwf8bL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61rw3LWuQwL._SL1500_.jpg',
    ],
    rent3m: 5899,
    rent6m: 5199,
    rent12m: 4399,
    rent24m: 3699,
    securityDeposit: 6499,
    stockCount: 8,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_macbook_pro_16_m3_max',
    name: 'Apple MacBook Pro 16" (M3 Max, 36GB Unified RAM, 1TB SSD, Classic Silver)',
    category: 'laptops',
    brand: 'Apple',
    shortSpec: 'Apple M3 Max 14-Core CPU / 30-Core GPU · 16.2" XDR Display · 22h Battery',
    description:
      'Extreme workstation laptop for 8K video rendering, 3D modeling, and local LLM engineering. Includes 140W USB-C power adapter, Thunderbolt 4 ports, and 6-speaker Spatial Audio.',
    imageUrl: 'https://m.media-amazon.com/images/I/61NJjTxLyiL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61NJjTxLyiL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71WwpFA6VjL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61TzA26I3JL._SL1500_.jpg',
    ],
    rent3m: 7499,
    rent6m: 6599,
    rent12m: 5599,
    rent24m: 4799,
    securityDeposit: 7999,
    stockCount: 6,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_macbook_air_m2',
    name: 'Apple MacBook Air 13.6" (M2 Chip, 16GB RAM, 256GB SSD, Midnight)',
    category: 'laptops',
    brand: 'Apple',
    shortSpec: 'Apple M2 8-Core · 13.6" Liquid Retina Display · 1.24 kg Ultra-Light · Touch ID',
    description:
      'Silent fanless design in Midnight finish, all-day 18-hour battery life, 1080p FaceTime HD camera, and crisp Liquid Retina display. Ideal for remote work, students, and corporate teams.',
    imageUrl: 'https://m.media-amazon.com/images/I/71eX66ytH+L._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71eX66ytH+L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71JnIvXNLcL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61BTElMQcLL._SL1500_.jpg',
    ],
    rent3m: 3699,
    rent6m: 3199,
    rent12m: 2649,
    rent24m: 2199,
    securityDeposit: 4200,
    stockCount: 16,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_macbook_air_15_m3',
    name: 'Apple MacBook Air 15.3" (M3 Chip, 16GB Unified RAM, 512GB SSD, Starlight)',
    category: 'laptops',
    brand: 'Apple',
    shortSpec: 'Apple M3 8-Core CPU / 10-Core GPU · 15.3" Liquid Retina · Dual External Display Support',
    description:
      'Expansive 15.3-inch Liquid Retina display in Starlight gold-silver finish with M3 chip, Wi-Fi 6E, MagSafe 3 charging, and 6-speaker sound system with force-cancelling woofers.',
    imageUrl: 'https://m.media-amazon.com/images/I/71DZqJsOgFL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71DZqJsOgFL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61bPPXfhG3L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61ArWjhc2fL._SL1500_.jpg',
    ],
    rent3m: 4399,
    rent6m: 3799,
    rent12m: 3149,
    rent24m: 2649,
    securityDeposit: 4800,
    stockCount: 12,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_dell_xps_15',
    name: 'Dell XPS 15 Creator Edition (Core i7 13th Gen, RTX 4050 6GB, 16GB/1TB SSD)',
    category: 'laptops',
    brand: 'Dell',
    shortSpec: 'Intel Core i7-13700H · NVIDIA RTX 4050 6GB · 15.6" FHD+ InfinityEdge · Carbon Fiber',
    description:
      'CNC-machined platinum silver aluminum & black carbon fiber palm-rest Windows workstation built for CAD, Premiere Pro video editing, AI workloads, and enterprise multitasking.',
    imageUrl: 'https://m.media-amazon.com/images/I/716mfwulg2L._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/716mfwulg2L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/617AwZWogCL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/719wKlqFoeL._SL1500_.jpg',
    ],
    rent3m: 4499,
    rent6m: 3899,
    rent12m: 3199,
    rent24m: 2699,
    securityDeposit: 4999,
    stockCount: 7,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_asus_rog_strix_g16',
    name: 'ASUS ROG Strix G16 Gaming Laptop (Core i9-14900HX, RTX 4060 8GB, 16GB/1TB)',
    category: 'laptops',
    brand: 'ASUS ROG',
    shortSpec: 'Intel Core i9-14900HX · NVIDIA GeForce RTX 4060 8GB · 16" FHD+ 165Hz · Aura Sync RGB',
    description:
      'High-FPS esports and AAA gaming powerhouse with ROG Intelligent Cooling (Tri-Fan + Liquid Metal), MUX Switch with NVIDIA Advanced Optimus, and 165Hz Dolby Vision display.',
    imageUrl: 'https://m.media-amazon.com/images/I/71uagSrE+wL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71uagSrE+wL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81OvYGOXV5L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81KSy8pPZtL._SL1500_.jpg',
    ],
    rent3m: 4899,
    rent6m: 4299,
    rent12m: 3599,
    rent24m: 2999,
    securityDeposit: 5499,
    stockCount: 9,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_hp_pavilion_plus_14',
    name: 'HP Pavilion Plus 14 OLED Creator Laptop (Intel Core Ultra 7, 16GB RAM, 1TB SSD)',
    category: 'laptops',
    brand: 'HP',
    shortSpec: 'Intel Core Ultra 7 155H AI Chip · 14" 2.8K 120Hz OLED · Intel Arc Graphics · 1.4 kg',
    description:
      'Ultra-sleek all-metal HP Pavilion Plus 14 featuring an IMAX Enhanced 2.8K 120Hz OLED display, dedicated AI NPU, 5MP IR Windows Hello camera, and Poly Studio dual speakers.',
    imageUrl: 'https://m.media-amazon.com/images/I/61aLy7kImQL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61aLy7kImQL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71w-tWdMfqL._SL1080_.jpg',
      'https://m.media-amazon.com/images/I/61Invz-X6XL._SL1080_.jpg',
    ],
    rent3m: 3299,
    rent6m: 2799,
    rent12m: 2299,
    rent24m: 1899,
    securityDeposit: 3699,
    stockCount: 13,
    featured: false,
    deliveryHours: 48,
  },

  // ============================================================================
  // 3. SMART GADGETS & GAMING (Amazon.in Official Multi-Angle Images)
  // ============================================================================
  {
    id: 'prod_ps5_slim_bundle',
    name: 'Sony PlayStation 5 Slim Disc Edition + DualSense Controller',
    category: 'gadgets',
    brand: 'Sony',
    shortSpec: '4K 120Hz Ray Tracing · 1TB Custom SSD · Haptic DualSense Included',
    description:
      'Rent the PS5 Slim Disc Console with 4K 120fps gaming output, ultra-high-speed 1TB SSD, and 3D Audio. Delivered to any Indian pincode within 48 hours.',
    imageUrl: 'https://m.media-amazon.com/images/I/41Xyt3BIPpL._SL1000_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/41Xyt3BIPpL._SL1000_.jpg',
      'https://m.media-amazon.com/images/I/717TPMVuhPL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51B4jc8AhSL._SL1000_.jpg',
    ],
    rent3m: 2699,
    rent6m: 2299,
    rent12m: 1849,
    rent24m: 1499,
    securityDeposit: 3499,
    stockCount: 12,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_ipad_pro_m4',
    name: 'Apple iPad Pro 11" (M4 Chip, Wi-Fi + Apple Pencil Pro)',
    category: 'gadgets',
    brand: 'Apple',
    shortSpec: 'Ultra Retina XDR OLED · Apple M4 Chip · Apple Pencil Pro Included',
    description:
      'The thinnest Apple device ever built, paired with Apple Pencil Pro for illustration, note-taking, and pro video workflows.',
    imageUrl: 'https://m.media-amazon.com/images/I/71iqic7sLGL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71iqic7sLGL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71oGm8YfCtL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81PxOpzHUyL._SL1500_.jpg',
    ],
    rent3m: 3299,
    rent6m: 2799,
    rent12m: 2299,
    rent24m: 1899,
    securityDeposit: 3800,
    stockCount: 10,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_sony_xm5_anc',
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    category: 'gadgets',
    brand: 'Sony',
    shortSpec: '8-Mic Industry-Leading ANC · 30h Battery · Multipoint Bluetooth',
    description:
      'Sanitized, studio-grade over-ear headphones with fresh ear cushions, hardshell carry case, and USB-C fast charging cable.',
    imageUrl: 'https://m.media-amazon.com/images/I/61O3iMlnJIL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61O3iMlnJIL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51A17cIdhKL._SL1080_.jpg',
      'https://m.media-amazon.com/images/I/81+4fB1ehJL._SL1500_.jpg',
    ],
    rent3m: 1199,
    rent6m: 999,
    rent12m: 799,
    rent24m: 649,
    securityDeposit: 1500,
    stockCount: 22,
    featured: false,
    deliveryHours: 48,
  },

  // ============================================================================
  // 4. PACKAGES / COMBOS
  // ============================================================================
  {
    id: 'prod_wfh_pro_combo',
    name: 'Remote Founder WFH Tech Combo (MacBook Air M2 + iPad + ANC Headset)',
    category: 'packages',
    brand: 'Rentmojo Studio',
    shortSpec: 'MacBook Air M2 16GB · iPad Pro M4 · Sony XM5 ANC Headphones',
    description:
      'Complete plug-and-play executive remote work suite delivered in one box within 48 hours. Save 22% compared to renting items individually.',
    imageUrl: 'https://m.media-amazon.com/images/I/61vTx-Qa1QL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61vTx-Qa1QL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81yuSaRI39L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61OvHK6LUoL._SL1500_.jpg',
    ],
    rent3m: 5499,
    rent6m: 4699,
    rent12m: 3899,
    rent24m: 3299,
    securityDeposit: 5999,
    stockCount: 6,
    featured: false,
    deliveryHours: 48,
  },

  // ============================================================================
  // 5. FURNITURE — SOFAS (6 DISTINCT MODELS) & CHAIRS (6 DISTINCT MODELS)
  // ============================================================================
  {
    id: 'prod_nordic_sofa_lshape',
    name: 'Nordic Teal 3-Seater L-Shape Sectional Sofa + Solid Oak Coffee Table',
    category: 'furniture',
    subCategory: 'Sofas',
    brand: 'Rentmojo Living',
    shortSpec: 'L-Shape Chaise · High-Density 40D Foam · Stain-Resistant Fabric',
    description:
      'Rentmojo bestseller living room L-shaped sectional sofa with reversible chaise and matching solid oak coffee table. Includes free doorstep assembly, annual deep-cleaning, and zero relocation charges.',
    imageUrl: 'https://m.media-amazon.com/images/I/61m22RcTRWL._SL1024_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61m22RcTRWL._SL1024_.jpg',
      'https://m.media-amazon.com/images/I/518Z3F8x2yL._SL1024_.jpg',
      'https://m.media-amazon.com/images/I/51dQkshj-5L._SL1024_.jpg',
    ],
    dimensions: '88" W × 60" D × 32" H',
    material: 'Kiln-Dried Pine Frame · Petrol Teal Woven Fabric · Solid Oak Legs',
    capacity: '3-Seater + Chaise Lounger',
    highlights: [
      '40D high-resilience foam cushions with anti-sag webbing',
      'Includes matching solid oak rectangular coffee table',
      'Free doorstep installation and white-glove placement',
    ],
    rent3m: 1899,
    rent6m: 1599,
    rent12m: 1249,
    rent24m: 999,
    securityDeposit: 2499,
    stockCount: 15,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_casper_3seater_fabric_sofa',
    name: 'Casper 3-Seater Woven Fabric Sofa (Pebble Grey, Pocket Springs)',
    category: 'furniture',
    subCategory: 'Sofas',
    brand: 'Wakefit Home',
    shortSpec: '3-Seater Fabric · Anti-Sag Pocket Springs · Tapered Beech Wood Legs',
    description:
      'Contemporary 3-seater living room fabric sofa crafted with breathable pebble-grey upholstery, plush pocket-spring seats, and two accent cushions. Ideal for compact Pune and Mumbai apartments.',
    imageUrl: 'https://m.media-amazon.com/images/I/7120jLK5mpL._SL1080_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/7120jLK5mpL._SL1080_.jpg',
      'https://m.media-amazon.com/images/I/51xgJwGxb9L._SL1080_.jpg',
      'https://m.media-amazon.com/images/I/61lx3KoT0iL._SL1080_.jpg',
    ],
    dimensions: '78" W × 33" D × 31" H',
    material: '320 GSM Textured Polyester Fabric · Neem Wood Frame',
    capacity: '3-Seater (Up to 320 kg Load)',
    highlights: [
      'Removable zippered backrest cushion covers for easy maintenance',
      'Includes 2 complimentary mustard-ochre throw pillows',
      'Deep 22-inch seat depth for relaxed everyday lounging',
    ],
    rent3m: 1299,
    rent6m: 1099,
    rent12m: 849,
    rent24m: 699,
    securityDeposit: 1799,
    stockCount: 18,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_milan_2seater_leatherette_sofa',
    name: 'Milan 2-Seater Premium Leatherette Loveseat Sofa (Espresso Brown)',
    category: 'furniture',
    subCategory: 'Sofas',
    brand: 'Urban Ladder',
    shortSpec: '2-Seater Spill-Proof Leatherette · Bolster Arms · Matte Metal Base',
    description:
      'Sleek 2-seater espresso brown leatherette sofa engineered for effortless wipe-clean care and executive lounge comfort. Compact footprint fits studio apartments, home offices, and reading corners.',
    imageUrl: 'https://m.media-amazon.com/images/I/615FKBfXWvL._SL1215_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/615FKBfXWvL._SL1215_.jpg',
      'https://m.media-amazon.com/images/I/61qg61D103L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71e3ibtiKbL._SL1252_.jpg',
    ],
    dimensions: '62" W × 34" D × 33" H',
    material: 'Supple PU Leatherette · Seasoned Sal Wood Frame · Powder-Coated Steel',
    capacity: '2-Seater Loveseat',
    highlights: [
      'Spill-resistant, scratch-guarded leatherette wipes clean in seconds',
      'Plush padded pillow-top armrests and double-stitched seams',
      'Elevated 6-inch clearance underneath for easy robot vacuuming',
    ],
    rent3m: 1099,
    rent6m: 899,
    rent12m: 729,
    rent24m: 599,
    securityDeposit: 1499,
    stockCount: 14,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_lazlounge_recliner_sofa',
    name: 'La-Z-Lounge 2-Seater Plush Suede Recliner Sofa (Dual Cupholders)',
    category: 'furniture',
    subCategory: 'Sofas',
    brand: 'Duroflex Living',
    shortSpec: 'Dual Manual Recliners · 150° Leg-Rest Tilt · Center Storage Console',
    description:
      'Home-theatre grade 2-seater microfiber suede recliner sofa featuring independent 3-stage push-lever recline, lumbar pillow cushioning, and a flip-top center console with dual stainless cupholders.',
    imageUrl: 'https://m.media-amazon.com/images/I/81bEXuzoNkL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81bEXuzoNkL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71nRC1nWnLL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71Ml6hAygBL._SL1500_.jpg',
    ],
    dimensions: '74" W × 38" D × 40" H',
    material: 'Soft-Touch Microfiber Suede · Heavy-Duty Steel Recline Mechanism',
    capacity: '2-Seater Cinema Recliner',
    highlights: [
      'Independent smooth-pull recliner latch on both seats up to 150°',
      'Built-in storage armrest with 2 stainless steel cupholders',
      'High-loft polyfill headrest and dual-tier lumbar support',
    ],
    rent3m: 1999,
    rent6m: 1699,
    rent12m: 1399,
    rent24m: 1149,
    securityDeposit: 2799,
    stockCount: 9,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_solimo_sofa_cum_bed',
    name: 'Solimo Convertible 3-Seater Sofa-Cum-Bed (Pull-Out Queen Sleeper)',
    category: 'furniture',
    subCategory: 'Sofas',
    brand: 'Rentmojo Living',
    shortSpec: '3-Seater to Queen Bed in 10s · Tufted Slate Fabric · Caster Roll-Out',
    description:
      'Smart dual-purpose 3-seater fabric sofa that glides effortlessly into a spacious queen-sized guest bed via its smooth caster pull-out deck. Perfect for 1BHK homes and visiting family.',
    imageUrl: 'https://m.media-amazon.com/images/I/71bg0CrziKL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71bg0CrziKL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61xARf07ytL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/61HVIvOXvKL._SL1500_.jpg',
    ],
    dimensions: '76" W × 34" D (Opens to 76" × 60" Bed)',
    material: 'Slate Blue Melange Fabric · Solid Timber & Steel Trundle Mechanism',
    capacity: '3-Seater Sofa / 2-Adult Queen Sleeper',
    highlights: [
      'Converts from lounge sofa to flat sleeper bed in under 10 seconds',
      'Firm orthopaedic foam mattress layer built into the pull-out deck',
      'Includes 2 matching light-grey square throw cushions',
    ],
    rent3m: 1549,
    rent6m: 1299,
    rent12m: 1049,
    rent24m: 849,
    securityDeposit: 2099,
    stockCount: 16,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_royal_sheesham_wood_sofa',
    name: 'Royal Solid Sheesham Wood 3-Seater Sofa (Teak Finish, Linen Cushions)',
    category: 'furniture',
    subCategory: 'Sofas',
    brand: 'WoodenStreet Craft',
    shortSpec: '100% Solid Sheesham Wood · Warm Teak Polish · Washable Ivory Cushions',
    description:
      'Timeless handcrafted Indian solid Sheesham hardwood 3-seater sofa showcasing natural wood grain, slatted armrests, and thick removable cream-ivory linen cushions built for decade-long sturdiness.',
    imageUrl: 'https://m.media-amazon.com/images/I/71u3F2NZ9gL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71u3F2NZ9gL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51rh8M8m21L.jpg',
      'https://m.media-amazon.com/images/I/71+wwcQfDtL._SL1500_.jpg',
    ],
    dimensions: '75" W × 31" D × 32" H',
    material: 'Seasoned Solid Sheesham Hardwood · Removable Cotton-Linen Covers',
    capacity: '3-Seater Solid Wood Sofa',
    highlights: [
      'Termite-treated kiln-dried Sheesham frame with warm matte teak finish',
      'High-density 38D removable seat & backrest cushions with washable covers',
      'Free assembly and periodic wood-polish upkeep included',
    ],
    rent3m: 1649,
    rent6m: 1399,
    rent12m: 1149,
    rent24m: 929,
    securityDeposit: 2299,
    stockCount: 11,
    featured: false,
    deliveryHours: 48,
  },

  // FURNITURE — CHAIRS (6 DISTINCT MODELS)
  {
    id: 'prod_greensoul_ergonomic_chair',
    name: 'Green Soul Monster Ergonomic High-Back Mesh Office Chair',
    category: 'furniture',
    subCategory: 'Chairs',
    brand: 'Green Soul',
    shortSpec: 'Breathable Mesh · Adjustable Lumbar & Headrest · 3D Armrests · 135° Lock',
    description:
      'Full-day work-from-home ergonomic high-back office chair designed with dynamic lumbar contour, height-and-angle headrest, 3D PU armrests, and a heavy-duty die-cast aluminum 5-star caster base.',
    imageUrl: 'https://m.media-amazon.com/images/I/71ZqANp2XaL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71ZqANp2XaL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71TSA2sd72L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81BXLf8wehL._SL1500_.jpg',
    ],
    dimensions: '26" W × 25" D × 46–50" H',
    material: 'Korean Breathable Mesh · Molded Foam Seat · Polished Aluminum Base',
    capacity: 'Max Load 125 kg · Class-4 Hydraulic Lift',
    highlights: [
      'Multi-lock synchro-tilt recline up to 135° with tension control knob',
      'Height-adjustable headrest and independent lumbar support pad',
      'Silent floor-safe PU casters suitable for tile and wooden flooring',
    ],
    rent3m: 599,
    rent6m: 499,
    rent12m: 399,
    rent24m: 329,
    securityDeposit: 899,
    stockCount: 28,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_wakefit_wfh_study_chair',
    name: 'Wakefit Albus Ergonomic WFH Mesh Study Chair (Synchro-Tilt)',
    category: 'furniture',
    subCategory: 'Chairs',
    brand: 'Wakefit',
    shortSpec: 'Mid-Back Breathable Mesh · Sculpted White Frame · Height-Adjustable Lift',
    description:
      'Clean Nordic-inspired mid-back ergonomic study and home-office chair pairing a crisp white contoured polymer spine with a cooling grey mesh back and thick charcoal fabric seat cushion.',
    imageUrl: 'https://m.media-amazon.com/images/I/81MnLYM-LVL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81MnLYM-LVL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/6184erHzSbL._SL1254_.jpg',
      'https://m.media-amazon.com/images/I/51k7FLdjekL._SL1500_.jpg',
    ],
    dimensions: '24" W × 23" D × 37–41" H',
    material: 'Glass-Filled Nylon Frame · Ventilated Mesh · High-Density Foam',
    capacity: 'Max Load 110 kg · BIFMA Certified Gas Lift',
    highlights: [
      'Ergonomic S-curve lumbar spine support prevents lower-back fatigue',
      'Compact profile tucks smoothly under standard 4ft study desks',
      'Sanitized, steam-cleaned upholstery delivered pre-assembled',
    ],
    rent3m: 449,
    rent6m: 369,
    rent12m: 299,
    rent24m: 249,
    securityDeposit: 699,
    stockCount: 34,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_velvet_emerald_accent_chair',
    name: 'Nordic Emerald Channel-Tufted Velvet Accent Lounge Chair',
    category: 'furniture',
    subCategory: 'Chairs',
    brand: 'Rentmojo Living',
    shortSpec: 'Plush Velvet Upholstery · Shell-Back Tufting · Brushed Brass Metal Legs',
    description:
      'Statement boutique lounge accent chair upholstered in rich emerald-green channel-tufted velvet with a wrap-around scallop backrest and slender matte brushed-brass tapered legs.',
    imageUrl: 'https://m.media-amazon.com/images/I/610cQWneSEL.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/610cQWneSEL.jpg',
      'https://m.media-amazon.com/images/I/61xMKkqjHpL.jpg',
      'https://m.media-amazon.com/images/I/51tggvIpmVL._SL1062_.jpg',
    ],
    dimensions: '30" W × 29" D × 32" H',
    material: '380 GSM Soft-Touch Velvet · Hardwood Shell · Brushed Brass Steel Legs',
    capacity: 'Single Accent Lounge Chair (Max 120 kg)',
    highlights: [
      'Instant focal point for living rooms, bedrooms, or dressing corners',
      'Deep 21-inch cushioned seat with supportive curved armrests',
      'Anti-scratch leveling glides protect marble and hardwood floors',
    ],
    rent3m: 649,
    rent6m: 549,
    rent12m: 449,
    rent24m: 369,
    securityDeposit: 999,
    stockCount: 14,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_sheesham_dining_chair_set',
    name: 'Solid Sheesham Wood Dining Chair Set of 2 (Honey Oak, Linen Seat)',
    category: 'furniture',
    subCategory: 'Chairs',
    brand: 'WoodenStreet Craft',
    shortSpec: 'Set of 2 Chairs · Solid Sheesham Wood · Ergonomic Slatted Back · Cushioned',
    description:
      'Matching pair of handcrafted solid Sheesham wood dining chairs finished in warm honey-oak polish with gently curved vertical backrest slats and comfortable oatmeal-beige linen seat pads.',
    imageUrl: 'https://m.media-amazon.com/images/I/81L3t-Bd+iL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81L3t-Bd+iL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71jfHH7wijL._SL1254_.jpg',
      'https://m.media-amazon.com/images/I/61iSrL5ejsL._SL1500_.jpg',
    ],
    dimensions: '18" W × 19" D × 37" H (Each Chair)',
    material: '100% Solid Sheesham Wood · Woven Oatmeal Linen Cushions',
    capacity: 'Set of 2 Dining Chairs',
    highlights: [
      'Curved slatted high backrest ensures relaxed dining posture',
      'Reinforced mortise-and-tenon joinery for zero wobble',
      'Rent as a pair — pairs seamlessly with 4-seater or 6-seater dining tables',
    ],
    rent3m: 549,
    rent6m: 459,
    rent12m: 379,
    rent24m: 309,
    securityDeposit: 799,
    stockCount: 22,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_featherlite_executive_chair',
    name: 'Featherlite Optima Executive Leatherette Boss Chair (Cognac Tan)',
    category: 'furniture',
    subCategory: 'Chairs',
    brand: 'Featherlite',
    shortSpec: 'High-Back Ribbed Leatherette · Padded Chrome Arms · Heavy Swivel Base',
    description:
      'Boardroom-class executive swivel chair wrapped in warm cognac-tan quilted leatherette with plush integrated headrest, cushioned chrome loop armrests, and smooth tilt-lock control.',
    imageUrl: 'https://m.media-amazon.com/images/I/61aYqym5jhL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61aYqym5jhL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81ZQIIFELxL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/716+AxxMKvL._SL1500_.jpg',
    ],
    dimensions: '27" W × 26" D × 45–49" H',
    material: 'Premium Cognac PU Leatherette · Polished Chrome Frame & Base',
    capacity: 'Max Load 135 kg · Heavy-Duty Executive Class',
    highlights: [
      'Double-padded horizontal rib cushioning for all-day executive comfort',
      '360° smooth swivel with height adjustment and rocking tilt lock',
      'Ideal upgrade for founder cabins, studios, and executive home offices',
    ],
    rent3m: 799,
    rent6m: 679,
    rent12m: 549,
    rent24m: 449,
    securityDeposit: 1199,
    stockCount: 16,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_scandi_wingback_reading_chair',
    name: 'Scandinavian Tufted Wingback Reading Chair + Ottoman Footrest',
    category: 'furniture',
    subCategory: 'Chairs',
    brand: 'Urban Ladder',
    shortSpec: 'Button-Tufted Wingback · Matching Ottoman Included · Solid Walnut Legs',
    description:
      'Cozy Scandinavian charcoal-grey woven fabric wingback armchair paired with a matching button-tufted ottoman footrest and lumbar pillow. Built for quiet reading evenings and coffee corners.',
    imageUrl: 'https://m.media-amazon.com/images/I/71ATrBW1-BL._SL1271_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71ATrBW1-BL._SL1271_.jpg',
      'https://m.media-amazon.com/images/I/41Kvx5tOtqL.jpg',
      'https://m.media-amazon.com/images/I/711JvDGwD9L._SL1283_.jpg',
    ],
    dimensions: 'Chair: 31" W × 33" D × 40" H · Ottoman: 22" × 17" × 16" H',
    material: 'Textured Charcoal Linen-Blend Fabric · Solid Walnut Tapered Legs',
    capacity: 'Armchair + Matching Footrest Combo',
    highlights: [
      'Includes matching tufted ottoman footrest and lumbar cushion',
      'High wingback sides cradle shoulders and head comfortably',
      'Deep-sanitized before delivery with Mojo Secured upholstery care',
    ],
    rent3m: 749,
    rent6m: 629,
    rent12m: 499,
    rent24m: 419,
    securityDeposit: 1099,
    stockCount: 12,
    featured: false,
    deliveryHours: 48,
  },

  // ============================================================================
  // 6. APPLIANCES — AIR CONDITIONERS (4), SMART TVs (5) & AIR PURIFIERS (4)
  // ============================================================================
  {
    id: 'prod_voltas_2ton_split_ac',
    name: 'Voltas 2 Ton 3 Star Convertible Inverter Split AC (4-in-1 Adjustable)',
    category: 'appliances',
    subCategory: 'Air Conditioners',
    brand: 'Voltas',
    shortSpec: '2.0 Ton · 3 Star BEE Inverter · 4-in-1 Adjustable · 100% Copper Coil',
    description:
      'High-capacity Voltas 2 Ton 3 Star Convertible Inverter Split AC engineered for large Indian bedrooms and living rooms (up to 220 sq.ft). Features 4-in-1 adjustable tonnage modes, anti-dust antimicrobial filtration, stabilizer-free operation, and super-fast 52°C ambient cooling.',
    imageUrl: 'https://m.media-amazon.com/images/I/61nv5TqjBoL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61nv5TqjBoL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71W2CokxTXL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71+DRKA-kLL._SL1500_.jpg',
    ],
    dimensions: 'Indoor: 99 × 31.5 × 22 cm · Outdoor: 84 × 54 × 30 cm',
    material: '100% Inner-Grooved Copper Condenser · Anti-Corrosive Blue Fin',
    capacity: '2.0 Ton (Rooms 180–240 sq.ft)',
    starRating: '3 Star BEE (ISEER 3.85)',
    highlights: [
      '4-in-1 Convertible Cooling adapts power draw from 1.0T to 2.0T on demand',
      'Stabilizer-free operation (110V–285V) & Eco-friendly R32 refrigerant',
      'Free seasonal jet-pump servicing, gas-pressure check & free relocation',
    ],
    rent3m: 4599,
    rent6m: 3999,
    rent12m: 3549,
    rent24m: 3099,
    securityDeposit: 3699,
    stockCount: 16,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_lg_1_5ton_dual_inverter_ac',
    name: 'LG 1.5 Ton 5 Star AI Dual Inverter Split AC (6-in-1 Convertible)',
    category: 'appliances',
    subCategory: 'Air Conditioners',
    brand: 'LG',
    shortSpec: '1.5 Ton · 5 Star BEE · AI Convertible 6-in-1 · Viraat Mode · HD Filter',
    description:
      'Ultra-efficient LG 1.5 Ton 5 Star AI Dual Inverter Split AC with whisper-quiet 26 dB operation, anti-virus HD filter, Ocean Black Fin anti-corrosion protection, and AI Convertible 6-in-1 cooling for lowest monthly electricity bills.',
    imageUrl: 'https://m.media-amazon.com/images/I/615zMPEz6JL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/615zMPEz6JL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81nTCSReL3L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81lcved0IRL._SL1500_.jpg',
    ],
    dimensions: 'Indoor: 99.8 × 34.5 × 21 cm · Outdoor: 77 × 54.5 × 28.8 cm',
    material: '100% Copper Tubes · Ocean Black Fin Protection',
    capacity: '1.5 Ton (Rooms 120–170 sq.ft)',
    starRating: '5 Star BEE (ISEER 5.20)',
    highlights: [
      'AI Convertible 6-in-1 + Viraat Mode boosts capacity up to 110% on peak summer days',
      'Auto-clean interior drying prevents coil odor and bacterial buildup',
      'Includes wireless backlit remote, 3m copper kit & free preventive maintenance',
    ],
    rent3m: 2999,
    rent6m: 2599,
    rent12m: 2199,
    rent24m: 1899,
    securityDeposit: 2499,
    stockCount: 20,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_daikin_1_5ton_split_ac',
    name: 'Daikin 1.5 Ton 3 Star Inverter Split AC (Dew Clean & PM 2.5 Filter)',
    category: 'appliances',
    subCategory: 'Air Conditioners',
    brand: 'Daikin',
    shortSpec: '1.5 Ton · 3 Star Inverter · Patented Swing Compressor · Coanda Airflow',
    description:
      'Renowned Japanese-engineered Daikin 1.5 Ton Inverter Split AC with patented Swing Compressor, one-touch Dew Clean coil self-cleaning, PM 2.5 air purification filter, and radiant Coanda airflow that cools every corner evenly without harsh drafts.',
    imageUrl: 'https://m.media-amazon.com/images/I/61Ri8JVtTEL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/61Ri8JVtTEL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71TK-CB2drL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71H06QLqDML._SL1500_.jpg',
    ],
    dimensions: 'Indoor: 88.5 × 29.8 × 22.9 cm · Outdoor: 84.5 × 59.5 × 30 cm',
    material: '100% Copper Condenser · Triple Display LED Panel',
    capacity: '1.5 Ton (Rooms 110–160 sq.ft)',
    starRating: '3 Star BEE (ISEER 4.00)',
    highlights: [
      'One-touch Dew Clean technology flushes evaporator coil dust automatically',
      '3D Coanda airflow distributes chilled air along the ceiling for even comfort',
      'Built-in PM 2.5 filter captures fine urban dust and pollen',
    ],
    rent3m: 2799,
    rent6m: 2399,
    rent12m: 1999,
    rent24m: 1749,
    securityDeposit: 2299,
    stockCount: 19,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_bluestar_1_5ton_window_ac',
    name: 'Blue Star 1.5 Ton 3 Star Inverter Window AC (Turbo Cool, Copper)',
    category: 'appliances',
    subCategory: 'Air Conditioners',
    brand: 'Blue Star',
    shortSpec: '1.5 Ton Window AC · 3 Star Inverter · Turbo Cool · Zero Wall Drilling',
    description:
      'Renter-friendly Blue Star 1.5 Ton 3 Star Inverter Window AC designed for rapid plug-and-chill installation in standard apartment window frames without drilling concrete walls. Features Turbo Cool, Humidity Control, and hydrophilic blue fins.',
    imageUrl: 'https://m.media-amazon.com/images/I/71z7dun1WoL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/71z7dun1WoL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71WX4OT80KL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71CnNJJSfBL._SL1500_.jpg',
    ],
    dimensions: '66 × 43 × 70.5 cm (Standard Window Slot)',
    material: '100% Copper Condenser · Anti-Corrosive Blue Fin Coat',
    capacity: '1.5 Ton (Rooms 110–150 sq.ft)',
    starRating: '3 Star BEE (Inverter Rotary)',
    highlights: [
      'Zero masonry drilling required — fits standard Indian window AC frames',
      'Turbo Cool mode drops room temperature rapidly in 48°C heat',
      'Auto-restart with memory and Comfort Sleep night temperature curve',
    ],
    rent3m: 1999,
    rent6m: 1699,
    rent12m: 1399,
    rent24m: 1199,
    securityDeposit: 1699,
    stockCount: 24,
    featured: false,
    deliveryHours: 48,
  },

  // APPLIANCES — SMART TVs (5 MODELS)
  {
    id: 'prod_samsung_43_4k_tv',
    name: 'Samsung 43" Crystal 4K UHD Smart LED TV (Voice Remote, HDR10+)',
    category: 'appliances',
    subCategory: 'Smart TVs',
    brand: 'Samsung',
    shortSpec: '43-Inch 4K Ultra HD · Crystal Processor 4K · Tizen OS · Q-Symphony',
    description:
      'Ultra-crisp Samsung 43-inch Crystal 4K UHD Smart LED TV with PurColor dynamic tuning, built-in Netflix/Prime/Hotstar/YouTube apps, AirPlay 2 screen casting, and complimentary tabletop or wall-mount installation.',
    imageUrl: 'https://m.media-amazon.com/images/I/81pgMfiak0L._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81pgMfiak0L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/91LzgoRcXTL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/7148azBuroL._SL1500_.jpg',
    ],
    dimensions: '96.3 × 55.8 × 5.9 cm (Without Stand)',
    material: '3-Side Bezel-Less Slim Matte Chassis',
    capacity: '43-Inch 4K UHD (3840 × 2160) · 20W Dolby Audio',
    starRating: '1 Star BEE · 50Hz Motion Xcelerator',
    highlights: [
      'Crystal Processor 4K upscales HD sports and OTT streams to crisp 4K',
      '3 HDMI ports, USB, Dual-Band Wi-Fi & Bluetooth 5.2 audio output',
      'Includes voice-enabled smart remote and free wall-mount installation',
    ],
    rent3m: 1549,
    rent6m: 1299,
    rent12m: 1049,
    rent24m: 879,
    securityDeposit: 1999,
    stockCount: 21,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_lg_32_hd_smart_tv',
    name: 'LG 32" HD Ready Smart LED TV (WebOS, AI Sound, Active HDR)',
    category: 'appliances',
    subCategory: 'Smart TVs',
    brand: 'LG',
    shortSpec: '32-Inch HD Ready · α5 AI Processor · WebOS Smart TV · Active HDR',
    description:
      'Compact and vibrant LG 32-inch WebOS Smart LED TV tailored for bedrooms, hostels, and studio apartments. Comes pre-loaded with all Indian OTT apps, Bluetooth Surround Ready audio, and low-glare IPS viewing angles.',
    imageUrl: 'https://m.media-amazon.com/images/I/81M+hXhzjLL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81M+hXhzjLL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/9155pmiLPtL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81yWL+GoCwL._SL1500_.jpg',
    ],
    dimensions: '73.6 × 43.7 × 8.2 cm',
    material: 'Slim Matte Black Frame · Dual V-Stand',
    capacity: '32-Inch HD Ready (1366 × 768) · 10W AI Sound',
    starRating: '2 Star BEE · Low Power 45W Typical',
    highlights: [
      'WebOS dashboard with quick launch for Netflix, JioCinema, Prime & YouTube',
      'Dynamic Color Enhancer & Active HDR for crisp cricket & movie nights',
      'Includes original remote, wall bracket, and free setup in 48 hours',
    ],
    rent3m: 1049,
    rent6m: 879,
    rent12m: 699,
    rent24m: 579,
    securityDeposit: 1399,
    stockCount: 27,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_xiaomi_43_smart_tv',
    name: 'Xiaomi Mi 43" X Series 4K Ultra HD Smart Google TV (Dolby Vision)',
    category: 'appliances',
    subCategory: 'Smart TVs',
    brand: 'Xiaomi',
    shortSpec: '43-Inch 4K Google TV · Dolby Vision & HDR10 · 30W Dolby Audio · Metal Bezel',
    description:
      'Feature-packed Xiaomi 43-inch X Series 4K Smart Google TV featuring a premium metallic bezel-less display, 30W Dolby Audio + DTS:X speakers, Chromecast built-in, and PatchWall + Google Assistant voice search.',
    imageUrl: 'https://m.media-amazon.com/images/I/81jqJ8elaHL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81jqJ8elaHL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71pk40M-59L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71VgJMO-HAL._SL1500_.jpg',
    ],
    dimensions: '95.7 × 56.2 × 7.9 cm',
    material: 'Anodized Aluminum Slim Bezel',
    capacity: '43-Inch 4K UHD · 30W Dolby Audio + DTS:X',
    starRating: '2 Star BEE · Vivid Picture Engine',
    highlights: [
      'Dolby Vision + 94% DCI-P3 wide color gamut for cinema-accurate colors',
      'Google TV with built-in Chromecast, Play Store & Kids Mode',
      'ALLM low-latency game mode pairs smoothly with PlayStation 5 rentals',
    ],
    rent3m: 1399,
    rent6m: 1149,
    rent12m: 929,
    rent24m: 779,
    securityDeposit: 1799,
    stockCount: 23,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_sony_bravia_50_4k_tv',
    name: 'Sony Bravia 50" 4K Ultra HD Smart Google TV (X1 Processor, Dolby Audio)',
    category: 'appliances',
    subCategory: 'Smart TVs',
    brand: 'Sony',
    shortSpec: '50-Inch 4K UHD · X1 4K HDR Processor · Live Color · Open Baffle Speakers',
    description:
      'Flagship Sony Bravia 50-inch 4K Ultra HD Google TV powered by the X1 4K HDR Processor and 4K X-Reality PRO upscaling. Delivers studio-grade contrast, Apple AirPlay 2 / HomeKit, and PS5 Auto HDR Tone Mapping.',
    imageUrl: 'https://m.media-amazon.com/images/I/811FN2hoDxL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/811FN2hoDxL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81gYgSOXT-L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71Lk8kC7p3L._SL1500_.jpg',
    ],
    dimensions: '112.7 × 66.2 × 7.7 cm',
    material: 'Flush Dark Brushed Metal Bezel · X-Protection PRO Dust Shield',
    capacity: '50-Inch 4K UHD · 20W Open Baffle Dolby Audio',
    starRating: '2 Star BEE · Motionflow XR 100',
    highlights: [
      'X1 4K Processor reduces noise and boosts detail in live sports and cinema',
      'X-Protection PRO guards against Indian humidity, dust, and power surges',
      'Includes voice remote, free wall-mount installation & Mojo Secured cover',
    ],
    rent3m: 2199,
    rent6m: 1849,
    rent12m: 1499,
    rent24m: 1249,
    securityDeposit: 2799,
    stockCount: 12,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_smart_tv_55_4k',
    name: 'Samsung 55" Crystal 4K UHD Smart TV + Wall Mount Kit',
    category: 'appliances',
    subCategory: 'Smart TVs',
    brand: 'Samsung',
    shortSpec: '55-Inch 4K UHD HDR10+ · Dolby Digital Plus · Free Wall Installation',
    description:
      'Cinema-scale 55-inch 4K Smart TV with voice remote and free wall/table installation within 48 hours of KYC approval.',
    imageUrl: 'https://m.media-amazon.com/images/I/81tilPzs7sL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81tilPzs7sL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/818yBmKgNpL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71ptGzV9VzL._SL1500_.jpg',
    ],
    dimensions: '123.2 × 70.8 × 2.5 cm (AirSlim Profile)',
    material: 'AirSlim Matte Charcoal Frame',
    capacity: '55-Inch 4K UHD · 20W Adaptive Sound',
    starRating: '2 Star BEE · HDR10+ Certified',
    highlights: [
      'Theatre-sized 55" 4K UHD screen with ultra-thin AirSlim wall profile',
      'Built-in Alexa, Bixby & AirPlay 2 wireless laptop mirroring',
      'Free wall mount kit and technician setup within 48 hours',
    ],
    rent3m: 1999,
    rent6m: 1699,
    rent12m: 1349,
    rent24m: 1099,
    securityDeposit: 2599,
    stockCount: 13,
    featured: false,
    deliveryHours: 48,
  },

  // APPLIANCES — AIR PURIFIERS (4 MODELS)
  {
    id: 'prod_philips_smart_air_purifier',
    name: 'Philips Smart Air Purifier Series 2000i (NanoProtect HEPA, VitaShield)',
    category: 'appliances',
    subCategory: 'Air Purifiers',
    brand: 'Philips',
    shortSpec: '360° NanoProtect HEPA · Covers 450 sq.ft · Removes 99.97% PM2.5 & Allergens',
    description:
      'Intelligent Philips Series 2000i Smart Air Purifier with AeraSense laser sensor that scans indoor air 1,000 times per second, removing 99.97% of PM2.5 smog, dust mites, pet dander, and airborne viruses down to 0.003 microns.',
    imageUrl: 'https://m.media-amazon.com/images/I/511uVHZUyBL._SL1000_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/511uVHZUyBL._SL1000_.jpg',
      'https://m.media-amazon.com/images/I/81wLcwW9PqL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/51TqXTnqgTL._SL1000_.jpg',
    ],
    dimensions: '27.3 × 27.3 × 48.6 cm (Weight: 4.1 kg)',
    material: 'Matte ABS Shell · 3-Layer NanoProtect HEPA + Active Carbon Filter',
    capacity: 'Up to 450 sq.ft · CADR 330 m³/h',
    starRating: 'Whisper Sleep Mode 20.5 dB · 27W Low Draw',
    highlights: [
      'Real-time color-ring AQI indicator + Clean Home+ smartphone app control',
      'Fresh sealed HEPA + Activated Carbon filter installed before every rental',
      'Free filter health check and scheduled replacement under rental plan',
    ],
    rent3m: 949,
    rent6m: 799,
    rent12m: 649,
    rent24m: 529,
    securityDeposit: 1199,
    stockCount: 20,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_dyson_pure_cool_tp10',
    name: 'Dyson Pure Cool TP10 Air Purifier & Bladeless Fan (360° HEPA + Carbon)',
    category: 'appliances',
    subCategory: 'Air Purifiers',
    brand: 'Dyson',
    shortSpec: '2-in-1 Purifier + Bladeless Tower Fan · HEPA H13 Fully Sealed · 350° Oscillation',
    description:
      'Iconic Dyson Pure Cool TP10 bladeless tower air purifier combining Air Multiplier projection with a fully sealed HEPA H13 + Activated Carbon filter to purify entire living rooms while delivering a smooth cooling breeze.',
    imageUrl: 'https://m.media-amazon.com/images/I/51LxN7TFvKL._SL1200_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/51LxN7TFvKL._SL1200_.jpg',
      'https://m.media-amazon.com/images/I/610sZAPp3LL._SL1200_.jpg',
      'https://m.media-amazon.com/images/I/71b+pKw2Y8L._SL1200_.jpg',
    ],
    dimensions: '22 × 22 × 105 cm (Tower Height)',
    material: 'Brushed Silver & Pearl Polycarbonate · Glass HEPA H13 Filter',
    capacity: 'Up to 600 sq.ft · 350° Smooth Oscillation',
    starRating: 'Night Mode + Magnetic Remote · 40W Max',
    highlights: [
      'Fully sealed to HEPA H13 standard so captured pollutants never leak back',
      'Child- and pet-safe bladeless design with magnetized curved remote',
      'Auto-detects PM2.5, PM10, VOC gases & NO₂ with live LCD diagnostics',
    ],
    rent3m: 1899,
    rent6m: 1599,
    rent12m: 1299,
    rent24m: 1099,
    securityDeposit: 2499,
    stockCount: 11,
    featured: true,
    deliveryHours: 48,
  },
  {
    id: 'prod_coway_airmega_150',
    name: 'Coway AirMega 150 True HEPA Air Purifier (Anti-Virus Green Filter)',
    category: 'appliances',
    subCategory: 'Air Purifiers',
    brand: 'Coway',
    shortSpec: 'True HEPA + Anti-Virus Green Filter · 355 sq.ft · Cartridge-Easy Filter Swap',
    description:
      'Award-winning Korean-engineered Coway AirMega 150 built specifically for Indian dust and pollution levels. Features a washable slide-out pre-filter, deodorization carbon layer, and patented Anti-Virus Green True HEPA filter.',
    imageUrl: 'https://m.media-amazon.com/images/I/81aL+Bv4VfL._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81aL+Bv4VfL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/91VRqa2X+yL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81RmSRy0R7L._SL1500_.jpg',
    ],
    dimensions: '34 × 16.5 × 46.9 cm (Slim Footprint)',
    material: 'Matte Anti-Yellowing Polymer · 3-Stage Cartridge Filter',
    capacity: 'Up to 355 sq.ft · CADR 303 m³/h',
    starRating: 'Ultra-Quiet 22 dB · 35W Energy Efficient',
    highlights: [
      'Captures 99.99% of ultrafine PM0.1 dust, smoke, and kitchen odors',
      'Instant 4-color LED air-quality beacon + Smart Auto fan speed',
      'Delivered with brand-new sanitized filter cartridge & free upkeep',
    ],
    rent3m: 849,
    rent6m: 699,
    rent12m: 549,
    rent24m: 449,
    securityDeposit: 999,
    stockCount: 25,
    featured: false,
    deliveryHours: 48,
  },
  {
    id: 'prod_xiaomi_mi_purifier_4',
    name: 'Xiaomi Mi Smart Air Purifier 4 (OLED Touch Display, Negative Ion)',
    category: 'appliances',
    subCategory: 'Air Purifiers',
    brand: 'Xiaomi',
    shortSpec: 'Covers 516 sq.ft · CADR 400 m³/h · OLED PM2.5 Screen · Alexa & Google Home',
    description:
      'High-airflow Xiaomi Smart Air Purifier 4 capable of purifying a 20m² bedroom in just 10 minutes. Features a crisp circular OLED PM2.5 touch display, negative-ion air freshening, and hands-free Google Home / Alexa control.',
    imageUrl: 'https://m.media-amazon.com/images/I/81juk45eY2L._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/81juk45eY2L._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/81ysHFYrMqL._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/71GZ6lO1PPL._SL1500_.jpg',
    ],
    dimensions: '25 × 25 × 55.5 cm (Weight: 5.6 kg)',
    material: 'Matte White Tower Chassis · 360° High-Efficiency Filter',
    capacity: 'Up to 516 sq.ft · CADR 400 m³/h',
    starRating: '32.1 dB Night Mode · 30W Low Consumption',
    highlights: [
      'Live numeric PM2.5, room temperature & humidity readout on OLED display',
      'Negative air ionization keeps indoor rooms smelling crisp and forest-fresh',
      'Wi-Fi Mi Home app scheduling lets you pre-clean your room before arriving home',
    ],
    rent3m: 799,
    rent6m: 649,
    rent12m: 519,
    rent24m: 429,
    securityDeposit: 949,
    stockCount: 26,
    featured: false,
    deliveryHours: 48,
  },
];

export function getRentByTenure(product: RentalProduct, tenure: TenureMonths): number {
  switch (tenure) {
    case 3:
      return product.rent3m;
    case 6:
      return product.rent6m;
    case 12:
      return product.rent12m;
    case 24:
      return product.rent24m;
  }
}

export function formatGuaranteed48hDate(): string {
  const target = new Date(Date.now() + 48 * 60 * 60 * 1000);
  return (
    target.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }) + ' (Within 48 Hours)'
  );
}

export interface SubscriberReview {
  id: string;
  name: string;
  city: string;
  category: 'mobiles' | 'laptops' | 'gadgets';
  rentedProduct: string;
  tenure: string;
  rating: number;
  reviewText: string;
  initials: string;
  avatarBg: string;
}

export const SUBSCRIBER_REVIEWS: SubscriberReview[] = [
  {
    id: 'rev_1',
    name: 'Kushal Tiwari',
    city: 'Pune',
    category: 'mobiles',
    rentedProduct: 'Apple iPhone 18 Pro (256GB, Stealth Black Titanium)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'Buying a ₹1.35L flagship phone upfront makes no sense when new models launch every year. I rented the iPhone 18 Pro 256GB from Rentmojo — completed my Aadhaar & PAN KYC in 2 minutes, scanned the UPI QR, and got a sealed, 100% battery-health phone with MagSafe case delivered within 36 hours!',
    initials: 'KT',
    avatarBg: '#DF2927',
  },
  {
    id: 'rev_2',
    name: 'Anjali Deshmukh',
    city: 'Mumbai',
    category: 'laptops',
    rentedProduct: 'Apple MacBook Pro 14" (M3 Pro, 18GB Unified RAM)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'As a freelance UI/UX designer & video editor, I needed a MacBook Pro M3 Pro urgently for a client project. Rentmojo delivered a spotless Space Black MacBook Pro with original 70W MagSafe charger right to my doorstep inside 48 hours. Zero maintenance stress and super affordable monthly rent!',
    initials: 'AD',
    avatarBg: '#1DB2A6',
  },
  {
    id: 'rev_3',
    name: 'Siddharth Kulkarni',
    city: 'Bengaluru',
    category: 'mobiles',
    rentedProduct: 'Apple iPhone 17 Pro Max (256GB, Deep Titanium Blue)',
    tenure: '24 Months Plan',
    rating: 5,
    reviewText:
      'Started with an iPhone 15 last year and upgraded seamlessly to the iPhone 17 Pro Max on Rentmojo! The 4K 120fps camera is insane, and the monthly rental plan costs less than phone depreciation. Best platform in India for renting iPhones without blocking huge capital.',
    initials: 'SK',
    avatarBg: '#0F172A',
  },
  {
    id: 'rev_4',
    name: 'Rohan Verma',
    city: 'Delhi NCR',
    category: 'laptops',
    rentedProduct: 'ASUS ROG Strix G16 Gaming Laptop (Core i9, RTX 4060)',
    tenure: '6 Months Plan',
    rating: 5,
    reviewText:
      'Rented the ASUS ROG Strix G16 RTX 4060 for my 6-month semester break and AI model training. The laptop runs every AAA title at 165Hz without heating. Guest checkout with UTR + payment screenshot upload was super smooth and KYC got approved in 20 minutes.',
    initials: 'RV',
    avatarBg: '#2563EB',
  },
  {
    id: 'rev_5',
    name: 'Priya Nair',
    city: 'Hyderabad',
    category: 'mobiles',
    rentedProduct: 'Samsung Galaxy S24 Ultra 5G (256GB, Titanium Gray)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'Wanted the Galaxy S24 Ultra for concert photography and the 200MP zoom camera. Rentmojo delivered the Titanium Gray unit with built-in S-Pen in 40 hours! The phone looks straight out of the showroom and the refundable deposit is very reasonable.',
    initials: 'PN',
    avatarBg: '#7C3AED',
  },
  {
    id: 'rev_6',
    name: 'Vikramaditya Joshi',
    city: 'Pune',
    category: 'laptops',
    rentedProduct: 'Apple MacBook Air 15.3" (M3 Chip, 16GB RAM, Starlight)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'Our startup rented 4 MacBook Air M3 15-inch laptops and 2 Dell XPS 15 machines from Rentmojo instead of spending ₹7 Lakhs upfront. Every single laptop had >97% battery health, original chargers, and arrived within 48 hours in Baner, Pune.',
    initials: 'VJ',
    avatarBg: '#059669',
  },
  {
    id: 'rev_7',
    name: 'Meera Iyer',
    city: 'Chennai',
    category: 'mobiles',
    rentedProduct: 'Apple iPhone 18 Pro Max (512GB, Desert Gold Titanium)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'Every content creator needs the iPhone 18 Pro Max 512GB! Renting it on Rentmojo saved me from EMI traps. They even included a free tempered glass and MagSafe clear case in the box. 10/10 experience.',
    initials: 'MI',
    avatarBg: '#D97706',
  },
  {
    id: 'rev_8',
    name: 'Arjun Malhotra',
    city: 'Gurugram',
    category: 'laptops',
    rentedProduct: 'Dell XPS 15 Creator Edition (Core i7, RTX 4050, 1TB)',
    tenure: '6 Months Plan',
    rating: 5,
    reviewText:
      'The Dell XPS 15 Creator Edition from Rentmojo is a beast for AutoCAD and 4K Premiere Pro timelines. When I relocated from Gurugram to Noida, Rentmojo handled my address transfer without charging a single rupee.',
    initials: 'AM',
    avatarBg: '#DF2927',
  },
  {
    id: 'rev_9',
    name: 'Neha Chawla',
    city: 'Ahmedabad',
    category: 'mobiles',
    rentedProduct: 'Apple iPhone 17 (128GB, Ultramarine Mist Blue)',
    tenure: '24 Months Plan',
    rating: 5,
    reviewText:
      'Super happy with my Ultramarine Blue iPhone 17! At ₹1,999/mo on the 24-month plan, it is cheaper than any credit card EMI and comes with free maintenance & accidental damage cover.',
    initials: 'NC',
    avatarBg: '#0D9488',
  },
  {
    id: 'rev_10',
    name: 'Karthik Reddy',
    city: 'Bengaluru',
    category: 'laptops',
    rentedProduct: 'Apple MacBook Pro 16" (M3 Max, 36GB RAM, 1TB SSD)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'Getting a 36GB Unified RAM M3 Max MacBook Pro 16" on monthly rent is a game-changer for AI engineers. Delivered in Indiranagar within 24 hours of uploading my Aadhaar and PAN card.',
    initials: 'KR',
    avatarBg: '#1E293B',
  },
  {
    id: 'rev_11',
    name: 'Tanvi Patwardhan',
    city: 'Pune',
    category: 'mobiles',
    rentedProduct: 'OnePlus 12 5G (16GB RAM, 512GB, Flowy Emerald)',
    tenure: '6 Months Plan',
    rating: 5,
    reviewText:
      'The OnePlus 12 Flowy Emerald arrived with the original 100W SUPERVOOC red-cable charger in the box. Charges 0 to 100% in 26 minutes! Rentmojo support team kept me updated on notifications at every step.',
    initials: 'TP',
    avatarBg: '#16A34A',
  },
  {
    id: 'rev_12',
    name: 'Devansh Kapoor',
    city: 'Jaipur',
    category: 'laptops',
    rentedProduct: 'HP Pavilion Plus 14 OLED (Intel Core Ultra 7, 16GB/1TB)',
    tenure: '12 Months Plan',
    rating: 5,
    reviewText:
      'The 2.8K 120Hz OLED display on the HP Pavilion Plus 14 is breathtaking. Even in Jaipur pincode 302001, Rentmojo delivered within the promised 48-hour window.',
    initials: 'DK',
    avatarBg: '#4F46E5',
  },
];

// ============================================================================
// ALL 28 INDIAN STATES & 8 UNION TERRITORIES (For Professional Address & Account Forms)
// ============================================================================
export const INDIAN_STATES_AND_UTS: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export interface CustomerAccountRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordPlain: string;
  city: string;
  state: string;
  pincode: string;
  ipAddress: string;
  userAgent: string;
  createdAtIso: string;
  lastLoginIso: string;
  loginCount: number;
  status: 'active' | 'blocked';
}

export interface ChatMessageItem {
  id: string;
  sender: 'laxmi_bot' | 'customer' | 'admin';
  senderName: string;
  text: string;
  timestampIso: string;
}

export interface LiveChatSession {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  state: string;
  ipAddress: string;
  enquiryProduct: string;
  onboardingComplete: boolean;
  status: 'bot_onboarding' | 'waiting_for_admin' | 'active_live' | 'resolved';
  unreadForAdmin: number;
  unreadForCustomer: number;
  messages: ChatMessageItem[];
  createdAtIso: string;
  updatedAtIso: string;
}

export const INITIAL_CUSTOMER_ACCOUNTS: CustomerAccountRecord[] = [
  {
    id: 'usr_rmj_1001',
    fullName: 'Rohan Deshmukh',
    email: 'rohan.deshmukh@example.com',
    phone: '9820411290',
    passwordPlain: 'Rohan@2026',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411014',
    ipAddress: '103.21.124.88',
    userAgent: 'Chrome 131.0 / Windows 11 (64-bit)',
    createdAtIso: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
    lastLoginIso: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    loginCount: 4,
    status: 'active',
  },
  {
    id: 'usr_rmj_1002',
    fullName: 'Sneha Kulkarni',
    email: 'sneha.k@example.com',
    phone: '9819203455',
    passwordPlain: 'Sneha#9901',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    ipAddress: '49.36.142.19',
    userAgent: 'Safari 18.1 / iOS iPhone',
    createdAtIso: new Date(Date.now() - 86400 * 1000 * 1).toISOString(),
    lastLoginIso: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    loginCount: 2,
    status: 'active',
  },
];

export const INITIAL_LIVE_CHATS: LiveChatSession[] = [
  {
    id: 'chat_rmj_901',
    customerName: 'Vikram Joshi',
    customerPhone: '9823019482',
    customerEmail: 'vikram.j@example.com',
    city: 'Pune',
    state: 'Maharashtra',
    ipAddress: '103.48.92.114',
    enquiryProduct: 'iPhone 18 Pro 256GB & MacBook Pro M3 Bulk Rental',
    onboardingComplete: true,
    status: 'waiting_for_admin',
    unreadForAdmin: 1,
    unreadForCustomer: 0,
    messages: [
      {
        id: 'm_1',
        sender: 'laxmi_bot',
        senderName: 'Laxmi (Rentmojo Assistant)',
        text: 'Namaste! Main Laxmi hu, Rentmojo Live Support se. Live chat shuru karne se pehle kripya apna Pura Naam (Full Name) batayein.',
        timestampIso: new Date(Date.now() - 1800 * 1000).toISOString(),
      },
      {
        id: 'm_2',
        sender: 'customer',
        senderName: 'Vikram Joshi',
        text: 'Vikram Joshi',
        timestampIso: new Date(Date.now() - 1740 * 1000).toISOString(),
      },
      {
        id: 'm_3',
        sender: 'laxmi_bot',
        senderName: 'Laxmi (Rentmojo Assistant)',
        text: 'Dhanyavaad Vikram Joshi ji! Ab kripya apna 10-Digit Mobile Number batayein taki humari team aapko connect kar sake.',
        timestampIso: new Date(Date.now() - 1730 * 1000).toISOString(),
      },
      {
        id: 'm_4',
        sender: 'customer',
        senderName: 'Vikram Joshi',
        text: '9823019482',
        timestampIso: new Date(Date.now() - 1680 * 1000).toISOString(),
      },
      {
        id: 'm_5',
        sender: 'laxmi_bot',
        senderName: 'Laxmi (Rentmojo Assistant)',
        text: 'Aap kis City/State se hain aur kis product (iPhone 18 Pro, MacBook, Laptop, PS5) ke baare me enquiry karna chahte hain?',
        timestampIso: new Date(Date.now() - 1670 * 1000).toISOString(),
      },
      {
        id: 'm_6',
        sender: 'customer',
        senderName: 'Vikram Joshi',
        text: 'Pune, Maharashtra. Mujhe iPhone 18 Pro 256GB aur MacBook Pro M3 12 months plan pe chahiye, kya kal tak delivery ho jayegi?',
        timestampIso: new Date(Date.now() - 1600 * 1000).toISOString(),
      },
      {
        id: 'm_7',
        sender: 'laxmi_bot',
        senderName: 'Laxmi Sharma (Rentmojo Live Support)',
        text: 'Aapki details aur query humare Live Support Desk ko bhej di gayi hai! Aap yahan seedha live baat kar sakte hain. Page change ya reload karne par bhi ye chat band nahi hogi.',
        timestampIso: new Date(Date.now() - 1595 * 1000).toISOString(),
      },
    ],
    createdAtIso: new Date(Date.now() - 1800 * 1000).toISOString(),
    updatedAtIso: new Date(Date.now() - 1595 * 1000).toISOString(),
  },
  {
    id: 'chat_rmj_902',
    customerName: 'Sneha Kulkarni',
    customerPhone: '9819203455',
    customerEmail: 'sneha.k@example.com',
    city: 'Mumbai',
    state: 'Maharashtra',
    ipAddress: '49.36.142.19',
    enquiryProduct: 'MacBook Air 15.3" M3 & iPad Pro M4 6M Plan',
    onboardingComplete: true,
    status: 'waiting_for_admin',
    unreadForAdmin: 1,
    unreadForCustomer: 0,
    messages: [
      {
        id: 'm_201',
        sender: 'laxmi_bot',
        senderName: 'Laxmi Sharma (Rentmojo Live Support)',
        text: 'Namaste! Main Laxmi Sharma hu, Rentmojo Live Support se. Live chat shuru karne ke liye apna Pura Naam, 10-Digit Mobile Number aur Email Address bharein.',
        timestampIso: new Date(Date.now() - 900 * 1000).toISOString(),
      },
      {
        id: 'm_202',
        sender: 'customer',
        senderName: 'Sneha Kulkarni',
        text: 'Name: Sneha Kulkarni\nMobile: +91 9819203455\nEmail: sneha.k@example.com\nCity: Mumbai\nEnquiry: MacBook Air 15.3" M3 & iPad Pro M4 6M Plan',
        timestampIso: new Date(Date.now() - 860 * 1000).toISOString(),
      },
      {
        id: 'm_203',
        sender: 'customer',
        senderName: 'Sneha Kulkarni',
        text: 'Hi Support, kya Bandra West (400050) me kal shaam tak MacBook Air M3 deliver ho jayega?',
        timestampIso: new Date(Date.now() - 780 * 1000).toISOString(),
      },
    ],
    createdAtIso: new Date(Date.now() - 900 * 1000).toISOString(),
    updatedAtIso: new Date(Date.now() - 780 * 1000).toISOString(),
  },
];


