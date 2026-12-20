import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldAlert,
  Smartphone,
  PackageCheck,
  FileCheck2,
  QrCode,
  Activity,
  Plus,
  Save,
  Eye,
  CheckCircle2,
  XCircle,
  BellPlus,
  Upload,
  X,
  Lock,
  KeyRound,
  ArrowLeft,
  Users,
  MessageSquare,
  Download,
  Send,
  Globe,
  Search,
  Mail,
  Phone,
  MapPin,
  Minimize2,
  UserPlus,
  Copy,
  Check,
  Power,
  RefreshCw,
  ExternalLink,
  Trash2,
  EyeOff,
  ShieldCheck,
  Menu,
  IndianRupee,
  LogOut,
  SlidersHorizontal,
  Truck,
  AlertTriangle,
  Database,
  RotateCcw,
} from 'lucide-react';
import {
  AppNotification,
  CustomerAccountRecord,
  KycRecord,
  LiveChatSession,
  PaymentConfigData,
  ProductCategory,
  RentalOrder,
  RentalProduct,
  UserActivityLog,
  IMG_IPHONE,
} from '../data/initialData';
import { compressImageFileToDataUrl } from '../utils/kycAndQrHelpers';
import { getDepositOfferBreakdown } from '../utils/productPricingHelpers';
import {
  AdminChatFilter,
  filterAndSortLiveChats,
  getCustomerInitials,
} from '../utils/chatHelpers';
import {
  buildAdminDataCleanupRows,
  countOperationalRecords,
  removeRecordById,
  resolveNextSelectedIdAfterDelete,
} from '../utils/adminDeleteHelpers';
import {
  ChatSubPanelRecord,
  buildChatSubPanelRecord,
  buildSubPanelInviteText,
  buildSubPanelShareUrl,
  generateSubPanelAccessKey,
  generateSubPanelCode,
  normalizePanelCode,
  validateCreateSubPanelInput,
} from '../utils/subPanelHelpers';
import { verifyAdminPasskey } from '../utils/adminAuthHelpers';
import { SiteSeoConfig, VisitorIpLog } from '../utils/seoHelpers';
import { AdminSecurityPasswordPanel } from './AdminSecurityPasswordPanel';
import { AdminSeoAndVisitorsPanel } from './AdminSeoAndVisitorsPanel';
import {
  buildKycDownloadFilename,
  buildReceiptDownloadFilename,
  detectImageExtensionFromSrc,
  downloadOriginalImage,
  estimateDataUrlBytes,
  formatFileSize,
} from '../utils/imageDownloadHelpers';
import { formatPaymentMethodLabel } from '../utils/checkoutHelpers';
import {
  AdminOrderUpdatePayload,
  INDIAN_STATES_AND_UTS,
  computeOrderTrackingProgress,
  formatCityAndState,
  getTrackingStageMeta,
  inferDefaultTrackingStage,
  inferIndianStateFromCity,
} from '../utils/orderTrackingHelpers';
import { AdminOrderUpdateModal } from './AdminOrderUpdateModal';
import firebaseConfig from '../../firebase-applet-config.json';

const MAX_BRUTE_FORCE_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes hard lockout

