import React, { useEffect, useRef, useState } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Truck,
  ShieldCheck,
  RefreshCw,
  Wrench,
  Search,
  MapPin,
  Bell,
  User,
  LogIn,
  LogOut,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  X,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  Lock,
  Menu,
  Heart,
  LocateFixed,
  Loader2,
} from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
} from './firebase';
import {
  AppNotification,
  CustomerAccountRecord,
  DEFAULT_PAYMENT_CONFIG,
  HERO_IMAGE_URL,
  INDIAN_CITIES,
  INITIAL_CUSTOMER_ACCOUNTS,
  INITIAL_LIVE_CHATS,
  INITIAL_PRODUCTS,
  KycRecord,
  LiveChatSession,
  OrderTrackingStage,
  PaymentConfigData,
  ProductCategory,
  RENTMOJO_LOGO_URL,
  RentalOrder,
  RentalProduct,
  SUBSCRIBER_REVIEWS,
  TenureMonths,
  UserActivityLog,
  formatGuaranteed48hDate,
  getRentByTenure,
} from './data/initialData';
import {
  CartItemEntry,
  CheckoutAndKycModal,
  CheckoutSubmissionPayload,
} from './components/CheckoutAndKycModal';
import { CustomerPortalView } from './components/CustomerPortalView';
import { FaqSection } from './components/FaqSection';
import { AdminConsole } from './components/AdminConsole';
import { ChatManagerSubPanel } from './components/ChatManagerSubPanel';
import { CustomerAuthModal } from './components/CustomerAuthModal';
import { LaxmiLiveChatWidget } from './components/LaxmiLiveChatWidget';
import { ProductImage } from './components/ProductImage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StorefrontHeroAndCategories } from './components/StorefrontHeroAndCategories';
import { WishlistDrawer } from './components/WishlistDrawer';
import {
  generateSampleDocumentDataUrl,
  generateSamplePaymentScreenshotDataUrl,
} from './utils/kycAndQrHelpers';
import { formatDeliveryAvailabilityMessage } from './utils/chatHelpers';
import {
  AdminOrderUpdatePayload,
  buildHumanOrderUpdateSummary,
  getTrackingStageMeta,
} from './utils/orderTrackingHelpers';
import {
  filterCatalogProducts,
  getSubCategoriesForCategory,
} from './utils/catalogHelpers';
import { getProductConditionProfile } from './utils/productDetailsHelpers';
import {
  CATALOG_FILTER_TABS,
  HEADER_NAV_ITEMS,
  getSearchSuggestions,
} from './utils/storefrontHelpers';
import {
  ChatSubPanelRecord,
  extractSubPanelCodeFromRoute,
  isChatSubPanelRoute,
} from './utils/subPanelHelpers';
import {
  ADMIN_SECURITY_DOC_ID,
  CUSTOM_ADMIN_KEY_STORAGE,
} from './utils/adminAuthHelpers';
import { ensureMinimumProductGallery } from './utils/productGalleryHelpers';
import {
  filterKycForCustomer,
  filterOrdersForCustomer,
  sortAccountsNewestFirst,
} from './utils/customerPortalHelpers';
import { sanitizeCheckoutPaymentNote } from './utils/checkoutHelpers';
import {
  DEFAULT_SITE_SEO_CONFIG,
  SEO_CONFIG_DOC_ID,
  SEO_STORAGE_KEY,
  SiteSeoConfig,
  VISITOR_LOGS_STORAGE_KEY,
  VISITOR_SESSION_LOGGED_KEY,
  VisitorIpLog,
  applySeoMetadataToDocument,
  sanitizeSeoConfig,
  sortVisitorLogsNewestFirst,
  upsertVisitorIpRecord,
} from './utils/seoHelpers';
import {
  DetectedIpLocation,
  detectLocationFromBrowserGeolocation,
  detectVisitorLocationFromIp,
  lookupIndianPincode,
} from './utils/ipLocationHelpers';
import {
  WISHLIST_STORAGE_KEY,
  WishlistItemEntry,
  addOrIncrementCartItem,
  isProductWishlisted,
  moveAllWishlistToCart,
  moveCartItemToWishlist,
  moveWishlistItemToCart,
  removeWishlistEntry,
  resolveWishlistProducts,
  sanitizeStoredWishlist,
  toggleWishlistEntry,
  updateWishlistTenure,
} from './utils/wishlistHelpers';
import {
  chunkIdsForBatchDelete,
  filterOutDeletedIds,
  mergeDeletedIds,
  removeRecordById,
  unmarkDeletedId,
} from './utils/adminDeleteHelpers';
import {
  applyBuiltInMobileSpecialOffer,
  computeCartSavingsSummary,
  getDepositOfferBreakdown,
  getTenureOfferBreakdown,
  normalizeCatalogProducts,
} from './utils/productPricingHelpers';

const DELETED_IDS_STORAGE_KEY = 'rm0_deleted_entity_ids';
const PRODUCTS_CLEARED_STORAGE_KEY = 'rm0_products_cleared';
const CHATS_SEEDED_STORAGE_KEY = 'rm0_chats_seeded';
const ACCOUNTS_SEEDED_STORAGE_KEY = 'rm0_accounts_seeded';

interface DeletedEntityIdsMap {
  products: string[];
  liveChats: string[];
  orders: string[];
  kyc: string[];
  customerAccounts: string[];
  userLogs: string[];
  notifications: string[];
  chatSubPanels: string[];
}

const EMPTY_DELETED_IDS_MAP: DeletedEntityIdsMap = {
  products: [],
  liveChats: [],
  orders: [],
  kyc: [],
  customerAccounts: [],
  userLogs: [],
  notifications: [],
  chatSubPanels: [],
};

function readDeletedEntityIdsMap(): DeletedEntityIdsMap {
  try {
    const raw = localStorage.getItem(DELETED_IDS_STORAGE_KEY);
    if (!raw) return { ...EMPTY_DELETED_IDS_MAP };
    const parsed = JSON.parse(raw) as Partial<DeletedEntityIdsMap>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products.map(String) : [],
      liveChats: Array.isArray(parsed.liveChats) ? parsed.liveChats.map(String) : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders.map(String) : [],
      kyc: Array.isArray(parsed.kyc) ? parsed.kyc.map(String) : [],
      customerAccounts: Array.isArray(parsed.customerAccounts)
        ? parsed.customerAccounts.map(String)
        : [],
      userLogs: Array.isArray(parsed.userLogs) ? parsed.userLogs.map(String) : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications.map(String) : [],
      chatSubPanels: Array.isArray(parsed.chatSubPanels) ? parsed.chatSubPanels.map(String) : [],
    };
  } catch {
    return { ...EMPTY_DELETED_IDS_MAP };
  }
}

