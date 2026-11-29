import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { collection, doc, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { db, OperationType } from '../firebase';
import type { OrderTrackingStage, RentalOrder, TenureMonths } from '../data/initialData';
import { getKycStatusMeta, getPaymentStatusMeta } from '../utils/customerPortalHelpers';
import {
  computeOrderTrackingProgress,
  findMatchingTrackedOrder,
  formatCityAndState,
  getTrackingStageMeta,
  maskTrackingPhone,
  normalizeOrderLookupCode,
  normalizeTrackingPhone10,
  validateTrackingInputs,
} from '../utils/orderTrackingHelpers';

interface TrackOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  allOrders: RentalOrder[];
  customerOwnOrders: RentalOrder[];
  initialOrderCode?: string;
  initialPhone?: string;
  autoLookup?: boolean;
}

function mapFirestoreOrderDoc(id: string, data: Record<string, unknown>): RentalOrder {
  const createdAtField = data.createdAt as { toDate?: () => Date } | undefined;
  const createdAtIso =
    typeof createdAtField?.toDate === 'function'
      ? createdAtField.toDate().toISOString()
      : typeof data.createdAtIso === 'string' && data.createdAtIso
        ? data.createdAtIso
        : new Date().toISOString();

  return {
    id,
    orderCode: String(data.orderCode || id),
    userId: String(data.userId || ''),
    checkoutType: data.checkoutType === 'guest' ? 'guest' : 'account',
    customerName: String(data.customerName || 'Customer'),
    customerEmail: String(data.customerEmail || ''),
    customerPhone: String(data.customerPhone || ''),
    shippingAddress: String(data.shippingAddress || ''),
    city: String(data.city || ''),
    pincode: String(data.pincode || ''),
    itemsSummary: String(data.itemsSummary || ''),
    primaryProductId: String(data.primaryProductId || ''),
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
    paymentStatus:
      data.paymentStatus === 'verified' || data.paymentStatus === 'rejected'
        ? data.paymentStatus
        : 'pending_verification',
    orderStatus:
      data.orderStatus === 'dispatched_48h' ||
      data.orderStatus === 'delivered_active' ||
      data.orderStatus === 'cancelled'
        ? data.orderStatus
        : 'processing',
    kycStatus:
      data.kycStatus === 'approved' ||
      data.kycStatus === 'rejected' ||
      data.kycStatus === 'pending'
        ? data.kycStatus
        : 'submitted',
    guaranteedDeliveryBy: String(data.guaranteedDeliveryBy || 'Within 48 Hours'),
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
    createdAtIso,
  };
}