interface DeleteConfirmRequest {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

interface AdminConsoleProps {
  isAdminUser: boolean;
  currentUser: { uid: string; email: string | null; displayName: string | null } | null;
  products: RentalProduct[];
  orders: RentalOrder[];
  kycList: KycRecord[];
  userLogs: UserActivityLog[];
  notifications: AppNotification[];
  paymentConfig: PaymentConfigData;
  customerAccounts: CustomerAccountRecord[];
  liveChats: LiveChatSession[];
  chatSubPanels: ChatSubPanelRecord[];
  seoConfig: SiteSeoConfig;
  visitorLogs: VisitorIpLog[];
  activeAdminPasskey?: string | null;
  adminPasskeyUpdatedAt?: string | null;
  onExitAdminToStore: () => void;
  onRecordSecurityLog: (action: string, details: string) => Promise<void>;
  onChangeAdminPasskey: (nextPasskey: string | null) => Promise<void>;
  onSaveSeoConfig: (config: SiteSeoConfig) => Promise<void>;
  onDeleteVisitorLog: (visitId: string) => Promise<void>;
  onClearAllVisitorLogs: () => Promise<void>;
  onSaveProduct: (product: RentalProduct, isNew: boolean) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onClearAllProducts: () => Promise<void>;
  onRestoreDefaultProducts: () => Promise<void>;
  onSavePaymentConfig: (config: PaymentConfigData) => Promise<void>;
  onAdminUpdateOrder: (
    orderId: string,
    updates: AdminOrderUpdatePayload,
    targetUserId: string,
    orderCode: string
  ) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onClearAllOrders: () => Promise<void>;
  onAdminReviewKyc: (
    kycId: string,
    orderId: string,
    targetUserId: string,
    status: 'approved' | 'rejected',
    adminRemarks: string
  ) => Promise<void>;
  onDeleteKyc: (kycId: string) => Promise<void>;
  onClearAllKyc: () => Promise<void>;
  onSendBroadcastNotification: (
    targetUserId: string,
    title: string,
    message: string,
    type: 'order' | 'payment' | 'kyc' | 'shipping' | 'promo'
  ) => Promise<void>;
  onDeleteNotification: (notifId: string) => Promise<void>;
  onClearAllNotifications: () => Promise<void>;
  onDeleteUserLog: (logId: string) => Promise<void>;
  onClearAllUserLogs: () => Promise<void>;
  onToggleCustomerStatus: (accountId: string, nextStatus: 'active' | 'blocked') => Promise<void>;
  onDeleteCustomerAccount: (accountId: string) => Promise<void>;
  onClearAllCustomerAccounts: () => Promise<void>;
  onAdminReplyChat: (
    chatId: string,
    replyText: string,
    nextStatus?: LiveChatSession['status'],
    senderLabel?: string
  ) => Promise<void>;
  onMarkAdminChatRead?: (chatId: string) => Promise<void>;
  onUpsertChatSession?: (session: LiveChatSession, notifyAdmin?: boolean) => Promise<void>;
  onDeleteLiveChat: (chatId: string) => Promise<void>;
  onClearAllLiveChats: () => Promise<void>;
  onCreateChatSubPanel: (panel: ChatSubPanelRecord) => Promise<void>;
  onUpdateChatSubPanel: (
    panelId: string,
    updates: Partial<ChatSubPanelRecord>
  ) => Promise<void>;
  onDeleteChatSubPanel: (panelId: string) => Promise<void>;
  onClearAllChatSubPanels: () => Promise<void>;
  onClearAllOperationalData: () => Promise<void>;
  onOpenChatSubPanelRoute: (panelCode?: string) => void;
  initialTab?:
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
    | 'export';
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  isAdminUser,
  currentUser,
  products,
  orders,
  kycList,
  userLogs,
  notifications,
  paymentConfig,
  customerAccounts,
  liveChats,
  chatSubPanels,
  seoConfig,
  visitorLogs,
  activeAdminPasskey = null,
  adminPasskeyUpdatedAt = null,
  onExitAdminToStore,
  onRecordSecurityLog,
  onChangeAdminPasskey,
  onSaveSeoConfig,
  onDeleteVisitorLog,
  onClearAllVisitorLogs,
  onSaveProduct,
  onDeleteProduct,
  onClearAllProducts,
  onRestoreDefaultProducts,
  onSavePaymentConfig,
  onAdminUpdateOrder,
  onDeleteOrder,
  onClearAllOrders,
  onAdminReviewKyc,
  onDeleteKyc,
  onClearAllKyc,
  onSendBroadcastNotification,
  onDeleteNotification,
  onClearAllNotifications,
  onDeleteUserLog,
  onClearAllUserLogs,
  onToggleCustomerStatus,
  onDeleteCustomerAccount,
  onClearAllCustomerAccounts,
  onAdminReplyChat,
  onMarkAdminChatRead,
  onUpsertChatSession,
  onDeleteLiveChat,
  onClearAllLiveChats,
  onCreateChatSubPanel,
  onUpdateChatSubPanel,
  onDeleteChatSubPanel,
  onClearAllChatSubPanels,
  onClearAllOperationalData,
  onOpenChatSubPanelRoute,
  initialTab,
}) => {
  // Brute-Force & Security Gate State
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('rm0_admin_unlocked') === 'true';
  });
  const [passkeyInput, setPasskeyInput] = useState('');
  const [showGatePasskey, setShowGatePasskey] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState<number>(() => {
    return Number(localStorage.getItem('rm0_admin_failed_attempts') || '0');
  });
  const [lockoutUntil, setLockoutUntil] = useState<number>(() => {
    return Number(localStorage.getItem('rm0_admin_lockout_until') || '0');
  });
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [nowTs, setNowTs] = useState<number>(Date.now());
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now();
      setNowTs(current);
      if (lockoutUntil > 0 && current >= lockoutUntil) {
        setLockoutUntil(0);
        setFailedAttempts(0);
        localStorage.removeItem('rm0_admin_lockout_until');
        localStorage.removeItem('rm0_admin_failed_attempts');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  const [activeTab, setActiveTab] = useState<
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
  >(initialTab || 'livechat');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Sub-Panel (Chat Manager) creation & management state
  const [subPanelName, setSubPanelName] = useState('');
  const [subPanelRole, setSubPanelRole] = useState('Live Chat Support');
  const [subPanelCode, setSubPanelCode] = useState(() => generateSubPanelCode());
  const [subPanelKey, setSubPanelKey] = useState(() => generateSubPanelAccessKey());
  const [subPanelError, setSubPanelError] = useState<string | null>(null);
  const [subPanelFilter, setSubPanelFilter] = useState<'all' | 'active' | 'closed'>('all');
  const [revealedKeyIds, setRevealedKeyIds] = useState<Record<string, boolean>>({});
  const [copiedPanelTag, setCopiedPanelTag] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<RentalProduct | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Admin Orders search, filter & status/state editor modal state
  const [editingOrder, setEditingOrder] = useState<RentalOrder | null>(null);
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | RentalOrder['orderStatus']>(
    'all'
  );
  const [orderStateFilter, setOrderStateFilter] = useState<string>('all');

  // Admin Live Chat state + Multi-Customer Floating Widget Dock
  const [selectedChatId, setSelectedChatId] = useState<string>(liveChats[0]?.id || '');
  const [adminReplyInput, setAdminReplyInput] = useState<string>('');
  const [chatSearchQuery, setChatSearchQuery] = useState<string>('');
  const [chatStatusFilter, setChatStatusFilter] = useState<AdminChatFilter>('all');
  const [isFloatingWidgetOpen, setIsFloatingWidgetOpen] = useState<boolean>(false);
  const [floatingWidgetChatId, setFloatingWidgetChatId] = useState<string>(liveChats[0]?.id || '');
  const [floatingReplyInput, setFloatingReplyInput] = useState<string>('');
  const deskMessagesRef = useRef<HTMLDivElement | null>(null);
  const floatingMessagesRef = useRef<HTMLDivElement | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmRequest | null>(null);
  const [isDeletingConfirm, setIsDeletingConfirm] = useState(false);

  useEffect(() => {
    if (liveChats.length === 0) {
      if (selectedChatId) setSelectedChatId('');
      if (floatingWidgetChatId) setFloatingWidgetChatId('');
      return;
    }
    if (!liveChats.some((c) => c.id === selectedChatId)) {
      setSelectedChatId(liveChats[0].id);
    }
    if (!liveChats.some((c) => c.id === floatingWidgetChatId)) {
      setFloatingWidgetChatId(liveChats[0].id);
    }
  }, [liveChats, selectedChatId, floatingWidgetChatId]);

  useEffect(() => {
    if (!deleteConfirm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeletingConfirm) {
        setDeleteConfirm(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteConfirm, isDeletingConfirm]);

  const executeConfirmedDelete = async () => {
    if (!deleteConfirm) return;
    setIsDeletingConfirm(true);
    try {
      await deleteConfirm.onConfirm();
      setDeleteConfirm(null);
    } finally {
      setIsDeletingConfirm(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'livechat' && deskMessagesRef.current) {
      deskMessagesRef.current.scrollTop = deskMessagesRef.current.scrollHeight;
    }
  }, [activeTab, selectedChatId, liveChats]);

  useEffect(() => {
    if (isFloatingWidgetOpen && floatingMessagesRef.current) {
      floatingMessagesRef.current.scrollTop = floatingMessagesRef.current.scrollHeight;
    }
  }, [isFloatingWidgetOpen, floatingWidgetChatId, liveChats]);

  const handleSelectAdminChat = (chatId: string) => {
    setSelectedChatId(chatId);
    setFloatingWidgetChatId(chatId);
    if (onMarkAdminChatRead) {
      void onMarkAdminChatRead(chatId);
    }
  };

  const handleOpenOrStartCustomerChat = async (
    account: CustomerAccountRecord,
    openInFloatingWidget = false
  ) => {
    const existing = liveChats.find(
      (c) =>
        (account.phone && c.customerPhone.replace(/\D/g, '').slice(-10) === account.phone.replace(/\D/g, '').slice(-10)) ||
        (account.email && c.customerEmail.toLowerCase() === account.email.toLowerCase())
    );
    if (existing) {
      handleSelectAdminChat(existing.id);
      if (openInFloatingWidget) {
        setIsFloatingWidgetOpen(true);
      } else {
        setActiveTab('livechat');
      }
      return;
    }

    const nowIso = new Date().toISOString();
    const newChatId = `chat_${account.id}_${Date.now()}`;
    const newSession: LiveChatSession = {
      id: newChatId,
      customerName: account.fullName,
      customerPhone: account.phone,
      customerEmail: account.email,
      city: account.city,
      state: account.state,
      ipAddress: account.ipAddress || 'Live IP',
      enquiryProduct: 'Direct Support Conversation',
      onboardingComplete: true,
      status: 'active_live',
      unreadForAdmin: 0,
      unreadForCustomer: 0,
      messages: [
        {
          id: `m_sys_${Date.now()}`,
          sender: 'laxmi_bot',
          senderName: 'Laxmi Sharma (Rentmojo Live Support)',
          text: `Support chat initiated for ${account.fullName} (+91 ${account.phone} · ${account.email}).`,
          timestampIso: nowIso,
        },
      ],
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };

    if (onUpsertChatSession) {
      await onUpsertChatSession(newSession, false);
    }
    setSelectedChatId(newChatId);
    setFloatingWidgetChatId(newChatId);
    if (openInFloatingWidget) {
      setIsFloatingWidgetOpen(true);
    } else {
      setActiveTab('livechat');
    }
  };

  // Bank config state
  const [bankForm, setBankForm] = useState<PaymentConfigData>(paymentConfig);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // KYC Inspector Modal state
  const [inspectedKyc, setInspectedKyc] = useState<KycRecord | null>(null);
  const [kycRemarkInput, setKycRemarkInput] = useState('');
  const [inspectedOrderPayment, setInspectedOrderPayment] = useState<RentalOrder | null>(null);

  // Notification Broadcast Form
  const [notifTarget, setNotifTarget] = useState('ALL_USERS');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState<'order' | 'payment' | 'kyc' | 'shipping' | 'promo'>(
    'shipping'
  );

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4000);
  };

  const isLockedOut = lockoutUntil > nowTs;
  const remainingLockoutSec = Math.max(0, Math.ceil((lockoutUntil - nowTs) / 1000));
  const isCooldownActive = cooldownUntil > nowTs;
  const remainingCooldownSec = Math.max(0, Math.ceil((cooldownUntil - nowTs) / 1000));

  const handleVerifyAdminGate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErrorMsg(null);

    if (isLockedOut) {
      setAuthErrorMsg(
        `BRUTE-FORCE LOCKOUT ACTIVE: Too many failed login attempts. Try again in ${Math.floor(
          remainingLockoutSec / 60
        )}m ${remainingLockoutSec % 60}s.`
      );
      return;
    }

    if (isCooldownActive) {
      setAuthErrorMsg(
        `Rate limit active: Please wait ${remainingCooldownSec}s before next attempt.`
      );
      return;
    }

    const effectiveCustomKey =
      activeAdminPasskey || localStorage.getItem('rm0_custom_admin_key');
    const isPasskeyValid = verifyAdminPasskey(passkeyInput, effectiveCustomKey);
    if (isPasskeyValid) {
      setFailedAttempts(0);
      setLockoutUntil(0);
      localStorage.removeItem('rm0_admin_failed_attempts');
      localStorage.removeItem('rm0_admin_lockout_until');
      sessionStorage.setItem('rm0_admin_unlocked', 'true');
      setIsUnlocked(true);
      setPasskeyInput('');
      await onRecordSecurityLog(
        'Admin Portal /admin Unlocked',
        `Authorized admin session established (${currentUser?.email || 'Master Key'})`
      );
    } else {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      localStorage.setItem('rm0_admin_failed_attempts', String(nextAttempts));

      if (nextAttempts >= MAX_BRUTE_FORCE_ATTEMPTS) {
        const lockUntilTime = Date.now() + LOCKOUT_DURATION_MS;
        setLockoutUntil(lockUntilTime);
        localStorage.setItem('rm0_admin_lockout_until', String(lockUntilTime));
        setAuthErrorMsg(
          'SECURITY ALERT: 5 failed attempts detected! /admin portal is locked for 15 minutes to prevent brute-force attacks.'
        );
        await onRecordSecurityLog(
          'BRUTE-FORCE LOCKOUT TRIGGERED (/admin)',
          `5 consecutive failed login attempts blocked. Locked for 15 minutes.`
        );
      } else {
        // Exponential backoff delay (3s, 6s, 12s, 24s)
        const backoffSec = Math.pow(2, nextAttempts) + 1;
        setCooldownUntil(Date.now() + backoffSec * 1000);
        setAuthErrorMsg(
          `Invalid Admin Passkey! Attempt ${nextAttempts} of ${MAX_BRUTE_FORCE_ATTEMPTS}. Rate-limited for ${backoffSec} seconds.`
        );
        await onRecordSecurityLog(
          'Failed /admin Login Attempt Blocked',
          `Failed attempt ${nextAttempts}/${MAX_BRUTE_FORCE_ATTEMPTS} — Exponential rate limit (${backoffSec}s) applied.`
        );
      }
    }
  };

  const totalStockUnits = products.reduce((acc, p) => acc + p.stockCount, 0);
  const lowStockCount = products.filter((p) => p.stockCount <= 5).length;
  const pendingKycCount = kycList.filter((k) => k.status === 'submitted').length;
  const activeMonthlyRevenue = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((acc, o) => acc + o.monthlyRentTotal, 0);

  const filteredProducts =
    categoryFilter === 'all'
      ? products
      : products.filter((p) => p.category === categoryFilter);

  const handleOpenNewProduct = () => {
    setIsCreatingProduct(true);
    setEditingProduct({
      id: `prod_${Date.now()}`,
      name: '',
      category: 'mobiles',
      brand: 'Apple',
      shortSpec: '5G · 256GB Storage · 1 Year Rentmojo Care',
      description:
        'Sanitized flagship device delivered within 48 hours across all pincodes with zero maintenance fees.',
      imageUrl: IMG_IPHONE,
      rent3m: 3499,
      rent6m: 2999,
      rent12m: 2499,
      rent24m: 1999,
      securityDeposit: 3999,
      stockCount: 10,
      featured: true,
      deliveryHours: 48,
    });
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (editingProduct.name.trim().length < 2) {
      showToast('Please enter a valid product name.');
      return;
    }
    await onSaveProduct(editingProduct, isCreatingProduct);
    setEditingProduct(null);
    setIsCreatingProduct(false);
    showToast(`Saved "${editingProduct.name}" rental pricing & stock count.`);
  };

  const handleQrFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFileToDataUrl(file, 480, 0.75);
    setBankForm((prev) => ({ ...prev, qrImageUrl: compressed }));
  };

  const handleSaveBankConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSavePaymentConfig(bankForm);
    showToast('Updated Bank Account Details & UPI Payment QR Scanner for all customers!');
  };

  const handleDownloadOriginalFile = async (
    src: string,
    filename: string,
    label: string
  ) => {
    try {
      const info = await downloadOriginalImage(src, filename);
      const sizeText = info.byteSize > 0 ? ` (${formatFileSize(info.byteSize)})` : '';
      showToast(`Downloaded original ${label}: ${info.filename}${sizeText}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Could not download ${label}.`);
    }
  };

  // RENDER HARDENED BRUTE-FORCE PROTECTED GATE IF NOT UNLOCKED
  if (!isUnlocked) {
    const remainingAttempts = Math.max(0, MAX_BRUTE_FORCE_ATTEMPTS - failedAttempts);
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#0B1120] text-white relative overflow-hidden">
        {/* Subtle Architectural Grid Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800/90 p-7 sm:p-8 shadow-2xl space-y-6">
          {/* Top Brand Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#DC3226] flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 36 36"
                  className="w-5 h-5 text-white"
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
              <div>
                <div className="text-sm font-bold tracking-tight text-white leading-none">
                  rentmojo
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-1">/admin console</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdminToStore}
              className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight text-white">
              Admin Workspace Sign-In
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enter your Master Admin Passkey to manage Live Chats, Orders, KYC Verification,
              Inventory, and Chat Manager Sub-Panels.
            </p>
          </div>

          {/* Segmented Brute-Force Shield Meter */}
          <div className="p-3.5 rounded-xl bg-[#0B1120] border border-slate-800/90 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1DB2A6]" />
                <span>Brute-Force Shield</span>
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  isLockedOut
                    ? 'text-red-400'
                    : failedAttempts > 0
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {isLockedOut
                  ? `LOCKED (${Math.floor(remainingLockoutSec / 60)}m ${
                      remainingLockoutSec % 60
                    }s)`
                  : `${remainingAttempts} / ${MAX_BRUTE_FORCE_ATTEMPTS} attempts left`}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: MAX_BRUTE_FORCE_ATTEMPTS }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-colors ${
                    isLockedOut
                      ? 'bg-red-500/70'
                      : idx < remainingAttempts
                      ? 'bg-emerald-500'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {authErrorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-950/70 border border-red-800/90 text-xs font-medium text-red-200 leading-relaxed"
            >
              {authErrorMsg}
            </div>
          )}

          <form onSubmit={handleVerifyAdminGate} className="space-y-4">
            <div>
              <label
                htmlFor="admin-master-passkey"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Master Admin Password *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-master-passkey"
                  type={showGatePasskey ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={isLockedOut || isCooldownActive}
                  value={passkeyInput}
                  onChange={(e) => setPasskeyInput(e.target.value)}
                  placeholder="Enter your Admin Password"
                  className="w-full pl-10 pr-11 py-2.5 text-sm font-mono rounded-xl bg-[#0B1120] border border-slate-700/90 text-white placeholder:text-slate-500 focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/20 focus:outline-none disabled:opacity-50 transition-all"
                />
                <button
                  type="button"
                  aria-label={showGatePasskey ? 'Hide password' : 'Show password'}
                  onClick={() => setShowGatePasskey((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-200"
                >
                  {showGatePasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLockedOut || isCooldownActive || !passkeyInput.trim()}
              className="w-full py-3 px-4 text-xs font-semibold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] disabled:opacity-40 transition-colors shadow-xs"
            >
              {isLockedOut
                ? `Locked Out — Wait ${Math.floor(remainingLockoutSec / 60)}m ${
                    remainingLockoutSec % 60
                  }s`
                : isCooldownActive
                ? `Rate Limited — Wait ${remainingCooldownSec}s`
                : 'Unlock Admin Workspace'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800/90">
            <button
              type="button"
              onClick={() => onOpenChatSubPanelRoute()}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800/90 border border-slate-800 text-xs font-semibold text-[#1DB2A6] flex items-center justify-center gap-2 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Hired Chat Manager? Open Chat Sub-Panel Login</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalUnreadAdminChats = liveChats.reduce((sum, c) => sum + (c.unreadForAdmin || 0), 0);
  const filteredLiveChats = filterAndSortLiveChats(liveChats, chatSearchQuery, chatStatusFilter);
  const activeSelectedChat =
    liveChats.find((c) => c.id === selectedChatId) || filteredLiveChats[0] || liveChats[0] || null;
  const activeFloatingChat =
    liveChats.find((c) => c.id === floatingWidgetChatId) || liveChats[0] || null;

  const handleDownloadPortablePackage = () => {
    const portableBundle = {
      exportedAtIso: new Date().toISOString(),
      platform: 'Rentmojo Full-Stack Rental & Live Support Platform',
      firebaseConfiguration: firebaseConfig,
      collectionsSnapshot: {
        products,
        paymentConfig,
        customerAccounts,
        orders,
        kycSubmissions: kycList,
        liveChats,
        seoConfig,
        visitorLogs,
        userLogs,
      },
      deploymentInstructions: {
        step1_install: 'npm install',
        step2_development: 'npm run dev',
        step3_productionBuild: 'npm run build',
        step4_firebaseHosting:
          'firebase login && firebase init hosting && firebase deploy --only hosting,firestore:rules',
        step5_vercelOrNetlify:
          'Upload this repository or dist/ folder to Vercel/Netlify. Build command: npm run build | Output directory: dist',
      },
    };
    const blob = new Blob([JSON.stringify(portableBundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rentmojo-firebase-portable-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Portable Website & Firebase Data Package downloaded!');
  };

  const activeSubPanelsCount = chatSubPanels.filter((p) => p.status === 'active').length;

  const navGroups: Array<{
    group: string;
    items: Array<{
      id: typeof activeTab;
      label: string;
      description: string;
      icon: React.ComponentType<{ className?: string }>;
      count?: string;
      highlightCount?: boolean;
    }>;
  }> = [
    {
      group: 'Operations',
      items: [
        {
          id: 'livechat',
          label: 'Live Chat (Laxmi)',
          description: 'Respond to live customer enquiries and open multi-chat switchers.',
          icon: MessageSquare,
          count: totalUnreadAdminChats > 0 ? `${totalUnreadAdminChats} new` : String(liveChats.length),
          highlightCount: totalUnreadAdminChats > 0,
        },
        {
          id: 'orders',
          label: 'Orders & UTR',
          description: 'Verify payment receipts, UTR references, and 48h express dispatch.',
          icon: PackageCheck,
          count: String(orders.length),
        },
        {
          id: 'kyc',
          label: 'KYC Verification',
          description: 'Inspect customer Aadhaar & PAN photos and approve or request re-uploads.',
          icon: FileCheck2,
          count: pendingKycCount > 0 ? `${pendingKycCount} pending` : String(kycList.length),
          highlightCount: pendingKycCount > 0,
        },
        {
          id: 'users',
          label: 'Registered Users',
          description: 'View registered customer profiles, device fingerprints, and IP addresses.',
          icon: Users,
          count: String(customerAccounts.length),
        },
        {
          id: 'seo',
          label: 'SEO, Meta & Schema',
          description: 'Edit & live-preview site-wide meta tags, OpenGraph social cards, JSON-LD schema, and visitor IP logs.',
          icon: Globe,
          count: visitorLogs.length > 0 ? String(visitorLogs.length) : undefined,
        },
      ],
    },
    {
      group: 'Catalog & Billing',
      items: [
        {
          id: 'inventory',
          label: 'Inventory & Prices',
          description: 'Adjust tenure-based monthly rents, refundable deposits, and live stock.',
          icon: Smartphone,
          count: String(products.length),
        },
        {
          id: 'bank',
          label: 'Bank & UPI QR',
          description: 'Configure customer checkout bank account details and UPI QR scanner.',
          icon: QrCode,
        },
      ],
    },
    {
      group: 'Team & Security',
      items: [
        {
          id: 'subpanels',
          label: 'Chat Sub-Panels',
          description: 'Create and revoke chat-only workspaces for hired Chat Managers.',
          icon: UserPlus,
          count: `${activeSubPanelsCount}/${chatSubPanels.length}`,
        },
        {
          id: 'security',
          label: 'Change Password',
          description: 'Update your Master Admin password and review brute-force protection.',
          icon: KeyRound,
        },
        {
          id: 'logs',
          label: 'Activity & Alerts',
          description: 'Dispatch customer notifications and review immutable audit logs.',
          icon: Activity,
          count: String(userLogs.length),
        },
        {
          id: 'export',
          label: 'Backup & Export',
          description: 'Download a portable JSON snapshot of your Firebase config and data.',
          icon: Download,
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const currentNavMeta = allNavItems.find((item) => item.id === activeTab) || allNavItems[0];

  const handleLockAdmin = (stayOnGate = false) => {
    sessionStorage.removeItem('rm0_admin_unlocked');
    setIsUnlocked(false);
    setPasskeyInput('');
    if (!stayOnGate) {
      onExitAdminToStore();
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[9px] bg-[#DC3226] flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 36 36"
              className="w-5 h-5 text-white"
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
          <div className="min-w-0">
            <div className="text-[15px] font-bold tracking-tight text-slate-900 leading-none">
              rentmojo
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-1 truncate">
              Admin Workspace
            </div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            <div className="px-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 rounded-xl text-[13px] flex items-center justify-between gap-2 transition-colors ${
                    isActive
                      ? 'bg-[#FFF1F0] text-[#DC3226] font-semibold'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#DC3226]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count && (
                    <span
                      className={`text-[11px] font-mono tabular-nums shrink-0 px-1.5 py-0.5 rounded-md ${
                        item.highlightCount
                          ? 'bg-[#DC3226] text-white font-semibold'
                          : isActive
                          ? 'bg-white/90 text-[#DC3226] font-semibold'
                          : 'text-slate-500 bg-slate-100'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer Actions */}
      <div className="p-3 border-t border-slate-200/80 space-y-1.5 shrink-0 bg-slate-50/70">
        <button
          type="button"
          onClick={onExitAdminToStore}
          className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Storefront</span>
        </button>
        <button
          type="button"
          onClick={() => handleLockAdmin(false)}
          className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-red-700 hover:bg-red-50 flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock Admin</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 border-r border-slate-200/90 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative w-[272px] max-w-[85vw] h-full shadow-2xl border-r border-slate-200">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Workspace Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open admin navigation"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400 truncate">
                Rentmojo Admin <span className="mx-1">/</span>
                <span className="text-slate-600">{currentNavMeta.label}</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                {currentNavMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                activeTab === 'security'
                  ? 'bg-[#DC3226] text-white border-[#DC3226]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Change Password</span>
              <span className="sm:hidden">Password</span>
            </button>
            <button
              type="button"
              onClick={onExitAdminToStore}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Storefront</span>
            </button>
          </div>
        </header>

        {/* Mobile Quick Horizontal Section Bar */}
        <div className="lg:hidden bg-white border-b border-slate-200/80 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#DC3226] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Workspace Viewport */}
        <div className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
          {/* Status Toast Banner */}
          {statusBanner && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{statusBanner}</span>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setStatusBanner(null)}
                className="p-1 text-emerald-700 hover:text-emerald-950"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Executive 4-Column KPI Summary Strip (Tabular Numerals) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('livechat')}
              className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Live Customer Chats
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {liveChats.length}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  <span className={totalUnreadAdminChats > 0 ? 'text-[#DC3226] font-semibold' : ''}>
                    {totalUnreadAdminChats} unread
                  </span>{' '}
                  · {activeSubPanelsCount} managers active
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#FFF1F0] text-[#DC3226] flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Monthly Rental Run-Rate
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  ₹{activeMonthlyRevenue.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-slate-500 mt-1 truncate">
                  {orders.length} orders · 48h express SLA
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <IndianRupee className="w-4 h-4" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('kyc')}
              className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  KYC Verification Queue
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {kycList.length}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  <span className={pendingKycCount > 0 ? 'text-amber-700 font-semibold' : ''}>
                    {pendingKycCount} awaiting review
                  </span>{' '}
                  · Aadhaar &amp; PAN
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Catalog Units in Stock
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {totalStockUnits}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {products.length} SKUs · {lowStockCount} low stock
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
            </button>
          </div>

          {/* Section Subtitle Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200/70">
            <p className="text-xs text-slate-500">{currentNavMeta.description}</p>
            <span className="text-[11px] font-mono text-slate-400">
              UPI: {paymentConfig.upiId}
            </span>
          </div>

      {/* TAB 1: INVENTORY, STOCK & RENTAL PRICING MANAGER */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
              {['all', 'mobiles', 'laptops', 'gadgets', 'packages', 'furniture', 'appliances'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                      categoryFilter === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {products.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({
                      title: `Delete all ${products.length} catalog products?`,
                      description:
                        'This removes all products from Inventory & Storefront until you add new products or restore the starter catalog.',
                      confirmLabel: `Delete All (${products.length})`,
                      onConfirm: async () => {
                        await onClearAllProducts();
                        showToast('Cleared all products from Inventory.');
                      },
                    })
                  }
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All Products</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await onRestoreDefaultProducts();
                    showToast('Restored starter catalog products!');
                  }}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Default Catalog</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenNewProduct}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add New Phone / Laptop / Gadget
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600 uppercase">
                  <th className="py-3 px-4">Product & Category</th>
                  <th className="py-3 px-3 text-right">3M Rent</th>
                  <th className="py-3 px-3 text-right">6M Rent</th>
                  <th className="py-3 px-3 text-right">12M Rent</th>
                  <th className="py-3 px-3 text-right">24M Rent</th>
                  <th className="py-3 px-3 text-right">Deposit</th>
                  <th className="py-3 px-4 text-center">Phones / Units in Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{prod.name}</div>
                      <div className="text-slate-500 mt-0.5">
                        <span className="uppercase font-semibold text-[#E62E2D]">
                          {prod.category}
                        </span>{' '}
                        · {prod.brand} · {prod.shortSpec}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                      ₹{prod.rent3m.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                      ₹{prod.rent6m.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                      ₹{prod.rent12m.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-teal-700 font-semibold">
                      ₹{prod.rent24m.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                      {(() => {
                        const dep = getDepositOfferBreakdown(prod);
                        return dep.isNoDeposit ? (
                          <div className="inline-flex flex-col items-end">
                            <span className="font-bold text-emerald-700">₹0 (No Deposit)</span>
                            {dep.hasDepositDiscount && (
                              <span className="text-[10px] line-through text-slate-400">
                                ₹{dep.originalDeposit.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span>₹{prod.securityDeposit.toLocaleString('en-IN')}</span>
                        );
                      })()}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onSaveProduct(
                              { ...prod, stockCount: Math.max(0, prod.stockCount - 1) },
                              false
                            )
                          }
                          className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 font-mono font-bold"
                        >
                          -
                        </button>
                        <span
                          className={`font-mono font-bold tabular-nums min-w-[3rem] text-center ${
                            prod.stockCount <= 5 ? 'text-red-600' : 'text-slate-900'
                          }`}
                        >
                          {prod.stockCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onSaveProduct({ ...prod, stockCount: prod.stockCount + 1 }, false)
                          }
                          className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 font-mono font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingProduct(false);
                          setEditingProduct({ ...prod });
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200"
                      >
                        Edit Price / Stock
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirm({
                            title: `Delete product "${prod.name}"?`,
                            description:
                              'This permanently removes the SKU from your catalog and Firestore inventory.',
                            confirmLabel: 'Delete Product',
                            onConfirm: async () => {
                              await onDeleteProduct(prod.id);
                              showToast(`Deleted "${prod.name}" from Inventory.`);
                            },
                          })
                        }
                        className="px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 px-4 text-center text-xs text-slate-500">
                      No products found in this view. Add a new product or restore the default catalog above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Product Edit / Create Modal */}
          {editingProduct && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
              <div className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {isCreatingProduct
                      ? 'Add New Rental Phone / Gadget / Product'
                      : `Edit Rental Prices & Stock — ${editingProduct.name}`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveProductForm} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Product Title *
                      </label>
                      <input
                        type="text"
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        required
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Category</label>
                      <select
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category: e.target.value as ProductCategory,
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="mobiles">Mobiles & Smartphones</option>
                        <option value="laptops">Laptops & Workstations</option>
                        <option value="gadgets">Smart Gadgets & Gaming</option>
                        <option value="packages">Smart Packages / Combos</option>
                        <option value="furniture">Home & Office Furniture</option>
                        <option value="appliances">Home Appliances</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Brand</label>
                      <input
                        type="text"
                        value={editingProduct.brand}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, brand: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Key Specifications (Separated by ·)
                      </label>
                      <input
                        type="text"
                        value={editingProduct.shortSpec}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, shortSpec: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        3 Months Rent (₹/mo)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.rent3m}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            rent3m: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        6 Months Rent (₹/mo)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.rent6m}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            rent6m: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        12 Months Rent (₹/mo)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.rent12m}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            rent12m: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        24 Months Rent (₹/mo)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.rent24m}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            rent24m: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Refundable Deposit (₹)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.securityDeposit}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            securityDeposit: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#E62E2D] mb-1">
                        Available Stock Units *
                      </label>
                      <input
                        type="number"
                        value={editingProduct.stockCount}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            stockCount: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-semibold bg-[#E62E2D] text-white rounded-lg hover:bg-[#c92221] flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      Save Product & Stock
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOMER ORDERS, PAYMENTS & 48H SHIPPING */}
      {activeTab === 'orders' && (() => {
        const queryLower = orderSearchQuery.trim().toLowerCase();
        const filteredOrders = orders.filter((order) => {
          const resolvedState = order.deliveryState || inferIndianStateFromCity(order.city);
          if (orderStatusFilter !== 'all' && order.orderStatus !== orderStatusFilter) {
            return false;
          }
          if (
            orderStateFilter !== 'all' &&
            resolvedState.toLowerCase() !== orderStateFilter.toLowerCase()
          ) {
            return false;
          }
          if (!queryLower) return true;
          const haystack = [
            order.orderCode,
            order.customerName,
            order.customerPhone,
            order.customerEmail,
            order.utrNumber,
            order.city,
            resolvedState,
            order.pincode,
            order.trackingLocation || '',
            order.itemsSummary,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(queryLower);
        });

        return (
          <div className="space-y-4">
            {/* Search, Status & Delivery State Filter Bar */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  placeholder="Search Order ID, customer, phone, UTR, city, or state..."
                  aria-label="Search customer orders"
                  className="w-full pl-10 pr-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <select
                  aria-label="Filter orders by fulfillment status"
                  value={orderStatusFilter}
                  onChange={(e) =>
                    setOrderStatusFilter(e.target.value as 'all' | RentalOrder['orderStatus'])
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 focus:border-[#DC3226] focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="processing">Processing</option>
                  <option value="dispatched_48h">Dispatched (48h Express)</option>
                  <option value="delivered_active">Delivered &amp; Active</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <select
                  aria-label="Filter orders by delivery state"
                  value={orderStateFilter}
                  onChange={(e) => setOrderStateFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 focus:border-[#DC3226] focus:outline-none max-w-[200px]"
                >
                  <option value="all">All States</option>
                  {INDIAN_STATES_AND_UTS.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>

                <span className="text-xs text-slate-500 font-medium tabular-nums whitespace-nowrap">
                  {filteredOrders.length} of {orders.length} orders
                </span>

                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        title: `Delete all ${orders.length} orders?`,
                        description:
                          'All customer orders and payment screenshot records will be permanently deleted from Admin Panel & Firebase.',
                        confirmLabel: `Delete All (${orders.length})`,
                        onConfirm: async () => {
                          await onClearAllOrders();
                          setEditingOrder(null);
                          setInspectedOrderPayment(null);
                          showToast('Deleted all orders from Admin Panel & Firebase.');
                        },
                      })
                    }
                    className="px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Orders</span>
                  </button>
                )}
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 rounded-xl bg-white border border-slate-200 text-center text-sm text-slate-500">
                No customer orders yet. Place a test order from the storefront (Account or Guest
                Checkout) to manage it here.
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-8 rounded-xl bg-white border border-slate-200 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  No orders match your current search or state filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderSearchQuery('');
                    setOrderStatusFilter('all');
                    setOrderStateFilter('all');
                  }}
                  className="text-xs font-semibold text-[#DC3226] hover:underline"
                >
                  Reset order filters
                </button>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const resolvedState = order.deliveryState || inferIndianStateFromCity(order.city);
                const resolvedStage = inferDefaultTrackingStage(order);
                const stageMeta = getTrackingStageMeta(resolvedStage);
                const trackingSummary = computeOrderTrackingProgress(order);

                return (
                  <div
                    key={order.id}
                    className="p-5 rounded-xl bg-white border border-slate-200 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="min-w-0">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {order.orderCode}
                        </span>
                        <span className="mx-2 text-slate-300">·</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {order.customerName} ({order.customerEmail} · {order.customerPhone})
                        </span>
                        <span className="mx-2 text-slate-300">·</span>
                        <span className="text-xs text-slate-500 uppercase">
                          {order.checkoutType} checkout
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className="text-xs font-mono text-teal-700 font-semibold mr-1">
                          ETA: {order.guaranteedDeliveryBy}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Update Status &amp; State</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete order ${order.orderCode}`}
                          onClick={() =>
                            setDeleteConfirm({
                              title: `Delete order ${order.orderCode}?`,
                              description: `Permanently delete order ${order.orderCode} for ${order.customerName} from Admin Panel & Firebase.`,
                              confirmLabel: 'Delete Order',
                              onConfirm: async () => {
                                await onDeleteOrder(order.id);
                                if (editingOrder?.id === order.id) setEditingOrder(null);
                                if (inspectedOrderPayment?.id === order.id) {
                                  setInspectedOrderPayment(null);
                                }
                                showToast(`Deleted order ${order.orderCode}.`);
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Live Tracking State & Hub Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50/80 border border-slate-100 rounded-lg px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Truck className="w-3.5 h-3.5 text-[#DC3226] shrink-0" />
                        <span className="font-semibold text-slate-900">
                          {stageMeta?.label || trackingSummary.stageLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-mono font-semibold text-slate-800 tabular-nums">
                          {trackingSummary.progressPercent}% progress
                        </span>
                        {trackingSummary.currentLocationLabel && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-700">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{trackingSummary.currentLocationLabel}</span>
                            </span>
                          </>
                        )}
                      </div>
                      {order.trackingNote && (
                        <span className="text-slate-600 truncate max-w-full sm:max-w-md">
                          Note: {order.trackingNote}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 space-y-1">
                        <div className="text-slate-500 font-medium">Ordered Rental Items</div>
                        <div className="font-semibold text-slate-900">{order.itemsSummary}</div>
                        <div className="font-mono text-slate-700">
                          Tenure: {order.tenureMonths}M · Rent: ₹
                          {order.monthlyRentTotal.toLocaleString('en-IN')}/mo · Paid Today: ₹
                          {order.payableNowTotal.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 space-y-1">
                        <div className="text-slate-500 font-medium">
                          Delivery Address, State &amp; Pincode
                        </div>
                        <div className="font-semibold text-slate-900">{order.shippingAddress}</div>
                        <div className="font-mono text-slate-700">
                          {formatCityAndState(order.city, resolvedState)} · Pincode:{' '}
                          <strong>{order.pincode}</strong>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 space-y-1.5">
                        <div className="text-slate-500 font-medium">
                          UTR &amp; Payment Proof ({formatPaymentMethodLabel(order.paymentMethod)})
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-mono font-bold text-slate-900">
                              UTR: {order.utrNumber}
                            </div>
                            <div className="text-slate-700">
                              Payment: <strong className="uppercase">{order.paymentStatus}</strong>{' '}
                              · KYC: <strong className="uppercase">{order.kycStatus}</strong>
                            </div>
                          </div>
                          {order.paymentScreenshotDataUrl && (
                            <img
                              src={order.paymentScreenshotDataUrl}
                              alt="Customer Payment Screenshot"
                              referrerPolicy="no-referrer"
                              onClick={() => setInspectedOrderPayment(order)}
                              className="w-20 h-14 object-cover rounded border border-slate-300 cursor-pointer hover:opacity-90 shrink-0"
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Admin Quick Action Bar for Payment & 48h Dispatch */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-500 font-medium">Quick Payment:</span>
                        {order.paymentScreenshotDataUrl && (
                          <>
                            <button
                              type="button"
                              onClick={() => setInspectedOrderPayment(order)}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> Inspect Receipt
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleDownloadOriginalFile(
                                  order.paymentScreenshotDataUrl,
                                  buildReceiptDownloadFilename(
                                    order.orderCode,
                                    order.utrNumber,
                                    order.paymentScreenshotDataUrl
                                  ),
                                  `payment screenshot (${order.orderCode})`
                                )
                              }
                              aria-label={`Download original payment screenshot for ${order.orderCode}`}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" /> Download Original
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            void onAdminUpdateOrder(
                              order.id,
                              { paymentStatus: 'verified' },
                              order.userId,
                              order.orderCode
                            );
                            showToast(
                              `Verified payment UTR ${order.utrNumber} for ${order.orderCode}`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verify UTR
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void onAdminUpdateOrder(
                              order.id,
                              { paymentStatus: 'rejected' },
                              order.userId,
                              order.orderCode
                            );
                            showToast(`Marked payment rejected for ${order.orderCode}`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 font-semibold hover:bg-red-100"
                        >
                          Reject UTR
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-500 font-medium">Quick Status:</span>
                        {(
                          [
                            {
                              val: 'processing',
                              stage: 'kyc_qc_in_progress',
                              label: 'Processing',
                            },
                            {
                              val: 'dispatched_48h',
                              stage: 'out_for_delivery',
                              label: 'Dispatch (48h)',
                            },
                            {
                              val: 'delivered_active',
                              stage: 'delivered_installed',
                              label: 'Delivered',
                            },
                            { val: 'cancelled', stage: 'cancelled', label: 'Cancel' },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.val}
                            type="button"
                            onClick={() => {
                              void onAdminUpdateOrder(
                                order.id,
                                { orderStatus: st.val, trackingState: st.stage },
                                order.userId,
                                order.orderCode
                              );
                              showToast(`Updated ${order.orderCode} status to ${st.label}`);
                            }}
                            className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
                              order.orderStatus === st.val
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Admin Order Status & State Editor Modal */}
            <AdminOrderUpdateModal
              order={editingOrder}
              onClose={() => setEditingOrder(null)}
              onSave={async (orderId, updates, targetUserId, orderCode) => {
                await onAdminUpdateOrder(orderId, updates, targetUserId, orderCode);
                const stageLabel =
                  getTrackingStageMeta(updates.trackingState)?.label ||
                  updates.orderStatus ||
                  'updated';
                showToast(`Saved live order update for ${orderCode} (${stageLabel})`);
              }}
            />

          {/* Full-Screen Payment Screenshot Zoom Modal */}
          {inspectedOrderPayment && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 overflow-y-auto">
              <div className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-4 my-8">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Customer Payment Receipt Screenshot — {inspectedOrderPayment.orderCode}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Customer: {inspectedOrderPayment.customerName} · UTR:{' '}
                      <strong className="font-mono text-slate-900">
                        {inspectedOrderPayment.utrNumber}
                      </strong>{' '}
                      · Amount: ₹{inspectedOrderPayment.payableNowTotal.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedOrderPayment(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                    <span className="font-mono font-semibold uppercase tracking-wide">
                      Original {detectImageExtensionFromSrc(inspectedOrderPayment.paymentScreenshotDataUrl).toUpperCase()} ·{' '}
                      {formatFileSize(estimateDataUrlBytes(inspectedOrderPayment.paymentScreenshotDataUrl))}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleDownloadOriginalFile(
                          inspectedOrderPayment.paymentScreenshotDataUrl,
                          buildReceiptDownloadFilename(
                            inspectedOrderPayment.orderCode,
                            inspectedOrderPayment.utrNumber,
                            inspectedOrderPayment.paymentScreenshotDataUrl
                          ),
                          `payment receipt (${inspectedOrderPayment.orderCode})`
                        )
                      }
                      aria-label={`Download original payment receipt for ${inspectedOrderPayment.orderCode}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Original Screenshot
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img
                      src={inspectedOrderPayment.paymentScreenshotDataUrl}
                      alt="Full Payment Screenshot"
                      referrerPolicy="no-referrer"
                      className="max-h-96 object-contain rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      void handleDownloadOriginalFile(
                        inspectedOrderPayment.paymentScreenshotDataUrl,
                        buildReceiptDownloadFilename(
                          inspectedOrderPayment.orderCode,
                          inspectedOrderPayment.utrNumber,
                          inspectedOrderPayment.paymentScreenshotDataUrl
                        ),
                        `payment receipt (${inspectedOrderPayment.orderCode})`
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Save Original File
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onAdminUpdateOrder(
                          inspectedOrderPayment.id,
                          { paymentStatus: 'rejected' },
                          inspectedOrderPayment.userId,
                          inspectedOrderPayment.orderCode
                        );
                        setInspectedOrderPayment(null);
                        showToast(`Rejected payment for ${inspectedOrderPayment.orderCode}`);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg"
                    >
                      Reject Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAdminUpdateOrder(
                          inspectedOrderPayment.id,
                          { paymentStatus: 'verified' },
                          inspectedOrderPayment.userId,
                          inspectedOrderPayment.orderCode
                        );
                        setInspectedOrderPayment(null);
                        showToast(`Verified payment for ${inspectedOrderPayment.orderCode}!`);
                      }}
                      className="px-5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      Approve & Verify Payment
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        );
      })()}

      {/* TAB 3: CUSTOMER KYC & DOCUMENT INSPECTOR (ADDRESS, AADHAAR PHOTO, PAN PHOTO) */}
      {activeTab === 'kyc' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Customer KYC Dossiers ({kycList.length})
              </h2>
              <p className="text-xs text-slate-500">
                Inspect Aadhaar &amp; PAN documents, approve or delete old KYC submissions.
              </p>
            </div>
            {kycList.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setDeleteConfirm({
                    title: `Delete all ${kycList.length} KYC records?`,
                    description:
                      'All stored Aadhaar & PAN document submissions will be permanently cleared from Admin Panel & Firebase.',
                    confirmLabel: `Clear All KYC (${kycList.length})`,
                    onConfirm: async () => {
                      await onClearAllKyc();
                      setInspectedKyc(null);
                      showToast('Cleared all KYC submissions.');
                    },
                  })
                }
                className="px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All KYC</span>
              </button>
            )}
          </div>

          {kycList.length === 0 ? (
            <div className="p-8 rounded-xl bg-white border border-slate-200 text-center text-sm text-slate-500">
              No customer KYC documents uploaded yet. Complete a checkout or upload Aadhaar/PAN in the Customer Portal to inspect them here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {kycList.map((kyc) => (
                <div
                  key={kyc.id}
                  className="p-5 rounded-xl bg-white border border-slate-200 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{kyc.fullName}</h3>
                      <p className="text-xs text-slate-500">
                        {kyc.email} · <span className="font-mono">{kyc.phone}</span>
                      </p>
                    </div>
                    <span className="text-xs font-bold uppercase text-[#E62E2D]">
                      KYC: {kyc.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs bg-slate-50 p-3.5 rounded-lg">
                    <div>
                      <span className="text-slate-500">Full Delivery Address: </span>
                      <span className="font-semibold text-slate-900">
                        {kyc.fullAddress} — <strong className="font-mono">{kyc.pincode}</strong>
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">12-Digit Aadhaar Card Number: </span>
                      <span className="font-mono font-bold text-slate-900">
                        {kyc.aadhaarNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">10-Char PAN Card Number: </span>
                      <span className="font-mono font-bold text-slate-900">{kyc.panNumber}</span>
                    </div>
                  </div>

                  {/* Side-by-side Aadhaar Photo & PAN Photo Thumbnails */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-slate-600 truncate">
                          Uploaded Aadhaar Card Photo
                        </span>
                        {kyc.aadhaarPhotoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleDownloadOriginalFile(
                                kyc.aadhaarPhotoDataUrl,
                                buildKycDownloadFilename(
                                  'aadhaar',
                                  kyc.fullName,
                                  kyc.aadhaarNumber,
                                  kyc.aadhaarPhotoDataUrl
                                ),
                                `Aadhaar photo (${kyc.fullName})`
                              )
                            }
                            aria-label={`Download original Aadhaar photo for ${kyc.fullName}`}
                            className="text-[11px] font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded inline-flex items-center gap-1 shrink-0"
                          >
                            <Download className="w-3 h-3" /> Original
                          </button>
                        )}
                      </div>
                      <img
                        src={kyc.aadhaarPhotoDataUrl}
                        alt="Customer Aadhaar Card"
                        referrerPolicy="no-referrer"
                        onClick={() => {
                          setInspectedKyc(kyc);
                          setKycRemarkInput(kyc.adminRemarks || '');
                        }}
                        className="w-full h-36 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-90"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-slate-600 truncate">
                          Uploaded PAN Card Photo
                        </span>
                        {kyc.panPhotoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleDownloadOriginalFile(
                                kyc.panPhotoDataUrl,
                                buildKycDownloadFilename(
                                  'pan',
                                  kyc.fullName,
                                  kyc.panNumber,
                                  kyc.panPhotoDataUrl
                                ),
                                `PAN photo (${kyc.fullName})`
                              )
                            }
                            aria-label={`Download original PAN photo for ${kyc.fullName}`}
                            className="text-[11px] font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded inline-flex items-center gap-1 shrink-0"
                          >
                            <Download className="w-3 h-3" /> Original
                          </button>
                        )}
                      </div>
                      <img
                        src={kyc.panPhotoDataUrl}
                        alt="Customer PAN Card"
                        referrerPolicy="no-referrer"
                        onClick={() => {
                          setInspectedKyc(kyc);
                          setKycRemarkInput(kyc.adminRemarks || '');
                        }}
                        className="w-full h-36 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-90"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedKyc(kyc);
                        setKycRemarkInput(kyc.adminRemarks || '');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Zoom & Inspect Full KYC
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onAdminReviewKyc(
                            kyc.id,
                            kyc.orderId,
                            kyc.userId,
                            'approved',
                            'Aadhaar & PAN Verified by Admin — Cleared for 48h Express Dispatch'
                          );
                          showToast(`Approved KYC for ${kyc.fullName}`);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve KYC
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onAdminReviewKyc(
                            kyc.id,
                            kyc.orderId,
                            kyc.userId,
                            'rejected',
                            'Please re-upload a clearer photo of your Aadhaar/PAN card.'
                          );
                          showToast(`Requested KYC re-upload from ${kyc.fullName}`);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete KYC for ${kyc.fullName}`}
                        onClick={() =>
                          setDeleteConfirm({
                            title: `Delete KYC record for ${kyc.fullName}?`,
                            description:
                              'This removes the uploaded Aadhaar & PAN photos and KYC submission permanently.',
                            confirmLabel: 'Delete KYC',
                            onConfirm: async () => {
                              await onDeleteKyc(kyc.id);
                              if (inspectedKyc?.id === kyc.id) setInspectedKyc(null);
                              showToast(`Deleted KYC submission for ${kyc.fullName}.`);
                            },
                          })
                        }
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded-lg inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Full-Screen KYC Document Zoom Modal */}
          {inspectedKyc && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 overflow-y-auto">
              <div className="w-full max-w-4xl bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-5 my-8">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Customer KYC Document Dossier — {inspectedKyc.fullName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Address: {inspectedKyc.fullAddress} ({inspectedKyc.pincode}) · Aadhaar:{' '}
                      <span className="font-mono font-bold">{inspectedKyc.aadhaarNumber}</span> ·
                      PAN: <span className="font-mono font-bold">{inspectedKyc.panNumber}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedKyc(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-slate-700">
                        Aadhaar Card Photo ({inspectedKyc.aadhaarNumber})
                      </span>
                      {inspectedKyc.aadhaarPhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleDownloadOriginalFile(
                              inspectedKyc.aadhaarPhotoDataUrl,
                              buildKycDownloadFilename(
                                'aadhaar',
                                inspectedKyc.fullName,
                                inspectedKyc.aadhaarNumber,
                                inspectedKyc.aadhaarPhotoDataUrl
                              ),
                              `Aadhaar photo (${inspectedKyc.fullName})`
                            )
                          }
                          aria-label={`Download original Aadhaar document for ${inspectedKyc.fullName}`}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800 inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Download Original
                        </button>
                      )}
                    </div>
                    <img
                      src={inspectedKyc.aadhaarPhotoDataUrl}
                      alt="Full Aadhaar Card"
                      referrerPolicy="no-referrer"
                      className="w-full rounded-xl border border-slate-200 object-contain max-h-72 bg-slate-50"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-slate-700">
                        PAN Card Photo ({inspectedKyc.panNumber})
                      </span>
                      {inspectedKyc.panPhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleDownloadOriginalFile(
                              inspectedKyc.panPhotoDataUrl,
                              buildKycDownloadFilename(
                                'pan',
                                inspectedKyc.fullName,
                                inspectedKyc.panNumber,
                                inspectedKyc.panPhotoDataUrl
                              ),
                              `PAN photo (${inspectedKyc.fullName})`
                            )
                          }
                          aria-label={`Download original PAN document for ${inspectedKyc.fullName}`}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800 inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Download Original
                        </button>
                      )}
                    </div>
                    <img
                      src={inspectedKyc.panPhotoDataUrl}
                      alt="Full PAN Card"
                      referrerPolicy="no-referrer"
                      className="w-full rounded-xl border border-slate-200 object-contain max-h-72 bg-slate-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admin Verification Remarks (Sent to Customer Notification)
                  </label>
                  <input
                    type="text"
                    value={kycRemarkInput}
                    onChange={(e) => setKycRemarkInput(e.target.value)}
                    placeholder="e.g. Aadhaar & PAN verified. Dispatched via 48h Express."
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        title: `Delete KYC record for ${inspectedKyc.fullName}?`,
                        description:
                          'This permanently deletes these Aadhaar & PAN documents from Admin Panel & Firebase.',
                        confirmLabel: 'Delete KYC',
                        onConfirm: async () => {
                          await onDeleteKyc(inspectedKyc.id);
                          setInspectedKyc(null);
                          showToast(`Deleted KYC record for ${inspectedKyc.fullName}.`);
                        },
                      })
                    }
                    className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete KYC Record
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onAdminReviewKyc(
                          inspectedKyc.id,
                          inspectedKyc.orderId,
                          inspectedKyc.userId,
                          'rejected',
                          kycRemarkInput || 'KYC document unclear, please re-upload.'
                        );
                        setInspectedKyc(null);
                        showToast('Marked KYC as Rejected and notified customer.');
                      }}
                      className="px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg"
                    >
                      Reject &amp; Ask Re-Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAdminReviewKyc(
                          inspectedKyc.id,
                          inspectedKyc.orderId,
                          inspectedKyc.userId,
                          'approved',
                          kycRemarkInput || 'Aadhaar & PAN verified by Admin.'
                        );
                        setInspectedKyc(null);
                        showToast('Approved KYC and notified customer!');
                      }}
                      className="px-5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      Approve KYC &amp; Notify Customer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BANK DETAILS & UPI QR SCANNER SETTINGS */}
      {activeTab === 'bank' && (
        <div className="max-w-3xl bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Customer Rent Collection Bank Details & UPI QR Scanner
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Update your bank account details, UPI ID, and custom QR scanner image here. Customers will immediately see these details during Step 2 of Checkout.
            </p>
          </div>

          <form onSubmit={handleSaveBankConfig} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bank Name *</label>
                <input
                  type="text"
                  value={bankForm.bankName}
                  onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                  required
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Account Holder Name *
                </label>
                <input
                  type="text"
                  value={bankForm.accountHolderName}
                  onChange={(e) =>
                    setBankForm({ ...bankForm, accountHolderName: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Bank Account Number *
                </label>
                <input
                  type="text"
                  value={bankForm.accountNumber}
                  onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                  required
                  className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">IFSC Code *</label>
                <input
                  type="text"
                  value={bankForm.ifscCode}
                  onChange={(e) =>
                    setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })
                  }
                  required
                  className="w-full px-3.5 py-2 text-sm font-mono uppercase rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Branch Name *</label>
                <input
                  type="text"
                  value={bankForm.branchName}
                  onChange={(e) => setBankForm({ ...bankForm, branchName: e.target.value })}
                  required
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#E62E2D] mb-1">
                  Merchant UPI ID (for Scanner) *
                </label>
                <input
                  type="text"
                  value={bankForm.upiId}
                  onChange={(e) => setBankForm({ ...bankForm, upiId: e.target.value })}
                  required
                  className="w-full px-3.5 py-2 text-sm font-mono font-bold rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Payment Instructions Note Shown at Checkout
              </label>
              <textarea
                rows={2}
                value={bankForm.paymentNote}
                onChange={(e) => setBankForm({ ...bankForm, paymentNote: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">
                  Custom UPI Scanner QR Image (Optional)
                </div>
                <p className="text-slate-500">
                  Upload your own PhonePe / GPay / Paytm QR image, or leave empty to auto-generate a dynamic UPI QR from your UPI ID.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:border-[#E62E2D] font-semibold text-slate-700 flex items-center gap-1.5">
                  <Upload className="w-4 h-4" />
                  <span>Upload QR Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQrFileUpload}
                    className="hidden"
                  />
                </label>
                {bankForm.qrImageUrl && (
                  <button
                    type="button"
                    onClick={() => setBankForm({ ...bankForm, qrImageUrl: '' })}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-700 font-semibold"
                  >
                    Use Auto UPI QR
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold bg-[#E62E2D] text-white rounded-lg hover:bg-[#c92221] flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Bank & Scanner Details
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: USER ACTIVITY LOGS & NOTIFICATION SYSTEM */}
      {activeTab === 'logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 5 Columns: Send Notification to Customer */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4 h-fit">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BellPlus className="w-4 h-4 text-[#E62E2D]" />
              Send Real-Time Notification to Customer
            </h3>
            <p className="text-xs text-slate-600">
              Send instant order dispatch alerts, rent due reminders, or KYC status updates to customers.
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!notifTitle.trim() || !notifMessage.trim()) return;
                await onSendBroadcastNotification(
                  notifTarget,
                  notifTitle.trim(),
                  notifMessage.trim(),
                  notifType
                );
                setNotifTitle('');
                setNotifMessage('');
                showToast('Notification dispatched to customer!');
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Recipient</label>
                <select
                  value={notifTarget}
                  onChange={(e) => setNotifTarget(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="ALL_USERS">All Active Customers</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.userId}>
                      {o.customerName} ({o.orderCode} — {o.customerEmail})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value as typeof notifType)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="shipping">48-Hour Express Shipping Update</option>
                  <option value="payment">Rent Payment / UTR Confirmation</option>
                  <option value="kyc">Aadhaar & PAN KYC Verification</option>
                  <option value="order">Order Update</option>
                  <option value="promo">Special Offer / Upgrade</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Notification Title *
                </label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="e.g. Dispatched: Arriving Within 48 Hours!"
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Message *</label>
                <textarea
                  rows={3}
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder="Your rented iPhone 16 Pro Max has passed quality check and is out for 48-hour express delivery."
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-semibold bg-[#E62E2D] text-white rounded-lg hover:bg-[#c92221]"
              >
                Send Notification Now
              </button>
            </form>
          </div>

          {/* Right 7 Columns: Chronological User Activity Logs + Stored Notifications Cleanup */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#1DB2A6]" />
                  <span>Customer &amp; Admin Activity Audit Logs ({userLogs.length})</span>
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-500">LIVE AUDIT TRAIL</span>
                  {userLogs.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          title: `Delete all ${userLogs.length} activity logs?`,
                          description:
                            'Clears all stored customer & admin activity audit logs permanently.',
                          confirmLabel: `Clear All Logs (${userLogs.length})`,
                          onConfirm: async () => {
                            await onClearAllUserLogs();
                            showToast('Cleared all activity audit logs.');
                          },
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear All Logs</span>
                    </button>
                  )}
                </div>
              </div>

              {userLogs.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No user activity logs stored.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                  {userLogs.map((log) => (
                    <div key={log.id} className="py-3 text-xs flex items-start justify-between gap-4">
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-bold text-slate-900">
                          <span className="uppercase text-[#E62E2D] mr-1.5">[{log.category}]</span>
                          {log.action}
                        </div>
                        <div className="text-slate-600 break-words">{log.details}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Actor: {log.userEmail} (UID: {log.userId.slice(0, 10)})
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
                          {new Date(log.createdAtIso).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                        <button
                          type="button"
                          title="Delete activity log"
                          aria-label={`Delete activity log ${log.action}`}
                          onClick={async () => {
                            await onDeleteUserLog(log.id);
                            showToast('Activity log deleted.');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sent Customer Notifications List with Delete & Clear All */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BellPlus className="w-4 h-4 text-[#DC3226]" />
                  <span>Dispatched Notifications ({notifications.length})</span>
                </h3>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        title: `Delete all ${notifications.length} notifications?`,
                        description:
                          'Removes all sent alerts and announcements from storage and Firebase.',
                        confirmLabel: `Clear All Alerts (${notifications.length})`,
                        onConfirm: async () => {
                          await onClearAllNotifications();
                          showToast('Cleared all notifications.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Alerts</span>
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  No stored notifications.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[280px] overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="py-2.5 text-xs flex items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-bold text-slate-900">
                          <span className="uppercase text-teal-700 mr-1.5">[{n.type}]</span>
                          {n.title}
                        </div>
                        <div className="text-slate-600 line-clamp-2">{n.message}</div>
                      </div>
                      <button
                        type="button"
                        title="Delete notification"
                        aria-label={`Delete notification ${n.title}`}
                        onClick={async () => {
                          await onDeleteNotification(n.id);
                          showToast('Notification removed.');
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: REGISTERED USERS, LOGIN CREDENTIALS & IP ADDRESS TRACKER */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#E62E2D]" />
                <span>Registered Customer Accounts, Login Details & Live IP Tracker</span>
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Every new account created on the storefront appears here with full login credentials, live IP address, state/city, and device fingerprint.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-mono">
                Total Accounts: {customerAccounts.length}
              </div>
              {customerAccounts.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({
                      title: `Delete all ${customerAccounts.length} customer accounts?`,
                      description:
                        'Removes all registered user accounts, credentials, and IP profiles from Admin Panel & Firebase.',
                      confirmLabel: `Clear All Users (${customerAccounts.length})`,
                      onConfirm: async () => {
                        await onClearAllCustomerAccounts();
                        showToast('Deleted all customer accounts.');
                      },
                    })
                  }
                  className="px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All Users</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Customer Name & ID</th>
                  <th className="py-3.5 px-4">Login Email & Phone</th>
                  <th className="py-3.5 px-4">Login Password</th>
                  <th className="py-3.5 px-4">Live IP Address & Device</th>
                  <th className="py-3.5 px-4">City, State & PIN</th>
                  <th className="py-3.5 px-4">Created & Last Login</th>
                  <th className="py-3.5 px-4 text-right">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {customerAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 px-4 text-center text-xs text-slate-500">
                      No registered customer accounts stored.
                    </td>
                  </tr>
                ) : (
                  [...customerAccounts]
                    .sort(
                      (a, b) =>
                        new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
                    )
                    .map((acc) => (
                      <tr key={acc.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 text-sm">{acc.fullName}</div>
                          <div className="font-mono text-[11px] text-slate-400">{acc.id}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{acc.email}</div>
                          <div className="font-mono text-slate-600">+91 {acc.phone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 font-mono font-bold text-amber-900">
                            {acc.passwordPlain}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-teal-700">
                            <Globe className="w-3.5 h-3.5" />
                            <span>{acc.ipAddress}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{acc.userAgent}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">
                            {acc.city}, {acc.state}
                          </div>
                          <div className="font-mono text-slate-500">PIN: {acc.pincode}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-700">
                            Joined: {new Date(acc.createdAtIso).toLocaleString('en-IN')}
                          </div>
                          <div className="text-teal-700 font-semibold mt-0.5">
                            Last Login: {new Date(acc.lastLoginIso).toLocaleString('en-IN')} (
                            {acc.loginCount}x)
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => void handleOpenOrStartCustomerChat(acc, true)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-[#DF2927] text-white font-bold text-xs inline-flex items-center gap-1 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Chat Widget</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const next = acc.status === 'active' ? 'blocked' : 'active';
                                await onToggleCustomerStatus(acc.id, next);
                                showToast(`Account ${acc.email} marked as ${next.toUpperCase()}`);
                              }}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors ${
                                acc.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-red-100 hover:text-red-800'
                                  : 'bg-red-100 text-red-800 hover:bg-emerald-100 hover:text-emerald-800'
                              }`}
                            >
                              {acc.status === 'active' ? 'Active (Block)' : 'Blocked (Unblock)'}
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete customer account ${acc.fullName}`}
                              onClick={() =>
                                setDeleteConfirm({
                                  title: `Delete customer "${acc.fullName}"?`,
                                  description: `Permanently delete account ${acc.email} from Registered Users & Firebase.`,
                                  confirmLabel: 'Delete User',
                                  onConfirm: async () => {
                                    await onDeleteCustomerAccount(acc.id);
                                    showToast(`Deleted customer account ${acc.fullName}.`);
                                  },
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs inline-flex items-center gap-1 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: LIVE CHAT DESK — MULTI-CUSTOMER LIVE SUPPORT */}
      {activeTab === 'livechat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white rounded-xl border border-slate-200 overflow-hidden min-h-[600px] shadow-xs">
          {/* Left 4 Columns: Selectable Customer Chat Widgets List */}
          <div className="lg:col-span-4 border-r border-slate-200 flex flex-col bg-slate-50/40">
            <div className="p-4 bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold">Customer Live Chats</h3>
                  <p className="text-[11px] text-slate-300">
                    Select any customer widget to view details &amp; reply live
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2.5 py-1 rounded-full bg-[#DF2927] text-white text-xs font-mono font-bold">
                    {liveChats.length}
                  </span>
                  {liveChats.length > 0 && (
                    <button
                      type="button"
                      title="Delete all live chats"
                      aria-label="Clear all live chats"
                      onClick={() =>
                        setDeleteConfirm({
                          title: `Delete all ${liveChats.length} live chats?`,
                          description:
                            'All customer Laxmi chat conversations and message histories will be permanently removed from Admin Panel & Firebase.',
                          confirmLabel: `Clear All Chats (${liveChats.length})`,
                          onConfirm: async () => {
                            await onClearAllLiveChats();
                            setSelectedChatId('');
                            setFloatingWidgetChatId('');
                            showToast('Cleared all customer live chats.');
                          },
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-red-600/90 hover:bg-red-500 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear All</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search Customers by Name, Phone, Email */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  aria-label="Search customer chats"
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  placeholder="Search by customer name, phone, email..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 text-white placeholder:text-slate-400 focus:border-[#1DB2A6] focus:outline-none"
                />
              </div>

              {/* Filter Tabs */}
              <div className="grid grid-cols-4 gap-1 text-[10px] font-bold">
                {(
                  [
                    { id: 'all', label: `All (${liveChats.length})` },
                    {
                      id: 'unread',
                      label: `Unread (${liveChats.filter((c) => (c.unreadForAdmin || 0) > 0).length})`,
                    },
                    {
                      id: 'active',
                      label: `Active (${liveChats.filter((c) => c.status !== 'resolved').length})`,
                    },
                    {
                      id: 'resolved',
                      label: `Done (${liveChats.filter((c) => c.status === 'resolved').length})`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setChatStatusFilter(f.id)}
                    className={`py-1 px-1.5 rounded-md transition-colors truncate ${
                      chatStatusFilter === f.id
                        ? 'bg-[#DF2927] text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200 overflow-y-auto max-h-[520px] flex-1">
              {filteredLiveChats.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No matching customer chats found.
                </div>
              ) : (
                filteredLiveChats.map((chat) => {
                  const isSelected = activeSelectedChat?.id === chat.id;
                  const lastMsg = chat.messages[chat.messages.length - 1];
                  return (
                    <div
                      key={chat.id}
                      className={`flex items-stretch transition-colors ${
                        isSelected
                          ? 'bg-[#FFF5F5] ring-1 ring-inset ring-[#DC3226]/25'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectAdminChat(chat.id)}
                        className="flex-1 min-w-0 p-3.5 text-left flex items-start gap-3"
                      >
                        <div className="relative shrink-0">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-xs text-white ${
                              isSelected ? 'bg-[#DF2927]' : 'bg-slate-800'
                            }`}
                          >
                            {getCustomerInitials(chat.customerName || 'Customer')}
                          </div>
                          <span
                            className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5 ${
                              chat.status === 'resolved' ? 'bg-slate-400' : 'bg-emerald-500'
                            }`}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-slate-900 text-sm truncate">
                              {chat.customerName || 'Customer'}
                            </span>
                            {chat.unreadForAdmin > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#DF2927] text-white text-[10px] font-mono font-bold shrink-0">
                                {chat.unreadForAdmin} New
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600">
                            <span className="font-mono font-semibold text-teal-700 inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              +91 {chat.customerPhone || 'N/A'}
                            </span>
                            {chat.customerEmail && (
                              <span className="inline-flex items-center gap-1 truncate max-w-[170px]">
                                <Mail className="w-3 h-3 shrink-0 text-slate-400" />
                                <span className="truncate">{chat.customerEmail}</span>
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-slate-700 line-clamp-1 font-medium">
                            {lastMsg?.text || chat.enquiryProduct || 'New Support Chat'}
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {chat.city || 'India'}
                            </span>
                            <span className="uppercase font-bold text-[#DF2927]">
                              {chat.status === 'waiting_for_admin'
                                ? 'Waiting'
                                : chat.status === 'active_live'
                                ? 'Live'
                                : chat.status === 'resolved'
                                ? 'Resolved'
                                : 'Pending'}
                            </span>
                            <span>
                              {new Date(chat.updatedAtIso).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        title={`Delete chat with ${chat.customerName || 'Customer'}`}
                        aria-label={`Delete chat with ${chat.customerName || 'Customer'}`}
                        onClick={() =>
                          setDeleteConfirm({
                            title: `Delete chat with ${chat.customerName || 'Customer'}?`,
                            description:
                              'This permanently deletes this conversation thread and all its messages.',
                            confirmLabel: 'Delete Chat',
                            onConfirm: async () => {
                              const remaining = removeRecordById(liveChats, chat.id);
                              await onDeleteLiveChat(chat.id);
                              setSelectedChatId((cur) =>
                                resolveNextSelectedIdAfterDelete(remaining, cur, chat.id)
                              );
                              setFloatingWidgetChatId((cur) =>
                                resolveNextSelectedIdAfterDelete(remaining, cur, chat.id)
                              );
                              showToast(`Deleted chat with ${chat.customerName || 'Customer'}.`);
                            },
                          })
                        }
                        className="px-2.5 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 border-l border-slate-100 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right 8 Columns: Active Customer Conversation & Live Support Reply */}
          <div className="lg:col-span-8 flex flex-col justify-between bg-white">
            {activeSelectedChat ? (
              <>
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#DF2927] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                      {getCustomerInitials(activeSelectedChat.customerName || 'Customer')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {activeSelectedChat.customerName || 'Customer'}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-teal-300 font-mono text-xs font-bold">
                          +91 {activeSelectedChat.customerPhone || 'N/A'}
                        </span>
                        {activeSelectedChat.customerEmail && (
                          <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 text-xs font-medium">
                            {activeSelectedChat.customerEmail}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-xs font-semibold">
                          {activeSelectedChat.city || 'India'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Customer Enquiry:{' '}
                        <strong className="text-slate-900">
                          {activeSelectedChat.enquiryProduct || 'General Support'}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setFloatingWidgetChatId(activeSelectedChat.id);
                        setIsFloatingWidgetOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#DF2927]" />
                      <span>Pop-out Widget</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await onAdminReplyChat(
                          activeSelectedChat.id,
                          '',
                          activeSelectedChat.status === 'resolved'
                            ? 'active_live'
                            : 'resolved'
                        );
                        showToast('Chat status updated!');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
                    >
                      {activeSelectedChat.status === 'resolved'
                        ? 'Reopen Chat'
                        : 'Mark Resolved'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          title: `Delete chat with ${activeSelectedChat.customerName || 'Customer'}?`,
                          description:
                            'This permanently deletes this customer conversation from Admin Panel & Firebase.',
                          confirmLabel: 'Delete Chat',
                          onConfirm: async () => {
                            const remaining = removeRecordById(liveChats, activeSelectedChat.id);
                            await onDeleteLiveChat(activeSelectedChat.id);
                            setSelectedChatId((cur) =>
                              resolveNextSelectedIdAfterDelete(
                                remaining,
                                cur,
                                activeSelectedChat.id
                              )
                            );
                            setFloatingWidgetChatId((cur) =>
                              resolveNextSelectedIdAfterDelete(
                                remaining,
                                cur,
                                activeSelectedChat.id
                              )
                            );
                            showToast(
                              `Deleted chat with ${activeSelectedChat.customerName || 'Customer'}.`
                            );
                          },
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Chat</span>
                    </button>
                  </div>
                </div>

                {/* Messages Feed */}
                <div
                  ref={deskMessagesRef}
                  className="flex-1 p-5 overflow-y-auto space-y-3 max-h-[420px] bg-slate-50/50"
                >
                  {activeSelectedChat.messages.map((m) => {
                    const isSupportMsg = m.sender === 'admin';
                    const isCustMsg = m.sender === 'customer';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isSupportMsg ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[10px] font-bold text-slate-500 mb-1">
                          {isSupportMsg
                            ? 'You (Support Reply)'
                            : isCustMsg
                            ? `${activeSelectedChat.customerName || m.senderName} (Customer)`
                            : 'Laxmi Live Support'}
                        </span>
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                            isSupportMsg
                              ? 'bg-slate-900 text-white'
                              : isCustMsg
                              ? 'bg-[#DF2927] text-white'
                              : 'bg-white text-slate-800 border border-slate-200'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="text-[9px] text-slate-400 mt-0.5">
                          {new Date(m.timestampIso).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Live Support Reply Input */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!adminReplyInput.trim()) return;
                    const text = adminReplyInput.trim();
                    setAdminReplyInput('');
                    await onAdminReplyChat(activeSelectedChat.id, text, 'active_live');
                    showToast(`Reply sent to ${activeSelectedChat.customerName}!`);
                  }}
                  className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
                >
                  <input
                    type="text"
                    aria-label={`Reply to ${activeSelectedChat.customerName || 'Customer'}`}
                    value={adminReplyInput}
                    onChange={(e) => setAdminReplyInput(e.target.value)}
                    placeholder={`Reply to ${
                      activeSelectedChat.customerName || 'Customer'
                    } (+91 ${activeSelectedChat.customerPhone})...`}
                    className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#DF2927] hover:bg-[#c92221] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Reply</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="p-12 text-center text-slate-500 text-sm">
                Select a customer from the left list to view their details and chat live.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 8: CHAT MANAGER SUB-PANELS (CREATE & CLOSE CHAT-ONLY ACCESS PANELS) */}
      {activeTab === 'subpanels' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Columns: Create New Chat-Only Sub-Panel Form */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-[11px] font-bold text-teal-800 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Chat-Only Access Sub-Panel</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Create Chat Manager Sub-Panel
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Create a dedicated sub-panel for a hired Chat Manager. They can ONLY view &amp;
                  reply to Live Customer Chats — no access to Orders, Bank/UPI QR, Inventory, KYC,
                  or Main Admin settings.
                </p>
              </div>

              {subPanelError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700"
                >
                  {subPanelError}
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSubPanelError(null);
                  const cleanCode = normalizePanelCode(subPanelCode);
                  const validationErr = validateCreateSubPanelInput({
                    managerName: subPanelName,
                    roleNote: subPanelRole,
                    panelCode: cleanCode,
                    accessKey: subPanelKey,
                  });
                  if (validationErr) {
                    setSubPanelError(validationErr);
                    return;
                  }
                  if (
                    chatSubPanels.some(
                      (p) => normalizePanelCode(p.panelCode) === cleanCode
                    )
                  ) {
                    setSubPanelError(
                      `Panel Code "${cleanCode}" is already in use. Click Regenerate for a unique code.`
                    );
                    return;
                  }

                  const newPanel = buildChatSubPanelRecord({
                    managerName: subPanelName,
                    roleNote: subPanelRole,
                    panelCode: cleanCode,
                    accessKey: subPanelKey,
                    createdBy: currentUser?.email || 'main_admin',
                  });

                  await onCreateChatSubPanel(newPanel);
                  setSubPanelName('');
                  setSubPanelRole('Live Chat Support');
                  setSubPanelCode(generateSubPanelCode());
                  setSubPanelKey(generateSubPanelAccessKey());
                  showToast(
                    `Created Chat-Only Sub-Panel "${newPanel.panelCode}" for ${newPanel.managerName}!`
                  );
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label
                    htmlFor="admin-subpanel-name"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Chat Manager Name *
                  </label>
                  <input
                    id="admin-subpanel-name"
                    type="text"
                    value={subPanelName}
                    onChange={(e) => setSubPanelName(e.target.value)}
                    placeholder="e.g. Priya Verma / Night Shift Agent"
                    required
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#E62E2D] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-subpanel-role"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Shift / Desk Note (Optional)
                  </label>
                  <input
                    id="admin-subpanel-role"
                    type="text"
                    value={subPanelRole}
                    onChange={(e) => setSubPanelRole(e.target.value)}
                    placeholder="e.g. Morning Support Shift (10 AM - 6 PM)"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#E62E2D] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="admin-subpanel-code"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Panel Code *
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="admin-subpanel-code"
                        type="text"
                        value={subPanelCode}
                        onChange={(e) => setSubPanelCode(normalizePanelCode(e.target.value))}
                        required
                        className="w-full px-3 py-2 text-xs font-mono font-bold uppercase rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#E62E2D] focus:outline-none"
                      />
                      <button
                        type="button"
                        title="Generate new Panel Code"
                        onClick={() => setSubPanelCode(generateSubPanelCode())}
                        className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-subpanel-key"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Access Passkey *
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="admin-subpanel-key"
                        type="text"
                        value={subPanelKey}
                        onChange={(e) => setSubPanelKey(e.target.value.slice(0, 48))}
                        required
                        className="w-full px-3 py-2 text-xs font-mono font-bold rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#E62E2D] focus:outline-none"
                      />
                      <button
                        type="button"
                        title="Generate new Access Passkey"
                        onClick={() => setSubPanelKey(generateSubPanelAccessKey())}
                        className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Permission Boundary Summary */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11.5px]">
                  <div className="font-bold text-slate-900">Enforced Sub-Panel Permissions:</div>
                  <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Allowed: Live Customer Chats, Read Messages, Reply &amp; Resolve</span>
                  </div>
                  <div className="text-red-700 font-medium flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Blocked: Inventory, Orders, Bank/UPI QR, KYC, Users &amp; Admin Settings</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#DF2927] hover:bg-[#c92221] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Chat Manager Sub-Panel</span>
                </button>
              </form>
            </div>

            {/* Right 7 Columns: Active & Closed Sub-Panels Directory */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Manage Chat Sub-Panels ({chatSubPanels.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Share the login link with your hired Chat Manager, or click{' '}
                    <strong className="text-slate-700">Close Panel</strong> anytime to revoke their
                    access immediately.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
                    {(
                      [
                        { id: 'all', label: `All (${chatSubPanels.length})` },
                        {
                          id: 'active',
                          label: `Active (${
                            chatSubPanels.filter((p) => p.status === 'active').length
                          })`,
                        },
                        {
                          id: 'closed',
                          label: `Closed (${
                            chatSubPanels.filter((p) => p.status === 'closed').length
                          })`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSubPanelFilter(f.id)}
                        className={`px-2.5 py-1 rounded-md transition-colors ${
                          subPanelFilter === f.id
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {chatSubPanels.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          title: `Delete all ${chatSubPanels.length} Chat Sub-Panels?`,
                          description:
                            'Revokes and removes all hired Chat Manager Sub-Panel credentials.',
                          confirmLabel: `Clear All (${chatSubPanels.length})`,
                          onConfirm: async () => {
                            await onClearAllChatSubPanels();
                            showToast('Cleared all Chat Sub-Panels.');
                          },
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear All</span>
                    </button>
                  )}
                </div>
              </div>

              {chatSubPanels.filter((p) =>
                subPanelFilter === 'all' ? true : p.status === subPanelFilter
              ).length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-slate-400 mx-auto" />
                  <div className="text-sm font-semibold text-slate-700">
                    No {subPanelFilter === 'all' ? '' : subPanelFilter} Chat Sub-Panels yet
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Use the form on the left to create your first Chat Manager Sub-Panel with a
                    dedicated login link and passkey.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatSubPanels
                    .filter((p) =>
                      subPanelFilter === 'all' ? true : p.status === subPanelFilter
                    )
                    .map((panel) => {
                      const isActive = panel.status === 'active';
                      const isKeyVisible = Boolean(revealedKeyIds[panel.id]);
                      const shareUrl = buildSubPanelShareUrl(
                        typeof window !== 'undefined' ? window.location.origin : '',
                        panel.panelCode
                      );

                      return (
                        <div
                          key={panel.id}
                          className={`p-4 rounded-xl border transition-colors space-y-3.5 ${
                            isActive
                              ? 'bg-white border-slate-200'
                              : 'bg-slate-50/90 border-red-200/80'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-slate-900">
                                  {panel.managerName}
                                </h3>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    isActive
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-red-100 text-red-700'
                                  }`}
                                >
                                  {isActive ? 'Active' : 'Closed / Revoked'}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                  Chat-Only Access
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {panel.roleNote || 'Live Chat Support Desk'} ·{' '}
                                <span className="font-mono font-semibold text-slate-700">
                                  {panel.repliesCount || 0} replies
                                </span>
                                {panel.lastActiveIso && (
                                  <>
                                    {' '}
                                    · Last active{' '}
                                    {new Date(panel.lastActiveIso).toLocaleString('en-IN', {
                                      day: '2-digit',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Primary Close / Reopen Toggle */}
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  const nextStatus = isActive ? 'closed' : 'active';
                                  await onUpdateChatSubPanel(panel.id, {
                                    status: nextStatus,
                                  });
                                  showToast(
                                    nextStatus === 'closed'
                                      ? `Closed Sub-Panel ${panel.panelCode} — ${panel.managerName}'s access has been revoked immediately.`
                                      : `Reopened Sub-Panel ${panel.panelCode} for ${panel.managerName}.`
                                  );
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                                  isActive
                                    ? 'bg-red-600 hover:bg-red-700 text-white'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                              >
                                <Power className="w-3.5 h-3.5" />
                                <span>{isActive ? 'Close Panel' : 'Reopen Panel'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Credentials & Direct Link Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">Panel Code:</span>
                              <span className="font-mono font-bold text-slate-900">
                                {panel.panelCode}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">Passkey:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-bold text-slate-900">
                                  {isKeyVisible ? panel.accessKey : '••••••••••'}
                                </span>
                                <button
                                  type="button"
                                  aria-label={isKeyVisible ? 'Hide passkey' : 'Show passkey'}
                                  onClick={() =>
                                    setRevealedKeyIds((prev) => ({
                                      ...prev,
                                      [panel.id]: !prev[panel.id],
                                    }))
                                  }
                                  className="p-1 text-slate-500 hover:text-slate-800"
                                >
                                  {isKeyVisible ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <div className="sm:col-span-2 pt-1.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                              <span className="text-slate-500 shrink-0">Direct Link:</span>
                              <span className="font-mono text-[11px] text-teal-700 truncate">
                                {shareUrl}
                              </span>
                            </div>
                          </div>

                          {/* Action Buttons Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const text = buildSubPanelInviteText(
                                    typeof window !== 'undefined' ? window.location.origin : '',
                                    panel
                                  );
                                  navigator.clipboard?.writeText(text);
                                  setCopiedPanelTag(panel.id);
                                  setTimeout(() => setCopiedPanelTag(null), 2000);
                                  showToast(
                                    `Copied Login Link & Credentials for ${panel.managerName}!`
                                  );
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                              >
                                {copiedPanelTag === panel.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {copiedPanelTag === panel.id
                                    ? 'Copied Invite'
                                    : 'Copy Link & Key'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onOpenChatSubPanelRoute(panel.panelCode)}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Open Sub-Panel</span>
                              </button>

                              <button
                                type="button"
                                onClick={async () => {
                                  const freshKey = generateSubPanelAccessKey();
                                  await onUpdateChatSubPanel(panel.id, {
                                    accessKey: freshKey,
                                  });
                                  setRevealedKeyIds((prev) => ({
                                    ...prev,
                                    [panel.id]: true,
                                  }));
                                  showToast(
                                    `Generated new Access Passkey for ${panel.managerName}: ${freshKey}`
                                  );
                                }}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Reset Key</span>
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setDeleteConfirm({
                                  title: `Delete Sub-Panel ${panel.panelCode}?`,
                                  description: `Permanently delete chat-only sub-panel for ${panel.managerName}.`,
                                  confirmLabel: 'Delete Sub-Panel',
                                  onConfirm: async () => {
                                    await onDeleteChatSubPanel(panel.id);
                                    showToast(
                                      `Permanently deleted Sub-Panel ${panel.panelCode} (${panel.managerName}).`
                                    );
                                  },
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SEO MANAGEMENT CONSOLE & REAL-TIME VISITOR IP TRACKER TAB */}
      {activeTab === 'seo' && (
        <AdminSeoAndVisitorsPanel
          seoConfig={seoConfig}
          visitorLogs={visitorLogs}
          onSaveSeoConfig={onSaveSeoConfig}
          onDeleteVisitorLog={onDeleteVisitorLog}
          onClearAllVisitorLogs={onClearAllVisitorLogs}
          onNotify={showToast}
        />
      )}

      {/* SECURITY & CHANGE PASSWORD TAB */}
      {activeTab === 'security' && (
        <AdminSecurityPasswordPanel
          activeAdminPasskey={activeAdminPasskey}
          adminPasskeyUpdatedAt={adminPasskeyUpdatedAt}
          activeSubPanelsCount={activeSubPanelsCount}
          totalSubPanelsCount={chatSubPanels.length}
          onChangeAdminPasskey={onChangeAdminPasskey}
          onLockAdminSession={() => handleLockAdmin(true)}
          onOpenSubPanels={() => setActiveTab('subpanels')}
          onNotify={showToast}
        />
      )}

      {/* TAB 9: PORTABLE WEBSITE, BACKUP & DATA CLEANUP MANAGER */}
      {activeTab === 'export' && (() => {
        const currentCounts = {
          liveChats: liveChats.length,
          orders: orders.length,
          kycList: kycList.length,
          customerAccounts: customerAccounts.length,
          userLogs: userLogs.length,
          notifications: notifications.length,
          visitorLogs: visitorLogs.length,
          chatSubPanels: chatSubPanels.length,
          products: products.length,
        };
        const cleanupRows = buildAdminDataCleanupRows(currentCounts);
        const totalOperational = countOperationalRecords(currentCounts);

        const triggerCleanupForBucket = (
          key: keyof typeof currentCounts,
          label: string,
          count: number
        ) => {
          setDeleteConfirm({
            title: `Clear all ${count} ${label}?`,
            description: `Permanently deletes all ${count} record(s) from ${label} in Admin Panel & Firebase.`,
            confirmLabel: `Clear All (${count})`,
            onConfirm: async () => {
              if (key === 'liveChats') await onClearAllLiveChats();
              else if (key === 'orders') await onClearAllOrders();
              else if (key === 'kycList') await onClearAllKyc();
              else if (key === 'customerAccounts') await onClearAllCustomerAccounts();
              else if (key === 'userLogs') await onClearAllUserLogs();
              else if (key === 'notifications') await onClearAllNotifications();
              else if (key === 'visitorLogs') await onClearAllVisitorLogs();
              else if (key === 'chatSubPanels') await onClearAllChatSubPanels();
              else if (key === 'products') await onClearAllProducts();
              showToast(`Cleared all records from ${label}.`);
            },
          });
        };

        return (
          <div className="space-y-6">
            {/* DATA & STORAGE CLEANUP MANAGER */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Database className="w-5 h-5 text-[#DC3226]" />
                    <span>Admin Data &amp; Storage Cleanup Manager</span>
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Delete growing customer chats, orders, KYC files, users, logs, or catalog items individually or all at once to keep your Admin Panel clean.
                  </p>
                </div>

                {totalOperational > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        title: `Clear all ${totalOperational} operational records?`,
                        description:
                          'Deletes all Live Chats, Orders, KYC Submissions, Registered Users, Activity Logs, Notifications, and Visitor IP Logs. Bank/UPI QR, SEO settings, and Catalog Products remain untouched.',
                        confirmLabel: `Clear Operational Data (${totalOperational})`,
                        onConfirm: async () => {
                          await onClearAllOperationalData();
                          setSelectedChatId('');
                          setFloatingWidgetChatId('');
                          setEditingOrder(null);
                          setInspectedOrderPayment(null);
                          setInspectedKyc(null);
                          showToast('Cleared all operational Admin data.');
                        },
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear Operational Data ({totalOperational})</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {cleanupRows.map((row) => (
                  <div
                    key={row.key}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">{row.label}</span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-xs font-bold text-slate-800 tabular-nums">
                          {row.count}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {row.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTab(
                            row.key === 'liveChats'
                              ? 'livechat'
                              : row.key === 'kycList'
                              ? 'kyc'
                              : row.key === 'customerAccounts'
                              ? 'users'
                              : row.key === 'userLogs' || row.key === 'notifications'
                              ? 'logs'
                              : row.key === 'visitorLogs'
                              ? 'seo'
                              : row.key === 'chatSubPanels'
                              ? 'subpanels'
                              : row.key === 'products'
                              ? 'inventory'
                              : 'orders'
                          )
                        }
                        className="text-[11px] font-semibold text-slate-600 hover:text-slate-900"
                      >
                        Open Section →
                      </button>

                      {row.key === 'products' && row.count === 0 ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await onRestoreDefaultProducts();
                            showToast('Restored starter catalog products!');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 hover:bg-teal-100 text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore Starter</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={row.count === 0}
                          onClick={() =>
                            triggerCleanupForBucket(row.key, row.label, row.count)
                          }
                          className="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 disabled:opacity-40 disabled:pointer-events-none text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear ({row.count})</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Portable Website &amp; Firebase Self-Hosting Package
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Download your complete Firebase configuration, database collections (Products, Users, IPs, Orders, KYC, Live Chats), and deployment guide to host on any server (Firebase Hosting, Vercel, Netlify, or Custom VPS).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPortablePackage}
                  className="px-5 py-3 rounded-xl bg-[#DF2927] hover:bg-[#c92221] text-white text-xs font-bold flex items-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full Firebase &amp; Website Backup (.json)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                <div className="p-4 rounded-xl bg-slate-900 text-slate-200 space-y-2">
                  <div className="text-teal-300 font-mono font-bold uppercase">
                    Connected Firebase Configuration (firebase-applet-config.json)
                  </div>
                  <pre className="p-3 rounded-lg bg-slate-950 text-[11px] font-mono text-emerald-400 overflow-x-auto">
                    {JSON.stringify(firebaseConfig, null, 2)}
                  </pre>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="font-bold text-slate-900 text-sm">
                    How to Host on Any Hosting Provider (Future-Proof Steps)
                  </div>
                  <ol className="list-decimal list-inside space-y-2 text-slate-700 leading-relaxed">
                    <li>
                      <strong>Export Code &amp; Config:</strong> Use AI Studio&apos;s top-right{' '}
                      <strong>Download / Export ZIP (or GitHub)</strong> button along with the{' '}
                      <strong>Portable Backup JSON</strong> button above.
                    </li>
                    <li>
                      <strong>Install Dependencies Locally:</strong> Run{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200 font-mono">
                        npm install
                      </code>{' '}
                      in the project folder.
                    </li>
                    <li>
                      <strong>Build Production Bundle:</strong> Run{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200 font-mono">
                        npm run build
                      </code>{' '}
                      — this generates the static{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200 font-mono">dist/</code>{' '}
                      folder already wired to your Firebase project{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200 font-mono">
                        {firebaseConfig.projectId}
                      </code>
                      .
                    </li>
                    <li>
                      <strong>Deploy Anywhere:</strong> Upload the{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200 font-mono">dist/</code>{' '}
                      folder to <strong>Firebase Hosting</strong>, <strong>Vercel</strong>,{' '}
                      <strong>Netlify</strong>, or <strong>Hostinger / cPanel</strong>. Add your new
                      custom domain in{' '}
                      <em>Firebase Console &rarr; Authentication &rarr; Settings &rarr; Authorized Domains</em>.
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* FLOATING MULTI-CUSTOMER CHAT WIDGET SELECTOR (Accessible across all Admin Tabs) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        {isFloatingWidgetOpen ? (
          <div className="w-[340px] sm:w-[420px] h-[540px] max-h-[80vh] rounded-2xl bg-white border-2 border-slate-900 shadow-2xl flex flex-col overflow-hidden">
            {/* Widget Header */}
            <div className="bg-slate-900 text-white px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquare className="w-4 h-4 text-[#1DB2A6] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">
                    Customer Chat Switcher ({liveChats.length})
                  </div>
                  <div className="text-[10px] text-slate-300 truncate">
                    Select any customer widget below to chat live
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Minimize Customer Chat Switcher"
                onClick={() => setIsFloatingWidgetOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-[#DF2927] text-white transition-colors shrink-0"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Selectable Per-Customer Widget Strip */}
            <div className="px-2.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {liveChats.map((chat) => {
                const isSelected = activeFloatingChat?.id === chat.id;
                return (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => handleSelectAdminChat(chat.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-all ${
                      isSelected
                        ? 'bg-[#DF2927] text-white border-[#DF2927] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#DF2927]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[9px] font-extrabold flex items-center justify-center ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-900 text-white'
                      }`}
                    >
                      {getCustomerInitials(chat.customerName || 'CU')}
                    </span>
                    <span className="max-w-[110px] truncate">
                      {chat.customerName || 'Customer'}
                    </span>
                    {chat.unreadForAdmin > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[9px] font-extrabold">
                        {chat.unreadForAdmin}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Customer Identity Details Strip */}
            {activeFloatingChat ? (
              <>
                <div className="px-3.5 py-2 bg-white border-b border-slate-200 text-[11px] shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-extrabold text-slate-900 truncate">
                      {activeFloatingChat.customerName || 'Customer'}
                    </strong>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-teal-700">
                        +91 {activeFloatingChat.customerPhone || 'N/A'}
                      </span>
                      <button
                        type="button"
                        title={`Delete chat with ${activeFloatingChat.customerName || 'Customer'}`}
                        aria-label={`Delete chat with ${activeFloatingChat.customerName || 'Customer'}`}
                        onClick={() =>
                          setDeleteConfirm({
                            title: `Delete chat with ${activeFloatingChat.customerName || 'Customer'}?`,
                            description:
                              'This permanently deletes this customer conversation from Admin Panel & Firebase.',
                            confirmLabel: 'Delete Chat',
                            onConfirm: async () => {
                              const remaining = removeRecordById(liveChats, activeFloatingChat.id);
                              await onDeleteLiveChat(activeFloatingChat.id);
                              setSelectedChatId((cur) =>
                                resolveNextSelectedIdAfterDelete(
                                  remaining,
                                  cur,
                                  activeFloatingChat.id
                                )
                              );
                              setFloatingWidgetChatId((cur) =>
                                resolveNextSelectedIdAfterDelete(
                                  remaining,
                                  cur,
                                  activeFloatingChat.id
                                )
                              );
                              showToast(
                                `Deleted chat with ${activeFloatingChat.customerName || 'Customer'}.`
                              );
                            },
                          })
                        }
                        className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 mt-0.5">
                    <span className="truncate">
                      {activeFloatingChat.customerEmail || 'No email'}
                    </span>
                    <span className="shrink-0">{activeFloatingChat.city || 'India'}</span>
                  </div>
                </div>

                {/* Messages */}
                <div
                  ref={floatingMessagesRef}
                  className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-[#F8FAFC]"
                >
                  {activeFloatingChat.messages.map((m) => {
                    const isSupportMsg = m.sender === 'admin';
                    const isCustMsg = m.sender === 'customer';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isSupportMsg ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[9px] font-bold text-slate-500 mb-0.5 px-1">
                          {isSupportMsg
                            ? 'You (Support)'
                            : isCustMsg
                            ? activeFloatingChat.customerName || m.senderName
                            : 'Laxmi Support'}
                        </span>
                        <div
                          className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                            isSupportMsg
                              ? 'bg-slate-900 text-white rounded-br-xs'
                              : isCustMsg
                              ? 'bg-[#DF2927] text-white rounded-bl-xs'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Reply Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!floatingReplyInput.trim()) return;
                    const text = floatingReplyInput.trim();
                    setFloatingReplyInput('');
                    await onAdminReplyChat(activeFloatingChat.id, text, 'active_live');
                    showToast(`Reply sent to ${activeFloatingChat.customerName}!`);
                  }}
                  className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    aria-label={`Quick reply to ${activeFloatingChat.customerName || 'Customer'}`}
                    value={floatingReplyInput}
                    onChange={(e) => setFloatingReplyInput(e.target.value)}
                    placeholder={`Message ${activeFloatingChat.customerName || 'Customer'}...`}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-[#DF2927] hover:bg-[#c92221] text-white text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-xs text-slate-500">
                No active customer chats yet.
              </div>
            )}
          </div>
        ) : activeTab !== 'livechat' ? (
          <button
            type="button"
            onClick={() => setIsFloatingWidgetOpen(true)}
            className="px-4 py-2.5 rounded-full bg-slate-900 hover:bg-[#DC3226] text-white shadow-xl border border-slate-700 flex items-center gap-2.5 transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-[#1DB2A6] shrink-0" />
            <div className="text-left">
              <div className="text-xs font-semibold leading-none">
                Customer Chats ({liveChats.length})
              </div>
              <div className="text-[10px] text-slate-300 leading-none mt-1">
                Quick Switcher
              </div>
            </div>
            {totalUnreadAdminChats > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#DC3226] text-white text-[10px] font-bold tabular-nums">
                {totalUnreadAdminChats}
              </span>
            )}
          </button>
        ) : null}
      </div>

      {/* IN-APP DELETE CONFIRMATION DIALOG */}
      {deleteConfirm && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="admin-delete-confirm-title"
          aria-describedby="admin-delete-confirm-desc"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-[1px] p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3
                  id="admin-delete-confirm-title"
                  className="text-base font-bold text-slate-900 leading-snug"
                >
                  {deleteConfirm.title}
                </h3>
                <p
                  id="admin-delete-confirm-desc"
                  className="text-xs text-slate-600 leading-relaxed"
                >
                  {deleteConfirm.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingConfirm}
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingConfirm}
                onClick={executeConfirmedDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingConfirm ? 'Deleting...' : deleteConfirm.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
};