type ActiveView = 'storefront' | 'portal' | 'admin' | 'chat_subpanel';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window !== 'undefined') {
      if (isChatSubPanelRoute(window.location.pathname, window.location.hash)) {
        return 'chat_subpanel';
      }
      if (window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin') {
        return 'admin';
      }
    }
    return 'storefront';
  });
  const [subPanelRouteCode, setSubPanelRouteCode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return extractSubPanelCodeFromRoute(window.location.pathname, window.location.hash);
    }
    return '';
  });
  const [currentUser, setCurrentUser] = useState<{
    uid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
  } | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const syncRoute = () => {
      if (isChatSubPanelRoute(window.location.pathname, window.location.hash)) {
        setSubPanelRouteCode(
          extractSubPanelCodeFromRoute(window.location.pathname, window.location.hash)
        );
        setActiveView('chat_subpanel');
      } else if (
        window.location.pathname.startsWith('/admin') ||
        window.location.hash === '#/admin'
      ) {
        setActiveView('admin');
      } else if (activeView === 'admin' || activeView === 'chat_subpanel') {
        setActiveView('storefront');
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, [activeView]);

  // Storefront Filter & Tenure State + Automatic IP Geolocation State
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [selectedTenure, setSelectedTenure] = useState<TenureMonths>(12);

  const handleSelectCategory = (cat: 'all' | ProductCategory) => {
    setSelectedCategory(cat);
    setSelectedSubCategory('all');
  };
  const [selectedCity, setSelectedCity] = useState<string>('Detecting location...');
  const [isDetectingLocation, setIsDetectingLocation] = useState<boolean>(true);
  const [detectedIpLocation, setDetectedIpLocation] = useState<DetectedIpLocation | null>(null);
  const [pincodeInput, setPincodeInput] = useState<string>('110001');
  const [headerPincodeQuery, setHeaderPincodeQuery] = useState<string>('');
  const [isPincodePopoverOpen, setIsPincodePopoverOpen] = useState<boolean>(false);
  const [isCheckingPincode, setIsCheckingPincode] = useState<boolean>(false);
  const [pincodeVerifiedMsg, setPincodeVerifiedMsg] = useState<string>(
    'All Over India · Guaranteed 48-Hour Express Delivery (All Pincodes)'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const pincodePopoverRef = useRef<HTMLDivElement | null>(null);

  const applyDetectedLocation = (
    detected: DetectedIpLocation,
    showNotification = false,
    sourceLabel = 'IP'
  ) => {
    setDetectedIpLocation(detected);
    if (detected.city || detected.region) {
      setSelectedCity(detected.cityArea);
      if (detected.pincode) {
        setPincodeInput(detected.pincode);
      }
      setPincodeVerifiedMsg(
        formatDeliveryAvailabilityMessage(detected.cityArea, detected.pincode || '')
      );
      if (showNotification) {
        setToastMessage(
          `Location detected (${sourceLabel}): ${detected.cityArea}${
            detected.pincode ? ` · ${detected.pincode}` : ''
          }`
        );
        setTimeout(() => setToastMessage(null), 3500);
      }
    } else {
      setSelectedCity('All Over India');
      if (showNotification) {
        setToastMessage('Showing All Over India · 48-Hour Express Delivery.');
        setTimeout(() => setToastMessage(null), 3500);
      }
    }
  };

  const detectUserLocationAuto = async (options?: {
    tryGpsPrompt?: boolean;
    showNotification?: boolean;
  }) => {
    const tryGpsPrompt = options?.tryGpsPrompt ?? false;
    const showNotification = options?.showNotification ?? false;
    setIsDetectingLocation(true);
    try {
      // 1. If user explicitly triggered Detect Location, try high-accuracy Browser GPS first
      if (tryGpsPrompt) {
        const gpsLoc = await detectLocationFromBrowserGeolocation(INDIAN_CITIES);
        if (gpsLoc && (gpsLoc.city || gpsLoc.region)) {
          applyDetectedLocation(gpsLoc, showNotification, 'GPS');
          return;
        }
      }

      // 2. Fast parallel IP geolocation (always runs cleanly in ~250-650ms without prompts)
      const ipLoc = await detectVisitorLocationFromIp(INDIAN_CITIES);
      applyDetectedLocation(ipLoc, showNotification, 'IP');

      // 3. Silently upgrade to exact GPS location on initial load if permission is already granted
      if (!tryGpsPrompt && typeof navigator !== 'undefined' && navigator.permissions?.query) {
        try {
          const perm = await navigator.permissions.query({
            name: 'geolocation' as PermissionName,
          });
          if (perm.state === 'granted') {
            const gpsLoc = await detectLocationFromBrowserGeolocation(INDIAN_CITIES);
            if (gpsLoc && (gpsLoc.city || gpsLoc.region)) {
              applyDetectedLocation(
                { ...gpsLoc, ip: ipLoc.ip },
                false,
                'GPS'
              );
            }
          }
        } catch {
          // Ignore browsers without Permissions API geolocation query support
        }
      }
    } catch {
      setDetectedIpLocation((prev) =>
        prev || {
          city: '',
          region: '',
          country: 'India',
          cityArea: 'All Over India',
          pincode: '110001',
          ip: '127.0.0.1',
        }
      );
      setSelectedCity((prev) => (prev === 'Detecting location...' ? 'All Over India' : prev));
    } finally {
      setIsDetectingLocation(false);
    }
  };

  useEffect(() => {
    void detectUserLocationAuto({ tryGpsPrompt: false, showNotification: false });
  }, []);

  useEffect(() => {
    if (!isPincodePopoverOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        pincodePopoverRef.current &&
        !pincodePopoverRef.current.contains(event.target as Node)
      ) {
        setIsPincodePopoverOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPincodePopoverOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isPincodePopoverOpen]);

  const deletedIdsRef = useRef<DeletedEntityIdsMap>(readDeletedEntityIdsMap());

  const persistDeletedIdsMap = (nextMap: DeletedEntityIdsMap) => {
    deletedIdsRef.current = nextMap;
    try {
      localStorage.setItem(DELETED_IDS_STORAGE_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore storage quota errors
    }
  };

  const markEntityIdsDeleted = (
    bucket: keyof DeletedEntityIdsMap,
    idsToMark: readonly string[]
  ) => {
    if (idsToMark.length === 0) return;
    const nextBucket = mergeDeletedIds(deletedIdsRef.current[bucket], idsToMark);
    persistDeletedIdsMap({
      ...deletedIdsRef.current,
      [bucket]: nextBucket,
    });
  };

  const unmarkEntityIdDeleted = (bucket: keyof DeletedEntityIdsMap, idToRestore: string) => {
    if (!deletedIdsRef.current[bucket].includes(idToRestore)) return;
    persistDeletedIdsMap({
      ...deletedIdsRef.current,
      [bucket]: unmarkDeletedId(deletedIdsRef.current[bucket], idToRestore),
    });
  };

  const upgradedOfferIdsRef = useRef<Set<string>>(new Set());

  // Core Data State (Hydrated from Firestore + local fallback for instant Guest Checkout)
  const [products, setProducts] = useState<RentalProduct[]>(() => {
    if (localStorage.getItem(PRODUCTS_CLEARED_STORAGE_KEY) === 'true') {
      return [];
    }
    const deletedSet = new Set(deletedIdsRef.current.products);
    const saved = localStorage.getItem('rm0_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return normalizeCatalogProducts(
            filterOutDeletedIds(parsed as RentalProduct[], deletedSet)
          );
        }
      } catch {
        // ignore
      }
    }
    return normalizeCatalogProducts(filterOutDeletedIds(INITIAL_PRODUCTS, deletedSet));
  });
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigData>(DEFAULT_PAYMENT_CONFIG);
  const [orders, setOrders] = useState<RentalOrder[]>(() => {
    const saved = localStorage.getItem('rm0_orders');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [
      {
        id: 'ord_demo_1001',
        orderCode: 'RMJ-849201',
        userId: 'demo_guest_user',
        checkoutType: 'guest',
        customerName: 'Rohan Verma',
        customerEmail: 'rohan.verma@example.com',
        customerPhone: '9820112233',
        shippingAddress: 'Flat 604, Oberoi Woods, Goregaon East',
        city: 'Mumbai',
        pincode: '400063',
        itemsSummary: 'Apple iPhone 16 Pro Max (256GB, Natural Titanium) x1 (12M)',
        primaryProductId: 'prod_iphone_16_pro_max',
        tenureMonths: 12,
        monthlyRentTotal: 3299,
        refundableDepositTotal: 4999,
        payableNowTotal: 8298,
        utrNumber: '431900881234',
        paymentScreenshotDataUrl: generateSamplePaymentScreenshotDataUrl(
          'Rohan Verma',
          8298,
          '431900881234',
          DEFAULT_PAYMENT_CONFIG.upiId
        ),
        paymentMethod: 'upi_qr',
        paymentStatus: 'pending_verification',
        orderStatus: 'processing',
        kycStatus: 'submitted',
        guaranteedDeliveryBy: formatGuaranteed48hDate(),
        createdAtIso: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
    ];
  });

  const [kycList, setKycList] = useState<KycRecord[]>(() => {
    const saved = localStorage.getItem('rm0_kyc');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [
      {
        id: 'kyc_demo_1001',
        userId: 'demo_guest_user',
        orderId: 'ord_demo_1001',
        fullName: 'Rohan Verma',
        email: 'rohan.verma@example.com',
        phone: '9820112233',
        fullAddress: 'Flat 604, Oberoi Woods, Goregaon East, Mumbai',
        pincode: '400063',
        aadhaarNumber: '482910384756',
        panNumber: 'ABCDE1234F',
        aadhaarPhotoDataUrl: generateSampleDocumentDataUrl(
          'aadhaar',
          'Rohan Verma',
          '482910384756'
        ),
        panPhotoDataUrl: generateSampleDocumentDataUrl('pan', 'Rohan Verma', 'ABCDE1234F'),
        status: 'submitted',
        adminRemarks: '',
        createdAtIso: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
    ];
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('rm0_notifs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [
      {
        id: 'notif_welcome',
        targetUserId: 'ALL_USERS',
        actorId: 'system',
        title: '48-Hour Express Delivery Active on All Pincodes',
        message:
          'Rent smartphones, MacBooks, gaming consoles, and furniture with guaranteed 48-hour delivery, instant UPI QR checkout, and paperless Aadhaar/PAN KYC.',
        type: 'shipping',
        read: false,
        createdAtIso: new Date().toISOString(),
      },
    ];
  });

  const [userLogs, setUserLogs] = useState<UserActivityLog[]>(() => {
    const saved = localStorage.getItem('rm0_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [
      {
        id: 'log_init_1',
        userId: 'demo_guest_user',
        userEmail: 'rohan.verma@example.com',
        action: 'Guest Checkout Order & KYC Uploaded',
        details:
          'Order RMJ-849201 placed for iPhone 16 Pro Max (Pincode 400063 — 48h Guaranteed Delivery)',
        category: 'checkout',
        createdAtIso: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
    ];
  });

  // Cart & Modals State
  const [cart, setCart] = useState<CartItemEntry[]>([
    {
      product: INITIAL_PRODUCTS[0],
      tenure: 12,
      quantity: 1,
    },
  ]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<WishlistItemEntry[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) return sanitizeStoredWishlist(JSON.parse(raw));
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [isWishlistDrawerOpen, setIsWishlistDrawerOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<RentalProduct | null>(null);
  const [quickViewImgIdx, setQuickViewImgIdx] = useState<number>(0);
  const [cardImgIndexMap, setCardImgIndexMap] = useState<Record<string, number>>({});
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [reviewStartIndex, setReviewStartIndex] = useState<number>(0);
  const [isAllReviewsModalOpen, setIsAllReviewsModalOpen] = useState<boolean>(false);
  const [reviewCategoryFilter, setReviewCategoryFilter] = useState<'all' | 'mobiles' | 'laptops'>(
    'all'
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastAction, setToastAction] = useState<{ label: string; onClick: () => void } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);
  const [adminInitialTab, setAdminInitialTab] = useState<
    | 'inventory'
    | 'orders'
    | 'kyc'
    | 'bank'
    | 'logs'
    | 'users'
    | 'livechat'
    | 'subpanels'
    | 'seo'
    | 'security'
    | 'export'
  >('livechat');

  const openAdminConsole = (
    tab:
      | 'inventory'
      | 'orders'
      | 'kyc'
      | 'bank'
      | 'logs'
      | 'users'
      | 'livechat'
      | 'subpanels'
      | 'seo'
      | 'security'
      | 'export' = 'livechat'
  ) => {
    setAdminInitialTab(tab);
    window.history.pushState({}, '', '/admin');
    setActiveView('admin');
  };

  // Site-Wide SEO Configuration State (Synced with Firebase seoSettings/global + Dynamic Document Head)
  const [seoConfig, setSeoConfig] = useState<SiteSeoConfig>(() => {
    const saved = localStorage.getItem(SEO_STORAGE_KEY);
    if (saved) {
      try {
        return sanitizeSeoConfig(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
    return DEFAULT_SITE_SEO_CONFIG;
  });

  // Visited Users IP Logs State (Synced with Firebase visitorLogs collection)
  const [visitorLogs, setVisitorLogs] = useState<VisitorIpLog[]>(() => {
    const saved = localStorage.getItem(VISITOR_LOGS_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return sortVisitorLogsNewestFirst(parsed);
      } catch {
        // ignore
      }
    }
    return [];
  });

  const openChatSubPanelRoute = (panelCode?: string) => {
    const cleanCode = (panelCode || '').trim().toUpperCase();
    setSubPanelRouteCode(cleanCode);
    const targetHash = cleanCode ? `#/chat-panel/${cleanCode}` : '#/chat-panel';
    window.history.pushState({}, '', `/${targetHash}`);
    setActiveView('chat_subpanel');
  };

  // Registered Customer Accounts & Active Logged-In Customer State
  const [customerAccounts, setCustomerAccounts] = useState<CustomerAccountRecord[]>(() => {
    const saved = localStorage.getItem('rm0_customer_accounts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return INITIAL_CUSTOMER_ACCOUNTS;
  });

  const [activeCustomer, setActiveCustomer] = useState<CustomerAccountRecord | null>(() => {
    const saved = localStorage.getItem('rm0_active_customer');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return null;
  });

  // Track order IDs placed in this browser session so guest/signed-in shoppers only see their own orders
  const [sessionOrderIds, setSessionOrderIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('rm0_my_order_ids');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        // ignore
      }
    }
    return [];
  });

  // Persistent Live Chat (Laxmi Enquiries) State
  const [liveChats, setLiveChats] = useState<LiveChatSession[]>(() => {
    const saved = localStorage.getItem('rm0_live_chats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return INITIAL_LIVE_CHATS;
  });

  // Main-Admin-Managed Chat-Only Sub-Panels State (Synced with Firestore & Cross-Tab)
  const [chatSubPanels, setChatSubPanels] = useState<ChatSubPanelRecord[]>(() => {
    const saved = localStorage.getItem('rm0_chat_subpanels');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [];
  });

  // Main Admin Custom Passkey State (Synced with Firestore adminSecurity/master_gate + Cross-Tab)
  const [customAdminPasskey, setCustomAdminPasskey] = useState<string | null>(() => {
    const saved = localStorage.getItem(CUSTOM_ADMIN_KEY_STORAGE);
    return saved && saved.trim().length >= 6 ? saved.trim() : null;
  });
  const [adminPasskeyUpdatedAt, setAdminPasskeyUpdatedAt] = useState<string | null>(() => {
    return localStorage.getItem('rm0_custom_admin_key_updated_at');
  });

  const isAdminUser = Boolean(
    currentUser &&
      currentUser.emailVerified &&
      currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const triggerToast = (msg: string, action?: { label: string; onClick: () => void }) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    setToastAction(action || null);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setToastAction(null);
    }, 3800);
  };

  // Keep mutable refs synced with latest collections for safe async batch cleanup
  const productsRef = useRef<RentalProduct[]>(products);
  const ordersRef = useRef<RentalOrder[]>(orders);
  const kycListRef = useRef<KycRecord[]>(kycList);
  const notificationsRef = useRef<AppNotification[]>(notifications);
  const userLogsRef = useRef<UserActivityLog[]>(userLogs);
  const customerAccountsRef = useRef<CustomerAccountRecord[]>(customerAccounts);
  const liveChatsRef = useRef<LiveChatSession[]>(liveChats);
  const chatSubPanelsRef = useRef<ChatSubPanelRecord[]>(chatSubPanels);
  const visitorLogsRef = useRef<VisitorIpLog[]>(visitorLogs);

  useEffect(() => {
    productsRef.current = products;
    try {
      localStorage.setItem('rm0_products', JSON.stringify(products));
    } catch {
      // ignore storage quota errors
    }

    // Keep active cart items synced with live catalog offer pricing & deposit updates
    const byId = new Map(products.map((p) => [p.id, p]));
    setCart((prev) => {
      let changed = false;
      const next = prev.map((entry) => {
        const live = byId.get(entry.product.id);
        if (!live) return entry;
        if (
          live.rent3m !== entry.product.rent3m ||
          live.rent6m !== entry.product.rent6m ||
          live.rent12m !== entry.product.rent12m ||
          live.rent24m !== entry.product.rent24m ||
          live.securityDeposit !== entry.product.securityDeposit ||
          live.originalSecurityDeposit !== entry.product.originalSecurityDeposit ||
          live.originalRent12m !== entry.product.originalRent12m ||
          live.stockCount !== entry.product.stockCount
        ) {
          changed = true;
          return { ...entry, product: live };
        }
        return entry;
      });
      return changed ? next : prev;
    });
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlist]);

  // Persist local state for seamless guest checkout, accounts, live chat & reload durability
  useEffect(() => {
    ordersRef.current = orders;
    localStorage.setItem('rm0_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    kycListRef.current = kycList;
    localStorage.setItem('rm0_kyc', JSON.stringify(kycList));
  }, [kycList]);

  useEffect(() => {
    notificationsRef.current = notifications;
    localStorage.setItem('rm0_notifs', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    userLogsRef.current = userLogs;
    localStorage.setItem('rm0_logs', JSON.stringify(userLogs));
  }, [userLogs]);

  useEffect(() => {
    customerAccountsRef.current = customerAccounts;
    localStorage.setItem('rm0_customer_accounts', JSON.stringify(customerAccounts));
    if (customerAccounts.length > 0) {
      localStorage.setItem(ACCOUNTS_SEEDED_STORAGE_KEY, 'true');
    }
  }, [customerAccounts]);

  useEffect(() => {
    if (activeCustomer) {
      localStorage.setItem('rm0_active_customer', JSON.stringify(activeCustomer));
    } else {
      localStorage.removeItem('rm0_active_customer');
    }
  }, [activeCustomer]);

  useEffect(() => {
    localStorage.setItem('rm0_my_order_ids', JSON.stringify(sessionOrderIds));
  }, [sessionOrderIds]);

  useEffect(() => {
    liveChatsRef.current = liveChats;
    localStorage.setItem('rm0_live_chats', JSON.stringify(liveChats));
    if (liveChats.length > 0) {
      localStorage.setItem(CHATS_SEEDED_STORAGE_KEY, 'true');
    }
  }, [liveChats]);

  useEffect(() => {
    chatSubPanelsRef.current = chatSubPanels;
    localStorage.setItem('rm0_chat_subpanels', JSON.stringify(chatSubPanels));
  }, [chatSubPanels]);

  // Dynamically apply site-wide SEO metadata to document.head whenever seoConfig loads or updates
  useEffect(() => {
    localStorage.setItem(SEO_STORAGE_KEY, JSON.stringify(seoConfig));
    applySeoMetadataToDocument(seoConfig);
  }, [seoConfig]);

  useEffect(() => {
    visitorLogsRef.current = visitorLogs;
    localStorage.setItem(VISITOR_LOGS_STORAGE_KEY, JSON.stringify(visitorLogs));
  }, [visitorLogs]);

  // Automatically log every visited user's IP address into Firebase + localStorage once IP resolves
  useEffect(() => {
    if (!detectedIpLocation?.ip) return;
    const ip = detectedIpLocation.ip.trim();
    if (!ip) return;

    const currentPath =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}${window.location.hash}` || '/'
        : '/';
    const referrer =
      typeof document !== 'undefined' && document.referrer ? document.referrer : 'Direct';
    const userAgent =
      typeof navigator !== 'undefined' ? navigator.userAgent : 'Web Browser';

    const alreadyLoggedSessionIp =
      typeof sessionStorage !== 'undefined'
        ? sessionStorage.getItem(VISITOR_SESSION_LOGGED_KEY)
        : null;
    const isNewSessionVisit = alreadyLoggedSessionIp !== ip;

    if (isNewSessionVisit && typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(VISITOR_SESSION_LOGGED_KEY, ip);
    }

    const { record, nextList } = upsertVisitorIpRecord(visitorLogsRef.current, {
      ipAddress: ip,
      city: detectedIpLocation.city,
      region: detectedIpLocation.region,
      country: detectedIpLocation.country,
      pincode: detectedIpLocation.pincode,
      path: currentPath,
      referrer,
      userAgent,
      visitorType: activeCustomer ? 'Customer' : 'Guest',
      customerName: activeCustomer?.fullName || '',
      customerEmail: activeCustomer?.email || '',
      incrementVisitCount: isNewSessionVisit,
    });

    visitorLogsRef.current = nextList;
    setVisitorLogs(nextList);
    broadcastLiveSync('SYNC_VISITORS', nextList);

    setDoc(doc(db, 'visitorLogs', record.id), record).catch((err) => {
      console.warn('Visitor IP cloud sync deferred:', err);
    });
  }, [detectedIpLocation, activeCustomer]);

  // Real-time Cross-Tab & Multi-Window Sync for Live Chat (Laxmi), Orders, KYC, Accounts, Logs, Products, SEO & Visitor IPs
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === DELETED_IDS_STORAGE_KEY && e.newValue) {
        deletedIdsRef.current = readDeletedEntityIdsMap();
      } else if (e.key === 'rm0_live_chats' && e.newValue) {
        try {
          setLiveChats(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_orders' && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_kyc' && e.newValue) {
        try {
          setKycList(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_notifs' && e.newValue) {
        try {
          setNotifications(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_products' && e.newValue) {
        try {
          setProducts(normalizeCatalogProducts(JSON.parse(e.newValue)));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_chat_subpanels' && e.newValue) {
        try {
          setChatSubPanels(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_customer_accounts' && e.newValue) {
        try {
          setCustomerAccounts(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === 'rm0_logs' && e.newValue) {
        try {
          setUserLogs(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === SEO_STORAGE_KEY && e.newValue) {
        try {
          setSeoConfig(sanitizeSeoConfig(JSON.parse(e.newValue)));
        } catch {
          // ignore
        }
      } else if (e.key === VISITOR_LOGS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setVisitorLogs(sortVisitorLogsNewestFirst(parsed));
        } catch {
          // ignore
        }
      } else if (e.key === CUSTOM_ADMIN_KEY_STORAGE) {
        setCustomAdminPasskey(
          e.newValue && e.newValue.trim().length >= 6 ? e.newValue.trim() : null
        );
      }
    };
    window.addEventListener('storage', handleStorageSync);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('rentmojo_live_sync');
      bc.onmessage = (ev) => {
        if (ev.data?.type === 'SYNC_CHATS' && Array.isArray(ev.data.payload)) {
          setLiveChats(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_ORDERS' && Array.isArray(ev.data.payload)) {
          setOrders(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_KYC' && Array.isArray(ev.data.payload)) {
          setKycList(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_LOGS' && Array.isArray(ev.data.payload)) {
          setUserLogs(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_NOTIFS' && Array.isArray(ev.data.payload)) {
          setNotifications(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_PRODUCTS' && Array.isArray(ev.data.payload)) {
          setProducts(normalizeCatalogProducts(ev.data.payload));
        } else if (ev.data?.type === 'SYNC_SUBPANELS' && Array.isArray(ev.data.payload)) {
          setChatSubPanels(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_ACCOUNTS' && Array.isArray(ev.data.payload)) {
          setCustomerAccounts(ev.data.payload);
        } else if (ev.data?.type === 'SYNC_SEO' && ev.data.payload) {
          setSeoConfig(sanitizeSeoConfig(ev.data.payload));
        } else if (ev.data?.type === 'SYNC_VISITORS' && Array.isArray(ev.data.payload)) {
          setVisitorLogs(sortVisitorLogsNewestFirst(ev.data.payload));
        } else if (ev.data?.type === 'SYNC_ADMIN_KEY') {
          const nextKey = typeof ev.data.payload === 'string' ? ev.data.payload.trim() : '';
          setCustomAdminPasskey(nextKey.length >= 6 ? nextKey : null);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorageSync);
      bc?.close();
    };
  }, []);

  // 1. Firebase Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          emailVerified: user.emailVerified,
        });
      } else {
        setCurrentUser(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 2. Public Firestore Listeners (Catalog Products & Admin Bank/QR Payment Config)
  useEffect(() => {
    if (!authReady) return;

    const productsRefFS = collection(db, 'products');
    const unsubProducts = onSnapshot(
      query(productsRefFS, where('stockCount', '>=', 0)),
      (snap) => {
        const deletedProductSet = new Set(deletedIdsRef.current.products);
        const isCatalogCleared = localStorage.getItem(PRODUCTS_CLEARED_STORAGE_KEY) === 'true';

        if (!snap.empty) {
          const loadedFromFs: RentalProduct[] = snap.docs
            .filter((d) => !deletedProductSet.has(d.id))
            .map((d) => {
              const data = d.data();
              const initMatch = INITIAL_PRODUCTS.find((ip) => ip.id === d.id);
              const rawImg = String(data.imageUrl || '');
              // Always prefer the product-specific Amazon.in image from INITIAL_PRODUCTS for built-in SKUs
              const resolvedPrimaryImg = initMatch
                ? initMatch.imageUrl
                : rawImg || HERO_IMAGE_URL;
              const resolvedCategory =
                (data.category as ProductCategory) || initMatch?.category || 'mobiles';
              const resolvedSubCategory =
                initMatch?.subCategory || (data.subCategory ? String(data.subCategory) : undefined);
              const rawGallery =
                initMatch?.galleryImages && initMatch.galleryImages.length > 0
                  ? initMatch.galleryImages
                  : Array.isArray(data.galleryImages) && data.galleryImages.length > 0
                    ? (data.galleryImages as string[])
                    : [resolvedPrimaryImg];
              const resolvedGallery = ensureMinimumProductGallery({
                imageUrl: resolvedPrimaryImg,
                galleryImages: rawGallery,
                category: resolvedCategory,
                subCategory: resolvedSubCategory,
              }).map((s) => s.url);

              const rawMapped: RentalProduct = {
                id: d.id,
                name: String(initMatch?.name || data.name || ''),
                category: resolvedCategory,
                subCategory: resolvedSubCategory,
                brand: String(data.brand || initMatch?.brand || '').replace(/Rentm0j0/gi, 'Rentmojo'),
                shortSpec: String(initMatch?.shortSpec || data.shortSpec || '').replace(
                  /Rentm0j0/gi,
                  'Rentmojo'
                ),
                description: String(initMatch?.description || data.description || '').replace(
                  /Rentm0j0/gi,
                  'Rentmojo'
                ),
                imageUrl: resolvedPrimaryImg,
                galleryImages: resolvedGallery,
                dimensions: initMatch?.dimensions,
                material: initMatch?.material,
                capacity: initMatch?.capacity,
                starRating: initMatch?.starRating,
                highlights: initMatch?.highlights,
                rent3m: Number(data.rent3m ?? initMatch?.rent3m ?? 0),
                rent6m: Number(data.rent6m ?? initMatch?.rent6m ?? 0),
                rent12m: Number(data.rent12m ?? initMatch?.rent12m ?? 0),
                rent24m: Number(data.rent24m ?? initMatch?.rent24m ?? 0),
                securityDeposit: Number(data.securityDeposit ?? initMatch?.securityDeposit ?? 0),
                stockCount: Number(data.stockCount ?? initMatch?.stockCount ?? 0),
                featured: Boolean(data.featured ?? initMatch?.featured),
                deliveryHours: Number(data.deliveryHours ?? 48),
                updatedBy: data.updatedBy ? String(data.updatedBy) : initMatch?.updatedBy,
              };

              const normalizedProd = applyBuiltInMobileSpecialOffer(rawMapped);

              // One-time Firestore sync when Admin is signed in & Firestore still holds pre-offer legacy mobile prices
              if (
                isAdminUser &&
                currentUser &&
                !isCatalogCleared &&
                !upgradedOfferIdsRef.current.has(d.id) &&
                (normalizedProd.rent3m !== rawMapped.rent3m ||
                  normalizedProd.rent6m !== rawMapped.rent6m ||
                  normalizedProd.rent12m !== rawMapped.rent12m ||
                  normalizedProd.rent24m !== rawMapped.rent24m ||
                  normalizedProd.securityDeposit !== rawMapped.securityDeposit)
              ) {
                upgradedOfferIdsRef.current.add(d.id);
                updateDoc(doc(db, 'products', d.id), {
                  rent3m: normalizedProd.rent3m,
                  rent6m: normalizedProd.rent6m,
                  rent12m: normalizedProd.rent12m,
                  rent24m: normalizedProd.rent24m,
                  securityDeposit: normalizedProd.securityDeposit,
                  updatedBy: currentUser.uid,
                  updatedAt: serverTimestamp(),
                }).catch(() => {
                  // non-blocking upgrade
                });
              }

              return normalizedProd;
            });

          const fsMap = new Map(loadedFromFs.map((p) => [p.id, p]));
          const mergedCatalog: RentalProduct[] = [];

          if (!isCatalogCleared) {
            INITIAL_PRODUCTS.forEach((initProd) => {
              if (!deletedProductSet.has(initProd.id)) {
                mergedCatalog.push(fsMap.get(initProd.id) || initProd);
              }
            });
          }

          // Include any custom or recreated products added by Admin via /admin
          loadedFromFs.forEach((fsProd) => {
            if (!mergedCatalog.some((p) => p.id === fsProd.id)) {
              mergedCatalog.unshift(fsProd);
            }
          });

          setProducts(normalizeCatalogProducts(mergedCatalog));

          // If Admin is signed in and catalog wasn't deliberately cleared, backfill missing INITIAL_PRODUCTS
          if (isAdminUser && currentUser && !isCatalogCleared) {
            INITIAL_PRODUCTS.forEach(async (item) => {
              if (!fsMap.has(item.id) && !deletedProductSet.has(item.id)) {
                try {
                  await setDoc(doc(db, 'products', item.id), {
                    name: item.name,
                    category: item.category,
                    brand: item.brand,
                    shortSpec: item.shortSpec,
                    description: item.description,
                    imageUrl: item.imageUrl,
                    rent3m: item.rent3m,
                    rent6m: item.rent6m,
                    rent12m: item.rent12m,
                    rent24m: item.rent24m,
                    securityDeposit: item.securityDeposit,
                    stockCount: item.stockCount,
                    featured: item.featured,
                    deliveryHours: item.deliveryHours,
                    updatedBy: currentUser.uid,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                  });
                } catch (e) {
                  console.warn('Backfill product skipped:', e);
                }
              }
            });
          }
        } else if (isCatalogCleared || deletedProductSet.size > 0) {
          if (!snap.metadata.fromCache) {
            setProducts([]);
          }
        } else if (isAdminUser && currentUser) {
          // Seed initial catalog into Firestore when Admin first logs in
          INITIAL_PRODUCTS.forEach(async (item) => {
            try {
              await setDoc(doc(db, 'products', item.id), {
                name: item.name,
                category: item.category,
                brand: item.brand,
                shortSpec: item.shortSpec,
                description: item.description,
                imageUrl: item.imageUrl,
                rent3m: item.rent3m,
                rent6m: item.rent6m,
                rent12m: item.rent12m,
                rent24m: item.rent24m,
                securityDeposit: item.securityDeposit,
                stockCount: item.stockCount,
                featured: item.featured,
                deliveryHours: item.deliveryHours,
                updatedBy: currentUser.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (e) {
              console.warn('Catalog seed skipped:', e);
            }
          });
        }
      },
      (err) => {
        console.warn('Products listener fallback active:', err);
      }
    );

    const paymentDocRef = doc(db, 'settings', 'payment_config');
    const unsubPayment = onSnapshot(
      paymentDocRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setPaymentConfig({
            bankName: String(d.bankName || DEFAULT_PAYMENT_CONFIG.bankName).replace(
              /Rentm0j0/gi,
              'Rentmojo'
            ),
            accountHolderName: String(
              d.accountHolderName || DEFAULT_PAYMENT_CONFIG.accountHolderName
            ).replace(/Rentm0j0/gi, 'Rentmojo'),
            accountNumber: String(d.accountNumber || DEFAULT_PAYMENT_CONFIG.accountNumber),
            ifscCode: String(d.ifscCode || DEFAULT_PAYMENT_CONFIG.ifscCode),
            branchName: String(d.branchName || DEFAULT_PAYMENT_CONFIG.branchName),
            upiId: String(d.upiId || DEFAULT_PAYMENT_CONFIG.upiId).replace(
              /rentm0j0/gi,
              'rentmojo'
            ),
            qrImageUrl: String(d.qrImageUrl || ''),
            paymentNote: sanitizeCheckoutPaymentNote(
              String(d.paymentNote || DEFAULT_PAYMENT_CONFIG.paymentNote).replace(
                /Rentm0j0/gi,
                'Rentmojo'
              )
            ),
            updatedBy: String(d.updatedBy || 'system'),
          });
        }
      },
      (err) => {
        console.warn('Settings listener fallback active:', err);
      }
    );

    return () => {
      unsubProducts();
      unsubPayment();
    };
  }, [authReady, isAdminUser, currentUser]);

  // 3. Real-Time Firestore Listeners for Live Chats (Laxmi), Customer Accounts, Orders & KYC
  useEffect(() => {
    if (!authReady) return;

    // Live Chats Listener (Laxmi Enquiries & Admin Replies)
    const unsubLiveChats = onSnapshot(
      query(collection(db, 'liveChats'), where('unreadForAdmin', '>=', 0)),
      (snap) => {
        const deletedChatSet = new Set(deletedIdsRef.current.liveChats);
        if (!snap.empty) {
          const fsChats: LiveChatSession[] = snap.docs
            .filter((d) => !deletedChatSet.has(d.id))
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                customerName: String(data.customerName || ''),
                customerPhone: String(data.customerPhone || ''),
                customerEmail: String(data.customerEmail || ''),
                city: String(data.city || 'India'),
                state: String(data.state || 'Maharashtra'),
                ipAddress: String(data.ipAddress || 'Live IP'),
                enquiryProduct: String(data.enquiryProduct || ''),
                onboardingComplete: Boolean(data.onboardingComplete),
                status:
                  (data.status as LiveChatSession['status']) || 'waiting_for_admin',
                unreadForAdmin: Number(data.unreadForAdmin || 0),
                unreadForCustomer: Number(data.unreadForCustomer || 0),
                messages: Array.isArray(data.messages) ? data.messages : [],
                createdAtIso: String(data.createdAtIso || new Date().toISOString()),
                updatedAtIso: String(data.updatedAtIso || new Date().toISOString()),
              };
            });
          setLiveChats((prev) => {
            const fsMap = new Map(fsChats.map((c) => [c.id, c]));
            const merged = [...fsChats];
            prev.forEach((loc) => {
              if (!fsMap.has(loc.id) && !deletedChatSet.has(loc.id)) {
                merged.push(loc);
              }
            });
            merged.sort(
              (a, b) =>
                new Date(b.updatedAtIso).getTime() - new Date(a.updatedAtIso).getTime()
            );
            return merged;
          });
        } else if (localStorage.getItem(CHATS_SEEDED_STORAGE_KEY) !== 'true') {
          localStorage.setItem(CHATS_SEEDED_STORAGE_KEY, 'true');
          // Seed initial demo live chats once to Firestore on clean setup
          INITIAL_LIVE_CHATS.forEach(async (chat) => {
            if (!deletedChatSet.has(chat.id)) {
              try {
                await setDoc(doc(db, 'liveChats', chat.id), chat);
              } catch {
                // ignore
              }
            }
          });
        } else if (!snap.metadata.fromCache) {
          setLiveChats([]);
        }
      },
      (err) => {
        console.warn('LiveChats listener note:', err);
      }
    );

    // Customer Accounts Listener (Registered Users, Login Passwords & Live IPs)
    const unsubAccounts = onSnapshot(
      query(collection(db, 'customerAccounts'), where('loginCount', '>=', 0)),
      (snap) => {
        const deletedAccountSet = new Set(deletedIdsRef.current.customerAccounts);
        if (!snap.empty) {
          const fsAccounts: CustomerAccountRecord[] = snap.docs
            .filter((d) => !deletedAccountSet.has(d.id))
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                fullName: String(data.fullName || ''),
                email: String(data.email || ''),
                phone: String(data.phone || ''),
                passwordPlain: String(data.passwordPlain || ''),
                city: String(data.city || ''),
                state: String(data.state || 'Maharashtra'),
                pincode: String(data.pincode || '400001'),
                ipAddress: String(data.ipAddress || 'Live IP'),
                userAgent: String(data.userAgent || 'Browser'),
                createdAtIso: String(data.createdAtIso || new Date().toISOString()),
                lastLoginIso: String(data.lastLoginIso || new Date().toISOString()),
                loginCount: Number(data.loginCount || 1),
                status: data.status === 'blocked' ? 'blocked' : 'active',
              };
            });
          setCustomerAccounts((prev) => {
            const fsMap = new Map(fsAccounts.map((a) => [a.id, a]));
            const merged = [...fsAccounts];
            prev.forEach((loc) => {
              if (!fsMap.has(loc.id) && !deletedAccountSet.has(loc.id)) {
                merged.push(loc);
              }
            });
            return sortAccountsNewestFirst(merged);
          });
        } else if (localStorage.getItem(ACCOUNTS_SEEDED_STORAGE_KEY) !== 'true') {
          localStorage.setItem(ACCOUNTS_SEEDED_STORAGE_KEY, 'true');
          // Seed initial demo accounts once to Firestore on clean setup
          INITIAL_CUSTOMER_ACCOUNTS.forEach(async (acc) => {
            if (!deletedAccountSet.has(acc.id)) {
              try {
                await setDoc(doc(db, 'customerAccounts', acc.id), acc);
              } catch {
                // ignore
              }
            }
          });
        } else if (!snap.metadata.fromCache) {
          setCustomerAccounts([]);
        }
      },
      (err) => {
        console.warn('CustomerAccounts listener note:', err);
      }
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), where('monthlyRentTotal', '>=', 0)),
      (snap) => {
        const deletedOrderSet = new Set(deletedIdsRef.current.orders);
        if (!snap.empty) {
          const fsOrders: RentalOrder[] = snap.docs
            .filter((d) => !deletedOrderSet.has(d.id))
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                orderCode: String(data.orderCode),
                userId: String(data.userId),
                checkoutType: data.checkoutType === 'guest' ? 'guest' : 'account',
                customerName: String(data.customerName),
                customerEmail: String(data.customerEmail),
                customerPhone: String(data.customerPhone),
                shippingAddress: String(data.shippingAddress),
                city: String(data.city),
                pincode: String(data.pincode),
                itemsSummary: String(data.itemsSummary),
                primaryProductId: String(data.primaryProductId),
                tenureMonths: (Number(data.tenureMonths) as TenureMonths) || 12,
                monthlyRentTotal: Number(data.monthlyRentTotal || 0),
                refundableDepositTotal: Number(data.refundableDepositTotal || 0),
                payableNowTotal: Number(data.payableNowTotal || 0),
                utrNumber: String(data.utrNumber || ''),
                paymentScreenshotDataUrl: String(data.paymentScreenshotDataUrl || ''),
                paymentMethod:
                  data.paymentMethod === 'bank_transfer'
                    ? 'bank_transfer'
                    : data.paymentMethod === 'card_payment_link'
                    ? 'card_payment_link'
                    : 'upi_qr',
                paymentStatus: data.paymentStatus || 'pending_verification',
                orderStatus: data.orderStatus || 'processing',
                kycStatus: data.kycStatus || 'submitted',
                guaranteedDeliveryBy: String(data.guaranteedDeliveryBy || ''),
                deliveryState:
                  typeof data.deliveryState === 'string' && data.deliveryState.trim()
                    ? data.deliveryState.trim()
                    : undefined,
                trackingState:
                  typeof data.trackingState === 'string' &&
                  getTrackingStageMeta(data.trackingState as OrderTrackingStage)
                    ? (data.trackingState as OrderTrackingStage)
                    : undefined,
                trackingLocation:
                  typeof data.trackingLocation === 'string' && data.trackingLocation.trim()
                    ? data.trackingLocation.trim()
                    : undefined,
                trackingNote:
                  typeof data.trackingNote === 'string' && data.trackingNote.trim()
                    ? data.trackingNote.trim()
                    : undefined,
                trackingUpdatedAtIso:
                  typeof data.trackingUpdatedAtIso === 'string' && data.trackingUpdatedAtIso.trim()
                    ? data.trackingUpdatedAtIso.trim()
                    : undefined,
                createdAtIso:
                  typeof data.createdAt?.toDate === 'function'
                    ? data.createdAt.toDate().toISOString()
                    : typeof data.createdAtIso === 'string' && data.createdAtIso
                      ? data.createdAtIso
                      : new Date().toISOString(),
              };
            });
          setOrders((prev) => {
            const merged = [...fsOrders];
            prev.forEach((localOrd) => {
              if (!merged.some((m) => m.id === localOrd.id) && !deletedOrderSet.has(localOrd.id)) {
                merged.push(localOrd);
              }
            });
            return merged;
          });
        } else if (!snap.metadata.fromCache) {
          setOrders([]);
        }
      },
      (err) => {
        console.warn('Orders listener note:', err);
      }
    );

    const unsubKyc = onSnapshot(
      collection(db, 'kycSubmissions'),
      (snap) => {
        const deletedKycSet = new Set(deletedIdsRef.current.kyc);
        if (!snap.empty) {
          const fsKyc: KycRecord[] = snap.docs
            .filter((d) => !deletedKycSet.has(d.id))
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                userId: String(data.userId),
                orderId: String(data.orderId),
                fullName: String(data.fullName),
                email: String(data.email),
                phone: String(data.phone),
                fullAddress: String(data.fullAddress),
                pincode: String(data.pincode),
                aadhaarNumber: String(data.aadhaarNumber),
                panNumber: String(data.panNumber),
                aadhaarPhotoDataUrl: String(data.aadhaarPhotoDataUrl),
                panPhotoDataUrl: String(data.panPhotoDataUrl),
                status: data.status || 'submitted',
                adminRemarks: String(data.adminRemarks || ''),
                createdAtIso: new Date().toISOString(),
              };
            });
          setKycList((prev) => {
            const merged = [...fsKyc];
            prev.forEach((localK) => {
              if (!merged.some((m) => m.id === localK.id) && !deletedKycSet.has(localK.id)) {
                merged.push(localK);
              }
            });
            return merged;
          });
        } else if (!snap.metadata.fromCache) {
          setKycList([]);
        }
      },
      (err) => {
        console.warn('KYC listener note:', err);
      }
    );

    // Chat Manager Sub-Panels Real-Time Listener (Enables instant revocation across devices)
    const unsubSubPanels = onSnapshot(
      query(collection(db, 'chatSubPanels'), where('scope', '==', 'chat_only')),
      (snap) => {
        const deletedPanelsSet = new Set(deletedIdsRef.current.chatSubPanels);
        const fsPanels: ChatSubPanelRecord[] = snap.docs
          .filter((d) => !deletedPanelsSet.has(d.id))
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              panelCode: String(data.panelCode || ''),
              managerName: String(data.managerName || ''),
              roleNote: String(data.roleNote || ''),
              accessKey: String(data.accessKey || ''),
              scope: 'chat_only',
              status: data.status === 'closed' ? 'closed' : 'active',
              createdBy: String(data.createdBy || 'main_admin'),
              createdAtIso: String(data.createdAtIso || new Date().toISOString()),
              updatedAtIso: String(data.updatedAtIso || new Date().toISOString()),
              lastActiveIso: String(data.lastActiveIso || ''),
              repliesCount: Number(data.repliesCount || 0),
            };
          });
        fsPanels.sort(
          (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
        );
        setChatSubPanels(fsPanels);
      },
      (err) => {
        console.warn('ChatSubPanels listener note:', err);
      }
    );

    // Main Admin Custom Passkey Real-Time Listener (Direct document get only)
    const unsubAdminSecurity = onSnapshot(
      doc(db, 'adminSecurity', ADMIN_SECURITY_DOC_ID),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const syncedKey = typeof data.adminPasskey === 'string' ? data.adminPasskey.trim() : '';
          if (syncedKey.length >= 6) {
            setCustomAdminPasskey(syncedKey);
            localStorage.setItem(CUSTOM_ADMIN_KEY_STORAGE, syncedKey);
          }
          if (typeof data.updatedAtIso === 'string') {
            setAdminPasskeyUpdatedAt(data.updatedAtIso);
            localStorage.setItem('rm0_custom_admin_key_updated_at', data.updatedAtIso);
          }
        }
      },
      (err) => {
        console.warn('AdminSecurity listener note:', err);
      }
    );

    // Site-Wide SEO Configuration Real-Time Listener (Public direct doc get)
    const unsubSeoConfig = onSnapshot(
      doc(db, 'seoSettings', SEO_CONFIG_DOC_ID),
      (snap) => {
        if (snap.exists()) {
          const syncedSeo = sanitizeSeoConfig(snap.data() as Partial<SiteSeoConfig>);
          setSeoConfig(syncedSeo);
        }
      },
      (err) => {
        console.warn('SEO settings listener note:', err);
      }
    );

    // Visited Users IP Tracker Real-Time Listener
    const unsubVisitorLogs = onSnapshot(
      query(collection(db, 'visitorLogs'), where('visitCount', '>=', 1)),
      (snap) => {
        if (!snap.empty) {
          const fsVisitors: VisitorIpLog[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ipAddress: String(data.ipAddress || 'Unknown IP'),
              city: String(data.city || ''),
              region: String(data.region || ''),
              country: String(data.country || 'India'),
              pincode: String(data.pincode || ''),
              landingPath: String(data.landingPath || '/'),
              lastPath: String(data.lastPath || '/'),
              referrer: String(data.referrer || 'Direct'),
              deviceType:
                data.deviceType === 'Mobile' || data.deviceType === 'Tablet'
                  ? data.deviceType
                  : 'Desktop',
              browserSummary: String(data.browserSummary || 'Web Browser'),
              visitorType:
                data.visitorType === 'Customer' || data.visitorType === 'Admin'
                  ? data.visitorType
                  : 'Guest',
              customerName: String(data.customerName || ''),
              customerEmail: String(data.customerEmail || ''),
              visitCount: Number(data.visitCount || 1),
              recentPaths: Array.isArray(data.recentPaths)
                ? data.recentPaths.map((p) => String(p)).slice(0, 10)
                : ['/'],
              firstSeenIso: String(data.firstSeenIso || new Date().toISOString()),
              lastSeenIso: String(data.lastSeenIso || new Date().toISOString()),
            };
          });
          setVisitorLogs((prev) => {
            const map = new Map<string, VisitorIpLog>();
            prev.forEach((v) => map.set(v.id, v));
            fsVisitors.forEach((v) => {
              const existing = map.get(v.id);
              if (
                !existing ||
                new Date(v.lastSeenIso).getTime() >= new Date(existing.lastSeenIso).getTime()
              ) {
                map.set(v.id, v);
              }
            });
            return sortVisitorLogsNewestFirst(Array.from(map.values()));
          });
        } else if (!snap.metadata.fromCache) {
          visitorLogsRef.current = [];
          setVisitorLogs([]);
        }
      },
      (err) => {
        console.warn('VisitorLogs listener note:', err);
      }
    );

    return () => {
      unsubLiveChats();
      unsubAccounts();
      unsubOrders();
      unsubKyc();
      unsubSubPanels();
      unsubAdminSecurity();
      unsubSeoConfig();
      unsubVisitorLogs();
    };
  }, [authReady]);

  // Helper to record User Activity Log
  const recordActivityLog = async (
    action: string,
    details: string,
    category: UserActivityLog['category'],
    actorEmailOverride?: string
  ) => {
    const logId = `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newLog: UserActivityLog = {
      id: logId,
      userId: activeCustomer?.id || currentUser?.uid || 'guest_session',
      userEmail: (
        actorEmailOverride ||
        activeCustomer?.email ||
        currentUser?.email ||
        'guest@rentmojo.in'
      ).slice(0, 140),
      action: action.slice(0, 120),
      details: details.slice(0, 600),
      category,
      createdAtIso: new Date().toISOString(),
    };
    setUserLogs((prev) => [newLog, ...prev]);

    try {
      await setDoc(doc(db, 'userLogs', logId), {
        userId: newLog.userId,
        userEmail: newLog.userEmail,
        action: newLog.action,
        details: newLog.details,
        category: newLog.category,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Cloud log sync deferred:', err);
    }
  };

  // Helper to create Notification
  const createAppNotification = async (
    targetUserId: string,
    title: string,
    message: string,
    type: AppNotification['type']
  ) => {
    const notifId = `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newNotif: AppNotification = {
      id: notifId,
      targetUserId,
      actorId: activeCustomer?.id || currentUser?.uid || 'guest_session',
      title: title.slice(0, 140),
      message: message.slice(0, 600),
      type,
      read: false,
      createdAtIso: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);

    try {
      await setDoc(doc(db, 'notifications', notifId), {
        targetUserId: newNotif.targetUserId,
        actorId: newNotif.actorId,
        title: newNotif.title,
        message: newNotif.message,
        type: newNotif.type,
        read: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Cloud notification sync deferred:', err);
    }
  };

  const broadcastLiveSync = (
    type:
      | 'SYNC_CHATS'
      | 'SYNC_ORDERS'
      | 'SYNC_KYC'
      | 'SYNC_LOGS'
      | 'SYNC_NOTIFS'
      | 'SYNC_PRODUCTS'
      | 'SYNC_ACCOUNTS'
      | 'SYNC_SUBPANELS'
      | 'SYNC_ADMIN_KEY'
      | 'SYNC_SEO'
      | 'SYNC_VISITORS',
    payload: unknown
  ) => {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const bc = new BroadcastChannel('rentmojo_live_sync');
        bc.postMessage({ type, payload });
        bc.close();
      } catch {
        // ignore
      }
    }
  };

  const deleteFirestoreDocsInChunks = async (collectionName: string, ids: readonly string[]) => {
    const uniqueIds = Array.from(new Set(ids.filter((id) => id.trim().length > 0)));
    if (uniqueIds.length === 0) return;
    const chunks = chunkIdsForBatchDelete(uniqueIds, 25);
    for (const chunk of chunks) {
      await Promise.all(
        chunk.map((id) =>
          deleteDoc(doc(db, collectionName, id)).catch((err) => {
            console.warn(`Cloud delete note (${collectionName}/${id}):`, err);
          })
        )
      );
    }
  };

  const handleRegisterCustomer = async (newAccount: CustomerAccountRecord) => {
    unmarkEntityIdDeleted('customerAccounts', newAccount.id);
    setCustomerAccounts((prev) => {
      const next = sortAccountsNewestFirst([
        newAccount,
        ...prev.filter((a) => a.id !== newAccount.id),
      ]);
      broadcastLiveSync('SYNC_ACCOUNTS', next);
      return next;
    });
    setActiveCustomer(newAccount);

    try {
      await setDoc(doc(db, 'customerAccounts', newAccount.id), newAccount);
    } catch (err) {
      console.warn('Cloud customer account sync note:', err);
    }

    await recordActivityLog(
      'New Customer Account Created',
      `Name: ${newAccount.fullName} | Email: ${newAccount.email} | Phone: ${newAccount.phone} | IP: ${newAccount.ipAddress} | Location: ${newAccount.city}, ${newAccount.state} (${newAccount.pincode})`,
      'auth',
      newAccount.email
    );
    await createAppNotification(
      'ADMIN',
      `New Account Registered: ${newAccount.fullName}`,
      `Email: ${newAccount.email} | Phone: ${newAccount.phone} | IP: ${newAccount.ipAddress} (${newAccount.city}, ${newAccount.state})`,
      'order'
    );
    triggerToast(`Welcome to Rentmojo, ${newAccount.fullName}! Account created.`);
  };

  const handleLoginCustomer = async (loggedAccount: CustomerAccountRecord) => {
    setCustomerAccounts((prev) => {
      const next = prev.map((a) => (a.id === loggedAccount.id ? loggedAccount : a));
      broadcastLiveSync('SYNC_ACCOUNTS', next);
      return next;
    });
    setActiveCustomer(loggedAccount);

    try {
      await setDoc(doc(db, 'customerAccounts', loggedAccount.id), loggedAccount, {
        merge: true,
      });
    } catch (err) {
      console.warn('Cloud customer login sync note:', err);
    }

    await recordActivityLog(
      'Customer Account Logged In',
      `User: ${loggedAccount.fullName} (${loggedAccount.email}) | Phone: ${loggedAccount.phone} | IP: ${loggedAccount.ipAddress} | Login #${loggedAccount.loginCount}`,
      'auth',
      loggedAccount.email
    );
    triggerToast(`Welcome back, ${loggedAccount.fullName}!`);
  };

  const handleToggleCustomerStatus = async (
    accountId: string,
    nextStatus: 'active' | 'blocked'
  ) => {
    let targetUpdated: CustomerAccountRecord | null = null;
    setCustomerAccounts((prev) => {
      const next = prev.map((a) => {
        if (a.id === accountId) {
          targetUpdated = { ...a, status: nextStatus };
          return targetUpdated;
        }
        return a;
      });
      broadcastLiveSync('SYNC_ACCOUNTS', next);
      return next;
    });
    if (activeCustomer?.id === accountId && nextStatus === 'blocked') {
      setActiveCustomer(null);
    }
    if (targetUpdated) {
      try {
        await setDoc(doc(db, 'customerAccounts', accountId), targetUpdated, { merge: true });
      } catch (err) {
        console.warn('Cloud customer status sync note:', err);
      }
    }
    await recordActivityLog(
      `Admin Updated Customer Account Status (${nextStatus.toUpperCase()})`,
      `Account ID: ${accountId} set to ${nextStatus}`,
      'admin'
    );
  };

  const handleUpsertChatSession = async (
    updatedSession: LiveChatSession,
    notifyAdmin = false
  ) => {
    unmarkEntityIdDeleted('liveChats', updatedSession.id);
    localStorage.setItem(CHATS_SEEDED_STORAGE_KEY, 'true');
    setLiveChats((prev) => {
      const exists = prev.some((c) => c.id === updatedSession.id);
      const next = exists
        ? prev.map((c) => (c.id === updatedSession.id ? updatedSession : c))
        : [updatedSession, ...prev];
      broadcastLiveSync('SYNC_CHATS', next);
      return next;
    });

    try {
      await setDoc(doc(db, 'liveChats', updatedSession.id), updatedSession);
    } catch (err) {
      console.warn('Cloud live chat sync note:', err);
    }

    if (notifyAdmin) {
      await recordActivityLog(
        `Laxmi Live Chat Enquiry from ${updatedSession.customerName || 'Customer'}`,
        `Phone: ${updatedSession.customerPhone} | IP: ${updatedSession.ipAddress} | Query: ${updatedSession.enquiryProduct}`,
        'checkout',
        updatedSession.customerEmail || 'livechat@rentmojo.in'
      );
    }
  };

  const handleAdminReplyChat = async (
    chatId: string,
    replyText: string,
    nextStatus?: LiveChatSession['status'],
    senderLabel?: string
  ) => {
    const nowIso = new Date().toISOString();
    const resolvedSenderName = (senderLabel || 'Rentmojo Live Support').slice(0, 80);
    let updatedTargetChat: LiveChatSession | null = null;

    setLiveChats((prev) => {
      const next = prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        const updatedMessages = replyText.trim()
          ? [
              ...chat.messages,
              {
                id: `m_adm_${Date.now()}`,
                sender: 'admin' as const,
                senderName: resolvedSenderName,
                text: replyText.trim(),
                timestampIso: nowIso,
              },
            ]
          : chat.messages;
        updatedTargetChat = {
          ...chat,
          status: nextStatus || 'active_live',
          unreadForAdmin: 0,
          unreadForCustomer: replyText.trim()
            ? (chat.unreadForCustomer || 0) + 1
            : chat.unreadForCustomer,
          messages: updatedMessages,
          updatedAtIso: nowIso,
        };
        return updatedTargetChat;
      });
      broadcastLiveSync('SYNC_CHATS', next);
      return next;
    });

    if (updatedTargetChat) {
      try {
        await setDoc(doc(db, 'liveChats', chatId), updatedTargetChat);
      } catch (err) {
        console.warn('Cloud admin chat reply sync note:', err);
      }
    }

    if (replyText.trim()) {
      await recordActivityLog(
        `${resolvedSenderName} Replied in Live Chat (${chatId})`,
        `Reply: ${replyText.trim().slice(0, 200)}`,
        'admin'
      );
    }
  };

  // Main Admin Chat-Only Sub-Panel Handlers (Create / Close / Reopen / Rotate Key / Delete)
  const handleCreateChatSubPanel = async (panel: ChatSubPanelRecord) => {
    setChatSubPanels((prev) => {
      const next = [panel, ...prev];
      broadcastLiveSync('SYNC_SUBPANELS', next);
      return next;
    });
    try {
      await setDoc(doc(db, 'chatSubPanels', panel.id), panel);
    } catch (err) {
      console.warn('Cloud chatSubPanel create sync note:', err);
    }
    await recordActivityLog(
      `Created Chat Manager Sub-Panel (${panel.panelCode})`,
      `Manager: ${panel.managerName} | Scope: chat_only | Status: active`,
      'admin'
    );
  };

  const handleUpdateChatSubPanel = async (
    panelId: string,
    updates: Partial<ChatSubPanelRecord>
  ) => {
    const nowIso = new Date().toISOString();
    let updatedPanel: ChatSubPanelRecord | null = null;
    setChatSubPanels((prev) => {
      const next = prev.map((p) => {
        if (p.id !== panelId) return p;
        updatedPanel = {
          ...p,
          ...updates,
          scope: 'chat_only',
          updatedAtIso: nowIso,
        };
        return updatedPanel;
      });
      broadcastLiveSync('SYNC_SUBPANELS', next);
      return next;
    });
    if (updatedPanel) {
      try {
        await setDoc(doc(db, 'chatSubPanels', panelId), updatedPanel);
      } catch (err) {
        console.warn('Cloud chatSubPanel update sync note:', err);
      }
      if (updates.status) {
        await recordActivityLog(
          updates.status === 'closed'
            ? `Closed Chat Sub-Panel (${(updatedPanel as ChatSubPanelRecord).panelCode})`
            : `Reopened Chat Sub-Panel (${(updatedPanel as ChatSubPanelRecord).panelCode})`,
          `Manager: ${(updatedPanel as ChatSubPanelRecord).managerName} | Status: ${updates.status}`,
          'admin'
        );
      }
    }
  };

  const handleDeleteChatSubPanel = async (panelId: string) => {
    const target = chatSubPanelsRef.current.find((p) => p.id === panelId);
    markEntityIdsDeleted('chatSubPanels', [panelId]);
    setChatSubPanels((prev) => {
      const next = removeRecordById(prev, panelId);
      broadcastLiveSync('SYNC_SUBPANELS', next);
      return next;
    });
    await deleteFirestoreDocsInChunks('chatSubPanels', [panelId]);
    if (target) {
      await recordActivityLog(
        `Deleted Chat Sub-Panel (${target.panelCode})`,
        `Removed chat-only sub-panel for ${target.managerName}`,
        'admin'
      );
    }
  };

  const handleClearAllChatSubPanels = async () => {
    const ids = chatSubPanelsRef.current.map((p) => p.id);
    markEntityIdsDeleted('chatSubPanels', ids);
    setChatSubPanels([]);
    broadcastLiveSync('SYNC_SUBPANELS', []);
    await deleteFirestoreDocsInChunks('chatSubPanels', ids);
    await recordActivityLog(
      'Admin Cleared All Chat Sub-Panels',
      `Deleted ${ids.length} chat-only manager sub-panel(s).`,
      'admin'
    );
  };

  const handleTouchSubPanelActivity = async (panelId: string, incrementReply = false) => {
    const nowIso = new Date().toISOString();
    const target = chatSubPanels.find((p) => p.id === panelId);
    if (!target || target.status !== 'active') return;
    await handleUpdateChatSubPanel(panelId, {
      lastActiveIso: nowIso,
      repliesCount: incrementReply ? (target.repliesCount || 0) + 1 : target.repliesCount || 0,
    });
  };

  const handleChangeAdminPasskey = async (nextPasskey: string | null) => {
    const nowIso = new Date().toISOString();
    const cleanNext = nextPasskey ? nextPasskey.trim() : null;

    if (cleanNext) {
      setCustomAdminPasskey(cleanNext);
      setAdminPasskeyUpdatedAt(nowIso);
      localStorage.setItem(CUSTOM_ADMIN_KEY_STORAGE, cleanNext);
      localStorage.setItem('rm0_custom_admin_key_updated_at', nowIso);
      broadcastLiveSync('SYNC_ADMIN_KEY', cleanNext);
      try {
        await setDoc(doc(db, 'adminSecurity', ADMIN_SECURITY_DOC_ID), {
          adminPasskey: cleanNext,
          updatedBy: currentUser?.email || 'main_admin',
          updatedAtIso: nowIso,
        });
      } catch (err) {
        console.warn('Cloud admin passkey sync note:', err);
      }
      await recordActivityLog(
        'Main Admin Password Updated',
        'Master /admin & Login Modal passkey was changed by Main Admin (synced across devices).',
        'admin'
      );
    } else {
      setCustomAdminPasskey(null);
      setAdminPasskeyUpdatedAt(nowIso);
      localStorage.removeItem(CUSTOM_ADMIN_KEY_STORAGE);
      localStorage.setItem('rm0_custom_admin_key_updated_at', nowIso);
      broadcastLiveSync('SYNC_ADMIN_KEY', null);
      try {
        await deleteDoc(doc(db, 'adminSecurity', ADMIN_SECURITY_DOC_ID));
      } catch (err) {
        console.warn('Cloud admin passkey reset note:', err);
      }
      await recordActivityLog(
        'Main Admin Password Reset to Default',
        'Custom passkey removed by Main Admin; default passkey restored.',
        'admin'
      );
    }
  };

  const handleMarkAdminChatRead = async (chatId: string) => {
    let targetToSync: LiveChatSession | null = null;
    setLiveChats((prev) => {
      const target = prev.find((c) => c.id === chatId);
      if (!target || (target.unreadForAdmin || 0) === 0) return prev;
      const next = prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        targetToSync = {
          ...chat,
          unreadForAdmin: 0,
        };
        return targetToSync;
      });
      broadcastLiveSync('SYNC_CHATS', next);
      return next;
    });
    if (targetToSync) {
      try {
        await setDoc(doc(db, 'liveChats', chatId), targetToSync);
      } catch (err) {
        console.warn('Cloud mark chat read sync note:', err);
      }
    }
  };

  const handleSignOut = async () => {
    setActiveCustomer(null);
    if (currentUser) {
      await signOut(auth);
    }
    triggerToast('Signed out of your Rentmojo account.');
  };

  const verifyAndApplyPincode = async (rawPin: string, closePopover = false) => {
    const cleanPin = rawPin.replace(/\D/g, '').slice(0, 6);
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setPincodeVerifiedMsg('Please enter a valid 6-digit Indian pincode (e.g. 400001, 560001).');
      triggerToast('Enter a valid 6-digit Indian pincode.');
      return;
    }

    setIsCheckingPincode(true);
    try {
      const lookup = await lookupIndianPincode(cleanPin);
      const deliveryDate = formatGuaranteed48hDate();
      const areaDisplay = lookup.area
        ? `${lookup.area}, ${lookup.cityArea}`
        : lookup.cityArea;
      setPincodeInput(cleanPin);
      setHeaderPincodeQuery(cleanPin);
      setSelectedCity(lookup.cityArea || 'All Over India');
      setDetectedIpLocation((prev) => ({
        city: lookup.city || prev?.city || '',
        region: lookup.state || prev?.region || '',
        country: 'India',
        cityArea: lookup.cityArea || 'All Over India',
        pincode: cleanPin,
        ip: prev?.ip || '',
        source: 'pincode',
      }));
      setPincodeVerifiedMsg(
        `All Over India · Guaranteed 48-Hour Delivery to ${cleanPin} (${areaDisplay}) by ${deliveryDate}`
      );
      recordActivityLog(
        '48-Hour Pincode Eligibility Verified',
        `Checked pincode ${cleanPin} (${areaDisplay}) — Guaranteed 48h delivery confirmed.`,
        'checkout'
      );
      triggerToast(`48h Delivery confirmed for ${cleanPin} (${areaDisplay})!`);
      if (closePopover) setIsPincodePopoverOpen(false);
    } finally {
      setIsCheckingPincode(false);
    }
  };

  const handleVerifyPincode = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyAndApplyPincode(pincodeInput, false);
  };

  const handleAddToCart = (product: RentalProduct, tenure: TenureMonths = selectedTenure) => {
    if (product.stockCount <= 0) {
      triggerToast('This item is currently out of stock.');
      return;
    }
    setCart((prev) => addOrIncrementCartItem(prev, product, tenure));
    triggerToast(`Added ${product.name} (${tenure}M plan) to Cart`, {
      label: 'View Bag',
      onClick: () => {
        setIsWishlistDrawerOpen(false);
        setIsCartDrawerOpen(true);
      },
    });
  };

  const handleToggleWishlist = (
    product: RentalProduct,
    tenure: TenureMonths = selectedTenure
  ) => {
    const result = toggleWishlistEntry(wishlist, product.id, tenure);
    setWishlist(result.nextList);
    if (result.action === 'added') {
      triggerToast(`Saved ${product.name} to Wishlist`, {
        label: 'View Wishlist',
        onClick: () => {
          setIsCartDrawerOpen(false);
          setIsWishlistDrawerOpen(true);
        },
      });
    } else {
      triggerToast(`Removed ${product.name} from Wishlist`);
    }
  };

  const handleMoveCartItemToWishlist = (cartIndex: number) => {
    const { nextCart, nextWishlist, movedItem } = moveCartItemToWishlist(
      cart,
      wishlist,
      cartIndex
    );
    if (!movedItem) return;
    setCart(nextCart);
    setWishlist(nextWishlist);
    triggerToast(`Moved ${movedItem.product.name} to Wishlist`, {
      label: 'View Wishlist',
      onClick: () => {
        setIsCartDrawerOpen(false);
        setIsWishlistDrawerOpen(true);
      },
    });
  };

  const handleMoveWishlistItemToCart = (product: RentalProduct, tenure: TenureMonths) => {
    if (product.stockCount <= 0) {
      triggerToast('This item is currently out of stock.');
      return;
    }
    const { nextWishlist, nextCart, moved } = moveWishlistItemToCart(
      wishlist,
      cart,
      product,
      tenure
    );
    if (!moved) return;
    setWishlist(nextWishlist);
    setCart(nextCart);
    triggerToast(`Moved ${product.name} (${tenure}M plan) to Rental Bag`, {
      label: 'View Bag',
      onClick: () => {
        setIsWishlistDrawerOpen(false);
        setIsCartDrawerOpen(true);
      },
    });
  };

  const handleOrderNowFromWishlist = (product: RentalProduct, tenure: TenureMonths) => {
    if (product.stockCount <= 0) {
      triggerToast('This item is currently out of stock.');
      return;
    }
    const { nextWishlist, nextCart } = moveWishlistItemToCart(wishlist, cart, product, tenure);
    setWishlist(nextWishlist);
    setCart(nextCart);
    setIsWishlistDrawerOpen(false);
    setIsCheckoutModalOpen(true);
  };

  const handleMoveAllWishlistToCart = () => {
    const res = moveAllWishlistToCart(wishlist, cart, products);
    if (res.movedCount === 0) {
      triggerToast('No in-stock wishlist items available to move.');
      return;
    }
    setWishlist(res.nextWishlist);
    setCart(res.nextCart);
    setIsWishlistDrawerOpen(false);
    setIsCartDrawerOpen(true);
    triggerToast(
      `Moved ${res.movedCount} ${res.movedCount === 1 ? 'item' : 'items'} to your Rental Bag`
    );
  };

  const handleUpdateWishlistTenure = (productId: string, tenure: TenureMonths) => {
    setWishlist((prev) => updateWishlistTenure(prev, productId, tenure));
  };

  const handleRemoveWishlistItem = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setWishlist((prev) => removeWishlistEntry(prev, productId));
    if (target) {
      triggerToast(`Removed ${target.name} from Wishlist`);
    }
  };

  const handleClearWishlist = () => {
    setWishlist([]);
    triggerToast('Wishlist cleared');
  };

  const handleSubmitOrderAndKyc = async (
    payload: CheckoutSubmissionPayload
  ): Promise<string> => {
    const orderId = `ord_${Date.now()}`;
    const kycId = `kyc_${Date.now()}`;
    const orderCode = `RMJ-${Math.floor(100000 + Math.random() * 900000)}`;
    const primaryProduct = cart[0]?.product || products[0];
    const tenureMonths = cart[0]?.tenure || selectedTenure;

    const monthlyRentTotal = cart.reduce(
      (sum, item) => sum + getRentByTenure(item.product, item.tenure) * item.quantity,
      0
    );
    const refundableDepositTotal = cart.reduce(
      (sum, item) => sum + item.product.securityDeposit * item.quantity,
      0
    );
    const payableNowTotal = monthlyRentTotal + refundableDepositTotal;
    const itemsSummary = cart
      .map((c) => `${c.product.name} x${c.quantity} (${c.tenure}M)`)
      .join(', ')
      .slice(0, 950);
    const guaranteedDeliveryBy = formatGuaranteed48hDate();

    const newOrder: RentalOrder = {
      id: orderId,
      orderCode,
      userId: activeCustomer?.id || currentUser?.uid || `guest_${Date.now()}`,
      checkoutType: payload.checkoutType,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      customerPhone: payload.customerPhone,
      shippingAddress: payload.shippingAddress,
      city: payload.city,
      pincode: payload.pincode,
      itemsSummary,
      primaryProductId: primaryProduct.id,
      tenureMonths,
      monthlyRentTotal,
      refundableDepositTotal,
      payableNowTotal,
      utrNumber: payload.utrNumber,
      paymentScreenshotDataUrl: payload.paymentScreenshotDataUrl,
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'pending_verification',
      orderStatus: 'processing',
      kycStatus: 'submitted',
      guaranteedDeliveryBy,
      createdAtIso: new Date().toISOString(),
    };

    const newKyc: KycRecord = {
      id: kycId,
      userId: newOrder.userId,
      orderId,
      fullName: payload.customerName,
      email: payload.customerEmail,
      phone: payload.customerPhone,
      fullAddress: `${payload.shippingAddress}, ${payload.city}`,
      pincode: payload.pincode,
      aadhaarNumber: payload.aadhaarNumber,
      panNumber: payload.panNumber,
      aadhaarPhotoDataUrl: payload.aadhaarPhotoDataUrl,
      panPhotoDataUrl: payload.panPhotoDataUrl,
      status: 'submitted',
      adminRemarks: '',
      createdAtIso: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setKycList((prev) => [newKyc, ...prev]);
    setSessionOrderIds((prev) => (prev.includes(orderId) ? prev : [orderId, ...prev]));

    // Decrement local product stock count
    setProducts((prev) =>
      prev.map((p) => {
        const inCart = cart.find((c) => c.product.id === p.id);
        if (!inCart) return p;
        return { ...p, stockCount: Math.max(0, p.stockCount - inCart.quantity) };
      })
    );

    // Sync Order and KYC directly to Firestore
    try {
      await setDoc(doc(db, 'orders', orderId), {
        orderCode: newOrder.orderCode,
        userId: newOrder.userId,
        checkoutType: newOrder.checkoutType,
        customerName: newOrder.customerName,
        customerEmail: newOrder.customerEmail,
        customerPhone: newOrder.customerPhone,
        shippingAddress: newOrder.shippingAddress,
        city: newOrder.city,
        pincode: newOrder.pincode,
        itemsSummary: newOrder.itemsSummary,
        primaryProductId: newOrder.primaryProductId,
        tenureMonths: newOrder.tenureMonths,
        monthlyRentTotal: newOrder.monthlyRentTotal,
        refundableDepositTotal: newOrder.refundableDepositTotal,
        payableNowTotal: newOrder.payableNowTotal,
        utrNumber: newOrder.utrNumber,
        paymentScreenshotDataUrl: newOrder.paymentScreenshotDataUrl,
        paymentMethod: newOrder.paymentMethod,
        paymentStatus: 'pending_verification',
        orderStatus: 'processing',
        kycStatus: 'submitted',
        guaranteedDeliveryBy: newOrder.guaranteedDeliveryBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'kycSubmissions', kycId), {
        userId: newKyc.userId,
        orderId,
        fullName: newKyc.fullName,
        email: newKyc.email,
        phone: newKyc.phone,
        fullAddress: newKyc.fullAddress,
        pincode: newKyc.pincode,
        aadhaarNumber: newKyc.aadhaarNumber,
        panNumber: newKyc.panNumber,
        aadhaarPhotoDataUrl: newKyc.aadhaarPhotoDataUrl,
        panPhotoDataUrl: newKyc.panPhotoDataUrl,
        status: 'submitted',
        adminRemarks: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Order/KYC cloud sync note:', err);
    }

    await createAppNotification(
      activeCustomer?.id || currentUser?.uid || 'ADMIN',
      `Order ${orderCode} Placed & KYC Uploaded`,
      `Payment confirmation (${payload.utrNumber}) & Aadhaar/PAN KYC received for ${itemsSummary}. Guaranteed 48h delivery to pincode ${payload.pincode}.`,
      'order'
    );

    await recordActivityLog(
      `Order ${orderCode} & KYC Submitted (${payload.checkoutType})`,
      `${payload.customerName} ordered ${itemsSummary} | Pincode: ${payload.pincode} | UTR: ${payload.utrNumber} | Aadhaar: ${payload.aadhaarNumber} | PAN: ${payload.panNumber}`,
      'checkout',
      payload.customerEmail
    );

    return orderCode;
  };

  // Admin Handlers
  const handleAdminSaveProduct = async (product: RentalProduct, isNew: boolean) => {
    unmarkEntityIdDeleted('products', product.id);
    localStorage.removeItem(PRODUCTS_CLEARED_STORAGE_KEY);
    setProducts((prev) => {
      const next = isNew ? [product, ...prev] : prev.map((p) => (p.id === product.id ? product : p));
      broadcastLiveSync('SYNC_PRODUCTS', next);
      return next;
    });

    try {
      await setDoc(doc(db, 'products', product.id), {
        name: product.name.slice(0, 140),
        category: product.category,
        brand: product.brand.slice(0, 80),
        shortSpec: product.shortSpec.slice(0, 240),
        description: product.description.slice(0, 1200),
        imageUrl: product.imageUrl.slice(0, 600),
        rent3m: Number(product.rent3m),
        rent6m: Number(product.rent6m),
        rent12m: Number(product.rent12m),
        rent24m: Number(product.rent24m),
        securityDeposit: Number(product.securityDeposit),
        stockCount: Number(product.stockCount),
        featured: Boolean(product.featured),
        deliveryHours: Number(product.deliveryHours || 48),
        updatedBy: currentUser?.uid || 'admin_master_key',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Save product cloud note:', err);
    }

    await recordActivityLog(
      isNew ? 'Admin Added New Rental Product' : 'Admin Updated Rental Pricing / Stock',
      `${product.name} — 12M Rent: ₹${product.rent12m}/mo, Stock: ${product.stockCount} units`,
      'admin'
    );
  };

  const handleAdminDeleteProduct = async (productId: string) => {
    markEntityIdsDeleted('products', [productId]);
    setProducts((prev) => {
      const next = removeRecordById(prev, productId);
      broadcastLiveSync('SYNC_PRODUCTS', next);
      return next;
    });
    await deleteFirestoreDocsInChunks('products', [productId]);
    await recordActivityLog('Admin Deleted Product SKU', `Deleted SKU ${productId}`, 'admin');
  };

  const handleAdminClearAllProducts = async () => {
    const ids = Array.from(
      new Set([
        ...productsRef.current.map((p) => p.id),
        ...INITIAL_PRODUCTS.map((p) => p.id),
      ])
    );
    localStorage.setItem(PRODUCTS_CLEARED_STORAGE_KEY, 'true');
    markEntityIdsDeleted('products', ids);
    setProducts([]);
    broadcastLiveSync('SYNC_PRODUCTS', []);
    await deleteFirestoreDocsInChunks('products', ids);
    await recordActivityLog(
      'Admin Cleared All Catalog Products',
      `Removed ${ids.length} catalog product SKU(s).`,
      'admin'
    );
  };

  const handleAdminRestoreDefaultProducts = async () => {
    localStorage.removeItem(PRODUCTS_CLEARED_STORAGE_KEY);
    persistDeletedIdsMap({
      ...deletedIdsRef.current,
      products: [],
    });
    setProducts(INITIAL_PRODUCTS);
    broadcastLiveSync('SYNC_PRODUCTS', INITIAL_PRODUCTS);
    await recordActivityLog(
      'Admin Restored Default Product Catalog',
      `Restored ${INITIAL_PRODUCTS.length} starter catalog SKUs.`,
      'admin'
    );
  };

  const handleAdminDeleteLiveChat = async (chatId: string) => {
    localStorage.setItem(CHATS_SEEDED_STORAGE_KEY, 'true');
    markEntityIdsDeleted('liveChats', [chatId]);
    setLiveChats((prev) => {
      const next = removeRecordById(prev, chatId);
      broadcastLiveSync('SYNC_CHATS', next);
      return next;
    });
    await deleteFirestoreDocsInChunks('liveChats', [chatId]);
  };

  const handleAdminClearAllLiveChats = async () => {
    const ids = Array.from(
      new Set([
        ...liveChatsRef.current.map((c) => c.id),
        ...INITIAL_LIVE_CHATS.map((c) => c.id),
      ])
    );
    localStorage.setItem(CHATS_SEEDED_STORAGE_KEY, 'true');
    markEntityIdsDeleted('liveChats', ids);
    setLiveChats([]);
    broadcastLiveSync('SYNC_CHATS', []);
    await deleteFirestoreDocsInChunks('liveChats', ids);
    await recordActivityLog(
      'Admin Cleared All Live Chats',
      `Deleted ${liveChatsRef.current.length} live chat thread(s).`,
      'admin'
    );
  };

  const handleAdminDeleteOrder = async (orderId: string) => {
    markEntityIdsDeleted('orders', [orderId]);
    setOrders((prev) => {
      const next = removeRecordById(prev, orderId);
      broadcastLiveSync('SYNC_ORDERS', next);
      return next;
    });
    setSessionOrderIds((prev) => prev.filter((id) => id !== orderId));
    await deleteFirestoreDocsInChunks('orders', [orderId]);
    await recordActivityLog('Admin Deleted Order', `Deleted order ${orderId}`, 'admin');
  };

  const handleAdminClearAllOrders = async () => {
    const ids = ordersRef.current.map((o) => o.id);
    markEntityIdsDeleted('orders', ids);
    setOrders([]);
    setSessionOrderIds([]);
    broadcastLiveSync('SYNC_ORDERS', []);
    await deleteFirestoreDocsInChunks('orders', ids);
    await recordActivityLog(
      'Admin Cleared All Orders',
      `Deleted ${ids.length} customer order(s).`,
      'admin'
    );
  };

  const handleAdminDeleteKyc = async (kycId: string) => {
    markEntityIdsDeleted('kyc', [kycId]);
    setKycList((prev) => {
      const next = removeRecordById(prev, kycId);
      broadcastLiveSync('SYNC_KYC', next);
      return next;
    });
    await deleteFirestoreDocsInChunks('kycSubmissions', [kycId]);
    await recordActivityLog('Admin Deleted KYC Record', `Deleted KYC submission ${kycId}`, 'kyc');
  };

  const handleAdminClearAllKyc = async () => {
    const ids = kycListRef.current.map((k) => k.id);
    markEntityIdsDeleted('kyc', ids);
    setKycList([]);
    broadcastLiveSync('SYNC_KYC', []);
    await deleteFirestoreDocsInChunks('kycSubmissions', ids);
    await recordActivityLog(
      'Admin Cleared All KYC Submissions',
      `Deleted ${ids.length} KYC dossier(s).`,
      'kyc'
    );
  };

  const handleAdminDeleteCustomerAccount = async (accountId: string) => {
    localStorage.setItem(ACCOUNTS_SEEDED_STORAGE_KEY, 'true');
    markEntityIdsDeleted('customerAccounts', [accountId]);
    setCustomerAccounts((prev) => {
      const next = removeRecordById(prev, accountId);
      broadcastLiveSync('SYNC_ACCOUNTS', next);
      return next;
    });
    if (activeCustomer?.id === accountId) {
      setActiveCustomer(null);
    }
    await deleteFirestoreDocsInChunks('customerAccounts', [accountId]);
    await recordActivityLog(
      'Admin Deleted Customer Account',
      `Removed customer account ${accountId}`,
      'admin'
    );
  };

  const handleAdminClearAllCustomerAccounts = async () => {
    const ids = Array.from(
      new Set([
        ...customerAccountsRef.current.map((a) => a.id),
        ...INITIAL_CUSTOMER_ACCOUNTS.map((a) => a.id),
      ])
    );
    localStorage.setItem(ACCOUNTS_SEEDED_STORAGE_KEY, 'true');
    markEntityIdsDeleted('customerAccounts', ids);
    setCustomerAccounts([]);
    setActiveCustomer(null);
    broadcastLiveSync('SYNC_ACCOUNTS', []);
    await deleteFirestoreDocsInChunks('customerAccounts', ids);
    await recordActivityLog(
      'Admin Cleared All Customer Accounts',
      `Deleted ${customerAccountsRef.current.length} registered customer account(s).`,
      'admin'
    );
  };

  const handleAdminDeleteUserLog = async (logId: string) => {
    markEntityIdsDeleted('userLogs', [logId]);
    setUserLogs((prev) => {
      const next = removeRecordById(prev, logId);
      broadcastLiveSync('SYNC_LOGS', next);
      return next;
    });
    await deleteFirestoreDocsInChunks('userLogs', [logId]);
  };

  const handleAdminClearAllUserLogs = async () => {
    const localIds = userLogsRef.current.map((l) => l.id);
    let extraCloudIds: string[] = [];
    try {
      const snap = await getDocs(
        query(
          collection(db, 'userLogs'),
          where('category', 'in', ['auth', 'order', 'kyc', 'payment', 'checkout', 'admin'])
        )
      );
      extraCloudIds = snap.docs.map((d) => d.id);
    } catch {
      // fallback to localIds only
    }
    const allIds = Array.from(new Set([...localIds, ...extraCloudIds]));
    markEntityIdsDeleted('userLogs', allIds);
    setUserLogs([]);
    broadcastLiveSync('SYNC_LOGS', []);
    await deleteFirestoreDocsInChunks('userLogs', allIds);
  };

  const handleAdminDeleteNotification = async (notifId: string) => {
    markEntityIdsDeleted('notifications', [notifId]);
    setNotifications((prev) => {
      const next = removeRecordById(prev, notifId);
      broadcastLiveSync('SYNC_NOTIFS', next);
      return next;
    });
    await deleteFirestoreDocsInChunks('notifications', [notifId]);
  };

  const handleAdminClearAllNotifications = async () => {
    const localIds = notificationsRef.current.map((n) => n.id);
    let extraCloudIds: string[] = [];
    try {
      const snap = await getDocs(
        query(
          collection(db, 'notifications'),
          where('type', 'in', ['order', 'payment', 'kyc', 'shipping', 'promo'])
        )
      );
      extraCloudIds = snap.docs.map((d) => d.id);
    } catch {
      // fallback to localIds only
    }
    const allIds = Array.from(new Set([...localIds, ...extraCloudIds]));
    markEntityIdsDeleted('notifications', allIds);
    setNotifications([]);
    broadcastLiveSync('SYNC_NOTIFS', []);
    await deleteFirestoreDocsInChunks('notifications', allIds);
  };

  const handleAdminClearAllOperationalData = async () => {
    await handleAdminClearAllLiveChats();
    await handleAdminClearAllOrders();
    await handleAdminClearAllKyc();
    await handleAdminClearAllCustomerAccounts();
    await handleAdminClearAllVisitorLogs();
    await handleAdminClearAllNotifications();
    // Clear user logs last so even logs generated during cleanup above are wiped cleanly
    await handleAdminClearAllUserLogs();
  };

  const handleAdminSavePaymentConfig = async (config: PaymentConfigData) => {
    setPaymentConfig(config);
    try {
      await setDoc(doc(db, 'settings', 'payment_config'), {
        bankName: config.bankName.slice(0, 120),
        accountHolderName: config.accountHolderName.slice(0, 120),
        accountNumber: config.accountNumber.slice(0, 40),
        ifscCode: config.ifscCode.slice(0, 20),
        branchName: config.branchName.slice(0, 120),
        upiId: config.upiId.slice(0, 100),
        qrImageUrl: config.qrImageUrl.slice(0, 150000),
        paymentNote: config.paymentNote.slice(0, 400),
        updatedBy: currentUser?.uid || 'admin_master_key',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Save payment config cloud note:', err);
    }
    await recordActivityLog(
      'Admin Updated Bank Details & UPI QR Scanner',
      `Bank: ${config.bankName}, Account: ${config.accountNumber}, UPI: ${config.upiId}`,
      'admin'
    );
  };

  const handleAdminSaveSeoConfig = async (nextConfig: SiteSeoConfig) => {
    const sanitized = sanitizeSeoConfig(
      {
        ...nextConfig,
        updatedBy: currentUser?.uid || 'admin_master_key',
        updatedAtIso: new Date().toISOString(),
      },
      'admin_master_key'
    );
    setSeoConfig(sanitized);
    applySeoMetadataToDocument(sanitized);
    broadcastLiveSync('SYNC_SEO', sanitized);
    try {
      await setDoc(doc(db, 'seoSettings', SEO_CONFIG_DOC_ID), sanitized);
    } catch (err) {
      console.warn('Save SEO config cloud note:', err);
    }
    await recordActivityLog(
      'Admin Updated Site-Wide SEO & OpenGraph Metadata',
      `Title: "${sanitized.siteTitle}" | Robots: ${sanitized.robotsDirective} | JSON-LD: ${sanitized.jsonLdEnabled ? 'On' : 'Off'}`,
      'admin'
    );
  };

  const handleAdminDeleteVisitorLog = async (visitId: string) => {
    setVisitorLogs((prev) => {
      const next = prev.filter((v) => v.id !== visitId);
      visitorLogsRef.current = next;
      broadcastLiveSync('SYNC_VISITORS', next);
      return next;
    });
    try {
      await deleteDoc(doc(db, 'visitorLogs', visitId));
    } catch (err) {
      console.warn('Delete visitor log cloud note:', err);
    }
  };

  const handleAdminClearAllVisitorLogs = async () => {
    const idsToDelete = visitorLogsRef.current.map((v) => v.id);
    visitorLogsRef.current = [];
    setVisitorLogs([]);
    localStorage.setItem(VISITOR_LOGS_STORAGE_KEY, JSON.stringify([]));
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(VISITOR_SESSION_LOGGED_KEY);
    }
    broadcastLiveSync('SYNC_VISITORS', []);

    try {
      await Promise.all(
        idsToDelete.map((id) =>
          deleteDoc(doc(db, 'visitorLogs', id)).catch((err) => {
            console.warn('Clear visitor log doc note:', id, err);
          })
        )
      );
    } catch (err) {
      console.warn('Clear all visitor logs cloud note:', err);
    }

    await recordActivityLog(
      'Admin Cleared Visitor IP Logs',
      `Cleared ${idsToDelete.length} visitor IP records from SEO Management Console.`,
      'admin'
    );
  };

  const handleAdminUpdateOrder = async (
    orderId: string,
    updates: AdminOrderUpdatePayload,
    targetUserId: string,
    orderCode: string
  ) => {
    const timestampIso = updates.trackingUpdatedAtIso || new Date().toISOString();
    const enrichedUpdates: AdminOrderUpdatePayload = {
      ...updates,
      trackingUpdatedAtIso: timestampIso,
    };

    const existingOrder = orders.find((o) => o.id === orderId) || null;
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...enrichedUpdates } : o))
    );

    // Strip undefined fields before writing to Firestore
    const firestorePatch: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    (Object.keys(enrichedUpdates) as Array<keyof AdminOrderUpdatePayload>).forEach((key) => {
      const value = enrichedUpdates[key];
      if (value !== undefined) {
        firestorePatch[key] = value;
      }
    });

    try {
      await updateDoc(doc(db, 'orders', orderId), firestorePatch);
    } catch (err) {
      // If a demo/local order does not exist in Firestore yet, upsert full schema-valid doc so live tracking syncs
      if (existingOrder) {
        try {
          const mergedOrder = { ...existingOrder, ...enrichedUpdates };
          const fullDoc: Record<string, unknown> = {
            orderCode: mergedOrder.orderCode,
            userId: mergedOrder.userId,
            checkoutType: mergedOrder.checkoutType,
            customerName: mergedOrder.customerName,
            customerEmail: mergedOrder.customerEmail,
            customerPhone: mergedOrder.customerPhone,
            shippingAddress: mergedOrder.shippingAddress,
            city: mergedOrder.city,
            pincode: mergedOrder.pincode,
            itemsSummary: mergedOrder.itemsSummary,
            primaryProductId: mergedOrder.primaryProductId,
            tenureMonths: mergedOrder.tenureMonths,
            monthlyRentTotal: mergedOrder.monthlyRentTotal,
            refundableDepositTotal: mergedOrder.refundableDepositTotal,
            payableNowTotal: mergedOrder.payableNowTotal,
            utrNumber: mergedOrder.utrNumber,
            paymentScreenshotDataUrl: mergedOrder.paymentScreenshotDataUrl,
            paymentMethod: mergedOrder.paymentMethod,
            paymentStatus: mergedOrder.paymentStatus,
            orderStatus: mergedOrder.orderStatus,
            kycStatus: mergedOrder.kycStatus,
            guaranteedDeliveryBy: mergedOrder.guaranteedDeliveryBy,
            createdAtIso: mergedOrder.createdAtIso,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (mergedOrder.deliveryState) fullDoc.deliveryState = mergedOrder.deliveryState;
          if (mergedOrder.trackingState) fullDoc.trackingState = mergedOrder.trackingState;
          if (mergedOrder.trackingLocation) fullDoc.trackingLocation = mergedOrder.trackingLocation;
          if (mergedOrder.trackingNote) fullDoc.trackingNote = mergedOrder.trackingNote;
          if (mergedOrder.trackingUpdatedAtIso) {
            fullDoc.trackingUpdatedAtIso = mergedOrder.trackingUpdatedAtIso;
          }
          await setDoc(doc(db, 'orders', orderId), fullDoc, { merge: true });
        } catch (upsertErr) {
          console.warn('Update order cloud note:', upsertErr);
        }
      } else {
        console.warn('Update order cloud note:', err);
      }
    }

    const humanSummary = buildHumanOrderUpdateSummary(enrichedUpdates, orderCode);
    await createAppNotification(
      targetUserId,
      `Order ${orderCode} Status Updated`,
      humanSummary,
      enrichedUpdates.orderStatus || enrichedUpdates.trackingState ? 'shipping' : 'payment'
    );
    await recordActivityLog(`Admin Updated Order ${orderCode}`, humanSummary, 'admin');
  };

  const handleAdminReviewKyc = async (
    kycId: string,
    orderId: string,
    targetUserId: string,
    status: 'approved' | 'rejected',
    adminRemarks: string
  ) => {
    setKycList((prev) =>
      prev.map((k) => (k.id === kycId ? { ...k, status, adminRemarks } : k))
    );
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, kycStatus: status } : o))
    );
    try {
      await updateDoc(doc(db, 'kycSubmissions', kycId), {
        status,
        adminRemarks,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Review KYC cloud note:', err);
    }
    await createAppNotification(
      targetUserId,
      `KYC Verification ${status.toUpperCase()}`,
      `Your Aadhaar & PAN KYC submission has been ${status} by Rentmojo Admin. Remarks: ${adminRemarks}`,
      'kyc'
    );
    await recordActivityLog(
      `Admin ${status.toUpperCase()} Customer KYC`,
      `KYC ID: ${kycId} | Remarks: ${adminRemarks}`,
      'kyc'
    );
  };

  // Filtered Storefront Catalog (Category + SubCategory + Search Query)
  const activeSubCategories = getSubCategoriesForCategory(selectedCategory);
  const visibleProducts = filterCatalogProducts(
    products,
    selectedCategory,
    selectedSubCategory,
    searchQuery
  );
  const liveSearchSuggestions = getSearchSuggestions(products, searchQuery, 6);

  const handleHeaderPincodeSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyAndApplyPincode(headerPincodeQuery || pincodeInput, false);
  };

  const handleSelectTileAndScroll = (tile: {
    category: ProductCategory | 'all';
    subCategory?: string;
    searchQuery?: string;
  }) => {
    setActiveView('storefront');
    setSelectedCategory(tile.category);
    setSelectedSubCategory(tile.subCategory || 'all');
    setSearchQuery(tile.searchQuery || '');
    setIsMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('catalog-grid');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    setActiveView('storefront');
    setSelectedCategory('all');
    setSelectedSubCategory('all');
    const el = document.getElementById('catalog-grid');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalCartMonthly = cart.reduce(
    (acc, item) => acc + getRentByTenure(item.product, item.tenure) * item.quantity,
    0
  );
  const resolvedWishlistItems = resolveWishlistProducts(wishlist, products);
  const totalWishlistItems = resolvedWishlistItems.length;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#313131] overflow-x-hidden">
      {/* AUTHENTIC RENTOMOJO CLEAN WHITE HEADER (Identical Simple Aesthetic on Web & Mobile) */}
      {activeView !== 'admin' && activeView !== 'chat_subpanel' && (
        <header className="sticky top-0 z-40 bg-white border-b border-[#EAECEF] shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-3">
            {/* Single Clean Top Bar */}
            <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
              {/* Left: RentoMojo Logo + Auto-Detected Location & Pincode Trigger */}
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, '', '/');
                    setActiveView('storefront');
                    handleSelectCategory('all');
                    setSearchQuery('');
                    setIsMobileMenuOpen(false);
                  }}
                  aria-label="Rentmojo Home"
                  className="flex items-center shrink-0 group"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-[#DC3226] flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-[#C6281E] transition-colors">
                    <svg
                      viewBox="0 0 36 36"
                      className="w-6 h-6 text-white"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M7 25V14.5C7 11.7 9.1 10 11.6 10C13.6 10 15.2 11.1 16 12.8C16.9 11.1 18.6 10 20.8 10C23.8 10 26 12 26 15.2V25H22.4V15.9C22.4 14.1 21.3 13.1 19.8 13.1C18.2 13.1 17.2 14.2 17.2 16V25H13.6V15.9C13.6 14.1 12.6 13.1 11.1 13.1C9.6 13.1 8.6 14.2 8.6 16V25H7Z"
                        fill="currentColor"
                      />
                      <circle cx="29.2" cy="23.4" r="1.9" fill="currentColor" />
                    </svg>
                  </div>
                </a>

                <div className="flex flex-col leading-none">
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      window.history.pushState({}, '', '/');
                      setActiveView('storefront');
                      handleSelectCategory('all');
                      setSearchQuery('');
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-[19px] sm:text-[21px] font-bold tracking-[-0.03em] text-[#4A4A4A] lowercase leading-none hover:text-[#DC3226] transition-colors"
                  >
                    rentmojo
                  </a>

                  {/* Auto-Detected Location + Pincode Search Trigger */}
                  <div ref={pincodePopoverRef} className="relative mt-0.5">
                    <button
                      type="button"
                      data-testid="header-location-trigger"
                      aria-label="Search delivery pincode or auto-detect location"
                      aria-expanded={isPincodePopoverOpen}
                      onClick={() => {
                        setHeaderPincodeQuery((prev) => prev || pincodeInput || '');
                        setIsPincodePopoverOpen((prev) => !prev);
                      }}
                      title={
                        detectedIpLocation?.cityArea && selectedCity !== 'Detecting location...'
                          ? `Detected location: ${selectedCity}${pincodeInput ? ` (${pincodeInput})` : ''} · All India 48h Delivery`
                          : 'Detecting your location automatically...'
                      }
                      className="inline-flex items-center gap-1 py-0.5 text-[#DC3226] text-[11.5px] font-medium hover:text-[#B82218] transition-colors cursor-pointer max-w-[116px] min-[375px]:max-w-[175px] sm:max-w-[235px]"
                    >
                      <MapPin className="w-3 h-3 text-[#DC3226] shrink-0" aria-hidden="true" />
                      {isDetectingLocation && selectedCity === 'Detecting location...' ? (
                        <span className="truncate">Detecting location...</span>
                      ) : (
                        <>
                          <span className="truncate min-w-0">{selectedCity}</span>
                          {pincodeInput &&
                            (detectedIpLocation?.source === 'pincode' ||
                              !detectedIpLocation?.country ||
                              detectedIpLocation.country === 'India') && (
                              <span className="shrink-0 tabular-nums">· {pincodeInput}</span>
                            )}
                        </>
                      )}
                      <ChevronDown
                        className={`w-3 h-3 text-[#667085] shrink-0 transition-transform duration-150 ${
                          isPincodePopoverOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isPincodePopoverOpen && (
                      <div
                        data-testid="pincode-search-popover"
                        className="absolute -left-11 sm:left-0 top-full mt-2 w-[min(320px,calc(100vw-24px))] sm:w-[330px] rounded-2xl bg-white border border-[#E4E7EC] shadow-[0_18px_40px_rgba(15,23,42,0.14)] p-4 z-50 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-[#047857]">
                            <Truck className="w-3 h-3 shrink-0" />
                            All India · 48h Express Delivery
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsPincodePopoverOpen(false)}
                            aria-label="Close pincode search"
                            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#FAFAFB] border border-slate-200/80 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10.5px] font-medium text-slate-500 block">
                              Auto-Detected Location
                            </span>
                            <span className="text-xs font-bold text-[#111827] truncate block mt-0.5">
                              {isDetectingLocation
                                ? 'Detecting location...'
                                : `${selectedCity}${pincodeInput ? ` · ${pincodeInput}` : ''}`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void detectUserLocationAuto({
                                tryGpsPrompt: true,
                                showNotification: true,
                              })
                            }
                            disabled={isDetectingLocation}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 hover:border-[#DC3226]/50 text-[#DC3226] hover:bg-[#FFF5F5] transition-colors shrink-0 disabled:opacity-60"
                          >
                            {isDetectingLocation ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <LocateFixed className="w-3 h-3" />
                            )}
                            <span>Detect</span>
                          </button>
                        </div>

                        <form onSubmit={handleHeaderPincodeSearchSubmit} className="space-y-2">
                          <label
                            htmlFor="header-pincode-search"
                            className="block text-[11px] font-semibold text-slate-700"
                          >
                            Search Delivery Pincode
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="header-pincode-search"
                              type="text"
                              inputMode="numeric"
                              value={headerPincodeQuery}
                              onChange={(e) =>
                                setHeaderPincodeQuery(
                                  e.target.value.replace(/\D/g, '').slice(0, 6)
                                )
                              }
                              placeholder="Enter 6-digit pincode"
                              maxLength={6}
                              className="flex-1 min-w-0 px-3 py-2 text-xs font-mono font-semibold text-[#111827] placeholder-slate-400 bg-white border border-slate-200 rounded-xl focus:border-[#DC3226] focus:outline-none"
                            />
                            <button
                              type="submit"
                              disabled={isCheckingPincode}
                              className="px-3.5 py-2 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                            >
                              {isCheckingPincode ? 'Checking...' : 'Check 48h'}
                            </button>
                          </div>
                          <p className="text-[11px] text-[#0F766E] font-medium leading-snug">
                            {pincodeVerifiedMsg}
                          </p>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Side-by-Side Clean White Rounded Search Bar (Desktop/Laptop/Tablet) */}
              <div className="hidden md:block flex-1 max-w-[260px] lg:max-w-[250px] xl:max-w-[390px] relative">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSearchFocused(true);
                      if (activeView !== 'storefront') setActiveView('storefront');
                    }}
                    placeholder="Search for products to rent"
                    aria-label="Search for products to rent"
                    className="w-full min-h-[42px] pl-4 pr-10 py-2 text-sm font-normal rounded-xl bg-white text-[#222222] placeholder-[#8A94A6] border border-[#DCDFE4] focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/10 focus:outline-none transition-all"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-9 top-1/2 -translate-y-1/2 p-1.5 text-[#8A94A6] hover:text-[#222222]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    aria-label="Search products"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#DC3226] transition-colors"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </form>

                {/* Instant Live Product Search Dropdown */}
                {isSearchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#E4E7EC] shadow-[0_14px_34px_rgba(15,23,42,0.12)] overflow-hidden z-50">
                    {liveSearchSuggestions.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-[#667085]">
                        No matching rentals found for &ldquo;{searchQuery}&rdquo;.
                      </div>
                    ) : (
                      <>
                        <div className="divide-y divide-[#F2F4F7] max-h-[320px] overflow-y-auto">
                          {liveSearchSuggestions.map((item) => {
                            const rentOffer = getTenureOfferBreakdown(item, selectedTenure);
                            const depOffer = getDepositOfferBreakdown(item);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setIsSearchFocused(false);
                                  setQuickViewProduct(item);
                                  setQuickViewImgIdx(0);
                                }}
                                className="w-full px-3.5 py-2.5 hover:bg-[#FAFAFA] flex items-center gap-3 text-left transition-colors"
                              >
                                <div className="w-10 h-10 rounded-lg bg-[#F8F9FA] border border-[#EFEFEF] p-1 flex items-center justify-center shrink-0">
                                  <ProductImage
                                    src={item.imageUrl}
                                    alt={item.name}
                                    brand={item.brand}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[13px] font-medium text-[#222222] truncate">
                                    {item.name}
                                  </div>
                                  <div className="text-[11px] text-[#667085] capitalize flex items-center gap-1.5">
                                    <span className="truncate">
                                      {item.brand} · {item.subCategory || item.category}
                                    </span>
                                    {depOffer.isNoDeposit && (
                                      <span className="font-semibold text-[#047857] shrink-0">
                                        · No Deposit
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-[12.5px] font-bold tabular-nums text-[#DC3226]">
                                    ₹{rentOffer.rent.toLocaleString('en-IN')}/mo
                                  </div>
                                  {rentOffer.hasOffer && (
                                    <div className="flex items-center justify-end gap-1 text-[10px] tabular-nums">
                                      <span className="line-through text-slate-400">
                                        ₹{rentOffer.originalRent.toLocaleString('en-IN')}
                                      </span>
                                      <span className="font-bold text-[#DC3226]">
                                        {rentOffer.discountPercent}% OFF
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSearchSubmit(e as unknown as React.FormEvent);
                          }}
                          className="w-full px-4 py-2.5 bg-[#FAFAFA] hover:bg-[#FFF5F5] border-t border-[#EFEFEF] text-xs font-semibold text-[#DC3226] text-center transition-colors"
                        >
                          See all matching products for &ldquo;{searchQuery}&rdquo; →
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Right Zone: Classic Desktop/Laptop Nav (1024px+) + Primary CTA + Wishlist + Cart + Mobile Hamburger */}
              <div className="flex items-center gap-1 sm:gap-2.5 lg:gap-4 shrink-0">
                <nav
                  aria-label="Primary categories"
                  className="hidden lg:flex items-center gap-4 xl:gap-6"
                >
                  {HEADER_NAV_ITEMS.map((item) => {
                    const isActive = activeView === 'storefront' && selectedCategory === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          handleSelectTileAndScroll({ category: item.id })
                        }
                        className={`text-[13.5px] xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0 underline-offset-8 ${
                          isActive
                            ? 'text-[#DC3226] font-semibold underline decoration-2'
                            : 'text-[#313131] hover:text-[#DC3226] hover:underline'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>

                {/* Desktop & Tablet Login/Signup or Signed-In Account */}
                <div className="hidden md:flex items-center gap-2 shrink-0">
                  {activeCustomer || currentUser ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveView(activeView === 'portal' ? 'storefront' : 'portal')
                        }
                        className="min-h-[40px] px-3.5 py-2 text-[13px] font-semibold rounded-lg bg-[#FFF5F5] hover:bg-[#FFECEB] text-[#DC3226] border border-[#FADCD9] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Bell className="w-3.5 h-3.5 text-[#DC3226] shrink-0" />
                        <span className="max-w-[90px] truncate">
                          {activeCustomer?.fullName.split(' ')[0] ||
                            currentUser?.displayName ||
                            'Account'}
                        </span>
                        {unreadNotifCount > 0 && <span>({unreadNotifCount})</span>}
                      </button>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-10 h-10 rounded-lg text-[#475467] hover:text-[#DC3226] hover:bg-[#FFF5F5] flex items-center justify-center transition-colors"
                        title="Sign Out"
                        aria-label="Sign Out"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAuthModalOpen(true)}
                      className="min-h-[40px] px-3.5 xl:px-4 py-2 text-[13px] font-semibold rounded-lg bg-[#DC3226] hover:bg-[#B82218] text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-2xs"
                    >
                      <span>Login/Signup</span>
                      <LogIn className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>

                {/* Touch-Friendly Wishlist Heart Button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setIsWishlistDrawerOpen(true);
                  }}
                  aria-label={`Open Wishlist (${totalWishlistItems} items)`}
                  title="Your Wishlist"
                  className={`relative w-11 h-11 lg:w-10 lg:h-10 rounded-lg transition-colors shrink-0 flex items-center justify-center ${
                    totalWishlistItems > 0
                      ? 'text-[#DC3226] bg-[#FFF5F5] hover:bg-[#FFECEB]'
                      : 'text-[#313131] hover:text-[#DC3226] hover:bg-[#FFF5F5]'
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 ${totalWishlistItems > 0 ? 'fill-[#DC3226]' : ''}`}
                  />
                  {totalWishlistItems > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-[#DC3226] text-white flex items-center justify-center tabular-nums">
                      {totalWishlistItems}
                    </span>
                  )}
                </button>

                {/* Touch-Friendly Rental Cart Icon Button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsWishlistDrawerOpen(false);
                    setIsCartDrawerOpen(true);
                  }}
                  aria-label={`Open Cart (${totalCartItems} items)`}
                  title="Your Rental Bag"
                  className="relative w-11 h-11 lg:w-10 lg:h-10 rounded-lg text-[#313131] hover:text-[#DC3226] hover:bg-[#FFF5F5] transition-colors shrink-0 flex items-center justify-center"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {totalCartItems > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-[#DC3226] text-white flex items-center justify-center tabular-nums">
                      {totalCartItems}
                    </span>
                  )}
                </button>

                {/* Mobile & Tablet (<1024px) Hamburger Menu Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                  aria-label="Open Navigation Menu"
                  aria-expanded={isMobileMenuOpen}
                  className="flex lg:hidden items-center justify-center w-11 h-11 rounded-lg border border-[#E4E7EC] bg-white text-[#313131] hover:border-[#DC3226] hover:text-[#DC3226] transition-colors shrink-0"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Mobile Clean White Rounded Search Bar (Touch-Friendly >=44px & >=14px text) */}
            <div className="mt-2 md:hidden relative">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchFocused(true);
                    if (activeView !== 'storefront') setActiveView('storefront');
                  }}
                  placeholder="Search for products to rent"
                  aria-label="Search for products to rent mobile"
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm font-normal rounded-xl bg-white text-[#222222] placeholder-[#8A94A6] border border-[#DCDFE4] focus:border-[#DC3226] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear mobile search"
                    className="absolute right-10 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#8A94A6]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
                <button
                  type="submit"
                  aria-label="Submit mobile search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#667085]"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {isSearchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#E4E7EC] shadow-xl overflow-hidden z-50">
                  {liveSearchSuggestions.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-[#667085]">
                      No matching rentals for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#F2F4F7] max-h-[280px] overflow-y-auto">
                      {liveSearchSuggestions.map((item) => {
                        const rentOffer = getTenureOfferBreakdown(item, selectedTenure);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setIsSearchFocused(false);
                              setQuickViewProduct(item);
                              setQuickViewImgIdx(0);
                            }}
                            className="w-full min-h-[52px] px-3.5 py-2.5 hover:bg-[#FAFAFA] flex items-center gap-3 text-left"
                          >
                            <div className="w-10 h-10 rounded-lg bg-[#F8F9FA] border border-[#EFEFEF] p-1 flex items-center justify-center shrink-0">
                              <ProductImage
                                src={item.imageUrl}
                                alt={item.name}
                                brand={item.brand}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-[#222222] truncate">
                                {item.name}
                              </div>
                              <div className="text-xs text-[#667085] capitalize">
                                {item.brand} · {item.subCategory || item.category}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs font-bold tabular-nums text-[#DC3226]">
                                ₹{rentOffer.rent.toLocaleString('en-IN')}/m
                              </div>
                              {rentOffer.hasOffer && (
                                <div className="text-[10.5px] font-bold text-[#DC3226] tabular-nums">
                                  {rentOffer.discountPercent}% OFF
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile & Tablet (<1024px) Navigation Drawer */}
            {isMobileMenuOpen && (
              <div className="lg:hidden mt-3 pt-3 pb-2 border-t border-[#EFEFEF] space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {HEADER_NAV_ITEMS.map((item) => {
                    const isActive = activeView === 'storefront' && selectedCategory === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTileAndScroll({ category: item.id })}
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left border transition-colors ${
                          isActive
                            ? 'bg-[#FFF5F5] border-[#DC3226] text-[#DC3226]'
                            : 'bg-[#FAFAFA] border-[#EAECEF] text-[#313131] hover:border-[#DC3226]/40'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleSelectTileAndScroll({ category: 'packages' })}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left border transition-colors ${
                      selectedCategory === 'packages'
                        ? 'bg-[#FFF5F5] border-[#DC3226] text-[#DC3226]'
                        : 'bg-[#FAFAFA] border-[#EAECEF] text-[#313131] hover:border-[#DC3226]/40'
                    }`}
                  >
                    Packages
                  </button>
                </div>

                {/* Mobile Login/Signup or Account Action */}
                <div className="md:hidden pt-1">
                  {activeCustomer || currentUser ? (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView(activeView === 'portal' ? 'storefront' : 'portal');
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold rounded-xl bg-[#FFF5F5] text-[#DC3226] border border-[#FADCD9] flex items-center justify-center gap-2"
                      >
                        <Bell className="w-4 h-4 text-[#DC3226]" />
                        <span>
                          My Account ({activeCustomer?.fullName || currentUser?.displayName || 'Account'})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSignOut();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold rounded-xl bg-[#F4F5F7] text-[#313131] flex items-center justify-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white flex items-center justify-center gap-2"
                    >
                      <span>Login/Signup</span>
                      <LogIn className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>
      )}

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 right-4 left-4 sm:left-auto z-50 px-4 py-3 rounded-xl bg-[#1F2937] text-white text-xs font-semibold shadow-xl border border-slate-700 flex items-center justify-between gap-3 max-w-md"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[#1DB2A6] shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </div>
          {toastAction && (
            <button
              type="button"
              onClick={() => {
                toastAction.onClick();
                setToastMessage(null);
                setToastAction(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#DC3226] hover:bg-[#B82218] text-white text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              {toastAction.label}
            </button>
          )}
        </div>
      )}

      {/* MAIN VIEWPORT ROUTER */}
      <main className="flex-1">
        {activeView === 'portal' && (() => {
          const customerScopedOrders = filterOrdersForCustomer(
            orders,
            activeCustomer,
            currentUser,
            sessionOrderIds
          );
          const customerScopedKyc = filterKycForCustomer(
            kycList,
            customerScopedOrders,
            activeCustomer,
            currentUser
          );
          return (
            <CustomerPortalView
              orders={customerScopedOrders}
              allOrdersForTracking={orders}
              kycList={customerScopedKyc}
              activeCustomer={activeCustomer}
              currentUser={currentUser}
              onOpenCustomerAuth={() => setIsAuthModalOpen(true)}
              onSignOut={handleSignOut}
              onBackToStore={() => setActiveView('storefront')}
              onUpdateKycDocs={async (kycId, orderId, payload) => {
                setKycList((prev) =>
                  prev.map((k) =>
                    k.id === kycId ? { ...k, ...payload, status: 'submitted' } : k
                  )
                );
                setOrders((prev) =>
                  prev.map((o) => (o.id === orderId ? { ...o, kycStatus: 'submitted' } : o))
                );
                await recordActivityLog(
                  'Customer Re-Uploaded Aadhaar & PAN KYC',
                  `Aadhaar: ${payload.aadhaarNumber} | PAN: ${payload.panNumber} | Pincode: ${payload.pincode}`,
                  'kyc'
                );
                await createAppNotification(
                  'ADMIN',
                  'Customer Updated KYC Documents',
                  `Updated Aadhaar (${payload.aadhaarNumber}) & PAN (${payload.panNumber}) uploaded for verification.`,
                  'kyc'
                );
              }}
              onUpdateOrderPaymentScreenshot={async (orderId, screenshotDataUrl) => {
                setOrders((prev) =>
                  prev.map((o) =>
                    o.id === orderId ? { ...o, paymentScreenshotDataUrl: screenshotDataUrl } : o
                  )
                );
                try {
                  await updateDoc(doc(db, 'orders', orderId), {
                    paymentScreenshotDataUrl: screenshotDataUrl,
                    updatedAt: serverTimestamp(),
                  });
                } catch (err) {
                  console.warn('Cloud order screenshot update note:', err);
                }
                await recordActivityLog(
                  'Customer Uploaded Payment Receipt Screenshot',
                  `Updated payment screenshot for order ID ${orderId}`,
                  'payment'
                );
                await createAppNotification(
                  'ADMIN',
                  'Customer Uploaded Payment Screenshot',
                  `A new payment receipt screenshot was uploaded for order ${orderId}.`,
                  'payment'
                );
              }}
            />
          );
        })()}

        {activeView === 'admin' && (
          <AdminConsole
            isAdminUser={isAdminUser}
            currentUser={currentUser}
            products={products}
            orders={orders}
            kycList={kycList}
            userLogs={userLogs}
            notifications={notifications}
            paymentConfig={paymentConfig}
            customerAccounts={customerAccounts}
            liveChats={liveChats}
            chatSubPanels={chatSubPanels}
            seoConfig={seoConfig}
            visitorLogs={visitorLogs}
            activeAdminPasskey={customAdminPasskey}
            adminPasskeyUpdatedAt={adminPasskeyUpdatedAt}
            initialTab={adminInitialTab}
            onExitAdminToStore={() => {
              window.history.pushState({}, '', '/');
              setActiveView('storefront');
            }}
            onRecordSecurityLog={async (action, details) => {
              await recordActivityLog(action, details, 'auth');
            }}
            onChangeAdminPasskey={handleChangeAdminPasskey}
            onSaveSeoConfig={handleAdminSaveSeoConfig}
            onDeleteVisitorLog={handleAdminDeleteVisitorLog}
            onClearAllVisitorLogs={handleAdminClearAllVisitorLogs}
            onSaveProduct={handleAdminSaveProduct}
            onDeleteProduct={handleAdminDeleteProduct}
            onClearAllProducts={handleAdminClearAllProducts}
            onRestoreDefaultProducts={handleAdminRestoreDefaultProducts}
            onSavePaymentConfig={handleAdminSavePaymentConfig}
            onAdminUpdateOrder={handleAdminUpdateOrder}
            onDeleteOrder={handleAdminDeleteOrder}
            onClearAllOrders={handleAdminClearAllOrders}
            onAdminReviewKyc={handleAdminReviewKyc}
            onDeleteKyc={handleAdminDeleteKyc}
            onClearAllKyc={handleAdminClearAllKyc}
            onSendBroadcastNotification={createAppNotification}
            onDeleteNotification={handleAdminDeleteNotification}
            onClearAllNotifications={handleAdminClearAllNotifications}
            onDeleteUserLog={handleAdminDeleteUserLog}
            onClearAllUserLogs={handleAdminClearAllUserLogs}
            onToggleCustomerStatus={handleToggleCustomerStatus}
            onDeleteCustomerAccount={handleAdminDeleteCustomerAccount}
            onClearAllCustomerAccounts={handleAdminClearAllCustomerAccounts}
            onAdminReplyChat={handleAdminReplyChat}
            onMarkAdminChatRead={handleMarkAdminChatRead}
            onUpsertChatSession={handleUpsertChatSession}
            onDeleteLiveChat={handleAdminDeleteLiveChat}
            onClearAllLiveChats={handleAdminClearAllLiveChats}
            onCreateChatSubPanel={handleCreateChatSubPanel}
            onUpdateChatSubPanel={handleUpdateChatSubPanel}
            onDeleteChatSubPanel={handleDeleteChatSubPanel}
            onClearAllChatSubPanels={handleClearAllChatSubPanels}
            onClearAllOperationalData={handleAdminClearAllOperationalData}
            onOpenChatSubPanelRoute={openChatSubPanelRoute}
          />
        )}

        {activeView === 'chat_subpanel' && (
          <ChatManagerSubPanel
            initialPanelCode={subPanelRouteCode}
            chatSubPanels={chatSubPanels}
            liveChats={liveChats}
            onReplyChat={handleAdminReplyChat}
            onMarkChatRead={handleMarkAdminChatRead}
            onTouchSubPanelActivity={handleTouchSubPanelActivity}
            onExitToStorefront={() => {
              window.history.pushState({}, '', '/');
              setActiveView('storefront');
            }}
          />
        )}

        {activeView === 'storefront' && (
          <div className="space-y-10 sm:space-y-12 pb-24 sm:pb-20">
            {/* SECTION 1: AUTHENTIC RENTOMOJO HERO SPOTLIGHT + EXPLORE OUR TOP CATEGORIES */}
            <StorefrontHeroAndCategories
              products={products}
              selectedCategory={selectedCategory}
              selectedSubCategory={selectedSubCategory}
              selectedTenure={selectedTenure}
              onSelectCategoryTile={handleSelectTileAndScroll}
            />

            {/* SECTION 2: RENTOMOJO "YOU'LL LOVE TO TAKE THESE HOME" PRODUCT CATALOG */}
            <section id="catalog-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <h2 className="text-[22px] sm:text-[26px] font-bold text-[#222222] tracking-[-0.02em] leading-tight text-balance">
                      You&apos;ll love to <span className="text-[#DC3226]">take these home</span>
                    </h2>
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-block w-10 h-[2.5px] bg-[#DC3226] rounded-full shrink-0"
                    />
                  </div>
                  <p className="text-sm text-[#667085] mt-1.5 leading-relaxed">
                    Showing <strong className="font-semibold text-[#222222]">{selectedTenure}-month</strong>{' '}
                    plans in <strong className="font-semibold text-[#222222]">{selectedCity}</strong> ·{' '}
                    <span className="text-[#1DB2A6] font-medium">{pincodeVerifiedMsg}</span>
                  </p>
                </div>

                {/* Touch-Friendly Tenure Switcher + 48h Pincode Check Bar */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <div
                    role="group"
                    aria-label="Choose rental tenure"
                    className="inline-flex items-center bg-white border border-[#E4E7EC] rounded-xl p-1 shadow-2xs"
                  >
                    {([3, 6, 12, 24] as TenureMonths[]).map((months) => {
                      const active = selectedTenure === months;
                      return (
                        <button
                          key={months}
                          type="button"
                          onClick={() => setSelectedTenure(months)}
                          className={`min-h-[44px] sm:min-h-[38px] px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#DC3226] text-white'
                              : 'text-[#475467] hover:text-[#DC3226]'
                          }`}
                        >
                          {months}M
                        </button>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleVerifyPincode}
                    className="inline-flex items-center gap-1.5 bg-white border border-[#E4E7EC] rounded-xl p-1 pl-2.5 shadow-2xs"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#DC3226] shrink-0" />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={pincodeInput}
                      onChange={(e) =>
                        setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Pincode"
                      aria-label="Delivery Pincode"
                      maxLength={6}
                      className="min-h-[42px] sm:min-h-[36px] w-20 text-sm font-mono font-semibold text-[#222222] focus:outline-none text-center"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] sm:min-h-[36px] px-3 py-1.5 text-xs sm:text-xs font-semibold bg-[#222222] hover:bg-[#DC3226] text-white rounded-lg transition-colors whitespace-nowrap"
                    >
                      Check 48h
                    </button>
                  </form>
                </div>
              </div>

              {/* Priority Category Filter Tabs (Phones -> Laptops -> Gadgets -> Appliances -> Furniture -> Packages) */}
              <div className="flex flex-nowrap items-center gap-1.5 p-1.5 bg-white border border-[#EAECEF] rounded-xl overflow-x-auto no-scrollbar shadow-2xs">
                {CATALOG_FILTER_TABS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      handleSelectCategory(cat.id);
                      if (cat.id !== 'all') setSearchQuery('');
                    }}
                    className={`min-h-[44px] sm:min-h-[40px] px-4 py-2 text-sm sm:text-[13.5px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-[#DC3226] text-white shadow-2xs'
                        : 'text-[#475467] hover:text-[#DC3226] hover:bg-[#FFF5F5]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="ml-auto min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-sm sm:text-xs font-medium text-[#DC3226] bg-[#FFF5F5] rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Search: &ldquo;{searchQuery}&rdquo;</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sub-Category Filter Bar for Expanded Appliances (AC, Smart TV, Air Purifier) & Furniture (Sofas, Chairs) */}
              {activeSubCategories.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#EAEAEA] rounded-xl px-4 py-3 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                      Filter {selectedCategory}:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedSubCategory('all')}
                      className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 text-sm sm:text-xs font-bold rounded-lg border transition-colors ${
                        selectedSubCategory === 'all'
                          ? 'bg-[#111827] text-white border-[#111827]'
                          : 'bg-[#FAFAFA] text-slate-700 border-slate-200 hover:border-[#DC3226] hover:text-[#DC3226]'
                      }`}
                    >
                      All {selectedCategory === 'appliances' ? 'Appliances' : 'Furniture'} (
                      {products.filter((p) => p.category === selectedCategory).length})
                    </button>
                    {activeSubCategories.map((sub) => {
                      const subCount = products.filter(
                        (p) => p.category === selectedCategory && p.subCategory === sub
                      ).length;
                      const isSubActive = selectedSubCategory === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setSelectedSubCategory(sub)}
                          className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 text-sm sm:text-xs font-bold rounded-lg border transition-colors ${
                            isSubActive
                              ? 'bg-[#DC3226] text-white border-[#DC3226]'
                              : 'bg-[#FAFAFA] text-slate-700 border-slate-200 hover:border-[#DC3226] hover:text-[#DC3226]'
                          }`}
                        >
                          {sub} ({subCount})
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-xs font-semibold text-slate-500">
                    Showing <strong className="text-[#111827]">{visibleProducts.length}</strong>{' '}
                    verified rentals · Mojo Secured
                  </div>
                </div>
              )}

              {/* 3-Column RentoMojo Product Grid (Stacks 1-per-row on mobile phones) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {visibleProducts.map((product) => {
                  const rentOffer = getTenureOfferBreakdown(product, selectedTenure);
                  const depositOffer = getDepositOfferBreakdown(product);
                  const monthlyRate = rentOffer.rent;
                  const outOfStock = product.stockCount <= 0;
                  const gallery = ensureMinimumProductGallery(product).map((s) => s.url);
                  const activeImgIdx = cardImgIndexMap[product.id] ?? 0;
                  const currentDisplayImg = gallery[activeImgIdx] || product.imageUrl;

                  return (
                    <article
                      key={product.id}
                      data-testid={`product-card-${product.id}`}
                      className="group bg-white rounded-2xl border border-[#EAEAEA] shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)] hover:border-[#DC3226]/35"
                    >
                      <div>
                        {/* Product Image Container — Luxury Studio Framing */}
                        <div className="relative aspect-[4/3] w-full bg-gradient-to-b from-[#FAFAFB] to-[#F3F4F6] border-b border-[#ECEEF2] overflow-hidden p-0 flex items-center justify-center">
                          {(rentOffer.hasOffer || depositOffer.isNoDeposit) && (
                            <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 pointer-events-none">
                              {rentOffer.hasOffer && (
                                <span className="px-2.5 py-1 rounded-lg bg-[#DC3226] text-white text-[11px] font-bold tracking-wide shadow-sm tabular-nums">
                                  {rentOffer.discountPercent}% OFF
                                </span>
                              )}
                              {depositOffer.isNoDeposit && (
                                <span className="px-2.5 py-1 rounded-lg bg-[#111827]/90 text-white text-[11px] font-semibold tracking-wide shadow-sm backdrop-blur-xs">
                                  No Deposit
                                </span>
                              )}
                            </div>
                          )}

                          <ProductImage
                            onClick={() => {
                              setQuickViewProduct(product);
                              setQuickViewImgIdx(activeImgIdx);
                            }}
                            src={currentDisplayImg}
                            alt={`${product.name} - Image ${activeImgIdx + 1}`}
                            brand={product.brand}
                            className="w-full h-full object-contain mix-blend-multiply scale-[1.05] transition-transform duration-300 group-hover:scale-[1.10] hover:scale-[1.10] cursor-pointer"
                          />

                          {/* Consistent 3-Slot Studio Switcher on Card (Touch-friendly 44px on mobile) */}
                          {gallery.length > 1 && (
                            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs p-1 rounded-xl border border-[#EAEAEA] shadow-xs">
                              {gallery.map((imgUrl, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCardImgIndexMap((prev) => ({
                                      ...prev,
                                      [product.id]: idx,
                                    }));
                                  }}
                                  title={`View ${product.name} Photo ${idx + 1} of ${gallery.length}`}
                                  className={`w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-b from-[#FAFAFB] to-[#F2F3F6] p-0.5 overflow-hidden border transition-all duration-200 ${
                                    activeImgIdx === idx
                                      ? 'border-[#DC3226] ring-2 ring-[#DC3226]/30 scale-105'
                                      : 'border-slate-200 hover:border-[#DC3226]/45'
                                  }`}
                                >
                                  <ProductImage
                                    src={imgUrl}
                                    alt={`${product.name} view ${idx + 1}`}
                                    brand={product.brand}
                                    className="w-full h-full object-contain mix-blend-multiply"
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* RentoMojo Card Body */}
                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div className="flex items-center justify-between text-xs text-[#717171]">
                            <span className="uppercase font-bold tracking-wider truncate">
                              {product.brand} · {product.subCategory || product.category}
                            </span>
                            <span
                              className={`font-bold flex items-center gap-1 shrink-0 ${
                                outOfStock ? 'text-red-600' : 'text-[#1DB2A6]'
                              }`}
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>{outOfStock ? 'Out of Stock' : '48h Delivery'}</span>
                            </span>
                          </div>

                          <h3
                            onClick={() => {
                              setQuickViewProduct(product);
                              setQuickViewImgIdx(activeImgIdx);
                            }}
                            className="text-base sm:text-[17px] font-extrabold text-[#222222] group-hover:text-[#DC3226] transition-colors cursor-pointer line-clamp-2 leading-snug"
                          >
                            {product.name}
                          </h3>

                          <p className="text-sm text-[#6B7280] line-clamp-2 leading-relaxed">
                            {product.shortSpec}
                          </p>

                          {(() => {
                            const cond = getProductConditionProfile(product);
                            return (
                              <div className="flex items-center gap-1.5 text-xs font-semibold pt-0.5">
                                <span
                                  className={
                                    cond.isBrandNew ? 'text-[#047857]' : 'text-[#0F766E]'
                                  }
                                >
                                  {cond.cardBadgeText}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="text-slate-500 font-medium truncate">
                                  Hassle-Free Return
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      {/* RentoMojo Card Footer — Price + See More Top Row, Wishlist + Add to Cart Action Row */}
                      {(() => {
                        const wishlisted = isProductWishlisted(wishlist, product.id);
                        return (
                          <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-dashed border-[#E4E7EC] space-y-3">
                            <div className="space-y-2">
                              <div className="flex items-end justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-medium text-[#6B7280]">
                                      Monthly Rent
                                    </span>
                                    {rentOffer.hasOffer && (
                                      <span className="text-[11px] font-bold text-[#DC3226] tabular-nums whitespace-nowrap">
                                        · Special Offer ({rentOffer.discountPercent}% OFF)
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                                    <div className="text-[20px] sm:text-[21px] font-bold tabular-nums text-[#111827] tracking-[-0.02em] leading-tight">
                                      ₹{monthlyRate.toLocaleString('en-IN')}
                                      <span className="text-xs font-normal text-[#6B7280] ml-0.5">
                                        /mo
                                      </span>
                                    </div>
                                    {rentOffer.hasOffer && (
                                      <span className="text-xs line-through text-slate-400 tabular-nums">
                                        ₹{rentOffer.originalRent.toLocaleString('en-IN')}
                                      </span>
                                    )}
                                  </div>
                                  {!depositOffer.isNoDeposit && (
                                    <div className="text-xs font-normal text-[#6B7280] mt-0.5 whitespace-nowrap tabular-nums">
                                      Deposit ₹{product.securityDeposit.toLocaleString('en-IN')}
                                    </div>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuickViewProduct(product);
                                    setQuickViewImgIdx(activeImgIdx);
                                  }}
                                  className="min-h-[44px] sm:min-h-[36px] px-3 py-2 sm:py-1.5 text-[13px] sm:text-xs font-semibold text-[#313131] hover:text-[#DC3226] hover:bg-[#FFF5F5] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center"
                                >
                                  See more →
                                </button>
                              </div>

                              {depositOffer.isNoDeposit && (
                                <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs leading-tight">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="font-bold text-[#047857] truncate">
                                      No Deposit Discount
                                    </span>
                                    {depositOffer.hasDepositDiscount && (
                                      <span className="text-[10.5px] font-bold text-[#065F46] bg-emerald-100/90 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                                        100% OFF
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-baseline gap-1.5 shrink-0 tabular-nums whitespace-nowrap">
                                    {depositOffer.hasDepositDiscount && (
                                      <span className="line-through text-slate-400">
                                        ₹{depositOffer.originalDeposit.toLocaleString('en-IN')}
                                      </span>
                                    )}
                                    <span className="font-bold text-[#065F46]">
                                      ₹0 Deposit
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                              <button
                                type="button"
                                aria-pressed={wishlisted}
                                aria-label={
                                  wishlisted
                                    ? `Remove ${product.name} from Wishlist`
                                    : `Add ${product.name} to Wishlist`
                                }
                                onClick={() => handleToggleWishlist(product, selectedTenure)}
                                className={`py-2.5 px-2 sm:px-3 min-h-[44px] text-[12.5px] min-[375px]:text-[13px] font-semibold rounded-xl border transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                                  wishlisted
                                    ? 'bg-[#FFF5F5] border-[#DC3226] text-[#DC3226]'
                                    : 'bg-white border-[#E4E7EC] text-[#313131] hover:border-[#DC3226] hover:text-[#DC3226] hover:bg-[#FFF5F5]'
                                }`}
                              >
                                <Heart
                                  className={`w-4 h-4 shrink-0 ${
                                    wishlisted ? 'fill-[#DC3226] text-[#DC3226]' : ''
                                  }`}
                                />
                                <span>{wishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={outOfStock}
                                onClick={() => handleAddToCart(product, selectedTenure)}
                                className="py-2.5 px-2 sm:px-3 min-h-[44px] text-[12.5px] min-[375px]:text-[13px] font-bold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shadow-2xs"
                              >
                                <ShoppingCart className="w-4 h-4 shrink-0" />
                                <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </article>
                  );
                })}
              </div>
            </section>

            {/* SECTION 3: RENTOMOJO "THERE'S MORE TO RENTING" 6-BENEFIT PROMISE GRID */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
              <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 sm:p-8 lg:p-9 space-y-6">
                <div>
                  <h2 className="text-[22px] sm:text-[26px] font-black text-[#313131] tracking-tight text-balance">
                    There&apos;s more to renting
                  </h2>
                  <div className="w-12 h-1 bg-[#DC3226] rounded-full mt-2.5" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#313131]">
                        Finest-quality products
                      </h3>
                      <p className="text-sm text-[#667085] mt-1 leading-relaxed">
                        Quality matters to you, and us! That&apos;s why we do a strict quality-check for every iPhone, MacBook, PS5, and furniture item.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#313131]">
                        Free relocation &amp; 48h delivery
                      </h3>
                      <p className="text-sm text-[#667085] mt-1 leading-relaxed">
                        Changing your house or even your city? We&apos;ll relocate your rented products for free across India with 48-hour delivery.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center shrink-0">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#313131]">Free maintenance</h3>
                      <p className="text-sm text-[#667085] mt-1 leading-relaxed">
                        Keeping your rented products in a spick and span condition is on us, so you can sit back and relax.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center shrink-0">
                      <RefreshCw className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#313131]">Keep upgrading</h3>
                      <p className="text-sm text-[#667085] mt-1 leading-relaxed">
                        Bored of the same product? Upgrade to try another, newer smartphone, laptop, or appliance design and enjoy the change!
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#313131]">
                        Instant UPI QR &amp; Digital KYC
                      </h3>
                      <p className="text-sm text-[#667085] mt-1 leading-relaxed">
                        Pay your 1st month rent via UPI QR (<span className="font-mono text-xs sm:text-[13px]">{paymentConfig.upiId}</span>) and complete paperless Aadhaar &amp; PAN KYC in 2 minutes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#313131]">
                        Easy return on delivery
                      </h3>
                      <p className="text-sm text-[#667085] mt-1 leading-relaxed">
                        Don&apos;t like the product on delivery? Return it right away at the doorstep — no questions asked.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3.5: FREQUENTLY ASKED QUESTIONS (BELOW PRODUCTS & BEFORE REVIEWS) */}
            <FaqSection
              onBrowseCatalog={() => {
                const el = document.getElementById('catalog-grid');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* SECTION 4: RENTOMOJO SIGNATURE "OVER 1.5 LAC HAPPY SUBSCRIBERS" PHONE & LAPTOP REVIEWS */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left 4 Columns: RentoMojo Title, Red Bar, Subtitle, Carousel Arrows & "View all 18369 reviews" */}
                <div className="lg:col-span-4 space-y-4 pt-2">
                  <div>
                    <h2 className="text-[22px] sm:text-[28px] font-black text-[#313131] leading-tight tracking-tight text-balance">
                      Over 1.5 lac
                      <br />
                      Happy Subscribers
                    </h2>
                    <div className="w-12 h-1 bg-[#DC3226] rounded-full mt-3" />
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#667085] leading-relaxed max-w-xs">
                    Here&apos;s what they have to say about their Rentmojo experience.
                  </p>

                  {/* Circular Prev / Next Carousel Buttons */}
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setReviewStartIndex((prev) =>
                          prev === 0 ? Math.max(0, SUBSCRIBER_REVIEWS.length - 3) : prev - 1
                        )
                      }
                      aria-label="Previous subscriber reviews"
                      className="w-11 h-11 rounded-full border border-slate-300 bg-white text-slate-600 hover:border-[#DC3226] hover:text-[#DC3226] flex items-center justify-center transition-colors shadow-2xs"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setReviewStartIndex((prev) =>
                          prev + 3 >= SUBSCRIBER_REVIEWS.length ? 0 : prev + 1
                        )
                      }
                      aria-label="Next subscriber reviews"
                      className="w-11 h-11 rounded-full border border-slate-300 bg-white text-slate-600 hover:border-[#DC3226] hover:text-[#DC3226] flex items-center justify-center transition-colors shadow-2xs"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewCategoryFilter('all');
                        setIsAllReviewsModalOpen(true);
                      }}
                      className="min-h-[44px] text-sm font-extrabold text-[#1DB2A6] hover:text-[#DC3226] underline underline-offset-4 transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>View all 18369 reviews</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Right 8 Columns: RentoMojo-Styled Subscriber Review Cards (Phones & Laptops) */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
                  {SUBSCRIBER_REVIEWS.slice(reviewStartIndex, reviewStartIndex + 3).map((rev) => (
                    <div
                      key={rev.id}
                      className="relative p-5 sm:p-6 rounded-2xl bg-white border border-[#EAEAEA] shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_26px_rgba(15,23,42,0.07)] transition-shadow flex flex-col justify-between space-y-4 min-h-[290px]"
                    >
                      <div className="space-y-4 relative z-10">
                        {/* Reviewer Avatar + Name + City */}
                        <div className="flex items-center gap-3">
                          <div
                            className="w-11 h-11 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs"
                            style={{ backgroundColor: rev.avatarBg }}
                          >
                            {rev.initials}
                          </div>
                          <div>
                            <div className="text-[15px] font-extrabold text-[#313131]">{rev.name}</div>
                            <div className="text-xs text-[#717171] flex items-center gap-1">
                              <span>{rev.city}</span>
                              <span>·</span>
                              <span className="text-amber-500 font-bold flex items-center">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-0.5" />
                                {rev.rating}.0
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Review Text */}
                        <p className="text-sm text-[#555555] leading-relaxed">{rev.reviewText}</p>
                      </div>

                      {/* Rented Phone / Laptop Footer */}
                      <div className="pt-3 border-t border-[#F0F0F0] text-xs">
                        <span className="text-[#717171] block">Rented Device ({rev.tenure}):</span>
                        <span className="font-extrabold text-[#313131] line-clamp-1 mt-0.5">
                          {rev.rentedProduct}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* "VIEW ALL 18369 REVIEWS" MODAL (Phone & Laptop Subscriber Reviews) */}
      {isAllReviewsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-5xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  Over 1.5 Lac Happy Subscribers — 18,369 Verified Reviews
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Real customer experiences renting iPhones, Samsung Ultras, MacBooks, and Gaming Laptops on Rentmojo
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllReviewsModalOpen(false)}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Bar */}
            <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'All Reviews (18,369)' },
                    { id: 'mobiles', label: 'iPhone & Mobile Reviews (11,420)' },
                    { id: 'laptops', label: 'MacBook & Laptop Reviews (6,949)' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewCategoryFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                      reviewCategoryFilter === tab.id
                        ? 'bg-[#DF2927] text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>4.9 / 5.0 Average Subscriber Rating across India</span>
              </div>
            </div>

            {/* Reviews Grid */}
            <div className="p-6 max-h-[70vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SUBSCRIBER_REVIEWS.filter(
                (r) => reviewCategoryFilter === 'all' || r.category === reviewCategoryFilter
              ).map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-xl bg-[#F3F5F8] border border-slate-200/90 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-10 h-10 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                          style={{ backgroundColor: rev.avatarBg }}
                        >
                          {rev.initials}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{rev.name}</div>
                          <div className="text-[11px] text-slate-500">{rev.city}</div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-amber-500 flex items-center">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
                        {rev.rating}.0
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.reviewText}</p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200 text-[11px]">
                    <span className="text-slate-400 block">Verified Rental ({rev.tenure}):</span>
                    <span className="font-semibold text-slate-800">{rev.rentedProduct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL MODAL WITH MOJO SECURED & CANCELLATION/RETURN POLICY */}
      {quickViewProduct && (
        <ProductDetailModal
          product={quickViewProduct}
          initialImageIndex={quickViewImgIdx}
          selectedTenure={selectedTenure}
          onSelectTenure={setSelectedTenure}
          selectedCity={selectedCity}
          pincodeInput={pincodeInput}
          onClose={() => setQuickViewProduct(null)}
          onRentNow={(prod, tenure) => {
            handleAddToCart(prod, tenure);
            setQuickViewProduct(null);
            setIsCheckoutModalOpen(true);
          }}
          onAddToCart={(prod, tenure) => {
            handleAddToCart(prod, tenure);
            setQuickViewProduct(null);
          }}
          isWishlisted={isProductWishlisted(wishlist, quickViewProduct.id)}
          onToggleWishlist={(prod, tenure) => handleToggleWishlist(prod, tenure)}
        />
      )}

      {/* SLIDE-OVER CART DRAWER (With Move to Wishlist, Product Thumbnails & Bag/Wishlist Switcher) */}
      {isCartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCartDrawerOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your Rentmojo Rental Bag"
            data-testid="cart-drawer"
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between"
          >
            {/* Header + Seamless Rental Bag / Wishlist Switcher */}
            <div className="px-5 pt-4 pb-3.5 border-b border-slate-200 bg-white space-y-3 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#111827] tracking-tight">
                    Your Rentmojo Rental Bag ({totalCartItems})
                  </h2>
                  <p className="text-xs text-[#0F766E] font-medium mt-0.5">
                    Guaranteed 48h Delivery to Pincode {pincodeInput}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(false)}
                  aria-label="Close rental bag"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  aria-current="page"
                  className="py-2 px-3 rounded-lg text-xs font-semibold bg-white text-[#DC3226] shadow-2xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                  <span>Rental Bag ({totalCartItems})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setIsWishlistDrawerOpen(true);
                  }}
                  className="py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#111827] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Heart
                    className={`w-3.5 h-3.5 shrink-0 ${
                      totalWishlistItems > 0 ? 'fill-[#DC3226] text-[#DC3226]' : ''
                    }`}
                  />
                  <span>Wishlist ({totalWishlistItems})</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFBFD]">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 py-10 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5 max-w-xs">
                    <p className="text-base font-bold text-[#111827]">Your rental bag is empty</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Add a smartphone, laptop, PS5, or appliance to begin checkout — or move saved
                      items straight from your Wishlist.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                    {totalWishlistItems > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCartDrawerOpen(false);
                          setIsWishlistDrawerOpen(true);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-2xs"
                      >
                        <Heart className="w-3.5 h-3.5 fill-white shrink-0" />
                        <span>View Wishlist ({totalWishlistItems})</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsCartDrawerOpen(false)}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : (
                cart.map((item, idx) => {
                  const rentOffer = getTenureOfferBreakdown(item.product, item.tenure);
                  const depositOffer = getDepositOfferBreakdown(item.product);
                  const monthly = rentOffer.rent;
                  return (
                    <div
                      key={`${item.product.id}-${item.tenure}`}
                      className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsCartDrawerOpen(false);
                            setQuickViewProduct(item.product);
                            setQuickViewImgIdx(0);
                          }}
                          aria-label={`Inspect ${item.product.name}`}
                          className="w-16 h-16 rounded-xl bg-[#F8F9FA] border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 hover:border-[#DC3226]/40 transition-colors"
                        >
                          <ProductImage
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            brand={item.product.brand}
                            className="w-full h-full object-contain"
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-bold text-[#111827] leading-snug line-clamp-2">
                            {item.product.name}
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                            <span className="text-slate-500">
                              Plan:{' '}
                              <span className="font-semibold text-[#1F2937]">
                                {item.tenure} Months
                              </span>
                            </span>
                            <span className="inline-flex items-baseline gap-1 text-slate-500">
                              <span>Rent:</span>
                              <span className="text-[13px] font-bold tabular-nums text-[#DC3226]">
                                ₹{monthly.toLocaleString('en-IN')}/mo
                              </span>
                              {rentOffer.hasOffer && (
                                <>
                                  <span className="text-[11px] line-through text-slate-400 tabular-nums">
                                    ₹{rentOffer.originalRent.toLocaleString('en-IN')}
                                  </span>
                                  <span className="text-[10px] font-bold text-[#DC3226]">
                                    ({rentOffer.discountPercent}% OFF)
                                  </span>
                                </>
                              )}
                            </span>
                            {depositOffer.isNoDeposit ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#047857] tabular-nums">
                                <span>No Deposit ₹0</span>
                                {depositOffer.hasDepositDiscount && (
                                  <span className="line-through text-slate-400 font-normal">
                                    ₹{depositOffer.originalDeposit.toLocaleString('en-IN')}
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="text-slate-500">
                                Deposit:{' '}
                                <span className="text-[13px] font-semibold tabular-nums text-[#1F2937]">
                                  ₹{item.product.securityDeposit.toLocaleString('en-IN')}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 gap-2">
                        <select
                          aria-label={`Tenure for ${item.product.name}`}
                          value={item.tenure}
                          onChange={(e) => {
                            const newT = Number(e.target.value) as TenureMonths;
                            setCart((prev) =>
                              prev.map((c, i) => (i === idx ? { ...c, tenure: newT } : c))
                            );
                          }}
                          className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-sm sm:text-xs font-semibold text-[#111827] rounded-lg border border-slate-300 bg-white focus:border-[#DC3226] focus:outline-none"
                        >
                          <option value={3}>3 Months Tenure</option>
                          <option value={6}>6 Months Tenure</option>
                          <option value={12}>12 Months Tenure</option>
                          <option value={24}>24 Months Tenure</option>
                        </select>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.product.name}`}
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((c, i) =>
                                  i === idx ? { ...c, quantity: Math.max(1, c.quantity - 1) } : c
                                )
                              )
                            }
                            className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white border border-slate-300 hover:border-slate-400 flex items-center justify-center transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-bold tabular-nums text-[#111827] min-w-[20px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.product.name}`}
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((c, i) =>
                                  i === idx ? { ...c, quantity: c.quantity + 1 } : c
                                )
                              )
                            }
                            className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white border border-slate-300 hover:border-slate-400 flex items-center justify-center transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Cart Item Secondary Actions: Move to Wishlist + Remove */}
                      <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleMoveCartItemToWishlist(idx)}
                          className="min-h-[44px] py-2 px-3 rounded-xl bg-[#FFF5F5] hover:bg-[#FFECEB] border border-[#FADCD9] text-[#DC3226] text-xs sm:text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <Heart className="w-4 h-4 shrink-0" />
                          <span>Move to Wishlist</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                          className="min-h-[44px] py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-red-600 text-xs sm:text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (() => {
              const cartSavings = computeCartSavingsSummary(cart);
              return (
                <div className="px-5 pt-4 pb-20 sm:pb-5 border-t border-slate-200 bg-white space-y-3.5 shrink-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-[13px] font-medium text-slate-600">
                      <span>Monthly Rent Subtotal:</span>
                      <span className="inline-flex items-baseline gap-1.5">
                        {cartSavings.monthlySavingsTotal > 0 && (
                          <span className="text-xs line-through text-slate-400 tabular-nums font-normal">
                            ₹{cartSavings.originalMonthlyRentTotal.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="text-[15px] font-semibold tabular-nums text-[#1F2937] tracking-[-0.01em]">
                          ₹{totalCartMonthly.toLocaleString('en-IN')}
                          <span className="text-xs font-normal text-slate-500">/mo</span>
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-[13px] font-medium text-slate-600">
                      <span>
                        {cartSavings.allNoDeposit
                          ? 'No Deposit Discount (100% OFF):'
                          : 'Refundable Security Deposit:'}
                      </span>
                      <span className="inline-flex items-baseline gap-1.5">
                        {cartSavings.depositSavingsTotal > 0 && (
                          <span className="text-xs line-through text-slate-400 tabular-nums font-normal">
                            ₹{cartSavings.originalDepositTotal.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span
                          className={`text-[15px] font-bold tabular-nums tracking-[-0.01em] ${
                            cartSavings.allNoDeposit ? 'text-[#047857]' : 'text-[#1F2937]'
                          }`}
                        >
                          ₹{cartSavings.refundableDepositTotal.toLocaleString('en-IN')}
                        </span>
                      </span>
                    </div>
                    {(cartSavings.monthlySavingsTotal > 0 || cartSavings.depositSavingsTotal > 0) && (
                      <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-between text-[11.5px] text-[#065F46]">
                        <span className="font-semibold">Total Special Offer Savings:</span>
                        <span className="font-bold tabular-nums">
                          Save ₹
                          {(
                            cartSavings.monthlySavingsTotal + cartSavings.depositSavingsTotal
                          ).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs sm:text-[13px] font-medium text-slate-600">
                      <span>48-Hour Express Shipping:</span>
                      <span className="font-semibold text-[#0F766E]">FREE (All Pincodes)</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      setIsCheckoutModalOpen(true);
                    }}
                    className="w-full min-h-[48px] py-3.5 px-4 text-sm font-semibold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] transition-colors shadow-sm"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SLIDE-OVER WISHLIST DRAWER (Live Tenure Switcher, Move to Cart, Order Now & Bulk Move) */}
      <WishlistDrawer
        isOpen={isWishlistDrawerOpen}
        items={resolvedWishlistItems}
        totalCartItems={totalCartItems}
        pincodeInput={pincodeInput}
        onClose={() => setIsWishlistDrawerOpen(false)}
        onSwitchToCart={() => {
          setIsWishlistDrawerOpen(false);
          setIsCartDrawerOpen(true);
        }}
        onSelectProduct={(prod) => {
          setQuickViewProduct(prod);
          setQuickViewImgIdx(0);
        }}
        onChangeTenure={handleUpdateWishlistTenure}
        onRemoveItem={handleRemoveWishlistItem}
        onMoveToCart={handleMoveWishlistItemToCart}
        onOrderNow={handleOrderNowFromWishlist}
        onMoveAllToCart={handleMoveAllWishlistToCart}
        onClearWishlist={handleClearWishlist}
      />

      {/* EXPRESS CHECKOUT, BANK QR SCANNER & AADHAAR/PAN KYC MODAL */}
      <CheckoutAndKycModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        onGoToPortal={() => setActiveView('portal')}
        cart={cart.length > 0 ? cart : [{ product: products[0], tenure: selectedTenure, quantity: 1 }]}
        selectedCity={selectedCity}
        detectedState={detectedIpLocation?.region || ''}
        defaultPincode={pincodeInput}
        paymentConfig={paymentConfig}
        currentUser={currentUser}
        activeCustomer={activeCustomer}
        onOpenCustomerAuth={() => {
          setIsCheckoutModalOpen(false);
          setIsAuthModalOpen(true);
        }}
        onSignOut={handleSignOut}
        onSubmitOrderAndKyc={handleSubmitOrderAndKyc}
      />

      {/* CUSTOMER ACCOUNT CREATION & LOGIN MODAL (Replaces Google Sign-In + Secret Owner Login) */}
      <CustomerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        accounts={customerAccounts}
        detectedIp={detectedIpLocation?.ip || 'Detecting...'}
        detectedCity={selectedCity}
        detectedState={detectedIpLocation?.region || ''}
        detectedPincode={pincodeInput}
        activeAdminPasskey={customAdminPasskey}
        onRegisterCustomer={handleRegisterCustomer}
        onLoginCustomer={handleLoginCustomer}
        onTriggerSecretAdminLogin={() => {
          sessionStorage.setItem('rm0_admin_unlocked', 'true');
          openAdminConsole('livechat');
        }}
      />

      {/* PERSISTENT LIVE CONNECTIVITY & ASK LAXMI CHAT WIDGET (Visible across Storefront, Product Page, Checkout/Payment & Order Status) */}
      {activeView !== 'admin' && activeView !== 'chat_subpanel' && (
        <LaxmiLiveChatWidget
          liveChats={liveChats}
          activeCustomer={activeCustomer}
          detectedIp={detectedIpLocation?.ip || 'Detecting...'}
          detectedCity={selectedCity}
          detectedState={detectedIpLocation?.region || ''}
          isCloudConnected={authReady}
          onUpsertChatSession={handleUpsertChatSession}
        />
      )}

      {/* CLEAN RESPONSIVE FOOTER (Zero Admin Links) */}
      {activeView !== 'admin' && activeView !== 'chat_subpanel' && (
        <footer className="bg-white border-t border-slate-200 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 text-sm text-slate-600">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-3 overflow-hidden max-w-2xl">
              <img
                src={RENTMOJO_LOGO_URL}
                alt="Rentmojo Logo"
                className="w-32 sm:w-36 h-11 sm:h-12 object-cover object-[50%_34%] -ml-9 -mr-8 shrink-0"
              />
              <p className="text-sm text-slate-600 leading-relaxed">
                <strong
                  className="text-[#DF2927] font-extrabold text-base tracking-[-0.03em] lowercase mr-1.5"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  rentmojo
                </strong>
                — Smart Mobiles, Laptops, Gaming Gadgets, Furniture &amp; Appliances Rental Platform.
                Guaranteed 48-Hour Delivery on All Indian Pincodes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-5 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectTileAndScroll({ category: 'mobiles' })}
                className="min-h-[44px] px-2 text-sm font-medium text-slate-600 hover:text-[#DC3226] transition-colors"
              >
                Mobiles
              </button>
              <button
                type="button"
                onClick={() => handleSelectTileAndScroll({ category: 'laptops' })}
                className="min-h-[44px] px-2 text-sm font-medium text-slate-600 hover:text-[#DC3226] transition-colors"
              >
                Laptops
              </button>
              <button
                type="button"
                onClick={() => handleSelectTileAndScroll({ category: 'gadgets' })}
                className="min-h-[44px] px-2 text-sm font-medium text-slate-600 hover:text-[#DC3226] transition-colors"
              >
                Gadgets
              </button>
              <button
                type="button"
                onClick={() => handleSelectTileAndScroll({ category: 'furniture' })}
                className="min-h-[44px] px-2 text-sm font-medium text-slate-600 hover:text-[#DC3226] transition-colors"
              >
                Furniture
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveView('storefront');
                  setTimeout(() => {
                    const el = document.getElementById('faq-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 60);
                }}
                className="min-h-[44px] px-2 text-sm font-semibold text-slate-800 hover:text-[#DC3226] transition-colors"
              >
                FAQs
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
