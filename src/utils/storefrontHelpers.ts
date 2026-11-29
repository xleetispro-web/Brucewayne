import { ProductCategory, RentalProduct } from '../data/initialData';

export interface TopCategoryTileConfig {
  id: string;
  label: string;
  category: ProductCategory | 'all';
  subCategory?: string;
  searchQuery?: string;
  featuredProductId: string;
  priorityGroup: 'phones' | 'gadgets' | 'appliances' | 'furniture' | 'packages';
}

export interface HeroSpotlightSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  subCategory?: string;
  featuredProductId: string;
}

export interface ChatLauncherPosition {
  left: number;
  bottom: number;
}

export const CHAT_LAUNCHER_POS_STORAGE_KEY = 'rm0_laxmi_launcher_pos_v2';

export const DEFAULT_CHAT_LAUNCHER_POS: ChatLauncherPosition = {
  left: 16,
  bottom: 20,
};

/**
 * Top Categories ordered strictly by storefront priority:
 * 1. Phones & Smartphones
 * 2. Laptops & Gadgets (Gaming, Tablets, Audio)
 * 3. Appliances (Air Conditioners, Smart TVs, Air Purifiers)
 * 4. Furniture (Sofas, Chairs & Stools)
 * 5. Packages & Extended Shortcuts
 */
export const PRIMARY_TOP_CATEGORY_TILES: readonly TopCategoryTileConfig[] = [
  {
    id: 'tile_smartphones',
    label: 'Smartphones',
    category: 'mobiles',
    featuredProductId: 'prod_iphone_18_pro_max_512',
    priorityGroup: 'phones',
  },
  {
    id: 'tile_laptops',
    label: 'Laptops',
    category: 'laptops',
    featuredProductId: 'prod_macbook_pro_m3',
    priorityGroup: 'gadgets',
  },
  {
    id: 'tile_gaming',
    label: 'Gaming Consoles',
    category: 'gadgets',
    searchQuery: 'PS5',
    featuredProductId: 'prod_ps5_slim_bundle',
    priorityGroup: 'gadgets',
  },
  {
    id: 'tile_tablets',
    label: 'Tablets & iPads',
    category: 'gadgets',
    searchQuery: 'iPad',
    featuredProductId: 'prod_ipad_pro_m4',
    priorityGroup: 'gadgets',
  },
  {
    id: 'tile_audio',
    label: 'Headphones',
    category: 'gadgets',
    searchQuery: 'Sony',
    featuredProductId: 'prod_sony_xm5_anc',
    priorityGroup: 'gadgets',
  },
  {
    id: 'tile_ac',
    label: 'Air Conditioners',
    category: 'appliances',
    subCategory: 'Air Conditioners',
    featuredProductId: 'prod_voltas_2ton_split_ac',
    priorityGroup: 'appliances',
  },
  {
    id: 'tile_tv',
    label: 'Smart TVs',
    category: 'appliances',
    subCategory: 'Smart TVs',
    featuredProductId: 'prod_samsung_43_4k_tv',
    priorityGroup: 'appliances',
  },
  {
    id: 'tile_purifiers',
    label: 'Air Purifiers',
    category: 'appliances',
    subCategory: 'Air Purifiers',
    featuredProductId: 'prod_philips_smart_air_purifier',
    priorityGroup: 'appliances',
  },
  {
    id: 'tile_sofas',
    label: 'Sofas',
    category: 'furniture',
    subCategory: 'Sofas',
    featuredProductId: 'prod_casper_3seater_fabric_sofa',
    priorityGroup: 'furniture',
  },
  {
    id: 'tile_chairs',
    label: 'Chairs & Stools',
    category: 'furniture',
    subCategory: 'Chairs',
    featuredProductId: 'prod_greensoul_ergonomic_chair',
    priorityGroup: 'furniture',
  },
];

export const EXTRA_TOP_CATEGORY_TILES: readonly TopCategoryTileConfig[] = [
  {
    id: 'tile_packages',
    label: 'Packages',
    category: 'packages',
    featuredProductId: 'prod_wfh_pro_combo',
    priorityGroup: 'packages',
  },
  {
    id: 'tile_iphone_series',
    label: 'iPhone Series',
    category: 'mobiles',
    searchQuery: 'iPhone',
    featuredProductId: 'prod_iphone_18_pro_256',
    priorityGroup: 'phones',
  },
  {
    id: 'tile_gaming_laptops',
    label: 'Gaming Laptops',
    category: 'laptops',
    searchQuery: 'ROG',
    featuredProductId: 'prod_asus_rog_strix_g16',
    priorityGroup: 'gadgets',
  },
  {
    id: 'tile_recliners',
    label: 'Recliner Sofas',
    category: 'furniture',
    subCategory: 'Sofas',
    searchQuery: 'Recliner',
    featuredProductId: 'prod_lazlounge_recliner_sofa',
    priorityGroup: 'furniture',
  },
  {
    id: 'tile_office_chairs',
    label: 'Office Chairs',
    category: 'furniture',
    subCategory: 'Chairs',
    searchQuery: 'Office',
    featuredProductId: 'prod_featherlite_executive_chair',
    priorityGroup: 'furniture',
  },
];

