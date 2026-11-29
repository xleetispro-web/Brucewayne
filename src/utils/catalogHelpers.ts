import { ProductCategory, RentalProduct, TenureMonths, getRentByTenure } from '../data/initialData';

export const MOJO_SECURED_LOGO_URL =
  'https://www.rentomojo.com/dWeb/mojo-secure.htfu-USd.svg';
export const MOJO_SECURED_LOGO_FALLBACK = '/assets/catalog/mojo-secure.svg';

export const CATEGORY_SUBCATEGORIES: Partial<Record<ProductCategory, readonly string[]>> = {
  appliances: ['Air Conditioners', 'Smart TVs', 'Air Purifiers'],
  furniture: ['Sofas', 'Chairs'],
};

export function getSubCategoriesForCategory(category: ProductCategory | 'all'): readonly string[] {
  if (category === 'all') return [];
  return CATEGORY_SUBCATEGORIES[category] || [];
}

export function filterCatalogProducts(
  products: RentalProduct[],
  selectedCategory: ProductCategory | 'all',
  selectedSubCategory: string,
  searchQuery: string
): RentalProduct[] {
  const q = searchQuery.trim().toLowerCase();
  const normalizedSub = selectedSubCategory.trim().toLowerCase();

  return products.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSub =
      selectedCategory === 'all' ||
      normalizedSub === '' ||
      normalizedSub === 'all' ||
      (p.subCategory || '').toLowerCase() === normalizedSub;
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.shortSpec.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.subCategory || '').toLowerCase().includes(q) ||
      (p.material || '').toLowerCase().includes(q) ||
      (p.capacity || '').toLowerCase().includes(q);

    return matchesCat && matchesSub && matchesSearch;
  });
}

export interface MojoSecuredBenefit {
  id: 'quality' | 'sanitization' | 'maintenance' | 'damage_cover';
  title: string;
  description: string;
}

export interface MojoSecuredConfig {
  tagline: string;
  benefits: readonly MojoSecuredBenefit[];
}

export interface PolicyHighlight {
  id: string;
  title: string;
  summary: string;
  details: string[];
}

function getNormalizedSubCategory(product: RentalProduct): string {
  const explicit = (product.subCategory || '').trim().toLowerCase();
  if (explicit) return explicit;
  const hay = `${product.name} ${product.shortSpec}`.toLowerCase();
  if (product.category === 'appliances') {
    if (hay.includes('purifier') || hay.includes('hepa')) return 'air purifiers';
    if (hay.includes('tv') || hay.includes('bravia') || hay.includes('uhd')) return 'smart tvs';
    if (hay.includes('ac') || hay.includes('ton') || hay.includes('inverter')) return 'air conditioners';
  }
  if (product.category === 'furniture') {
    if (hay.includes('chair')) return 'chairs';
    if (hay.includes('sofa') || hay.includes('recliner')) return 'sofas';
  }
  return '';
}

