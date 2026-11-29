import { ProductCategory, RentalProduct } from '../data/initialData';

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface ProductConditionProfile {
  isBrandNew: boolean;
  conditionTag: 'Brand New' | 'Like New';
  cardBadgeText: string;
  gradeTitle: string;
  headline: string;
  summary: string;
  inspectionPointsLabel: string;
  checkpoints: readonly string[];
}

export interface FurnitureMaterialCraft {
  frameStructure: string;
  upholsteryMaterial: string;
  cushioningAndSupport: string;
  finishAndTreatment: string;
  loadAndCare: string;
}

export interface HassleFreeReturnProfile {
  title: string;
  subtitle: string;
  description: string;
  promises: readonly string[];
}

export interface EnrichedProductProfile {
  condition: ProductConditionProfile;
  featureHighlights: readonly string[];
  technicalSpecs: readonly ProductSpecRow[];
  whatsIncluded: readonly string[];
  furnitureMaterialCraft?: FurnitureMaterialCraft;
  hassleFreeReturn: HassleFreeReturnProfile;
}

interface SkuSpecOverride {
  featureHighlights: readonly string[];
  technicalSpecs: readonly ProductSpecRow[];
  whatsIncluded: readonly string[];
  furnitureMaterialCraft?: FurnitureMaterialCraft;
}