export const TrackOrderModal: React.FC<TrackOrderModalProps> = ({
  isOpen,
  onClose,
  allOrders,
  customerOwnOrders,
  initialOrderCode = '',
  initialPhone = '',
  autoLookup = false,
}) => {
  const [orderCodeInput, setOrderCodeInput] = useState(initialOrderCode);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [isSearching, setIsSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<RentalOrder | null>(null);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Sync initial props whenever modal opens
  useEffect(() => {
    if (!isOpen) return;

    setOrderCodeInput(initialOrderCode);
    setPhoneInput(initialPhone);
    setLookupError(null);

    if (autoLookup && initialOrderCode && initialPhone) {
      const matched = findMatchingTrackedOrder(allOrders, initialOrderCode, initialPhone);
      if (matched) {
        setTrackedOrder(matched);
        setLastSyncedAt(
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
      } else {
        setTrackedOrder(null);
      }
    } else {
      setTrackedOrder(null);
      setIsLiveConnected(false);
    }
  }, [isOpen, initialOrderCode, initialPhone, autoLookup, allOrders]);

  // Escape key dismissal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Keep trackedOrder updated from parent real-time allOrders state (handles local/session updates too)
  useEffect(() => {
    if (!isOpen || !trackedOrder) return;
    const updatedFromState = allOrders.find((o) => o.id === trackedOrder.id);
    if (
      updatedFromState &&
      (updatedFromState.orderStatus !== trackedOrder.orderStatus ||
        updatedFromState.paymentStatus !== trackedOrder.paymentStatus ||
        updatedFromState.kycStatus !== trackedOrder.kycStatus ||
        updatedFromState.guaranteedDeliveryBy !== trackedOrder.guaranteedDeliveryBy ||
        updatedFromState.trackingState !== trackedOrder.trackingState ||
        updatedFromState.deliveryState !== trackedOrder.deliveryState ||
        updatedFromState.trackingLocation !== trackedOrder.trackingLocation ||
        updatedFromState.trackingNote !== trackedOrder.trackingNote ||
        updatedFromState.trackingUpdatedAtIso !== trackedOrder.trackingUpdatedAtIso ||
        updatedFromState.city !== trackedOrder.city ||
        updatedFromState.pincode !== trackedOrder.pincode ||
        updatedFromState.shippingAddress !== trackedOrder.shippingAddress)
    ) {
      setTrackedOrder(updatedFromState);
      setLastSyncedAt(
        new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }
  }, [isOpen, trackedOrder, allOrders]);

  // Attach direct real-time Firestore onSnapshot listener to the verified tracked order document
  useEffect(() => {
    if (!isOpen || !trackedOrder?.id) {
      setIsLiveConnected(false);
      return;
    }

    const orderDocRef = doc(db, 'orders', trackedOrder.id);
    const unsub = onSnapshot(
      orderDocRef,
      (snap) => {
        setIsLiveConnected(true);
        setLastSyncedAt(
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        if (snap.exists()) {
          const liveOrder = mapFirestoreOrderDoc(
            snap.id,
            snap.data() as Record<string, unknown>
          );
          setTrackedOrder(liveOrder);
        }
      },
      (err) => {
        // Keep displaying the matched local/cached order cleanly if Firestore listener errors
        console.warn(
          JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
            operationType: OperationType.GET,
            path: `orders/${trackedOrder.id}`,
          })
        );
        setIsLiveConnected(false);
      }
    );

    return () => {
      unsub();
      setIsLiveConnected(false);
    };
  }, [isOpen, trackedOrder?.id]);

  const progress = useMemo(
    () => (trackedOrder ? computeOrderTrackingProgress(trackedOrder) : null),
    [trackedOrder]
  );

  if (!isOpen) return null;

  const runLookup = async (codeRaw: string, phoneRaw: string) => {
    setLookupError(null);
    const validation = validateTrackingInputs(codeRaw, phoneRaw);
    if (!validation.valid) {
      setLookupError(validation.error || 'Please check your Order ID and phone number.');
      return;
    }

    setIsSearching(true);
    try {
      // 1. Fast check against real-time hydrated orders in memory
      const cachedMatch = findMatchingTrackedOrder(
        allOrders,
        validation.normalizedCode,
        validation.normalizedPhone
      );
      if (cachedMatch) {
        setTrackedOrder(cachedMatch);
        setLastSyncedAt(
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        return;
      }

      // 2. Fallback live Firestore lookup (strictly matches Firestore list rule monthlyRentTotal >= 0)
      try {
        const snap = await getDocs(
          query(collection(db, 'orders'), where('monthlyRentTotal', '>=', 0))
        );
        const remoteOrders = snap.docs.map((d) =>
          mapFirestoreOrderDoc(d.id, d.data() as Record<string, unknown>)
        );
        const remoteMatch = findMatchingTrackedOrder(
          remoteOrders,
          validation.normalizedCode,
          validation.normalizedPhone
        );
        if (remoteMatch) {
          setTrackedOrder(remoteMatch);
          setLastSyncedAt(
            new Date().toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })
          );
          return;
        }
      } catch (err) {
        console.warn(
          JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
            operationType: OperationType.LIST,
            path: 'orders',
          })
        );
      }

      setLookupError(
        `No order matched ${validation.normalizedCode} with mobile number ending in ${validation.normalizedPhone.slice(-4)}. Please double-check your Order ID and registered phone number.`
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(orderCodeInput, phoneInput);
  };

  const handleQuickTrackOwnOrder = (order: RentalOrder) => {
    setOrderCodeInput(order.orderCode);
    setPhoneInput(normalizeTrackingPhone10(order.customerPhone));
    setLookupError(null);
    setTrackedOrder(order);
    setLastSyncedAt(
      new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  const handleResetLookup = () => {
    setTrackedOrder(null);
    setLookupError(null);
    setIsLiveConnected(false);
  };

  const progressBarTone =
    progress?.stageTone === 'emerald'
      ? 'bg-emerald-600'
      : progress?.stageTone === 'teal'
        ? 'bg-[#0F766E]'
        : progress?.stageTone === 'red'
          ? 'bg-[#DC3226]'
          : 'bg-amber-500';

  const etaToneText =
    progress?.stageTone === 'emerald'
      ? 'text-emerald-700'
      : progress?.stageTone === 'teal'
        ? 'text-[#0F766E]'
        : progress?.stageTone === 'red'
          ? 'text-[#DC3226]'
          : 'text-amber-700';

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="track-order-modal-title"
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FFF5F5] border border-[#FADCD9] text-[#DC3226] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="track-order-modal-title"
                className="text-base sm:text-lg font-bold text-[#111827] leading-tight"
              >
                Track Your Order
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                Real-time order status &amp; 48-hour express delivery progress
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Track Order modal"
            className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {!trackedOrder || !progress ? (
            <>
              <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="track-order-id"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Order ID *
                    </label>
                    <div className="relative">
                      <Package className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="track-order-id"
                        type="text"
                        value={orderCodeInput}
                        onChange={(e) => {
                          setOrderCodeInput(e.target.value.toUpperCase());
                          if (lookupError) setLookupError(null);
                        }}
                        placeholder="e.g. RMJ-849201"
                        autoComplete="off"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono uppercase text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="track-order-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Registered Phone Number *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-xs font-semibold text-slate-500 select-none pointer-events-none">
                        +91
                      </span>
                      <input
                        id="track-order-phone"
                        type="tel"
                        inputMode="numeric"
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value.replace(/[^\d\s+-]/g, '').slice(0, 15));
                          if (lookupError) setLookupError(null);
                        }}
                        placeholder="10-digit mobile number"
                        autoComplete="tel"
                        className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                      />
                    </div>
                  </div>
                </div>

                {lookupError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-[13px] text-red-800 flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{lookupError}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500">
                    Both Order ID and phone number must match to protect your privacy.
                  </p>
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#DC3226] hover:bg-[#B82218] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    {isSearching ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Checking Live Status...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Track Order</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Quick-select ONLY for the current signed-in/session customer's own orders */}
              {customerOwnOrders.length > 0 && (
                <div className="pt-5 border-t border-slate-200 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700">
                    Your Recent Orders — click to track instantly
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {customerOwnOrders.slice(0, 4).map((ownOrder) => (
                      <button
                        key={ownOrder.id}
                        type="button"
                        onClick={() => handleQuickTrackOwnOrder(ownOrder)}
                        className="w-full px-4 py-3 bg-white hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-semibold text-[#111827]">
                            {ownOrder.orderCode}
                          </div>
                          <div className="text-xs text-slate-500 truncate mt-0.5">
                            {ownOrder.itemsSummary}
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#DC3226] whitespace-nowrap shrink-0">
                          Track &rarr;
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quiet helpful note */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>Where is my Order ID? Find it on your booking confirmation screen (starts with RMJ-).</span>
                <span className="font-medium text-slate-700">48h Express Pan-India Delivery</span>
              </div>
            </>
          ) : (
            <div className="space-y-6">
              {/* Top Live Status Banner */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#111827]">
                        {normalizeOrderLookupCode(trackedOrder.orderCode)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{trackedOrder.tenureMonths} Months Plan</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatCityAndState(trackedOrder.city, trackedOrder.deliveryState)}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#111827] leading-snug [text-wrap:balance]">
                      {progress.headline}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {progress.subheadline}
                    </p>
                    {progress.currentLocationLabel && (
                      <div className="pt-1 flex items-center gap-1.5 text-xs text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-[#DC3226] shrink-0" />
                        <span>
                          <strong className="font-semibold text-[#111827]">Current Location:</strong>{' '}
                          {progress.currentLocationLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-[11px] font-medium text-slate-500">
                      {progress.etaCaption}
                    </div>
                    <div className={`text-sm sm:text-base font-bold mt-0.5 ${etaToneText}`}>
                      {progress.etaLabel}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums mt-1 inline-flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 text-slate-400" />
                      <span>
                        {isLiveConnected ? 'Live updates active' : 'Status synced'}
                        {lastSyncedAt ? ` · ${lastSyncedAt}` : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Estimated Delivery Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      Estimated Delivery Progress
                    </span>
                    <span className="font-mono font-bold text-[#111827] tabular-nums">
                      {progress.progressPercent}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Estimated delivery progress"
                    aria-valuenow={progress.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2.5 w-full rounded-full bg-slate-200/80 overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${progressBarTone}`}
                      style={{ width: `${progress.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Needed Notice (if payment or KYC rejected) */}
              {progress.needsAttention && progress.attentionMessage && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-[13px] text-red-800 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{progress.attentionMessage}</span>
                </div>
              )}

              {/* 5-Stage Real-Time Delivery Timeline */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800">Delivery Milestones</h4>
                  <span className="text-xs text-slate-500">
                    Updated automatically in real time
                  </span>
                </div>

                <ol className="space-y-0">
                  {progress.steps.map((step, index) => {
                    const isLast = index === progress.steps.length - 1;
                    const lineClass =
                      step.status === 'completed'
                        ? 'bg-emerald-500'
                        : step.status === 'current'
                          ? 'bg-slate-200'
                          : 'bg-slate-200';

                    return (
                      <li key={step.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${lineClass}`}
                          />
                        )}

                        <div className="relative z-10 shrink-0 mt-0.5">
                          {step.status === 'completed' && (
                            <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          )}
                          {step.status === 'current' && (
                            <div className="w-7 h-7 rounded-full bg-[#FFF1F0] border-2 border-[#DC3226] text-[#DC3226] flex items-center justify-center">
                              <Clock className="w-3.5 h-3.5" />
                            </div>
                          )}
                          {step.status === 'attention' && (
                            <div className="w-7 h-7 rounded-full bg-red-50 border-2 border-red-600 text-red-600 flex items-center justify-center">
                              <AlertCircle className="w-4 h-4" />
                            </div>
                          )}
                          {step.status === 'cancelled' && (
                            <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center">
                              <XCircle className="w-4 h-4" />
                            </div>
                          )}
                          {step.status === 'upcoming' && (
                            <div className="w-7 h-7 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center text-[11px] font-bold tabular-nums">
                              {index + 1}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                            <span
                              className={`text-sm font-semibold ${
                                step.status === 'upcoming' || step.status === 'cancelled'
                                  ? 'text-slate-500'
                                  : step.status === 'attention'
                                    ? 'text-red-700'
                                    : 'text-[#111827]'
                              }`}
                            >
                              {step.title}
                            </span>
                            {step.metaLabel && (
                              <span
                                className={`text-xs font-medium ${
                                  step.status === 'completed'
                                    ? 'text-emerald-700'
                                    : step.status === 'current'
                                      ? 'text-[#DC3226]'
                                      : step.status === 'attention'
                                        ? 'text-red-700'
                                        : 'text-slate-400'
                                }`}
                              >
                                {step.metaLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Clean Order & Delivery Metadata Summary (hairline divider, no nested cards) */}
              <div className="pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2">
                    <Package className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">Rental Items</div>
                      <div className="text-slate-600 mt-0.5 leading-relaxed">
                        {trackedOrder.itemsSummary}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">Delivery Address</div>
                      <div className="text-slate-600 mt-0.5 leading-relaxed">
                        {trackedOrder.shippingAddress},{' '}
                        {formatCityAndState(trackedOrder.city, trackedOrder.deliveryState)} —{' '}
                        {trackedOrder.pincode}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">Plan &amp; Billing</div>
                      <div className="text-slate-600 mt-0.5 tabular-nums">
                        ₹{trackedOrder.monthlyRentTotal.toLocaleString('en-IN')}/mo · Deposit ₹
                        {trackedOrder.refundableDepositTotal.toLocaleString('en-IN')} · Paid ₹
                        {trackedOrder.payableNowTotal.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">Verification Summary</div>
                      <div className="text-slate-600 mt-0.5">
                        {getPaymentStatusMeta(trackedOrder.paymentStatus).label} · KYC:{' '}
                        {getKycStatusMeta(trackedOrder.kycStatus).label}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">Verified Contact</div>
                      <div className="text-slate-600 font-mono mt-0.5">
                        {trackedOrder.customerName} · {maskTrackingPhone(trackedOrder.customerPhone)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          {trackedOrder ? (
            <>
              <button
                type="button"
                onClick={handleResetLookup}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors"
              >
                Track Another Order
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-[13px] font-semibold transition-colors"
              >
                Done
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