export function getMojoSecuredForProduct(product: RentalProduct): MojoSecuredConfig {
  const sub = getNormalizedSubCategory(product);

  if (product.category === 'laptops') {
    return {
      tagline:
        'Certified 25-point laptop hardware diagnostics, clean OS sanitization, free hardware support, and accidental protection included.',
      benefits: [
        {
          id: 'quality',
          title: '25-Point Hardware & Benchmark Check',
          description:
            'Every laptop passes CPU/GPU thermal stress tests, SSD health (>98%), display dead-pixel scans, keyboard/trackpad checks, and verified battery cycle diagnostics.',
        },
        {
          id: 'sanitization',
          title: 'Factory-Reset & Anti-Static Hygiene',
          description:
            'Certified secure data-wipe with fresh OS setup, alcohol-safe chassis and keyboard sanitization, original charger verification, and tamper-evident protective sleeve.',
        },
        {
          id: 'maintenance',
          title: 'Free Hardware Support & Rapid Swap',
          description:
            'Zero-cost RAM, SSD, thermal, and charger support throughout your plan, with priority doorstep replacement if any hardware issue occurs.',
        },
        {
          id: 'damage_cover',
          title: 'Accidental Spill & Wear Protection',
          description:
            'Covers minor chassis scuffs, keycap/hinge wear, and accidental minor damage protection up to ₹10,000 so you work and create stress-free.',
        },
      ],
    };
  }

  if (product.category === 'mobiles') {
    return {
      tagline:
        'Certified 30-point smartphone inspection, UV-C sterilization, genuine charging accessories, and accidental screen/wear protection included.',
      benefits: [
        {
          id: 'quality',
          title: '30-Point Smartphone Diagnostic Check',
          description:
            'Verified 95%+ battery health, Face ID / biometric accuracy, 5G & eSIM bands, camera OIS focus, speaker clarity, and True Tone display calibration.',
        },
        {
          id: 'sanitization',
          title: 'UV-C Sanitized & Sealed Retail Kit',
          description:
            'Deep UV-C screen and speaker-mesh sterilization, factory-reset OS, complimentary protective case & tempered glass, and original fast-charging cable.',
        },
        {
          id: 'maintenance',
          title: 'Zero-Downtime Repair & Easy Upgrade',
          description:
            'Free software troubleshooting, port/battery servicing, instant replacement unit for manufacturing faults, and flexible upgrades to newer flagship models.',
        },
        {
          id: 'damage_cover',
          title: 'Screen & Accidental Wear Cover',
          description:
            'Protects against micro-scratches, normal daily wear, and accidental screen or back-glass repair coverage up to ₹10,000 with transparent terms.',
        },
      ],
    };
  }

  if (product.category === 'gadgets') {
    return {
      tagline:
        'Precision 20-point electronics QA, hygienic sanitization, original accessories, and free servicing included with every gadget rental.',
      benefits: [
        {
          id: 'quality',
          title: '20-Point Performance & Calibration Check',
          description:
            'Tested for thermal fan acoustics, controller stick-drift zeroing, touch/stylus latency, wireless pairing stability, and verified battery output before dispatch.',
        },
        {
          id: 'sanitization',
          title: 'Hygienic Deep-Clean & Fresh Kit',
          description:
            'UV-C disinfected controllers, freshly replaced headphone ear-cushions, streak-free display cleaning, and sealed tamper-evident packaging.',
        },
        {
          id: 'maintenance',
          title: 'Free Servicing & Easy Upgrade',
          description:
            'Complimentary hardware maintenance, accessory/cable replacements for wear faults, and hassle-free relocation or model upgrades anytime.',
        },
        {
          id: 'damage_cover',
          title: 'Accidental Damage & Wear Waiver',
          description:
            'Covers minor cosmetic scuffs, normal button/pad wear, and accidental minor damage protection up to ₹10,000 across your rental tenure.',
        },
      ],
    };
  }

  if (product.category === 'packages') {
    return {
      tagline:
        'Individual 25-point QA across every device in your combo, sealed hygiene packaging, and unified maintenance coverage included.',
      benefits: [
        {
          id: 'quality',
          title: 'Multi-Device 25-Point Combo QA',
          description:
            'Every laptop, tablet, and audio accessory in your bundle is individually benchmark-tested, battery-checked, and paired with original chargers before dispatch.',
        },
        {
          id: 'sanitization',
          title: 'Individually Sanitized & Sealed Kit',
          description:
            'Clean OS reset, UV-C sanitized surfaces, fresh headphone ear-cushions, and anti-static hygiene wraps packed together for plug-and-play setup.',
        },
        {
          id: 'maintenance',
          title: 'Single-Ticket Support & Relocation',
          description:
            'Unified warranty covering every item in the combo with free hardware servicing, rapid swaps, and complimentary relocation across serviceable cities.',
        },
        {
          id: 'damage_cover',
          title: 'Bundle Accidental Damage Protection',
          description:
            'Covers everyday wear, minor scuffs, and accidental damage protection up to ₹10,000 across your entire work-from-home rental combo.',
        },
      ],
    };
  }

  if (product.category === 'appliances') {
    if (sub === 'smart tvs') {
      return {
        tagline:
          '20-point 4K display & audio certification, anti-static sanitization, free wall/table installation, and surge/wear protection included.',
        benefits: [
          {
            id: 'quality',
            title: '20-Point 4K Panel & Audio Check',
            description:
              'Zero dead-pixel screen scan, HDR brightness uniformity test, HDMI/Wi-Fi/Bluetooth verification, and Dolby speaker acoustic balance check before dispatch.',
          },
          {
            id: 'sanitization',
            title: 'Anti-Static Screen Clean & Sealed Pack',
            description:
              'Streak-free anti-glare panel cleaning, disinfected smart voice remote with fresh batteries, and shock-cushioned protective transit wrapping.',
          },
          {
            id: 'maintenance',
            title: 'Free Wall-Mount, Upkeep & Relocation',
            description:
              'Complimentary wall-bracket or stand installation within 48 hours, free software/hardware servicing, and free uninstallation + shifting when you move.',
          },
          {
            id: 'damage_cover',
            title: 'Power-Board & Wear Protection',
            description:
              'Covers internal power/motherboard faults, remote replacements, and minor exterior wear & tear up to ₹10,000 across all rental tenures.',
          },
        ],
      };
    }

    if (sub === 'air purifiers') {
      return {
        tagline:
          '20-point airflow & PM2.5 sensor calibration, brand-new sealed HEPA filter, free filter servicing, and wear protection included.',
        benefits: [
          {
            id: 'quality',
            title: '20-Point Airflow & AQI Sensor Check',
            description:
              'Calibrated PM2.5 laser sensor test, CADR clean-air delivery check, quiet sleep-mode decibel test, and smart Wi-Fi app connectivity verification.',
          },
          {
            id: 'sanitization',
            title: 'Fresh Sealed HEPA Filter & Hygiene',
            description:
              'Fitted with a fresh, factory-sealed True HEPA + Activated Carbon filter and sanitized air-intake grille before every doorstep delivery.',
          },
          {
            id: 'maintenance',
            title: 'Free Filter Checks & Servicing',
            description:
              'Scheduled filter health checks, zero-cost fan motor and sensor servicing, and free home relocation across serviceable cities.',
          },
          {
            id: 'damage_cover',
            title: 'Sensor, Motor & Scuff Protection',
            description:
              'Zero repair bills for electrical/sensor faults, minor body scratches, and everyday wear & tear covered up to ₹10,000.',
          },
        ],
      };
    }

    // Air Conditioners (default for appliances)
    return {
      tagline:
        '20-point cooling & compressor certification, antibacterial jet-wash sanitization, free seasonal AC servicing, and damage cover included.',
      benefits: [
        {
          id: 'quality',
          title: '20-Point Cooling & Pressure Check',
          description:
            'Certified compressor load test, R32 refrigerant pressure verification, PCB voltage stability check, and remote/swing-louvre inspection before dispatch.',
        },
        {
          id: 'sanitization',
          title: 'Antibacterial Coil Jet-Wash Hygiene',
          description:
            'High-pressure evaporator coil flush, anti-fungal drain-line sanitization, disinfected dust-mesh filters, and sealed protective transit wrap.',
        },
        {
          id: 'maintenance',
          title: 'Free Seasonal Servicing & Relocation',
          description:
            'Complimentary summer jet-pump tune-ups, gas-pressure checks, breakdown repairs, and free uninstallation + re-installation when you shift homes.',
        },
        {
          id: 'damage_cover',
          title: 'Compressor & Wear Protection',
          description:
            'Zero surprise repair bills for compressor/PCB faults, minor panel scuffs, and normal wear & tear covered up to ₹10,000.',
        },
      ],
    };
  }

  // Furniture (Sofas vs Chairs)
  if (sub === 'chairs') {
    return {
      tagline:
        '20-point ergonomic & hydraulic testing, deep steam sanitization, free part servicing, and everyday wear protection included.',
      benefits: [
        {
          id: 'quality',
          title: '20-Point Ergonomic & Hydraulic Check',
          description:
            'BIFMA-grade gas-lift load test, synchro-tilt tension lock verification, smooth caster roll test, and solid hardwood/mesh structural inspection.',
        },
        {
          id: 'sanitization',
          title: 'Steam-Cleaned & Hygienically Wrapped',
          description:
            'Deep steam sanitization of breathable mesh, velvet, linen, or leatherette upholstery with dust-free protective shrink-wrap before delivery.',
        },
        {
          id: 'maintenance',
          title: 'Free Servicing & Home Relocation',
          description:
            'Zero-cost hydraulic cylinder, armrest, or wheel replacements plus complimentary pickup and re-delivery whenever you change homes.',
        },
        {
          id: 'damage_cover',
          title: 'Scuff, Seam & Wear Protection',
          description:
            'Covers everyday scratches, minor fabric or leatherette marks, and accidental damage up to ₹10,000 so you sit comfortably worry-free.',
        },
      ],
    };
  }

  // Furniture — Sofas (default for furniture)
  return {
    tagline:
      '20-point hardwood frame & cushion inspection, deep steam upholstery sanitization, free doorstep assembly, and spill/wear protection included.',
    benefits: [
      {
        id: 'quality',
        title: '20-Point Frame & Foam Inspection',
        description:
          'Tested kiln-dried wood joinery, anti-sag pocket-spring resilience, recliner/sofa-bed mechanism checks, and zero-wobble leg stability before dispatch.',
      },
      {
        id: 'sanitization',
        title: 'Deep Steam Upholstery Sanitization',
        description:
          'Industrial steam-extraction cleaning, anti-dust-mite & stain-guard fabric treatment, and clean transit wrapping before white-glove delivery.',
      },
      {
        id: 'maintenance',
        title: 'Free Assembly, Upkeep & Relocation',
        description:
          'Complimentary doorstep placement and assembly, periodic upholstery/wood upkeep, and free relocation when you shift apartments or cities.',
      },
      {
        id: 'damage_cover',
        title: 'Spill, Tear & Wear Protection',
        description:
          'Covers minor food/beverage stains, light seam wear, and accidental surface marks up to ₹10,000 throughout your rental tenure.',
      },
    ],
  };
}