const SKU_OVERRIDES: Record<string, SkuSpecOverride> = {
  // ============================================================================
  // 1. SMARTPHONES (11 SKUs)
  // ============================================================================
  prod_iphone_18_pro_max_512: {
    featureHighlights: [
      'Next-gen 2nm A20 Pro chip delivers console-class gaming, instant 8K ProRes rendering, and seamless on-device Apple Intelligence.',
      'Expansive 6.9-inch Super Retina XDR ProMotion display (1–120Hz) with anti-reflective Ceramic Shield glass and 2,500-nit outdoor peak brightness.',
      'Triple 48MP Pro camera array with 10x optical tetraprism periscope zoom, studio spatial audio mics, and Dolby Vision cinema video.',
      'Aerospace-grade Desert Gold Titanium chassis with IP68 dust/water resistance, solid-state Camera Control, and Wi-Fi 7 speed.',
      'Delivered fully tested with 95%–100% battery health, zero scratches, and complimentary MagSafe case + tempered glass installed.',
    ],
    technicalSpecs: [
      { label: 'Processor & AI', value: 'Apple A20 Pro (2nm) · 6-Core GPU · 16-Core Neural Engine' },
      { label: 'Display', value: '6.9" Super Retina XDR OLED · ProMotion 120Hz · Always-On' },
      { label: 'Camera System', value: 'Triple 48MP Pro (Main + Ultra-Wide + 10x Tetraprism Zoom)' },
      { label: 'Storage & Memory', value: '512GB NVMe Storage · 12GB Unified RAM' },
      { label: 'Battery & Charging', value: 'Up to 35h Video · USB-C Fast Charge & 25W MagSafe Wireless' },
      { label: 'Build & Protection', value: 'Grade-5 Desert Gold Titanium · Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G Dual eSIM · Wi-Fi 7 · Bluetooth 5.4 · USB-C 10Gbps' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · 95%–100% Battery' },
    ],
    whatsIncluded: [
      'Apple iPhone 18 Pro Max (512GB, Desert Gold Titanium)',
      'Original Braided USB-C Fast Charging Cable',
      'Complimentary MagSafe Protective Case & Tempered Glass',
      'Mojo Secured Protection & 40-Point Quality Certificate',
    ],
  },
  prod_iphone_18_pro_256: {
    featureHighlights: [
      'Powered by the 2nm A20 Pro silicon for effortless multitasking, Apple Intelligence workflows, and lag-free 120fps mobile gaming.',
      'Pocket-friendly 6.3-inch Super Retina XDR OLED screen with 120Hz ProMotion smoothness and ultra-thin symmetrical bezels.',
      '48MP Fusion main sensor paired with 5x optical telephoto lens, 48MP macro clarity, and tactile Camera Control button.',
      'Lightweight brushed Stealth Black Grade-5 Titanium enclosure engineered for superior thermal dissipation and grip.',
      '40-point Rentmojo lab certified with spotless display glass, 95%–100% battery health, and free MagSafe starter kit.',
    ],
    technicalSpecs: [
      { label: 'Processor & AI', value: 'Apple A20 Pro (2nm) · Hardware Ray Tracing' },
      { label: 'Display', value: '6.3" Super Retina XDR OLED · 120Hz ProMotion · Always-On' },
      { label: 'Camera System', value: '48MP Fusion + 48MP Ultra-Wide + 5x Optical Telephoto' },
      { label: 'Storage & Memory', value: '256GB Internal Storage · 12GB RAM' },
      { label: 'Battery & Charging', value: 'All-Day 29h Video · USB-C Fast Charge & MagSafe Wireless' },
      { label: 'Build & Protection', value: 'Stealth Black Grade-5 Titanium · Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G Dual SIM (Nano + eSIM) · Wi-Fi 7 · USB-C 10Gbps' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · Zero Scratches' },
    ],
    whatsIncluded: [
      'Apple iPhone 18 Pro (256GB, Stealth Black Titanium)',
      'Original Braided USB-C Cable & MagSafe Case',
      'Pre-Applied Edge-to-Edge Tempered Glass',
      'Mojo Secured Accidental Wear Cover',
    ],
  },
  prod_iphone_17_pro_max_256: {
    featureHighlights: [
      'A19 Pro flagship processor paired with 12GB RAM keeps heavy creative apps, 4K editing, and Apple Intelligence silky smooth.',
      '6.9-inch Always-On ProMotion OLED display with anti-reflective coating for effortless sunlight readability.',
      'Pro-grade triple 48MP camera system records 4K 120fps Dolby Vision HDR video with studio-quality 4-mic spatial audio.',
      'Endurance-focused battery delivering up to 33 hours of playback so you stay unplugged through long travel days.',
      'Certified Like New with verified 95%–100% battery capacity, UV-C sanitization, and doorstep check before acceptance.',
    ],
    technicalSpecs: [
      { label: 'Processor & AI', value: 'Apple A19 Pro (3nm) · 16-Core Neural Engine' },
      { label: 'Display', value: '6.9" Super Retina XDR OLED · 120Hz ProMotion · Anti-Glare' },
      { label: 'Camera System', value: 'Triple 48MP Pro · 5x Telephoto · 4K 120fps Dolby Vision' },
      { label: 'Storage & Memory', value: '256GB NVMe Storage · 12GB RAM' },
      { label: 'Battery & Charging', value: 'Up to 33h Video · 35W Wired USB-C & 25W MagSafe' },
      { label: 'Build & Protection', value: 'Deep Titanium Blue Grade-5 Frame · Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G (All Indian Bands) · Wi-Fi 7 · Thunderbolt USB-C' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · Spotless Finish' },
    ],
    whatsIncluded: [
      'Apple iPhone 17 Pro Max (256GB, Deep Titanium Blue)',
      'Original Braided USB-C Fast Cable',
      'Free MagSafe Protective Cover & Screen Guard',
      'Mojo Secured Maintenance & Wear Cover',
    ],
  },
  prod_iphone_17_pro_256: {
    featureHighlights: [
      'Compact 6.3-inch Pro flagship combining one-handed comfort with desktop-grade A19 Pro processing speed.',
      '120Hz ProMotion OLED display with True Tone color accuracy, ideal for photo grading and HDR streaming.',
      '5x optical zoom tetraprism camera + 48MP Ultra-Wide macro lens captures razor-sharp portraits and low-light detail.',
      '10Gbps USB-C transfer lets creators offload ProRAW photos and ProRes footage straight to external SSDs.',
      'Thoroughly inspected across 40 hardware checkpoints with zero blemishes and original charging essentials included.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Apple A19 Pro Bionic · 6-Core GPU' },
      { label: 'Display', value: '6.3" Super Retina XDR OLED · 120Hz ProMotion' },
      { label: 'Camera System', value: '48MP Main + 48MP Ultra-Wide Macro + 5x Optical Telephoto' },
      { label: 'Storage & Memory', value: '256GB Storage · 12GB RAM' },
      { label: 'Battery & Charging', value: 'Up to 27h Video · Fast USB-C & MagSafe Wireless' },
      { label: 'Build & Protection', value: 'White Silver Titanium · Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G Dual SIM · Wi-Fi 7 · USB-C 10Gbps' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Lab Verified' },
    ],
    whatsIncluded: [
      'Apple iPhone 17 Pro (256GB, White Silver Titanium)',
      'Original USB-C Charging Cable',
      'Complimentary Protective Case & Tempered Glass',
      'Mojo Secured Protection Included Free',
    ],
  },
  prod_iphone_17_plus_256: {
    featureHighlights: [
      'Large 6.7-inch Super Retina XDR OLED display in an ultra-light aerospace aluminum body for effortless movie binges.',
      'A19 Bionic chip delivers blazing everyday speed, console-ready gaming, and crisp computational photography.',
      '48MP Dual Fusion camera with optical-quality 2x telephoto framing and studio-grade Night Mode portraits.',
      'Marathon 32-hour battery life with 35W USB-C fast charging reaches 50% in under 28 minutes.',
      'Grade A+ certified with spotless glass, verified battery health, and free doorstep inspection prior to acceptance.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Apple A19 Bionic · 5-Core GPU · 16-Core Neural Engine' },
      { label: 'Display', value: '6.7" Super Retina XDR OLED · Dynamic Island · 2000 Nits' },
      { label: 'Camera System', value: '48MP Fusion Main (2x Optical Zoom) + 12MP Ultra-Wide' },
      { label: 'Storage', value: '256GB Internal Storage' },
      { label: 'Battery & Charging', value: 'Up to 32h Video · 35W USB-C Fast Charge & MagSafe' },
      { label: 'Build & Protection', value: 'Alpine Emerald Aerospace Aluminum · Color-Infused Glass · IP68' },
      { label: 'Connectivity', value: '5G Dual eSIM · Wi-Fi 6E · Bluetooth 5.3 · Action Button' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · UV-C Sanitized' },
    ],
    whatsIncluded: [
      'Apple iPhone 17 Plus (256GB, Alpine Emerald Green)',
      'Original USB-C Braided Cable',
      'Free Clear Protective Case & Tempered Glass',
      'Mojo Secured Coverage & Support',
    ],
  },
  prod_iphone_17_128: {
    featureHighlights: [
      'Featherlight 6.1-inch everyday flagship in Ultramarine Mist Blue with 2,000-nit outdoor visibility and Dynamic Island.',
      'A19 chip powers responsive app switching, fluid reels editing, and Next-Gen Portrait focus shifting after capture.',
      '48MP Dual Fusion camera captures crisp daylight and low-light photography with Action Mode video stabilization.',
      'Universal USB-C port + Dual 5G eSIM support makes travel, data sync, and daily charging effortless.',
      '100% functional & cosmetic Grade A+ check with free case, tempered glass, and hassle-free doorstep return.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Apple A19 Chip · 16-Core Neural Engine' },
      { label: 'Display', value: '6.1" Super Retina XDR OLED · Dynamic Island · 2000 Nits' },
      { label: 'Camera System', value: '48MP Main (2x Optical-Quality) + 12MP Ultra-Wide · 12MP TrueDepth' },
      { label: 'Storage', value: '128GB Internal Storage' },
      { label: 'Battery & Charging', value: 'All-Day 24h Video · USB-C Fast Charging & MagSafe' },
      { label: 'Build & Protection', value: 'Aerospace Aluminum · Ceramic Shield Front · IP68' },
      { label: 'Connectivity', value: '5G Dual eSIM · Wi-Fi 6E · NFC · USB-C' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · Zero Scratches' },
    ],
    whatsIncluded: [
      'Apple iPhone 17 (128GB, Ultramarine Mist Blue)',
      'Original USB-C Charging Cable',
      'Free Protective Case & Screen Protector',
      'Mojo Secured Wear & Maintenance Protection',
    ],
  },
  prod_iphone_16_pro_max: {
    featureHighlights: [
      'Apple A18 Pro chip with 6-core GPU delivers smooth AAA gaming, 4K 120fps Dolby Vision video, and fast AI tools.',
      'Massive 6.9-inch Super Retina XDR 120Hz ProMotion screen framed by ultra-slim Natural Titanium borders.',
      '48MP Fusion + 48MP Ultra-Wide + 5x Tetraprism telephoto camera with dedicated capacitive Camera Control.',
      'Best-in-class battery endurance (up to 33 hours video) with effortless upgrade option after 6 months.',
      'Spotless Grade A+ unit with verified 95%–100% battery health, UV-C cleaning, and free MagSafe case.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Apple A18 Pro (3nm) · 6-Core GPU · 16-Core Neural Engine' },
      { label: 'Display', value: '6.9" Super Retina XDR OLED · 120Hz ProMotion · Always-On' },
      { label: 'Camera System', value: '48MP Fusion + 48MP Ultra-Wide + 12MP 5x Telephoto' },
      { label: 'Storage', value: '256GB NVMe Storage' },
      { label: 'Battery & Charging', value: 'Up to 33h Video · USB-C 10Gbps & 25W MagSafe' },
      { label: 'Build & Protection', value: 'Natural Titanium Frame · Latest Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G (Jio/Airtel/Vi Ready) · Wi-Fi 7 · Dual SIM' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · 95%–100% Battery' },
    ],
    whatsIncluded: [
      'Apple iPhone 16 Pro Max (256GB, Natural Titanium)',
      'Original USB-C Braided Cable',
      'Complimentary MagSafe Case & Tempered Glass',
      'Mojo Secured Protection & Quality Report',
    ],
  },
  prod_iphone_16_pro_256: {
    featureHighlights: [
      'Ergonomic 6.3-inch Deep Purple Titanium chassis combining flagship Pro camera reach with effortless pocketability.',
      'A18 Pro chip with hardware-accelerated ray tracing and dedicated Camera Control for instant shutter & zoom tweaks.',
      '5x optical tetraprism zoom + 48MP Macro photography captures distant subjects and close-up textures sharply.',
      'Studio-quality 4-microphone array with Audio Mix lets you isolate voices cleanly in vlog and interview clips.',
      'Certified Like New with zero screen marks, 95%–100% battery guarantee, and instant doorstep check.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Apple A18 Pro · 6-Core GPU · Hardware Ray Tracing' },
      { label: 'Display', value: '6.3" Super Retina XDR OLED · 120Hz ProMotion' },
      { label: 'Camera System', value: '48MP Fusion + 48MP Ultra-Wide Macro + 5x Telephoto' },
      { label: 'Storage', value: '256GB Internal Storage' },
      { label: 'Battery & Charging', value: 'Up to 27h Video · USB-C Fast Charge & MagSafe' },
      { label: 'Build & Protection', value: 'Grade-5 Deep Purple Titanium · Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G Dual SIM · Wi-Fi 7 · USB-C 10Gbps' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · UV-C Sanitized' },
    ],
    whatsIncluded: [
      'Apple iPhone 16 Pro (256GB, Deep Purple Titanium)',
      'Original Braided USB-C Cable',
      'Free MagSafe Protective Cover & Tempered Glass',
      'Mojo Secured Damage & Wear Protection',
    ],
  },
  prod_iphone_15_128: {
    featureHighlights: [
      'Iconic Dynamic Island keeps live cabs, food deliveries, OTP timers, and music controls visible at a glance.',
      '48MP Main camera with 2x optical-quality Telephoto captures ultra-detailed photos and automatic Portrait depth.',
      'Color-infused matte black textured back glass with contoured aerospace aluminum edges feels refined in hand.',
      'Universal USB-C port lets you charge your iPhone, MacBook, and iPad using a single cable.',
      'Our highest-value iPhone rental — 40-point lab certified, spotless cosmetic grade, with MagSafe case included.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Apple A16 Bionic · 5-Core GPU · 16-Core Neural Engine' },
      { label: 'Display', value: '6.1" Super Retina XDR OLED · Dynamic Island · 2000 Nits' },
      { label: 'Camera System', value: '48MP Main (2x Optical-Quality) + 12MP Ultra-Wide · 4K HDR' },
      { label: 'Storage', value: '128GB Internal Storage' },
      { label: 'Battery & Charging', value: 'Up to 20h Video · USB-C Fast Charge & 15W MagSafe' },
      { label: 'Build & Protection', value: 'Matte Textured Back Glass · Aluminum · Ceramic Shield · IP68' },
      { label: 'Connectivity', value: '5G Dual SIM (Nano + eSIM) · Wi-Fi 6 · USB-C' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · Zero Scratches' },
    ],
    whatsIncluded: [
      'Apple iPhone 15 (128GB, Matte Black)',
      'Original USB-C Charging Cable & Fast Adapter',
      'Complimentary MagSafe Case & Tempered Glass',
      'Mojo Secured Protection Included Free',
    ],
  },
  prod_samsung_s24_ultra: {
    featureHighlights: [
      'Built-in low-latency S-Pen lets you sign PDFs, sketch diagrams, take lock-screen notes, and trigger remote camera shots.',
      '200MP Quad Telephoto camera system (3x & 5x optical zoom, up to 100x Space Zoom) with Nightography clarity.',
      '6.8-inch QHD+ Dynamic AMOLED 2X 120Hz flat display with Corning Gorilla Armor reduces outdoor glare by up to 75%.',
      'Snapdragon 8 Gen 3 for Galaxy + full Galaxy AI suite (Circle to Search, Live Translate, Transcript Assist).',
      'Certified Like New in Titanium Gray with verified S-Pen health, spotless display, and 45W fast-charge support.',
    ],
    technicalSpecs: [
      { label: 'Processor & AI', value: 'Snapdragon 8 Gen 3 for Galaxy · Built-in Galaxy AI' },
      { label: 'Display', value: '6.8" QHD+ Dynamic AMOLED 2X · 1–120Hz · 2600 Nits Anti-Glare' },
      { label: 'Camera System', value: '200MP Main + 50MP 5x Periscope + 10MP 3x + 12MP Ultra-Wide' },
      { label: 'Storage & RAM', value: '256GB UFS 4.0 · 12GB LPDDR5X RAM' },
      { label: 'Battery & Charging', value: '5,000 mAh · 45W Super Fast Charging & Wireless PowerShare' },
      { label: 'Build & Stylus', value: 'Titanium Gray Frame · Integrated S-Pen · Gorilla Armor · IP68' },
      { label: 'Connectivity', value: '5G Dual SIM + eSIM · Wi-Fi 7 · Samsung DeX Support' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · S-Pen Verified' },
    ],
    whatsIncluded: [
      'Samsung Galaxy S24 Ultra 5G (256GB, Titanium Gray) with S-Pen',
      'Original USB-C Fast Charging Cable',
      'Complimentary Armor Case & Screen Protector',
      'Mojo Secured Accidental Damage & Wear Cover',
    ],
  },
  prod_oneplus_12_5g: {
    featureHighlights: [
      'Flagship Snapdragon 8 Gen 3 paired with massive 16GB LPDDR5X RAM & 512GB UFS 4.0 handles intense multitasking effortlessly.',
      '4th-Gen Hasselblad Camera for Mobile (50MP Sony LYT-808 + 64MP 3x Periscope + 48MP Ultra-Wide) with natural color science.',
      'Ultra-bright 6.82-inch 2K 120Hz ProXDR LTPO AMOLED display with Aqua Touch for smooth use even with wet fingers.',
      '5,400 mAh dual-cell battery charges from 1% to 100% in ~26 minutes using the included 100W SUPERVOOC brick.',
      '40-point lab certified in stunning Flowy Emerald with zero scratches and original red-cable fast charger in the box.',
    ],
    technicalSpecs: [
      { label: 'Processor', value: 'Qualcomm Snapdragon 8 Gen 3 · Dual Cryo-Velocity VC Cooling' },
      { label: 'Display', value: '6.82" 2K ProXDR LTPO AMOLED · 1–120Hz · 4500 Nits Peak' },
      { label: 'Camera System', value: 'Hasselblad Triple: 50MP OIS + 64MP 3x Periscope + 48MP UW' },
      { label: 'Storage & RAM', value: '512GB UFS 4.0 Storage · 16GB LPDDR5X RAM' },
      { label: 'Battery & Charging', value: '5,400 mAh · 100W SUPERVOOC Wired + 50W AIRVOOC Wireless' },
      { label: 'Build & Audio', value: 'Flowy Emerald Gorilla Glass Victus 2 · Alert Slider · Dolby Atmos' },
      { label: 'Connectivity', value: '5G Dual SIM · Wi-Fi 7 · IR Blaster · USB 3.2 Gen 1' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 40-Point Tested · Spotless Finish' },
    ],
    whatsIncluded: [
      'OnePlus 12 5G (16GB / 512GB, Flowy Emerald)',
      'Original 100W SUPERVOOC Fast Adapter & Red USB-C Cable',
      'Complimentary Protective Cover & Screen Guard',
      'Mojo Secured Hardware & Wear Cover',
    ],
  },

  // ============================================================================
  // 2. LAPTOPS & WORKSTATIONS (7 SKUs)
  // ============================================================================
  prod_macbook_pro_m3: {
    featureHighlights: [
      'Apple M3 Pro (11-Core CPU / 14-Core GPU) with 18GB Unified RAM compiles large codebases, Figma prototypes, and 4K timelines effortlessly.',
      '14.2-inch Liquid Retina XDR mini-LED display (120Hz ProMotion, 1,600 nits HDR) offers reference-grade P3 color accuracy.',
      'Full pro connectivity right on the chassis: 3× Thunderbolt 4, HDMI 2.1, SDXC card reader, and magnetic MagSafe 3.',
      'Up to 18 hours of whisper-quiet battery life in anodized Space Black that resists fingerprints.',
      '35-point thermal, display, and SSD (>98% health) certified with original 70W Apple MagSafe 3 charger included.',
    ],
    technicalSpecs: [
      { label: 'Processor & GPU', value: 'Apple M3 Pro · 11-Core CPU · 14-Core GPU · 16-Core Neural' },
      { label: 'Display', value: '14.2" Liquid Retina XDR mini-LED · 120Hz ProMotion · 1600 Nits' },
      { label: 'Memory & Storage', value: '18GB Unified Memory · 512GB High-Speed NVMe SSD' },
      { label: 'Battery & Adapter', value: 'Up to 18h Battery · Original 70W USB-C + MagSafe 3 Cable' },
      { label: 'Ports & Wireless', value: '3× Thunderbolt 4 · HDMI · SDXC · 3.5mm Jack · Wi-Fi 6E' },
      { label: 'Build & Weight', value: 'Space Black Anodized Aluminum · 1.61 kg · Touch ID' },
      { label: 'Audio & Camera', value: '6-Speaker Spatial Audio · Studio 3-Mic Array · 1080p Camera' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point Tested · >95% Battery Health' },
    ],
    whatsIncluded: [
      'Apple MacBook Pro 14" M3 Pro (18GB / 512GB, Space Black)',
      'Original Apple 70W Power Adapter & Braided MagSafe 3 Cable',
      'Padded Anti-Static Protective Laptop Sleeve',
      'Mojo Secured Free Hardware Support & Rapid Swap Cover',
    ],
  },
  prod_macbook_pro_16_m3_max: {
    featureHighlights: [
      'Flagship M3 Max (14-Core CPU / 30-Core GPU) + 36GB Unified RAM built for 8K ProRes grading, Blender 3D, and local AI models.',
      'Expansive 16.2-inch Liquid Retina XDR 120Hz display with Extreme Dynamic Range and 1,000,000:1 contrast ratio.',
      'Industry-leading 22-hour battery endurance paired with an original 140W USB-C fast-charge brick for 50% in 30 mins.',
      'Drives up to 4 external high-resolution monitors simultaneously via Thunderbolt 4 and HDMI 2.1.',
      'Mint workstation grade — 35-point benchmark & thermal verified, clean macOS reset, zero dead pixels.',
    ],
    technicalSpecs: [
      { label: 'Processor & GPU', value: 'Apple M3 Max · 14-Core CPU · 30-Core GPU · Dual Media Engines' },
      { label: 'Display', value: '16.2" Liquid Retina XDR mini-LED · 3456×2234 · 120Hz' },
      { label: 'Memory & Storage', value: '36GB Unified Memory (300GB/s) · 1TB NVMe SSD' },
      { label: 'Battery & Adapter', value: 'Up to 22h Battery · Original 140W GaN Adapter + MagSafe 3' },
      { label: 'Ports & Wireless', value: '3× Thunderbolt 4 · HDMI 2.1 · SDXC · Wi-Fi 6E · BT 5.3' },
      { label: 'Build & Weight', value: 'Classic Silver CNC Aluminum Unibody · 2.14 kg · Touch ID' },
      { label: 'Audio & Camera', value: '6-Speaker Force-Cancelling Woofer Array · 1080p FaceTime HD' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point Stress-Tested Workstation' },
    ],
    whatsIncluded: [
      'Apple MacBook Pro 16" M3 Max (36GB / 1TB, Classic Silver)',
      'Original Apple 140W USB-C Power Adapter & MagSafe 3 Cable',
      'Shock-Resistant Travel Sleeve',
      'Mojo Secured Free Maintenance & Accidental Wear Cover',
    ],
  },
  prod_macbook_air_m2: {
    featureHighlights: [
      'Upgraded 16GB Unified RAM (double standard base Air) keeps 40+ Chrome tabs, Slack, VS Code, and Zoom effortlessly fluid.',
      'Ultra-thin 11.3 mm fanless Midnight aluminum body weighs just 1.24 kg for zero-fatigue commuting and travel.',
      'Crisp 13.6-inch Liquid Retina IPS display with 500-nit brightness, 1 billion colors, and 1080p FaceTime HD webcam.',
      'Silent operation with 18-hour battery life, tactile backlit Magic Keyboard, Touch ID, and magnetic MagSafe 3.',
      '35-point hardware & battery certified, cleanly factory-wiped, and delivered with original Apple charger + sleeve.',
    ],
    technicalSpecs: [
      { label: 'Processor & GPU', value: 'Apple M2 · 8-Core CPU · 8-Core GPU · 16-Core Neural Engine' },
      { label: 'Display', value: '13.6" Liquid Retina IPS · 2560×1664 · 500 Nits · P3 Wide Color' },
      { label: 'Memory & Storage', value: '16GB Unified RAM · 256GB Fast NVMe SSD' },
      { label: 'Battery & Adapter', value: 'Up to 18h Battery · Original MagSafe 3 Charger Included' },
      { label: 'Ports & Wireless', value: '2× Thunderbolt / USB 4 · MagSafe 3 · 3.5mm Audio · Wi-Fi 6' },
      { label: 'Build & Weight', value: 'Midnight Aluminum Unibody · 1.24 kg · Silent Fanless Design' },
      { label: 'Audio & Camera', value: '4-Speaker Spatial Audio · 3-Mic Array · 1080p HD Webcam' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point Tested · Clean macOS Setup' },
    ],
    whatsIncluded: [
      'Apple MacBook Air 13.6" M2 (16GB / 256GB, Midnight)',
      'Original Apple USB-C Adapter & Color-Matched MagSafe 3 Cable',
      'Complimentary Cushioned Carry Sleeve',
      'Mojo Secured Hardware Support & Rapid Swap',
    ],
  },
  prod_macbook_air_15_m3: {
    featureHighlights: [
      'Expansive 15.3-inch Liquid Retina canvas gives you side-by-side spreadsheet, code, and design workspace without an external monitor.',
      'Apple M3 chip with hardware ray tracing, 16GB Unified RAM, and 512GB SSD powers smooth creative and corporate work.',
      'Supports up to two external displays with the lid closed plus ultra-fast Wi-Fi 6E wireless speeds.',
      'Rich 6-speaker sound system with force-cancelling woofers inside a sleek 11.5 mm Starlight chassis (1.51 kg).',
      'Delivered Grade A+ Like New with verified battery cycle count, spotless screen, and original MagSafe 3 power kit.',
    ],
    technicalSpecs: [
      { label: 'Processor & GPU', value: 'Apple M3 · 8-Core CPU · 10-Core GPU · AV1 Decode' },
      { label: 'Display', value: '15.3" Liquid Retina · 2880×1864 · 500 Nits · 1 Billion Colors' },
      { label: 'Memory & Storage', value: '16GB Unified RAM · 512GB NVMe SSD' },
      { label: 'Battery & Adapter', value: 'Up to 18h Battery · Original Dual-Port 35W/70W MagSafe 3' },
      { label: 'Ports & Wireless', value: '2× Thunderbolt / USB 4 · MagSafe 3 · Dual External Display · Wi-Fi 6E' },
      { label: 'Build & Weight', value: 'Starlight Aluminum · 1.51 kg · 11.5 mm Ultra-Thin' },
      { label: 'Audio & Camera', value: '6-Speaker Spatial Audio · 1080p FaceTime HD Camera' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point Tested · Zero Scratches' },
    ],
    whatsIncluded: [
      'Apple MacBook Air 15.3" M3 (16GB / 512GB, Starlight)',
      'Original Apple Power Adapter & Braided MagSafe 3 Cable',
      'Padded Protective Laptop Sleeve',
      'Mojo Secured Hardware Maintenance & Wear Cover',
    ],
  },
  prod_dell_xps_15: {
    featureHighlights: [
      '13th Gen Intel Core i7-13700H (14-Core) + NVIDIA GeForce RTX 4050 6GB GPU accelerates Premiere Pro, AutoCAD, and AI scripts.',
      'Near-borderless 15.6-inch 16:10 FHD+ InfinityEdge anti-glare display (500 nits, 100% sRGB) maximizes vertical workspace.',
      'Precision CNC-machined platinum silver aluminum exterior paired with a cool-to-touch aerospace carbon fiber palm rest.',
      '16GB DDR5 RAM + spacious 1TB PCIe Gen 4 NVMe SSD with dual Thunderbolt 4 and full-size SD card reader.',
      '35-point benchmarked, freshly installed Windows 11 Pro, spotless keyboard/screen, and original 130W USB-C charger.',
    ],
    technicalSpecs: [
      { label: 'Processor & GPU', value: 'Intel Core i7-13700H (14-Core) · NVIDIA RTX 4050 6GB GDDR6' },
      { label: 'Display', value: '15.6" FHD+ (1920×1200) 16:10 InfinityEdge · 500 Nits · 100% sRGB' },
      { label: 'Memory & Storage', value: '16GB DDR5 4800MHz RAM · 1TB PCIe Gen 4 NVMe SSD' },
      { label: 'Battery & Adapter', value: '86Wh 6-Cell Battery · Original 130W Type-C Power Adapter' },
      { label: 'Ports & Wireless', value: '2× Thunderbolt 4 · 1× USB-C 3.2 · Full SD Slot · Wi-Fi 6E' },
      { label: 'Build & Weight', value: 'CNC Aluminum + Carbon Fiber Palm Rest · 1.86 kg' },
      { label: 'OS & Audio', value: 'Windows 11 Pro (Clean Reset) · Quad-Speaker Waves Nx 3D' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point Thermal & GPU Verified' },
    ],
    whatsIncluded: [
      'Dell XPS 15 Creator Edition (i7 / RTX 4050 / 16GB / 1TB)',
      'Original Dell 130W USB-C Power Adapter & Type-C to USB-A/HDMI Dongle',
      'Protective Padded Laptop Sleeve',
      'Mojo Secured Hardware Support & Rapid Swap',
    ],
  },
  prod_asus_rog_strix_g16: {
    featureHighlights: [
      'Desktop-class Intel Core i9-14900HX (24-Core) + RTX 4060 8GB (140W TGP) crushes AAA gaming, Unreal Engine, and 3D rendering.',
      '16-inch 16:10 FHD+ 165Hz G-SYNC Dolby Vision display (100% sRGB, 7ms) delivers tear-free competitive esports clarity.',
      'ROG Intelligent Cooling with Tri-Fan architecture + Thermal Grizzly Liquid Metal keeps sustained clocks high without throttling.',
      'MUX Switch + NVIDIA Advanced Optimus boosts gaming FPS automatically while preserving battery on the go.',
      'Thermal-stress tested, dust-cleaned fans, crisp per-key/4-zone Aura Sync RGB keyboard, and original 280W charger included.',
    ],
    technicalSpecs: [
      { label: 'Processor & GPU', value: 'Intel Core i9-14900HX (24-Core) · NVIDIA RTX 4060 8GB (140W)' },
      { label: 'Display', value: '16.0" FHD+ (1920×1200) 16:10 · 165Hz · G-SYNC · Dolby Vision' },
      { label: 'Memory & Storage', value: '16GB DDR5-5600 RAM · 1TB PCIe 4.0 NVMe SSD' },
      { label: 'Cooling & Switch', value: 'ROG Tri-Fan + Liquid Metal · MUX Switch + Advanced Optimus' },
      { label: 'Ports & Wireless', value: 'Thunderbolt 4 · HDMI 2.1 · RJ45 LAN · 2× USB-A · Wi-Fi 6E' },
      { label: 'Battery & Adapter', value: '90Wh Battery · Original 280W Gaming Power Brick' },
      { label: 'Keyboard & Audio', value: 'Aura Sync RGB Keyboard · Dolby Atmos Dual Smart Amp Speakers' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point Thermal & FPS Stress Tested' },
    ],
    whatsIncluded: [
      'ASUS ROG Strix G16 (i9-14900HX / RTX 4060 / 16GB / 1TB)',
      'Original ASUS 280W High-Output Power Adapter',
      'Heavy-Duty Protective Laptop Sleeve',
      'Mojo Secured Free Hardware Maintenance & Damage Cover',
    ],
  },
  prod_hp_pavilion_plus_14: {
    featureHighlights: [
      'Intel Core Ultra 7 155H with dedicated Intel AI Boost NPU accelerates background blur, Copilot, and creative apps efficiently.',
      'Stunning 14-inch 2.8K (2880×1800) 120Hz IMAX Enhanced OLED screen with true infinite blacks and 100% DCI-P3 color.',
      'Ultra-portable 1.4 kg all-metal aluminum chassis with spacious 1TB Gen 4 SSD and 16GB LPDDR5x memory.',
      'Crisp 5MP IR Windows Hello webcam with privacy shutter + Poly Studio dual speakers make video calls look executive-ready.',
      'Mint Like New grade — zero OLED burn-in verified, spotless aluminum finish, and original 65W USB-C fast charger included.',
    ],
    technicalSpecs: [
      { label: 'Processor & AI', value: 'Intel Core Ultra 7 155H (16-Core + AI NPU) · Intel Arc GPU' },
      { label: 'Display', value: '14.0" 2.8K OLED (2880×1800) · 48–120Hz · IMAX Enhanced · HDR 500' },
      { label: 'Memory & Storage', value: '16GB LPDDR5x-7467 RAM · 1TB PCIe Gen 4 NVMe SSD' },
      { label: 'Battery & Adapter', value: '68Wh Fast-Charge Battery · Original 65W USB-C Adapter' },
      { label: 'Ports & Wireless', value: 'Thunderbolt 4 · USB-C · 2× USB-A · HDMI 2.1 · Wi-Fi 6E' },
      { label: 'Build & Weight', value: 'All-Metal Recycled Aluminum · 1.40 kg · Backlit Keyboard' },
      { label: 'Camera & Audio', value: '5MP IR Windows Hello Webcam · Poly Studio Dual Speakers' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 35-Point OLED & Hardware Verified' },
    ],
    whatsIncluded: [
      'HP Pavilion Plus 14 OLED (Core Ultra 7 / 16GB / 1TB)',
      'Original HP 65W USB-C Fast Charger',
      'Protective Slim Carry Sleeve',
      'Mojo Secured Maintenance & Wear Cover',
    ],
  },

  // ============================================================================
  // 3. GADGETS & GAMING (3 SKUs) + PACKAGES (1 SKU)
  // ============================================================================
  prod_ps5_slim_bundle: {
    featureHighlights: [
      'True 4K 120Hz HDR ray-traced console gaming with ultra-fast custom 1TB NVMe SSD for near-instant game loading.',
      'Includes the Ultra HD Blu-ray Disc Drive so you can play both physical PS5/PS4 discs and digital PlayStation Store titles.',
      'Comes paired with an original DualSense wireless controller featuring adaptive triggers and immersive haptic feedback.',
      'Tempest 3D AudioTech brings pinpoint spatial footsteps and cinematic soundscapes through TV speakers or headsets.',
      '25-point tested for whisper-quiet fan acoustics, zero controller stick-drift, and UV-C sanitized before doorstep dispatch.',
    ],
    technicalSpecs: [
      { label: 'Console Model', value: 'Sony PlayStation 5 Slim Disc Edition (CFI-2000 Series)' },
      { label: 'Graphics & Output', value: 'Custom AMD RDNA 2 · Up to 4K 120Hz HDR · Hardware Ray Tracing' },
      { label: 'Storage', value: '1TB Ultra-High-Speed Custom NVMe SSD (5.5 GB/s)' },
      { label: 'Controller Included', value: '1× Original DualSense Wireless Controller (Zero Stick-Drift Verified)' },
      { label: 'Optical Drive', value: 'Built-in 4K Ultra HD Blu-ray Disc Drive (PS5 & PS4 Discs)' },
      { label: 'Connectivity', value: 'HDMI 2.1 · Wi-Fi 6 · Gigabit LAN · 2× USB-C · 2× USB-A' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 25-Point Thermal & Stick-Drift Tested' },
    ],
    whatsIncluded: [
      'Sony PlayStation 5 Slim Disc Console (1TB)',
      '1× Original DualSense Wireless Controller (UV-C Sanitized)',
      'High-Speed HDMI 2.1 Cable, Power Cord & USB-C Charging Cable',
      'Horizontal Stand Feet + Mojo Secured Hardware Protection',
    ],
  },
  prod_ipad_pro_m4: {
    featureHighlights: [
      'Tandem OLED Ultra Retina XDR 11-inch display (120Hz ProMotion, 1,600 nits HDR) offers unmatched contrast for artists and editors.',
      'Apple M4 chip delivers desktop-grade speed for Procreate, DaVinci Resolve, Logic Pro, and seamless Stage Manager multitasking.',
      'Includes the genuine Apple Pencil Pro (squeeze gestures, barrel roll, haptic feedback) right in your rental plan.',
      'Impossibly thin 5.3 mm aluminum chassis weighing just 444g with landscape 12MP Center Stage webcam and 4-speaker audio.',
      'Mint Like New grade — zero scratches on OLED glass, fresh Pencil tip, 95%+ battery health, and magnetic folio protection.',
    ],
    technicalSpecs: [
      { label: 'Chipset', value: 'Apple M4 · 9-Core CPU · 10-Core GPU · Hardware Ray Tracing' },
      { label: 'Display', value: '11" Tandem OLED Ultra Retina XDR · 120Hz ProMotion · True Tone' },
      { label: 'Stylus Included', value: 'Original Apple Pencil Pro (Magnetic Charge + Squeeze + Haptics)' },
      { label: 'Storage & Port', value: '256GB Storage · Thunderbolt / USB 4 (40Gbps)' },
      { label: 'Camera & Auth', value: '12MP Wide + LiDAR · Landscape 12MP Center Stage · Face ID' },
      { label: 'Build & Weight', value: 'Ultra-Thin 5.3 mm Recycled Aluminum · 444g · Wi-Fi 6E' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · 25-Point Display & Stylus Latency Tested' },
    ],
    whatsIncluded: [
      'Apple iPad Pro 11" (M4 Chip, Wi-Fi)',
      'Original Apple Pencil Pro with Fresh Replacement Tip',
      'Original 20W USB-C Power Adapter, Cable & Magnetic Folio Case',
      'Mojo Secured Screen & Wear Cover',
    ],
  },
  prod_sony_xm5_anc: {
    featureHighlights: [
      'Industry-leading Active Noise Cancellation powered by 8 microphones and dual processors silences flights, traffic, and office chatter.',
      'Precision 30mm carbon-fiber composite drivers with LDAC Hi-Res Wireless audio deliver lush vocals and balanced bass.',
      'Crystal-clear 4-beamforming mic call quality with AI wind-noise reduction for executive Zoom and Teams calls.',
      'Up to 30 hours ANC battery life + 3-minute USB-PD quick charge gives 3 hours of playback + Multipoint 2-device switching.',
      'Delivered hygienically UV-C sanitized with brand-new memory-foam ear cushions and original hardshell carry case.',
    ],
    technicalSpecs: [
      { label: 'Noise Cancellation', value: '8-Mic Auto NC Optimizer · Integrated V1 + QN1 Processors' },
      { label: 'Audio Drivers', value: '30mm Precision Carbon-Fiber Driver · LDAC Hi-Res & DSEE Extreme' },
      { label: 'Battery & Quick Charge', value: '30h (ANC On) / 40h (ANC Off) · 3 Min Charge = 3h Playback' },
      { label: 'Connectivity', value: 'Bluetooth 5.2 · Multipoint (2 Devices) · 3.5mm Aux Included' },
      { label: 'Comfort & Hygiene', value: '250g Soft-Fit Leather · Freshly Replaced Ear Cushions' },
      { label: 'Smart Features', value: 'Speak-to-Chat · Wear Detection Auto-Pause · Touch Earcup' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · Acoustic & ANC Balanced · Fresh Pads' },
    ],
    whatsIncluded: [
      'Sony WH-1000XM5 Wireless ANC Headphones (Fresh Ear Cushions)',
      'Original Collapsible Hardshell Carry Case',
      'USB-C Charging Cable & 3.5mm Detachable Audio Cable',
      'Mojo Secured Replacement & Wear Protection',
    ],
  },
  prod_wfh_pro_combo: {
    featureHighlights: [
      'All-in-one executive remote desk bundle: MacBook Air M2 (16GB RAM) + iPad Pro 11" M4 (with Pencil Pro) + Sony WH-1000XM5.',
      'Save 22% every month compared to renting each flagship device individually — with one single refundable deposit.',
      'Seamless Apple Sidecar lets your iPad Pro M4 double as a wireless secondary OLED touch display for your MacBook Air.',
      'Sony XM5 Multipoint Bluetooth switches automatically between MacBook Zoom calls and iPad media playback.',
      'Every device is individually Grade A+ certified, freshly sanitized, and backed by unified Mojo Secured single-ticket support.',
    ],
    technicalSpecs: [
      { label: 'Primary Laptop', value: 'Apple MacBook Air 13.6" M2 · 16GB Unified RAM · 256GB SSD' },
      { label: 'Secondary Tablet', value: 'Apple iPad Pro 11" M4 OLED + Apple Pencil Pro (Sidecar Ready)' },
      { label: 'Focus Audio', value: 'Sony WH-1000XM5 8-Mic ANC Headphones (Fresh Ear Pads)' },
      { label: 'Bundle Savings', value: '22% Lower Monthly Rent · Single Unified Deposit' },
      { label: 'Chargers & Cases', value: 'All Original Apple/Sony Chargers, Carry Sleeve & Hard Case' },
      { label: 'Condition Certified', value: 'Like New (Grade A+) · Individual 30-Point QA per Device' },
    ],
    whatsIncluded: [
      'Apple MacBook Air 13.6" M2 (16GB) + Original MagSafe 3 Charger',
      'Apple iPad Pro 11" M4 + Apple Pencil Pro + Folio Cover',
      'Sony WH-1000XM5 ANC Headphones + Carry Case',
      'Unified Mojo Secured Protection & Free Relocation',
    ],
  },

  // ============================================================================
  // 4. FURNITURE — SOFAS (6 SKUs) WITH RESEARCHED MATERIAL & CRAFT SPECS
  // ============================================================================
  prod_nordic_sofa_lshape: {
    featureHighlights: [
      'Spacious 3-seater L-shape sectional with reversible chaise lets you configure left- or right-facing layout for any living room.',
      'Constructed on a kiln-dried solid pinewood internal frame treated against termites and seasonal moisture warping.',
      '40D high-resilience polyurethane foam over zig-zag sinuous springs prevents seat sagging even with daily family use.',
      'Upholstered in breathable 340 GSM stain-resistant petrol-teal woven polyester fabric that resists pilling (30,000+ Martindale rubs).',
      'Includes matching solid white-oak rectangular coffee table, free white-glove doorstep assembly, and deep-steam sanitization.',
    ],
    technicalSpecs: [
      { label: 'Frame Structure', value: 'Kiln-Dried Solid Pinewood · Reinforced Corner Blocks' },
      { label: 'Upholstery Material', value: '340 GSM Petrol Teal Woven Polyester (Stain-Resistant Finish)' },
      { label: 'Seat Cushioning', value: '40D High-Resilience PU Foam + Zig-Zag Anti-Sag Webbing' },
      { label: 'Legs & Included Table', value: 'Solid White Oak Tapered Legs + Matching Solid Oak Coffee Table' },
      { label: 'Dimensions', value: '88" W × 60" D × 32" H · Reversible Chaise Lounger' },
      { label: 'Load Capacity', value: '3-Seater + Chaise (Tested up to 420 kg Static Load)' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Deep Steam-Sanitized' },
    ],
    whatsIncluded: [
      'Nordic Teal 3-Seater L-Shape Sectional Sofa with Reversible Chaise',
      'Matching Solid Oak Rectangular Coffee Table',
      'Free White-Glove Doorstep Assembly & Packaging Removal',
      'Mojo Secured Upholstery, Spill & Relocation Cover',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Kiln-dried solid pinewood frame (moisture <12%) with mortise corner bracing for squeak-free structural rigidity.',
      upholsteryMaterial: '340 GSM tightly woven petrol-teal polyester fabric treated with hydrophobic stain-guard finish (30,000+ Martindale rub rating).',
      cushioningAndSupport: 'High-density 40D virgin PU foam seat core layered over elastic webbing & sinuous steel springs to resist sagging.',
      finishAndTreatment: 'Chemically treated anti-termite & anti-borer wood core; natural matte lacquer finish on solid oak legs & coffee table.',
      loadAndCare: 'Supports up to 420 kg evenly distributed; vacuum weekly with soft brush — annual Mojo Secured steam refresh included.',
    },
  },
  prod_casper_3seater_fabric_sofa: {
    featureHighlights: [
      'Independent pocket-spring seat core wrapped in high-density foam delivers cloud-like bounce with zero middle dip.',
      'Breathable 320 GSM textured pebble-grey polyester weave stays cool and comfortable in humid Indian summers.',
      'Seasoned solid neem wood frame offers natural termite resistance and long-term joinery stability.',
      'Deep 22-inch lounging seat with zippered removable backrest covers + 2 complimentary mustard-ochre throw pillows.',
      'Elevated tapered beech-wood legs simplify floor sweeping and robot vacuuming underneath.',
    ],
    technicalSpecs: [
      { label: 'Frame Structure', value: 'Seasoned Solid Neem Wood Frame (Naturally Termite-Resistant)' },
      { label: 'Upholstery Material', value: '320 GSM Textured Pebble-Grey Breathable Polyester Fabric' },
      { label: 'Seat Cushioning', value: 'Anti-Sag Individual Pocket Springs + 36D High-Resilience Foam' },
      { label: 'Legs & Under-Clearance', value: 'Solid Tapered Beech Wood Legs · 6" Floor Clearance' },
      { label: 'Dimensions', value: '78" W × 33" D × 31" H · 22" Deep Lounge Seat' },
      { label: 'Capacity & Load', value: '3-Seater Sofa · Tested Up to 320 kg Load' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Deep Steam-Sanitized' },
    ],
    whatsIncluded: [
      'Casper 3-Seater Pebble-Grey Pocket-Spring Fabric Sofa',
      '2 Complimentary Mustard-Ochre Accent Throw Pillows',
      'Free Doorstep Assembly & Placement within 48 Hours',
      'Mojo Secured Stain, Seam & Free Relocation Cover',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Kiln-seasoned solid neem hardwood chassis engineered for natural pest resistance and zero frame creaking.',
      upholsteryMaterial: '320 GSM breathable cross-weave polyester in pebble grey with zippered removable backrest covers for easy upkeep.',
      cushioningAndSupport: 'Tempered pocket-coil springs encased in 36D virgin foam distribute weight independently across all 3 seats.',
      finishAndTreatment: 'Smooth satin-sealed European beech wood legs with anti-scratch felt floor glides; deep steam-sanitized fabric.',
      loadAndCare: 'Rated to 320 kg static load; spot-clean spills with mild damp cloth — Mojo Secured covers minor stains & wear.',
    },
  },
  prod_milan_2seater_leatherette_sofa: {
    featureHighlights: [
      'Supple, heavy-gauge Espresso Brown PU leatherette wipes spotless in seconds — ideal for coffee, kids, and pet-friendly homes.',
      'Reinforced seasoned Sal wood inner frame paired with a matte powder-coated tubular steel base resists flex and rust.',
      'Plush pillow-top bolster armrests and double-stitched seams deliver boardroom-to-living-room sophistication.',
      'Compact 62-inch width fits studio apartments, reading nooks, and founder home offices effortlessly.',
      'Elevated 6-inch metal leg clearance lets robot vacuums and mops glide cleanly underneath.',
    ],
    technicalSpecs: [
      { label: 'Frame Structure', value: 'Seasoned Sal Hardwood Frame + Powder-Coated Steel Base' },
      { label: 'Upholstery Material', value: '1.2 mm Hydrolysis-Resistant Espresso Brown PU Leatherette' },
      { label: 'Seat Cushioning', value: '38D Multi-Density Foam + Sinuous Steel Spring Suspension' },
      { label: 'Armrests & Stitching', value: 'Padded Pillow-Top Bolster Arms · Reinforced Double Stitching' },
      { label: 'Dimensions', value: '62" W × 34" D × 33" H · 6" Elevated Leg Clearance' },
      { label: 'Capacity & Load', value: '2-Seater Loveseat · Tested Up to 240 kg Load' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Sanitized & Conditioned' },
    ],
    whatsIncluded: [
      'Milan 2-Seater Espresso Brown Leatherette Loveseat',
      'Floor-Safe Protective Rubberized Leg Caps',
      'Free Doorstep Assembly & Placement',
      'Mojo Secured Spill, Tear & Maintenance Protection',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Dense seasoned Indian Sal wood frame anchored to a matte black powder-coated steel perimeter sled base.',
      upholsteryMaterial: '1.2 mm peel-resistant, spill-proof automotive-grade PU leatherette with soft pebble grain texture.',
      cushioningAndSupport: 'Layered 38D medium-firm PU foam over no-sag steel springs with soft polyfill bolster armrests.',
      finishAndTreatment: 'Anti-rust matte steel coating + conditioning antimicrobial leatherette wipe-down prior to delivery.',
      loadAndCare: 'Supports up to 240 kg; wipe clean with dry/damp microfiber cloth — keep away from direct harsh sunlight.',
    },
  },
  prod_lazlounge_recliner_sofa: {
    featureHighlights: [
      'Dual independent 3-stage push-lever recliners smoothly extend footrests and tilt backrest up to 150° for cinema lounging.',
      'Built-in flip-top center armrest console holds remotes, snacks, and chargers plus 2 brushed stainless steel cupholders.',
      'Velvety 360 GSM microfiber suede breathes better than faux leather and stays cozy across air-conditioned movie nights.',
      'Heavy-duty cold-rolled steel Leggett-style recliner mechanism rated for 25,000+ smooth open/close cycles.',
      'High-loft virgin polyfill headrest and dual-tier lumbar cushioning cradle neck and lower back effortlessly.',
    ],
    technicalSpecs: [
      { label: 'Recline Mechanism', value: 'Heavy-Duty Cold-Rolled Steel · 150° 3-Stage Manual Latch' },
      { label: 'Frame Structure', value: 'Kiln-Dried Solid Pine + Reinforced Plywood Recliner Box' },
      { label: 'Upholstery Material', value: '360 GSM Breathable Soft-Touch Microfiber Suede Fabric' },
      { label: 'Cushioning', value: '38D High-Density Seat Foam + Virgin Polyfill Lumbar/Headrest' },
      { label: 'Console Features', value: 'Flip-Top Storage Console + 2× Stainless Steel Cupholders' },
      { label: 'Dimensions & Load', value: '74" W × 38" D × 40" H · 130 kg Per Seat (260 kg Total)' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Mechanism Lubricated & Sanitized' },
    ],
    whatsIncluded: [
      'La-Z-Lounge 2-Seater Dual Recliner Sofa with Center Console',
      '2 Integrated Stainless Steel Cupholders',
      'Free Doorstep Assembly & Mechanism Balance Calibration',
      'Mojo Secured Mechanism Servicing & Upholstery Cover',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Kiln-dried solid pinewood frame paired with heavy-gauge powder-coated steel dual-recline linkage.',
      upholsteryMaterial: '360 GSM breathable brushed microfiber suede that feels velvety warm while resisting everyday scuffs.',
      cushioningAndSupport: 'Pocket-sprung 38D seat deck combined with plush virgin siliconized polyfill backrest and padded footrest.',
      finishAndTreatment: 'Anti-termite seasoned wood, lubricated silent steel levers, and deep steam-extraction suede sanitization.',
      loadAndCare: 'Rated 130 kg per recliner seat; free Mojo Secured mechanism tuning & servicing throughout your rental.',
    },
  },
  prod_solimo_sofa_cum_bed: {
    featureHighlights: [
      'Transforms smoothly from a 3-seater living room sofa into a flat 76" × 60" queen sleeper bed in under 10 seconds.',
      'Floor-friendly rubberized caster roll-out steel trundle deck glides effortlessly without scratching tile or wood floors.',
      'Firm orthopaedic 40D foam mattress deck provides genuine overnight spine support for visiting family and friends.',
      'Tailored slate-blue melange upholstery hides everyday dust and comes with 2 matching light-grey square throw cushions.',
      'Space-saving hero for 1BHK apartments, studio flats, and multi-purpose guest/study rooms.',
    ],
    technicalSpecs: [
      { label: 'Frame & Trundle', value: 'Solid Kiln-Dried Timber Frame + Heavy Steel Pull-Out Trundle' },
      { label: 'Upholstery Material', value: '330 GSM Tufted Slate-Blue Melange Woven Polyester' },
      { label: 'Mattress / Cushioning', value: 'Firm Orthopaedic 40D High-Density Foam Sleeping Deck' },
      { label: 'Conversion Time', value: '<10 Seconds Smooth Caster Roll-Out (Zero Heavy Lifting)' },
      { label: 'Dimensions', value: 'Sofa: 76" W × 34" D · Open Bed: 76" × 60" Queen Sleeper' },
      { label: 'Capacity & Load', value: '3-Seater Sofa / 2-Adult Sleeper (Up to 300 kg Load)' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Deep Steam-Sanitized' },
    ],
    whatsIncluded: [
      'Solimo 3-Seater Convertible Sofa-Cum-Bed (Slate Blue)',
      '2 Matching Light-Grey Square Throw Cushions',
      'Free Doorstep Installation & Roll-Out Track Testing',
      'Mojo Secured Mechanism, Fabric & Free Relocation Cover',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Solid kiln-dried timber perimeter reinforced with an epoxy-coated steel pull-out trundle track and quiet casters.',
      upholsteryMaterial: '330 GSM tufted slate-blue melange polyester weave with abrasion-resistant stitching for sofa-to-bed friction.',
      cushioningAndSupport: 'Firm orthopaedic 40D PU foam core engineered to hold flat lumbar alignment both seated and sleeping.',
      finishAndTreatment: 'Anti-termite timber seasoning, rust-proof trundle coating, and industrial steam-extracted fabric hygiene.',
      loadAndCare: 'Supports 300 kg evenly distributed; vacuum fabric and check caster glide — free upkeep included under Mojo Secured.',
    },
  },
  prod_royal_sheesham_wood_sofa: {
    featureHighlights: [
      'Handcrafted from 100% solid Indian Sheesham (Dalbergia sissoo) rosewood showing rich, one-of-a-kind natural wood grain.',
      'Reinforced mortise-and-tenon joinery ensures rock-solid, wobble-free heritage craftsmanship built to last decades.',
      'Thick 38D high-density seat and backrest cushions wrapped in removable, machine-washable cream-ivory cotton-linen covers.',
      'Slatted side armrests add airy traditional-modern elegance that pairs seamlessly with Indian living room decor.',
      'Termite-treated kiln-dried timber finished in warm matte teak polish with periodic wood care included free.',
    ],
    technicalSpecs: [
      { label: 'Wood Material', value: '100% Solid Seasoned Sheesham Hardwood (Indian Rosewood)' },
      { label: 'Polish & Finish', value: 'Hand-Rubbed Warm Matte Teak Lacquer · Natural Grain' },
      { label: 'Upholstery & Cushions', value: '38D High-Density Foam · Washable Cotton-Linen Ivory Covers' },
      { label: 'Joinery', value: 'Traditional Reinforced Mortise-and-Tenon Wood Joinery' },
      { label: 'Dimensions', value: '75" W × 31" D × 32" H' },
      { label: 'Capacity & Load', value: '3-Seater Solid Wood Sofa (Tested Up to 380 kg)' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Fresh Polish & Sanitized Covers' },
    ],
    whatsIncluded: [
      'Royal 100% Solid Sheesham Wood 3-Seater Sofa Frame',
      'Set of 38D Seat & Backrest Cushions with Zippered Linen Covers',
      'Free Doorstep Assembly & Floor-Safe Felt Glides',
      'Mojo Secured Wood Polish Upkeep & Free Relocation',
    ],
    furnitureMaterialCraft: {
      frameStructure: '100% solid kiln-dried Sheesham hardwood (zero MDF, zero particleboard) joined via interlocking mortise-and-tenon joints.',
      upholsteryMaterial: 'Breathable 300 GSM natural cream-ivory cotton-linen blend zippered cushion covers that unzip for effortless washing.',
      cushioningAndSupport: 'Resilient 38D high-density foam blocks over solid wooden slats deliver firm, posture-friendly seating.',
      finishAndTreatment: 'Vacuum-impregnated anti-termite seasoning topped with scratch-resistant matte teak polyurethane wood sealer.',
      loadAndCare: 'Supports up to 380 kg; dust with a dry cotton cloth — periodic Mojo Secured wood-polish refresh included free.',
    },
  },

  // ============================================================================
  // 5. FURNITURE — CHAIRS (6 SKUs) WITH RESEARCHED MATERIAL & ERGONOMIC SPECS
  // ============================================================================
  prod_greensoul_ergonomic_chair: {
    featureHighlights: [
      'High-tension breathable Korean elastomeric mesh backrest keeps your spine cool during 10-hour WFH coding or design marathons.',
      'Multi-lock synchro-tilt mechanism reclines smoothly up to 135° with under-seat tension adjustment and height-adjustable lumbar pad.',
      '3D soft-PU armrests adjust in height, depth, and pivot angle to eliminate wrist and shoulder strain at your desk.',
      'Heavy-duty BIFMA-certified Class-4 hydraulic gas lift + die-cast polished aluminum 5-star base rated up to 125 kg.',
      'Whisper-quiet 60 mm PU casters glide smoothly without leaving streaks on wooden, vitrified, or marble floors.',
    ],
    technicalSpecs: [
      { label: 'Backrest & Upholstery', value: 'High-Tension Korean Breathable Mesh · Molded 50D Foam Seat' },
      { label: 'Frame & Base', value: 'Reinforced Glass-Filled Nylon Spine · Die-Cast Aluminum Base' },
      { label: 'Ergonomics & Recline', value: '90°–135° Multi-Lock Synchro-Tilt · Adjustable Lumbar & Headrest' },
      { label: 'Armrests & Gas Lift', value: '3D Adjustable PU Armrests · BIFMA Class-4 Hydraulic Cylinder' },
      { label: 'Dimensions', value: '26" W × 25" D × 46–50" H · 60 mm Floor-Safe PU Casters' },
      { label: 'Load Rating', value: 'Tested Up to 125 kg Dynamic Work Load' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Steam-Sanitized & Load Tested' },
    ],
    whatsIncluded: [
      'Green Soul Monster High-Back Ergonomic Mesh Chair (Pre-Assembled)',
      'Adjustable Headrest & Dynamic Lumbar Support Pad',
      '5 Floor-Safe Silent PU Dual-Wheel Casters',
      'Mojo Secured Hydraulic, Caster & Armrest Free Servicing',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Glass-filled nylon S-curve spine anchored to a single-piece die-cast polished aluminum 5-star wheelbase.',
      upholsteryMaterial: 'Breathable Korean elastomeric mesh back paired with abrasion-resistant charcoal fabric over a waterfall seat.',
      cushioningAndSupport: '50D cold-cured molded polyurethane foam seat pan retains shape without flattening across multi-year use.',
      finishAndTreatment: 'BIFMA-certified Class-4 nitrogen gas lift, corrosion-resistant aluminum base, and deep-steam fabric sanitization.',
      loadAndCare: 'Rated to 125 kg; free hydraulic cylinder, armrest, or wheel servicing included under Mojo Secured.',
    },
  },
  prod_wakefit_wfh_study_chair: {
    featureHighlights: [
      'Contoured S-curve mid-back lumbar spine follows natural posture to eliminate lower-back slouching during study or remote work.',
      'Crisp Scandinavian white glass-filled nylon frame paired with cool grey ventilated mesh brightens minimalist study setups.',
      'High-density molded charcoal fabric seat cushion with waterfall front edge reduces pressure behind the knees.',
      'Compact 24-inch footprint slides smoothly beneath standard 4-foot study desks when not in use.',
      'Delivered pre-assembled, steam-sanitized, and backed by BIFMA-certified Class-3/4 smooth height adjustment.',
    ],
    technicalSpecs: [
      { label: 'Frame & Base', value: 'Sculpted White Glass-Filled Nylon Frame · Heavy Nylon 5-Star Base' },
      { label: 'Backrest & Seat', value: 'Ventilated Grey Mesh Back · High-Density Charcoal Foam Seat' },
      { label: 'Mechanism & Gas Lift', value: 'Synchro-Tilt Lock + Tension Knob · BIFMA Certified Gas Lift' },
      { label: 'Dimensions', value: '24" W × 23" D × 37–41" H (Tucks Under 4ft Desks)' },
      { label: 'Load Capacity', value: 'Max Load 110 kg · Smooth 360° Swivel Casters' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Pre-Assembled & Sanitized' },
    ],
    whatsIncluded: [
      'Wakefit Albus Ergonomic WFH Study Chair (Pre-Assembled)',
      'Integrated Lumbar Spine Frame & Fixed Ergonomic Armrests',
      'Mojo Secured Free Hydraulic & Caster Servicing',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Injection-molded glass-filled polymer spine and 5-star wheelbase engineered for lightweight rigidity.',
      upholsteryMaterial: 'Breathable cooling polyester mesh backrest with tightly woven charcoal seat fabric.',
      cushioningAndSupport: '45D high-density molded foam cushion with contoured thigh relief edge for 8-hour comfort.',
      finishAndTreatment: 'Matte UV-stabilized white polymer resists yellowing; deep steam-extracted seat sanitization before dispatch.',
      loadAndCare: 'Supports up to 110 kg; wipe polymer with damp cloth and enjoy free Mojo Secured part servicing.',
    },
  },
  prod_velvet_emerald_accent_chair: {
    featureHighlights: [
      'Boutique emerald-green vertical channel-tufted scallop backrest turns any corner into an interior-designer focal point.',
      'Sumptuous 380 GSM soft-touch velvet upholstery feels silky, lush, and color-rich under both daylight and warm lamps.',
      'Curved kiln-dried bent-hardwood shell cradles your back and arms for cozy evening reading or lounge conversations.',
      'Slender tapered brushed-brass electroplated steel legs come fitted with anti-scratch adjustable leveling glides.',
      'Arrives hygienically steam-refreshed and wrapped dust-free — instant luxury upgrade without a ₹25,000 upfront spend.',
    ],
    technicalSpecs: [
      { label: 'Shell & Frame', value: 'Curved Kiln-Dried Hardwood Plywood Shell · Steel Leg Brackets' },
      { label: 'Upholstery Material', value: '380 GSM Luxury Soft-Touch Emerald Velvet (Channel-Tufted)' },
      { label: 'Seat Cushioning', value: '38D High-Density Resilient Foam · 21" Deep Seat Pan' },
      { label: 'Legs & Floor Care', value: 'Electroplated Brushed Brass Steel Legs · Anti-Scratch Glides' },
      { label: 'Dimensions & Load', value: '30" W × 29" D × 32" H · Max Load 120 kg' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Velvet-Safe Steam Sanitized' },
    ],
    whatsIncluded: [
      'Nordic Emerald Channel-Tufted Velvet Accent Lounge Chair',
      '4 Brushed Brass Tapered Legs with Protective Floor Glides',
      'Free Doorstep Assembly & Placement',
      'Mojo Secured Upholstery & Scuff Protection',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Steam-bent multi-layer hardwood shell bolted to reinforced triangular steel leg mounting plates.',
      upholsteryMaterial: '380 GSM short-pile emerald velvet with double-stitched vertical channel fluting for plush drape.',
      cushioningAndSupport: '38D high-resilience seat foam with wrap-around padded wing arms for snug lounge posture.',
      finishAndTreatment: 'Tarnish-resistant PVD brushed brass leg finish + delicate steam velvet grooming prior to dispatch.',
      loadAndCare: 'Supports up to 120 kg; brush gently with a soft velvet brush — Mojo Secured covers everyday scuffs & stains.',
    },
  },
  prod_sheesham_dining_chair_set: {
    featureHighlights: [
      'Includes a matched pair (Set of 2) of handcrafted solid Sheesham wood dining chairs at one single affordable monthly rent.',
      'Gently curved vertical backrest slats support upright, relaxed dining posture through long family dinners.',
      'Reinforced mortise-and-tenon hardwood joinery with under-seat corner stretchers guarantees zero wobble.',
      'Cushioned oatmeal-beige woven linen seat pads add warmth and comfort while pairing easily with any wood dining table.',
      'Warm honey-oak satin finish highlights authentic Sheesham wood grain and includes free Mojo Secured wood upkeep.',
    ],
    technicalSpecs: [
      { label: 'Wood Material', value: '100% Solid Seasoned Sheesham Hardwood (Indian Rosewood)' },
      { label: 'Finish & Polish', value: 'Honey-Oak Satin Polyurethane Polish · Anti-Termite Treated' },
      { label: 'Seat Upholstery', value: '280 GSM Woven Oatmeal Linen Fabric over 35D Firm Foam' },
      { label: 'Joinery', value: 'Mortise-and-Tenon Hardwood Joints + Cross-Rail Bracing' },
      { label: 'Dimensions (Each)', value: '18" W × 19" D × 37" H · Seat Height 18"' },
      { label: 'Quantity & Load', value: 'Set of 2 Matching Dining Chairs · 120 kg Each' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Polished & Seat-Sanitized' },
    ],
    whatsIncluded: [
      '2× Solid Sheesham Wood Honey-Oak Dining Chairs',
      'Pre-Fitted Cushioned Oatmeal Linen Seats & Felt Floor Pads',
      'Free Doorstep Delivery & Placement',
      'Mojo Secured Wood Care & Free Relocation',
    ],
    furnitureMaterialCraft: {
      frameStructure: '100% solid kiln-dried Sheesham wood legs, curved side stiles, and ergonomic slatted backrest.',
      upholsteryMaterial: '280 GSM breathable woven oatmeal-beige linen-blend fabric tailored cleanly around padded seat decks.',
      cushioningAndSupport: '35D supportive firm dining foam retains height without bottoming out across daily mealtime use.',
      finishAndTreatment: 'Anti-borer chemical seasoning sealed under a spill-tolerant honey-oak satin lacquer coat.',
      loadAndCare: '120 kg capacity per chair; wipe wood with dry microfiber cloth and protect cushions with Mojo Secured cover.',
    },
  },
  prod_featherlite_executive_chair: {
    featureHighlights: [
      'Boardroom-grade cognac-tan ribbed PU leatherette with double-padded horizontal bolsters elevates any founder cabin or home office.',
      'Integrated high-back headrest and contoured lumbar curve support executive posture through marathon strategy calls.',
      'Polished chrome steel loop armrests wrapped with matching stitched leatherette sleeves keep forearms comfortably cushioned.',
      'Heavy-duty 135 kg rated executive chrome 5-star swivel base with smooth rocking tilt-lock and BIFMA hydraulic height lift.',
      'Sanitized, conditioned leatherette finish wipes clean effortlessly and arrives pre-assembled within 48 hours.',
    ],
    technicalSpecs: [
      { label: 'Upholstery Material', value: 'Premium Cognac-Tan Quilted PU Leatherette (Wipe-Clean)' },
      { label: 'Frame & Base', value: 'Heavy-Gauge Polished Chrome Steel Frame & 5-Star Swivel Base' },
      { label: 'Cushioning', value: 'Double-Padded Horizontal Rib 45D High-Density Foam' },
      { label: 'Controls & Lift', value: '360° Swivel · Center-Tilt Lock + Tension · Class-4 Hydraulic' },
      { label: 'Armrests', value: 'Chrome Loop Armrests with Padded Stitched Leatherette Sleeves' },
      { label: 'Dimensions & Load', value: '27" W × 26" D × 45–49" H · Heavy-Duty Max Load 135 kg' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Conditioned & Load Tested' },
    ],
    whatsIncluded: [
      'Featherlite Optima Cognac-Tan Executive Boss Chair',
      'Polished Chrome Swivel Base & Dual-Wheel Smooth Casters',
      'Free Doorstep Delivery & Readiness Check',
      'Mojo Secured Hydraulic, Chrome & Leatherette Wear Cover',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Internal multi-ply ergonomic shell mounted on a high-tensile chrome-plated steel frame and 5-star base.',
      upholsteryMaterial: 'Supple 1.2 mm cognac-tan PU leatherette with reinforced horizontal channel stitching that resists cracking.',
      cushioningAndSupport: '45D virgin foam seat and contoured ribbed backrest + built-in padded executive headrest pillow.',
      finishAndTreatment: 'Mirror-chrome anti-corrosion finish paired with antimicrobial leatherette conditioning prior to delivery.',
      loadAndCare: 'Heavy-duty 135 kg rating; wipe gently with soft damp cloth — free hydraulic/wheel servicing included.',
    },
  },
  prod_scandi_wingback_reading_chair: {
    featureHighlights: [
      'Classic Scandinavian high-back winged armchair complete with a matching button-tufted ottoman footrest and lumbar pillow.',
      'Deep button-tufted charcoal linen-blend upholstery creates a cozy, inviting corner for reading, coffee, or evening unwind.',
      'Angled high wingback sides cradle your head and shoulders comfortably for hours of uninterrupted relaxation.',
      'Turned solid walnut-stained tapered hardwood legs add mid-century warmth with floor-protecting anti-scratch caps.',
      'Studio refreshed with industrial steam sanitization and delivered ready for instant living room or bedroom placement.',
    ],
    technicalSpecs: [
      { label: 'Frame Structure', value: 'Kiln-Dried Solid Hardwood Inner Frame · Solid Walnut Legs' },
      { label: 'Upholstery Material', value: '340 GSM Textured Charcoal Linen-Blend Woven Fabric' },
      { label: 'Cushioning', value: '38D Plush Seat Cushion + Deep Button-Tufted Wing Backrest' },
      { label: 'Included Extras', value: 'Matching Button-Tufted Ottoman Footrest + Lumbar Pillow' },
      { label: 'Dimensions', value: 'Chair: 31" W × 33" D × 40" H · Ottoman: 22" × 17" × 16" H' },
      { label: 'Load Capacity', value: 'Armchair 130 kg + Ottoman 80 kg' },
      { label: 'Hygiene & Condition', value: 'Like New (Studio Refreshed) · Deep Steam-Sanitized' },
    ],
    whatsIncluded: [
      'Scandinavian Charcoal Tufted Wingback Reading Armchair',
      'Matching Button-Tufted Ottoman Footrest',
      'Complimentary Matching Lumbar Cushion',
      'Free Assembly + Mojo Secured Upholstery & Relocation Cover',
    ],
    furnitureMaterialCraft: {
      frameStructure: 'Kiln-dried solid hardwood chair and ottoman frames supported by solid tapered walnut-finished timber legs.',
      upholsteryMaterial: '340 GSM charcoal linen-cotton woven fabric with deep-pulled button tufting that stays taut over years.',
      cushioningAndSupport: '38D high-resilience removable seat cushion over sinuous steel springs paired with a softly sloped backrest.',
      finishAndTreatment: 'Anti-termite seasoned wood, warm matte walnut leg stain, and industrial steam fabric sanitization.',
      loadAndCare: 'Rated to 130 kg (chair) / 80 kg (ottoman); brush dust weekly — Mojo Secured covers everyday spills & wear.',
    },
  },

  // ============================================================================
  // 6. APPLIANCES — AIR CONDITIONERS (4 SKUs — ALL BRAND NEW!)
  // ============================================================================
  prod_voltas_2ton_split_ac: {
    featureHighlights: [
      'Delivered Brand New (zero prior usage) — high-capacity 2.0 Ton cooling built for large Indian bedrooms and halls (180–240 sq.ft).',
      '4-in-1 Convertible Inverter lets you step cooling capacity between 1.0T, 1.3T, 1.6T, and 2.0T on demand to slash electricity bills.',
      '100% inner-grooved copper condenser + Anti-Corrosive Blue Fin ensures rapid heat exchange even in 52°C peak summer heat.',
      'Stabilizer-free operation (110V–285V) with eco-friendly R32 refrigerant and anti-dust antimicrobial air filtration.',
      'Backed by Mojo Secured: certified technician installation within 48 hours, free seasonal jet-pump servicing, and free relocation.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Cooling Capacity', value: '2.0 Ton (Ideal for Large Rooms 180–240 sq.ft)' },
      { label: 'Energy Rating', value: '3 Star BEE (ISEER 3.85) · 4-in-1 Convertible Inverter' },
      { label: 'Condenser & Gas', value: '100% Inner-Grooved Copper · Anti-Corrosive Blue Fin · R32' },
      { label: 'Ambient & Voltage', value: 'High-Ambient 52°C Cooling · Stabilizer-Free (110V–285V)' },
      { label: 'Dimensions', value: 'Indoor: 99 × 31.5 × 22 cm · Outdoor: 84 × 54 × 30 cm' },
      { label: 'Included Services', value: 'Certified Installation · Free Seasonal Servicing & Relocation' },
    ],
    whatsIncluded: [
      'Brand-New Voltas 2 Ton Convertible Inverter Indoor & Outdoor Units',
      'Original Wireless LCD Remote Control with Fresh Batteries',
      'Standard 3m Copper Interconnecting Pipe & Wall Mounting Plate',
      'Mojo Secured Free Seasonal Jet-Wash Servicing & Compressor Cover',
    ],
  },
  prod_lg_1_5ton_dual_inverter_ac: {
    featureHighlights: [
      'Delivered Brand New — top-rated 5 Star BEE (ISEER 5.20) LG Dual Inverter AC cuts summer power consumption dramatically.',
      'AI Convertible 6-in-1 + Viraat Mode scales output from 40% energy-saver mode up to 110% super-chill capacity during heatwaves.',
      'Dual Rotary Inverter Compressor runs at a whisper-quiet 26 dB so light sleepers enjoy peaceful, vibration-free nights.',
      '100% copper tubes shielded with Ocean Black Fin protection plus Anti-Virus HD Filter and interior Auto-Clean coil drying.',
      'Includes certified doorstep installation within 48h, wireless backlit remote, and free Mojo Secured preventive maintenance.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Cooling Capacity', value: '1.5 Ton (Rooms 120–170 sq.ft) · Viraat 110% Boost Mode' },
      { label: 'Energy Rating', value: '5 Star BEE (ISEER 5.20) · AI Convertible 6-in-1 Dual Inverter' },
      { label: 'Coil & Filtration', value: '100% Copper + Ocean Black Fin · Anti-Virus HD Filter' },
      { label: 'Noise & Operation', value: 'Whisper-Quiet 26 dB · Auto-Clean · Stabilizer-Free (120V–290V)' },
      { label: 'Dimensions', value: 'Indoor: 99.8 × 34.5 × 21 cm · Outdoor: 77 × 54.5 × 28.8 cm' },
      { label: 'Included Services', value: '48h Technician Installation · Free Servicing & Relocation' },
    ],
    whatsIncluded: [
      'Brand-New LG 1.5 Ton 5 Star AI Dual Inverter Indoor & Outdoor Units',
      'Original LG Backlit Remote Control with Batteries',
      'Standard 3m Copper Kit & Mounting Brackets',
      'Mojo Secured Free Seasonal Servicing & Compressor Cover',
    ],
  },
  prod_daikin_1_5ton_split_ac: {
    featureHighlights: [
      'Delivered Brand New — Japanese-engineered Daikin patented Swing Compressor delivers unmatched cooling reliability and efficiency.',
      'Radiant 3D Coanda Airflow directs chilled air along the ceiling first so the entire room cools evenly without harsh cold blasts.',
      'One-touch Dew Clean technology automatically flushes indoor evaporator coil dust for fresh, odor-free airflow year-round.',
      'Built-in PM 2.5 air filter traps fine urban dust and allergens while Triple Display LED shows real-time room temp & power draw.',
      'Includes certified 48h installation, free seasonal jet-wash servicing, and zero repair bills under Mojo Secured.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Cooling Capacity', value: '1.5 Ton (Rooms 110–160 sq.ft) · 52°C Ambient Rated' },
      { label: 'Energy & Compressor', value: '3 Star BEE (ISEER 4.00) · Patented Daikin Swing Compressor' },
      { label: 'Airflow & Hygiene', value: '3D Coanda Airflow · One-Touch Dew Clean · PM 2.5 Filter' },
      { label: 'Condenser & Display', value: '100% Copper Condenser · Triple LED Display · R32 Gas' },
      { label: 'Dimensions', value: 'Indoor: 88.5 × 29.8 × 22.9 cm · Outdoor: 84.5 × 59.5 × 30 cm' },
      { label: 'Included Services', value: '48h Technician Setup · Free Gas Check, Servicing & Relocation' },
    ],
    whatsIncluded: [
      'Brand-New Daikin 1.5 Ton Inverter Split AC (Indoor & Outdoor)',
      'Original Daikin Wireless Remote with Batteries',
      'Standard 3m Copper Pipe Kit & Mounting Hardware',
      'Mojo Secured Free Maintenance & Free Home Relocation',
    ],
  },
  prod_bluestar_1_5ton_window_ac: {
    featureHighlights: [
      'Delivered Brand New — renter-friendly 1.5 Ton Inverter Window AC fits standard Indian window slots with zero concrete wall drilling.',
      'Inverter Rotary Compressor delivers steady cooling while using significantly less power than conventional fixed-speed window ACs.',
      'Turbo Cool mode drops room temperature rapidly during 48°C afternoons, paired with Comfort Sleep automatic night temperature curves.',
      '100% copper condenser with hydrophilic blue fins resists coastal humidity, corrosion, and rainwater rust.',
      'Rapid plug-and-chill doorstep installation within 48 hours plus free seasonal servicing and relocation.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Cooling Capacity', value: '1.5 Ton Window AC (Rooms 110–150 sq.ft)' },
      { label: 'Energy & Compressor', value: '3 Star BEE · Variable-Speed Inverter Rotary Compressor' },
      { label: 'Modes & Comfort', value: 'Turbo Cool · Dry Humidity Control · Comfort Sleep · Auto-Restart' },
      { label: 'Coil Build', value: '100% Copper Condenser · Hydrophilic Anti-Corrosive Blue Fins' },
      { label: 'Dimensions', value: '66 × 43 × 70.5 cm (Fits Standard Window AC Frame)' },
      { label: 'Installation Benefit', value: 'Zero Masonry Wall Drilling · Rapid Plug-and-Chill Setup' },
    ],
    whatsIncluded: [
      'Brand-New Blue Star 1.5 Ton 3 Star Inverter Window AC',
      'Original LCD Remote Control with Batteries',
      'Foam Window Sealing Strips & Drainage Pipe',
      'Mojo Secured Free Seasonal Servicing & Compressor Cover',
    ],
  },

  // ============================================================================
  // 7. APPLIANCES — SMART TVs (5 SKUs — ALL BRAND NEW!)
  // ============================================================================
  prod_samsung_43_4k_tv: {
    featureHighlights: [
      'Delivered Brand New — razor-sharp 43-inch 4K Ultra HD (3840×2160) panel powered by Samsung Crystal Processor 4K upscaling.',
      'PurColor + HDR10+ delivers lifelike cricket, cinema, and OTT contrast inside a sleek 3-side bezel-less matte frame.',
      'Smooth Tizen Smart OS comes ready with Netflix, Prime Video, JioHotstar, YouTube, Apple AirPlay 2, and Samsung TV Plus.',
      '20W Dolby Digital Plus speakers with Q-Symphony + 3 HDMI ports, USB, Dual-Band Wi-Fi, and Bluetooth 5.2 audio.',
      'Includes voice-enabled smart remote, complimentary wall-mount or tabletop installation within 48h, and Mojo Secured cover.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Zero Screen Hours)' },
      { label: 'Display & Resolution', value: '43" Crystal 4K UHD (3840×2160) · HDR10+ · Motion Xcelerator' },
      { label: 'Smart Platform', value: 'Samsung Tizen OS · Voice Remote · AirPlay 2 & Tap View' },
      { label: 'Audio Output', value: '20W 2-Channel Speakers · Dolby Digital Plus · Q-Symphony' },
      { label: 'Connectivity', value: '3× HDMI (eARC) · 1× USB · Dual-Band Wi-Fi · Bluetooth 5.2' },
      { label: 'Dimensions & Build', value: '96.3 × 55.8 × 5.9 cm · 3-Side Bezel-Less Matte Chassis' },
      { label: 'Installation', value: 'Free Wall-Mount Bracket or Table-Stand Setup in 48 Hours' },
    ],
    whatsIncluded: [
      'Brand-New Samsung 43" Crystal 4K UHD Smart LED TV',
      'Original Samsung Voice-Enabled Smart Remote & Batteries',
      'Complimentary Wall-Mount Kit + Tabletop Stand Legs',
      'Mojo Secured Panel, Power-Board & Free Relocation Cover',
    ],
  },
  prod_lg_32_hd_smart_tv: {
    featureHighlights: [
      'Delivered Brand New — crisp 32-inch LG WebOS Smart TV tailored for bedrooms, compact living rooms, and studio flats.',
      'α5 AI Processor with Active HDR & Dynamic Color Enhancer sharpens cable broadcasts, cricket streams, and OTT shows.',
      'Wide-viewing-angle low-glare panel keeps colors vibrant even when watching from the side of the room.',
      'Ultra-efficient 45W typical power draw with Bluetooth Surround Ready wireless speaker pairing and quick-launch OTT keys.',
      'Includes free wall or table installation within 48 hours and zero repair bills with Mojo Secured protection.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Display & Processor', value: '32" HD Ready (1366×768) · α5 AI Processor · Active HDR' },
      { label: 'Smart Platform', value: 'LG WebOS · Netflix, Prime, JioHotstar, YouTube, Apple TV' },
      { label: 'Audio Output', value: '10W AI Sound (Virtual 5.1 Up-Mix) · Bluetooth Surround Ready' },
      { label: 'Connectivity & Power', value: '2× HDMI · 1× USB · Wi-Fi · Bluetooth 5.0 · 45W Low Draw' },
      { label: 'Dimensions', value: '73.6 × 43.7 × 8.2 cm · Slim Matte Black Frame' },
      { label: 'Installation', value: 'Free Wall-Mount or Tabletop Installation within 48 Hours' },
    ],
    whatsIncluded: [
      'Brand-New LG 32" HD Ready WebOS Smart LED TV',
      'Original LG Smart Remote with Fresh Batteries',
      'Wall-Mount Bracket + Dual V-Stand Legs',
      'Mojo Secured Protection & Free Home Relocation',
    ],
  },
  prod_xiaomi_43_smart_tv: {
    featureHighlights: [
      'Delivered Brand New — cinema-grade 43-inch 4K Dolby Vision display with 94% DCI-P3 wide color inside an anodized metal bezel.',
      'Punchy 30W Dolby Audio + DTS:X + DTS Virtual:X dual speakers fill living rooms without needing an external soundbar.',
      'Official Google TV + PatchWall brings 10,000+ Play Store apps, built-in Chromecast, Kids Mode, and Google Assistant voice search.',
      'Auto Low Latency Mode (ALLM) pairs seamlessly with PlayStation 5 rentals for smooth, lag-free living room gaming.',
      'Free wall or stand setup within 48 hours and full Mojo Secured hardware protection included.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Display & HDR', value: '43" 4K UHD (3840×2160) · Dolby Vision · HDR10 · Reality Flow' },
      { label: 'Audio System', value: '30W Powerful Stereo · Dolby Audio · DTS:X · DTS Virtual:X' },
      { label: 'Smart Platform', value: 'Google TV + PatchWall · Built-in Chromecast · Voice Remote' },
      { label: 'Connectivity', value: '3× HDMI 2.1 (ALLM/eARC) · 2× USB · Dual-Band Wi-Fi · BT 5.0' },
      { label: 'Dimensions & Build', value: '95.7 × 56.2 × 7.9 cm · Anodized Aluminum Bezel-Less Frame' },
      { label: 'Installation', value: 'Free Wall-Mount or Table-Stand Setup in 48 Hours' },
    ],
    whatsIncluded: [
      'Brand-New Xiaomi 43" X Series 4K Smart Google TV',
      'Bluetooth 360° Voice Remote with Quick-Mute & OTT Buttons',
      'Wall-Mount Kit & Tabletop Stand',
      'Mojo Secured Protection & Free Relocation',
    ],
  },
  prod_sony_bravia_50_4k_tv: {
    featureHighlights: [
      'Delivered Brand New — flagship Sony Bravia 50-inch 4K UHD driven by the X1 4K HDR Processor and 4K X-Reality PRO upscaling.',
      'Open Baffle 20W Dolby Audio speakers deliver crisp cinema dialogue and warm acoustic depth across living rooms.',
      'Sony X-Protection PRO shields internal circuits against Indian monsoon humidity, dust, lightning, and power surges.',
      'Built-in Google TV, Apple AirPlay 2 / HomeKit, and exclusive Auto HDR Tone Mapping when paired with PS5 consoles.',
      'Includes free technician wall-mount leveling within 48 hours and full Mojo Secured protection.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Display & Processor', value: '50" 4K UHD · Sony X1 4K HDR Processor · Motionflow XR 100' },
      { label: 'Smart & Gaming', value: 'Google TV · AirPlay 2 / HomeKit · PS5 Auto HDR Tone Mapping' },
      { label: 'Audio Output', value: '20W Open Baffle Speakers · Dolby Audio · Clear Phase Tuning' },
      { label: 'Durability Shield', value: 'Sony X-Protection PRO (Dust, Humidity & Surge Guard)' },
      { label: 'Connectivity', value: '3× HDMI (eARC/ALLM) · 2× USB · Wi-Fi · Bluetooth · Optical' },
      { label: 'Dimensions', value: '112.7 × 66.2 × 7.7 cm · Dark Brushed Flush Metal Bezel' },
    ],
    whatsIncluded: [
      'Brand-New Sony Bravia 50" 4K Ultra HD Smart Google TV',
      'Original Sony Voice Remote Control with Batteries',
      'Free Wall-Mount Bracket & Tabletop Stand Installation',
      'Mojo Secured Protection & Free Relocation',
    ],
  },
  prod_smart_tv_55_4k: {
    featureHighlights: [
      'Delivered Brand New — theatre-scale 55-inch Crystal 4K UHD display in Samsung’s ultra-thin 2.5 cm AirSlim wall profile.',
      'HDR10+ and PurColor bring blockbuster movies, IPL matches, and 4K gaming to life with rich shadow and highlight detail.',
      'Built-in Alexa, Bixby, Apple AirPlay 2, and wireless PC-on-TV screen mirroring make both cinema and WFH presentations effortless.',
      'Adaptive Sound analyzes room acoustics and scene type in real time for crystal-clear commentary and movie dialogue.',
      'Includes wall-mount kit, professional 48-hour technician installation, and zero-cost Mojo Secured relocation.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory Fresh & 100% Tested (Unused Unit)' },
      { label: 'Display & Profile', value: '55" Crystal 4K UHD (3840×2160) · HDR10+ · 2.5 cm AirSlim' },
      { label: 'Smart Features', value: 'Tizen Smart TV · Built-in Alexa & Bixby · AirPlay 2 Mirroring' },
      { label: 'Audio Output', value: '20W Adaptive Sound · Dolby Digital Plus · Q-Symphony' },
      { label: 'Connectivity', value: '3× HDMI · 2× USB · Dual-Band Wi-Fi · Bluetooth 5.2 · LAN' },
      { label: 'Dimensions', value: '123.2 × 70.8 × 2.5 cm · AirSlim Matte Charcoal Frame' },
      { label: 'Installation', value: 'Free Wall-Mount Kit + Certified Setup within 48 Hours' },
    ],
    whatsIncluded: [
      'Brand-New Samsung 55" Crystal 4K UHD AirSlim Smart TV',
      'Original SolarCell / Voice Smart Remote',
      'Included Heavy-Duty Wall Mount Kit & Stand Legs',
      'Mojo Secured Hardware, Power-Board & Relocation Cover',
    ],
  },

  // ============================================================================
  // 8. APPLIANCES — AIR PURIFIERS (4 SKUs — ALL BRAND NEW!)
  // ============================================================================
  prod_philips_smart_air_purifier: {
    featureHighlights: [
      'Delivered Brand New with factory-sealed 3-layer NanoProtect HEPA + Activated Carbon filter (zero prior usage).',
      'AeraSense laser sensor scans indoor air 1,000 times/sec and removes 99.97% of PM2.5 smog, pollen, pet dander & viruses down to 0.003 microns.',
      'High 330 m³/h CADR purifies rooms up to 450 sq.ft in minutes while consuming just 27W (less than a ceiling fan).',
      'Whisper-quiet 20.5 dB Sleep Mode dims display lights automatically for undisturbed allergy-free sleep.',
      'Real-time 4-color AQI ring + Clean Home+ smartphone app control, backed by Mojo Secured filter health checks.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory-Sealed HEPA Filter & Unused Unit' },
      { label: 'Room Coverage & CADR', value: 'Up to 450 sq.ft · CADR 330 m³/h · 360° Intake' },
      { label: 'Filtration Efficiency', value: '99.97% Down to 0.003 µm (NanoProtect HEPA + Active Carbon)' },
      { label: 'Sensor & Smart App', value: 'AeraSense Laser PM2.5 Sensor · 4-Color Ring · Clean Home+ App' },
      { label: 'Noise & Power', value: '20.5 dB Sleep Mode · Ultra-Low 27W Power Consumption' },
      { label: 'Dimensions & Weight', value: '27.3 × 27.3 × 48.6 cm · 4.1 kg Compact Matte Shell' },
      { label: 'Included Care', value: 'Free Filter Health Checks, Motor Servicing & Relocation' },
    ],
    whatsIncluded: [
      'Brand-New Philips Smart Air Purifier Series 2000i',
      'Factory-Sealed 3-Layer NanoProtect HEPA + Carbon Filter',
      'Quick-Start App Guide & Mojo Secured Protection',
    ],
  },
  prod_dyson_pure_cool_tp10: {
    featureHighlights: [
      'Delivered Brand New — iconic 2-in-1 Dyson bladeless tower air purifier and smooth cooling fan covering large spaces up to 600 sq.ft.',
      'Whole-machine sealed to true HEPA H13 standard so captured PM2.5, NO₂, and VOC gases never leak back into your room.',
      'Air Multiplier technology with 350° smooth oscillation projects purified air evenly across bedrooms and living rooms.',
      'Child- and pet-safe bladeless design with live LCD air-quality diagnostics, Night Mode, and curved magnetized remote.',
      'Delivered factory-fresh with sealed Glass HEPA H13 + Carbon filter and full Mojo Secured motor/sensor cover.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory-Sealed Glass HEPA H13 Unit' },
      { label: 'Room Coverage', value: 'Up to 600 sq.ft · 350° Smooth Oscillation · Bladeless Fan' },
      { label: 'Filtration Standard', value: 'Whole-Machine Sealed HEPA H13 + Activated Carbon (99.95% 0.1 µm)' },
      { label: 'Live Diagnostics', value: 'Detects PM2.5, PM10, VOCs & NO₂ · Built-in Live LCD Screen' },
      { label: 'Control & Power', value: 'Magnetized Curved Remote · Night Mode · 40W Max Draw' },
      { label: 'Dimensions & Build', value: '22 × 22 × 105 cm Tower · Brushed Silver & Pearl Finish' },
      { label: 'Included Care', value: 'Free Sensor/Motor Maintenance & Home Relocation' },
    ],
    whatsIncluded: [
      'Brand-New Dyson Pure Cool TP10 Bladeless Tower Air Purifier',
      'Factory-Sealed 360° Glass HEPA H13 + Carbon Filter',
      'Original Magnetized Curved Remote Control',
      'Mojo Secured Hardware & Filter Support',
    ],
  },
  prod_coway_airmega_150: {
    featureHighlights: [
      'Delivered Brand New — Korean-engineered Coway AirMega 150 built specifically for heavy Indian urban dust and winter smog.',
      'Patented 3-stage cartridge system (Washable Pre-Filter + Deodorization Carbon + Anti-Virus Green True HEPA) captures 99.99% of PM0.1.',
      'Slide-out front cartridge design lets you rinse the pre-filter in seconds without kicking dust back into the room.',
      'Ultra-quiet 22 dB operation with instant 4-color LED air-quality indicator and Smart Auto fan-speed adjustment.',
      'Slim 16.5 cm wall-hugging footprint ideal for bedrooms up to 355 sq.ft with free Mojo Secured upkeep.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory-Sealed Cartridge Filter & Unused Unit' },
      { label: 'Room Coverage & CADR', value: 'Up to 355 sq.ft · CADR 303 m³/h' },
      { label: 'Filtration Stages', value: 'Washable Pre-Filter + Carbon + Anti-Virus Green True HEPA (99.99%)' },
      { label: 'Noise & Efficiency', value: 'Ultra-Quiet 22 dB · 35W Energy-Efficient Motor' },
      { label: 'Smart Indicator', value: '4-Color Live AQI Beacon · Smart Auto / Silent / Rapid Modes' },
      { label: 'Dimensions & Build', value: '34 × 16.5 × 46.9 cm · Matte Anti-Yellowing Polymer' },
      { label: 'Included Care', value: 'Free Periodic Upkeep, Sensor Cover & Relocation' },
    ],
    whatsIncluded: [
      'Brand-New Coway AirMega 150 Air Purifier',
      'Factory-Sealed Anti-Virus Green True HEPA + Carbon Cartridge',
      'Mojo Secured Maintenance & Free Relocation Cover',
    ],
  },
  prod_xiaomi_mi_purifier_4: {
    featureHighlights: [
      'Delivered Brand New — high-velocity 400 m³/h CADR cleans a standard 20 m² bedroom in just 10 minutes (covers up to 516 sq.ft).',
      'Built-in crisp circular OLED touch screen displays live numeric PM2.5, room temperature, and humidity in real time.',
      'Negative air ionization keeps closed air-conditioned rooms smelling forest-fresh and neutralizes cooking or pet odors.',
      'Works seamlessly with Xiaomi Home app, Google Assistant, and Amazon Alexa so you can pre-clean rooms before arriving home.',
      'Quiet 32.1 dB Night Mode, 30W low power draw, detachable top grille for easy upkeep, and Mojo Secured protection.',
    ],
    technicalSpecs: [
      { label: 'Product Condition', value: 'Brand New · Factory-Sealed 360° HEPA Filter & Unused Unit' },
      { label: 'Room Coverage & CADR', value: 'Up to 516 sq.ft · High-Flow CADR 400 m³/h (10 Min Clean)' },
      { label: 'Filtration & Ionizer', value: '99.97% 0.3 µm 360° HEPA + Activated Carbon + Negative Ionizer' },
      { label: 'Display & Smart Control', value: 'OLED Touch PM2.5 / Temp / Humidity Screen · Alexa & Google Home' },
      { label: 'Noise & Power', value: '32.1 dB Whisper Night Mode · 30W Low Power Draw' },
      { label: 'Dimensions & Weight', value: '25 × 25 × 55.5 cm · 5.6 kg Matte White Tower' },
      { label: 'Included Care', value: 'Free Sensor/Motor Support & Home Relocation' },
    ],
    whatsIncluded: [
      'Brand-New Xiaomi Mi Smart Air Purifier 4',
      'Factory-Sealed 360° High-Efficiency Filter Cartridge',
      'Power Cord & Mojo Secured Hardware Protection',
    ],
  },
};

function getNormalizedSub(product: RentalProduct): string {
  const explicit = (product.subCategory || '').trim().toLowerCase();
  if (explicit) return explicit;
  const hay = `${product.name} ${product.shortSpec}`.toLowerCase();
  if (product.category === 'appliances') {
    if (hay.includes('purifier') || hay.includes('hepa')) return 'air purifiers';
    if (hay.includes('tv') || hay.includes('bravia') || hay.includes('uhd')) return 'smart tvs';
    return 'air conditioners';
  }
  if (product.category === 'furniture') {
    if (hay.includes('chair')) return 'chairs';
    return 'sofas';
  }
  return '';
}

export function getProductConditionProfile(product: RentalProduct): ProductConditionProfile {
  const sub = getNormalizedSub(product);

  // Rule: ALL Appliances are strictly Brand New
  if (product.category === 'appliances') {
    let summary =
      'Delivered brand-new and unused directly from authorized brand stock, pre-verified for electrical safety and full factory performance.';
    let checkpoints: readonly string[] = [
      '100% Brand New — Zero Prior Usage',
      'Authorized Brand-Genuine Sealed Unit',
      'Pre-Dispatch Power & Performance Verified',
      'Free 48h Installation & Preventive Maintenance',
    ];

    if (sub === 'air conditioners') {
      summary =
        'Delivered brand-new and unused with factory-fresh copper coils, verified R32 refrigerant pressure, zero prior runtime, and certified doorstep installation within 48 hours.';
      checkpoints = [
        '100% Brand New — Unused Factory AC Unit',
        '100% Copper Coil & R32 Pressure Verified',
        'Zero Prior Usage · Original Remote & Kit',
        'Free Seasonal Jet-Wash Servicing & Relocation',
      ];
    } else if (sub === 'smart tvs') {
      summary =
        'Delivered brand-new with zero prior screen-on hours, factory-calibrated vivid display panel, original voice remote, and complimentary wall or tabletop setup within 48 hours.';
      checkpoints = [
        '100% Brand New — Zero Screen-On Hours',
        'Zero Dead-Pixel Panel & Audio Verified',
        'Original Voice Remote & Wall-Mount Kit Included',
        'Free 48h Technician Setup & Home Relocation',
      ];
    } else if (sub === 'air purifiers') {
      summary =
        'Delivered brand-new with a factory-sealed True HEPA + Activated Carbon filter (zero prior usage) and calibrated PM2.5 laser sensor ready straight out of the box.';
      checkpoints = [
        '100% Brand New — Zero Prior Filter Usage',
        'Factory-Sealed True HEPA + Carbon Filter',
        'Laser AQI Sensor & Silent Motor Verified',
        'Free Filter Health Checks & Servicing Included',
      ];
    }

    return {
      isBrandNew: true,
      conditionTag: 'Brand New',
      cardBadgeText: 'Brand New · Mojo Secured',
      gradeTitle: 'Brand New · Factory Fresh & 100% Tested',
      headline: 'Unused Brand-New Appliance — Direct Authorized Stock',
      summary,
      inspectionPointsLabel: 'Brand-New Quality Seal',
      checkpoints,
    };
  }

  if (product.category === 'mobiles') {
    return {
      isBrandNew: false,
      conditionTag: 'Like New',
      cardBadgeText: 'Like New · 40-Pt Tested',
      gradeTitle: 'Like New · Grade A+ Certified & Fully Tested',
      headline: 'As Good As New — 40-Point Certified & Zero Scratches',
      summary:
        'Looks, feels, and performs like a brand-new flagship smartphone. Every unit passes our 40-point hardware, camera, 5G/eSIM, and True Tone display audit with guaranteed 95%–100% battery health and UV-C sterilization.',
      inspectionPointsLabel: '40-Point Diagnostic Passed',
      checkpoints: [
        'Zero Visible Scratches on Screen, Frame & Camera',
        '95%–100% Verified Original Battery Health',
        '40-Point Hardware, 5G/eSIM & Biometric Tested',
        'UV-C Sanitized · Free Case, Glass & Fast Cable',
      ],
    };
  }

  if (product.category === 'laptops') {
    return {
      isBrandNew: false,
      conditionTag: 'Like New',
      cardBadgeText: 'Like New · 35-Pt Tested',
      gradeTitle: 'Like New · Grade A+ Certified & Fully Tested',
      headline: 'Mint Executive Grade — 35-Point Thermal, Display & SSD Certified',
      summary:
        'Spotless unibody chassis with zero dead pixels, crisp backlit keyboard, >98% SSD health, and verified low battery cycle count. Delivered cleanly OS-reset with original high-wattage charger.',
      inspectionPointsLabel: '35-Point Workstation Check',
      checkpoints: [
        'Spotless Unibody & Zero-Dead-Pixel Display',
        '35-Point CPU/GPU Thermal & Port Stress Tested',
        'Low Battery Cycle Count & >98% SSD Health',
        'Clean Factory OS Reset + Original Charger',
      ],
    };
  }

  if (product.category === 'gadgets') {
    return {
      isBrandNew: false,
      conditionTag: 'Like New',
      cardBadgeText: 'Like New · 25-Pt Tested',
      gradeTitle: 'Like New · Grade A+ Certified & Fully Tested',
      headline: 'Mint Collector Grade — 25-Point Calibration & Hygienic Refit',
      summary:
        'Indistinguishable from new out of the box. Thoroughly tested for thermal stability, zero stick-drift / stylus precision, studio acoustics, and UV-C disinfected with genuine accessories.',
      inspectionPointsLabel: '25-Point Electronics QA',
      checkpoints: [
        'Zero Cosmetic Wear — Spotless Mint Finish',
        '25-Point Performance, Acoustics & Input Tested',
        'UV-C Sanitized (Fresh Ear Cushions on Audio)',
        'Original Cables, Accessories & Protective Case',
      ],
    };
  }

  if (product.category === 'packages') {
    return {
      isBrandNew: false,
      conditionTag: 'Like New',
      cardBadgeText: 'Like New · All Devices Tested',
      gradeTitle: 'Like New · Multi-Device Grade A+ Certified',
      headline: 'Every Device Individually Tested & Mint-Certified',
      summary:
        'Every device in your bundle passes its dedicated 30+ point hardware, battery, and display inspection before UV-C sanitization and unified plug-and-play packaging.',
      inspectionPointsLabel: 'Multi-Device QA Passed',
      checkpoints: [
        'All Devices Individually Grade A+ Certified',
        '95%+ Battery Health & Zero Cosmetic Blemishes',
        'Fresh Ear Cushions & Clean Factory OS Setup',
        'All Original Chargers + Single-Ticket Support',
      ],
    };
  }

  // Furniture (Sofas & Chairs)
  const isChair = sub === 'chairs';
  return {
    isBrandNew: false,
    conditionTag: 'Like New',
    cardBadgeText: 'Like New · Studio Refreshed',
    gradeTitle: 'Like New · Studio Refreshed & Fully Inspected',
    headline: isChair
      ? 'Showroom-Fresh Ergonomics — 25-Point Structural & Hygiene Certified'
      : 'Showroom-Fresh Living — 25-Point Frame, Foam & Steam Certified',
    summary: isChair
      ? 'Looks and feels brand new in your workspace. Every chair passes BIFMA hydraulic load tests, tilt-mechanism calibration, anti-wobble structural checks, and deep-steam upholstery sanitization.'
      : 'Looks and feels showroom-new in your living room. Every sofa passes kiln-dried frame rigidity tests, cushion bounce resilience checks, anti-termite wood treatment, and deep-steam upholstery sanitization.',
    inspectionPointsLabel: '25-Point Craft & Hygiene Audit',
    checkpoints: isChair
      ? [
          'Zero Wobble — BIFMA Hydraulic & Frame Load Tested',
          'Deep Steam-Sanitized, Odor-Free Upholstery',
          'Smooth Silent Casters & Calibrated Tilt Lock',
          'Delivered Pre-Assembled with Free Part Servicing',
        ]
      : [
          'Zero Sagging or Squeaks — 25-Point Frame Check',
          'Industrial Deep-Steam Sanitized & Stain-Guarded',
          'Anti-Termite Seasoned Hardwood & Fresh Polish',
          'Free White-Glove Doorstep Assembly & Relocation',
        ],
  };
}

export function getHassleFreeReturnProfile(product: RentalProduct): HassleFreeReturnProfile {
  const isAppliance = product.category === 'appliances';
  return {
    title: 'Hassle-Free Return If Not Satisfied',
    subtitle: '100% Risk-Free Doorstep Check · Instant Refund or Replacement',
    description: isAppliance
      ? 'Inspect your brand-new appliance and verify installation performance right at your doorstep. Not satisfied for any reason? Return it on the spot for an instant free replacement or 100% full refund — zero questions asked.'
      : 'Inspect the condition, finish, and performance right at your doorstep when we deliver. Not 100% satisfied for any reason? Return it instantly at delivery for a free replacement or 100% full refund — no questions asked.',
    promises: [
      'Return at Doorstep if Not Satisfied — 100% Full Refund',
      'Free Cancellation Anytime Before Dispatch',
      'Free Maintenance, Servicing & Part Replacements',
      'Free Relocation Across Serviceable Cities',
    ],
  };
}

function buildDynamicFallbackSpecs(product: RentalProduct): SkuSpecOverride {
  const condition = getProductConditionProfile(product);
  const specSegments = product.shortSpec
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  const technicalSpecs: ProductSpecRow[] = [
    { label: 'Brand & Model', value: `${product.brand} — ${product.name}` },
    { label: 'Condition Certified', value: condition.gradeTitle },
  ];

  if (product.capacity) {
    technicalSpecs.push({ label: 'Capacity / Size', value: product.capacity });
  }
  if (product.starRating) {
    technicalSpecs.push({ label: 'Rating / Performance', value: product.starRating });
  }
  if (product.material) {
    technicalSpecs.push({ label: 'Build & Material', value: product.material });
  }
  if (product.dimensions) {
    technicalSpecs.push({ label: 'Dimensions', value: product.dimensions });
  }
  specSegments.forEach((seg, idx) => {
    if (technicalSpecs.length < 7) {
      technicalSpecs.push({
        label: idx === 0 ? 'Primary Specification' : `Key Feature ${idx + 1}`,
        value: seg,
      });
    }
  });
  technicalSpecs.push({
    label: 'Delivery & Setup',
    value: `Guaranteed ${product.deliveryHours || 48}-Hour Doorstep Delivery & Setup`,
  });

  const featureHighlights: string[] = [
    ...(product.highlights && product.highlights.length > 0 ? product.highlights : []),
    ...specSegments.map((seg) => `Equipped with ${seg} for dependable everyday performance.`),
    condition.isBrandNew
      ? 'Delivered 100% Brand New & unused with certified installation and preventive servicing.'
      : 'Thoroughly lab-tested, hygienically sanitized, and Grade A+ Like New certified before dispatch.',
    'Backed by Mojo Secured maintenance, accidental wear protection up to ₹10,000, and hassle-free return.',
  ].slice(0, 5);

  const whatsIncluded = [
    product.name,
    product.category === 'furniture'
      ? 'Free White-Glove Doorstep Assembly & Floor-Safe Placement'
      : 'Original Essential Accessories & Standard Setup',
    'Mojo Secured Protection & Quality Inspection Certificate',
  ];

  const furnitureMaterialCraft: FurnitureMaterialCraft | undefined =
    product.category === 'furniture'
      ? {
          frameStructure:
            product.material ||
            'Kiln-dried solid hardwood structural frame engineered for long-term stability.',
          upholsteryMaterial:
            product.shortSpec ||
            'Breathable, high-GSM stain-resistant upholstery fabric with reinforced stitching.',
          cushioningAndSupport:
            'High-density resilient PU foam cushioning engineered to prevent sagging.',
          finishAndTreatment:
            'Anti-termite wood seasoning and industrial deep-steam sanitization before dispatch.',
          loadAndCare: `${product.capacity || 'Tested everyday residential load'} · Mojo Secured upkeep included.`,
        }
      : undefined;

  return {
    featureHighlights,
    technicalSpecs,
    whatsIncluded,
    furnitureMaterialCraft,
  };
}

export function getEnrichedProductProfile(product: RentalProduct): EnrichedProductProfile {
  const condition = getProductConditionProfile(product);
  const hassleFreeReturn = getHassleFreeReturnProfile(product);
  const override = SKU_OVERRIDES[product.id];
  const resolved = override || buildDynamicFallbackSpecs(product);

  return {
    condition,
    featureHighlights: resolved.featureHighlights,
    technicalSpecs: resolved.technicalSpecs,
    whatsIncluded: resolved.whatsIncluded,
    furnitureMaterialCraft: resolved.furnitureMaterialCraft,
    hassleFreeReturn,
  };
}

export function getConditionLabelForCategory(category: ProductCategory): 'Brand New' | 'Like New' {
  return category === 'appliances' ? 'Brand New' : 'Like New';
}