export const HEADER_NAV_ITEMS: readonly { id: ProductCategory; label: string }[] = [
  { id: 'mobiles', label: 'Mobiles' },
  { id: 'laptops', label: 'Laptops' },
  { id: 'gadgets', label: 'Gadgets' },
  { id: 'appliances', label: 'Appliances' },
  { id: 'furniture', label: 'Furniture' },
];

export const CATALOG_FILTER_TABS: readonly { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'mobiles', label: 'Mobiles' },
  { id: 'laptops', label: 'Laptops' },
  { id: 'gadgets', label: 'Gadgets & PS5' },
  { id: 'appliances', label: 'Appliances' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'packages', label: 'Packages' },
];

export const HERO_SPOTLIGHT_SLIDES: readonly HeroSpotlightSlide[] = [
  {
    id: 'hero_phones',
    eyebrow: 'EXPLORE',
    title: 'SMARTPHONES',
    subtitle: 'iPhone 18 Pro Max, Samsung S24 Ultra & more',
    category: 'mobiles',
    featuredProductId: 'prod_iphone_18_pro_max_512',
  },
  {
    id: 'hero_gadgets',
    eyebrow: 'EXPLORE',
    title: 'LAPTOPS & GAMING',
    subtitle: 'MacBook Pro M3, ROG Strix & Sony PS5 Slim',
    category: 'laptops',
    featuredProductId: 'prod_macbook_pro_m3',
  },
  {
    id: 'hero_appliances',
    eyebrow: 'EXPLORE',
    title: 'HOME APPLIANCES',
    subtitle: 'Inverter Split ACs, 4K Smart TVs & Air Purifiers',
    category: 'appliances',
    featuredProductId: 'prod_voltas_2ton_split_ac',
  },
  {
    id: 'hero_furniture',
    eyebrow: 'EXPLORE',
    title: 'FURNITURE',
    subtitle: 'Sofas, Recliners & Ergonomic WFH Chairs',
    category: 'furniture',
    featuredProductId: 'prod_nordic_sofa_lshape',
  },
];

export function resolveTileProduct(
  products: RentalProduct[],
  tile: TopCategoryTileConfig
): RentalProduct | undefined {
  const exact = products.find((p) => p.id === tile.featuredProductId);
  if (exact) return exact;
  if (tile.subCategory) {
    const bySub = products.find(
      (p) =>
        p.category === tile.category &&
        (p.subCategory || '').toLowerCase() === tile.subCategory!.toLowerCase()
    );
    if (bySub) return bySub;
  }
  if (tile.category !== 'all') {
    return products.find((p) => p.category === tile.category);
  }
  return products[0];
}

export function getSearchSuggestions(
  products: RentalProduct[],
  query: string,
  limit = 6
): RentalProduct[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const tokens = trimmed.split(/\s+/).filter(Boolean);

  const scored = products
    .map((product) => {
      const name = product.name.toLowerCase();
      const brand = product.brand.toLowerCase();
      const cat = product.category.toLowerCase();
      const sub = (product.subCategory || '').toLowerCase();
      const spec = product.shortSpec.toLowerCase();
      const combined = `${name} ${brand} ${cat} ${sub} ${spec}`;

      if (!tokens.every((t) => combined.includes(t))) {
        return null;
      }

      let score = 0;
      if (name.startsWith(trimmed)) score += 100;
      else if (name.includes(trimmed)) score += 60;
      if (brand.startsWith(trimmed)) score += 45;
      if (sub.includes(trimmed) || cat.includes(trimmed)) score += 30;
      if (product.category === 'mobiles') score += 10;
      else if (product.category === 'laptops' || product.category === 'gadgets') score += 8;
      else if (product.category === 'appliances') score += 6;
      else if (product.category === 'furniture') score += 4;

      return { product, score };
    })
    .filter((entry): entry is { product: RentalProduct; score: number } => entry !== null);

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.product);
}

export function clampChatLauncherPosition(
  pos: ChatLauncherPosition,
  viewportWidth: number,
  viewportHeight: number,
  elWidth: number,
  elHeight: number
): ChatLauncherPosition {
  const maxLeft = Math.max(8, viewportWidth - elWidth - 8);
  const maxBottom = Math.max(12, viewportHeight - elHeight - 68);
  return {
    left: Math.min(Math.max(8, pos.left), maxLeft),
    bottom: Math.min(Math.max(12, pos.bottom), maxBottom),
  };
}