export function getCancellationAndReturnPolicies(
  product: RentalProduct,
  tenure: TenureMonths
): PolicyHighlight[] {
  const monthlyRent = getRentByTenure(product, tenure);
  const depositFormatted = `₹${product.securityDeposit.toLocaleString('en-IN')}`;
  const monthlyFormatted = `₹${monthlyRent.toLocaleString('en-IN')}/mo`;
  const sub = getNormalizedSubCategory(product);

  let doorstepCheckNote =
    'Our delivery executive verifies power-on performance, physical finish, and complete accessories with you before sign-off.';
  let pickupNote =
    'Schedule a free doorstep pickup from your Customer Portal with 48 hours notice; our team handles safe packing and collection.';

  if (product.category === 'laptops' || product.category === 'packages') {
    doorstepCheckNote =
      'Power on the laptop at your doorstep to verify display clarity, keyboard/trackpad response, SSD/RAM specs, battery health, and original charger before signing off.';
    pickupNote =
      'Schedule a free doorstep pickup from your Customer Portal with 48 hours notice; back up your personal files and our team performs certified data-wipe upon return.';
  } else if (product.category === 'mobiles') {
    doorstepCheckNote =
      'Inspect screen glass, camera focus, Face ID/Touch ID, battery health %, and IMEI/storage match at delivery before signing off.';
    pickupNote =
      'Schedule a free doorstep pickup with 48 hours notice; simply sign out of iCloud/Google account and our executive collects the device and charger at your door.';
  } else if (product.category === 'gadgets') {
    doorstepCheckNote =
      'Verify console/device power-on, controller buttons, display/audio output, and included cables with our delivery partner before acceptance.';
  } else if (product.category === 'appliances' && sub === 'air conditioners') {
    doorstepCheckNote =
      'Our installation technician verifies compressor cooling output, remote modes, drainage alignment, and voltage stability before final sign-off.';
    pickupNote =
      'Schedule a free doorstep pickup with 48 hours notice; our certified AC technician handles safe gas pump-down, uninstallation, and collection.';
  } else if (product.category === 'appliances' && sub === 'smart tvs') {
    doorstepCheckNote =
      'Our technician verifies 4K/HD display uniformity, smart Wi-Fi/OTT apps, audio output, and wall-mount leveling before final sign-off.';
    pickupNote =
      'Schedule a free doorstep pickup with 48 hours notice; our team handles wall-bracket dismounting, protective packing, and collection.';
  } else if (product.category === 'appliances' && sub === 'air purifiers') {
    doorstepCheckNote =
      'Verify sealed HEPA filter placement, live PM2.5 sensor readout, and quiet fan speed operation at your doorstep before sign-off.';
  } else if (product.category === 'furniture') {
    doorstepCheckNote =
      'Inspect upholstery finish, cushion firmness, frame alignment, and recliner/hydraulic action after assembly before signing off.';
    pickupNote =
      'Schedule a free doorstep pickup from your Customer Portal with 48 hours notice; our crew handles dismantling and floor-safe removal.';
  }

  return [
    {
      id: 'pre_delivery_cancel',
      title: 'Free Cancellation Before Delivery (100% Refund)',
      summary:
        'Cancel your order any time before doorstep dispatch with zero penalty and full security deposit refund.',
      details: [
        `Full 100% refund of your refundable security deposit (${depositFormatted}) and advance rent if cancelled prior to dispatch.`,
        'Instant cancellation via Customer Portal or Support Chat; refunds are credited back to your original UPI/bank account within 3–5 business days.',
        'Need to reschedule delivery or change your selected tenure before dispatch? Reschedule up to 2 times completely free.',
      ],
    },
    {
      id: 'delivery_return_replacement',
      title: 'Easy Return & Instant Replacement at Delivery',
      summary:
        'Inspect the item at doorstep delivery. Reject immediately for free replacement or 100% refund if anything is amiss.',
      details: [
        'Inspect physical condition, model specifications, and accessories while our delivery team is at your doorstep.',
        'If you spot any transit dent, functional defect, or specification mismatch, simply decline acceptance for an immediate free replacement within 24–48 hours or a full refund.',
        doorstepCheckNote,
      ],
    },
    {
      id: 'early_closure_deposit',
      title: 'Early Closure, Tenure Return & Security Deposit Timeline',
      summary: `Flexible return options on your ${tenure}-month plan (${monthlyFormatted}) with transparent security deposit refund.`,
      details: [
        'You can close your subscription early at any point after delivery. Early closure adjusts only the pro-rata monthly difference between your used duration and selected tenure (capped at 1 month’s rent for 3-month plans).',
        pickupNote,
        `Your refundable security deposit (${depositFormatted}) is transferred directly to your bank/UPI within 5–7 business days following pickup inspection, with zero deductions for normal wear & tear covered by Mojo Secured.`,
      ],
    },
  ];
}

export const FULL_TERMS_SECTIONS = [
  {
    heading: '1. Rental Ownership, Tenure & Flexi Closure',
    body: 'All rented products remain the property of Rentmojo Technologies during the active rental term. Customers may select 3, 6, 12, or 24-month tenures to unlock progressively lower monthly rents. Subscriptions auto-continue month-to-month after lock-in at the same discounted rate unless a pickup or upgrade request is raised.',
  },
  {
    heading: '2. KYC Verification & 48-Hour Delivery Promise',
    body: 'Standard digital KYC (Aadhaar + PAN) is required once per customer account. Upon KYC approval and payment confirmation, Rentmojo schedules delivery and standard setup within 48 hours across serviceable pincodes. Non-standard AC copper piping beyond 3 meters or external stabilizers, if requested on-site for AC rentals, are billed transparently at standard technician rates.',
  },
  {
    heading: '3. Mojo Secured — Quality, Maintenance & Damage Waiver',
    body: 'Every rental automatically includes Mojo Secured protection tailored to the product category — covering routine maintenance, hardware/mechanical faults, hygiene assurance, and minor accidental scuffs or everyday wear & tear up to ₹10,000. Deliberate tampering, unauthorized third-party repair, or total loss/theft is excluded and assessed at depreciated replacement value.',
  },
  {
    heading: '4. Pre-Delivery Cancellation & Doorstep Rejection',
    body: 'Orders cancelled prior to dispatch qualify for a 100% refund of the security deposit and first-month advance within 3–5 business days. At doorstep delivery, customers may refuse any unit exhibiting defects, transit damage, or model discrepancies at zero cost.',
  },
  {
    heading: '5. Security Deposit Refund & Pickup Inspection',
    body: 'The refundable security deposit is held interest-free for the tenure duration and refunded via IMPS/UPI within 5–7 business days after pickup and quality sign-off. Any unpaid monthly rent invoices or unwaived major structural damages are itemized transparently before settlement.',
  },
] as const;
