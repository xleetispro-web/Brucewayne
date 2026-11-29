import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Save,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react';
import type { OrderTrackingStage, RentalOrder } from '../data/initialData';
import {
  AdminOrderUpdatePayload,
  INDIAN_STATES_AND_UTS,
  ORDER_TRACKING_STAGES,
  computeOrderTrackingProgress,
  getTrackingStageMeta,
  inferDefaultTrackingStage,
  inferIndianStateFromCity,
  validateAdminOrderUpdate,
} from '../utils/orderTrackingHelpers';

interface AdminOrderUpdateModalProps {
  order: RentalOrder | null;
  onClose: () => void;
  onSave: (
    orderId: string,
    updates: AdminOrderUpdatePayload,
    targetUserId: string,
    orderCode: string
  ) => Promise<void> | void;
}

export const AdminOrderUpdateModal: React.FC<AdminOrderUpdateModalProps> = ({
  order,
  onClose,
  onSave,
}) => {
  const [orderStatus, setOrderStatus] = useState<RentalOrder['orderStatus']>('processing');
  const [trackingState, setTrackingState] = useState<OrderTrackingStage>('order_confirmed');
  const [paymentStatus, setPaymentStatus] =
    useState<RentalOrder['paymentStatus']>('pending_verification');
  const [kycStatus, setKycStatus] = useState<RentalOrder['kycStatus']>('submitted');
  const [deliveryState, setDeliveryState] = useState<string>('');
  const [trackingLocation, setTrackingLocation] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  const [guaranteedDeliveryBy, setGuaranteedDeliveryBy] = useState<string>('');
  const [shippingAddress, setShippingAddress] = useState<string>('');
  const [trackingNote, setTrackingNote] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Hydrate fields whenever a different order is opened
  useEffect(() => {
    if (!order) return;
    setOrderStatus(order.orderStatus);
    setTrackingState(inferDefaultTrackingStage(order));
    setPaymentStatus(order.paymentStatus);
    setKycStatus(order.kycStatus);
    setDeliveryState(order.deliveryState || inferIndianStateFromCity(order.city));
    setTrackingLocation(order.trackingLocation || '');
    setCity(order.city || '');
    setPincode(order.pincode || '');
    setGuaranteedDeliveryBy(order.guaranteedDeliveryBy || '');
    setShippingAddress(order.shippingAddress || '');
    setTrackingNote(order.trackingNote || '');
    setErrorMessage(null);
    setIsSaving(false);
  }, [order]);

  // Escape key dismissal
  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, isSaving, onClose]);

  const previewOrder: RentalOrder | null = useMemo(() => {
    if (!order) return null;
    return {
      ...order,
      orderStatus,
      trackingState,
      paymentStatus,
      kycStatus,
      deliveryState: deliveryState || undefined,
      trackingLocation: trackingLocation.trim() || undefined,
      city: city.trim() || order.city,
      pincode: pincode.replace(/\D/g, '').slice(0, 6) || order.pincode,
      guaranteedDeliveryBy: guaranteedDeliveryBy.trim() || order.guaranteedDeliveryBy,
      shippingAddress: shippingAddress.trim() || order.shippingAddress,
      trackingNote: trackingNote.trim() || undefined,
    };
  }, [
    order,
    orderStatus,
    trackingState,
    paymentStatus,
    kycStatus,
    deliveryState,
    trackingLocation,
    city,
    pincode,
    guaranteedDeliveryBy,
    shippingAddress,
    trackingNote,
  ]);

  const livePreview = useMemo(
    () => (previewOrder ? computeOrderTrackingProgress(previewOrder) : null),
    [previewOrder]
  );

  if (!order || !livePreview) return null;

  const handleTrackingStageChange = (nextStage: OrderTrackingStage) => {
    setTrackingState(nextStage);
    const meta = getTrackingStageMeta(nextStage);
    if (meta) {
      setOrderStatus(meta.defaultOrderStatus);
    }
    if (errorMessage) setErrorMessage(null);
  };

  const handleOrderStatusChange = (nextStatus: RentalOrder['orderStatus']) => {
    setOrderStatus(nextStatus);
    if (nextStatus === 'cancelled') {
      setTrackingState('cancelled');
    } else if (nextStatus === 'delivered_active') {
      setTrackingState('delivered_installed');
    } else if (
      nextStatus === 'dispatched_48h' &&
      trackingState !== 'in_transit' &&
      trackingState !== 'out_for_delivery'
    ) {
      setTrackingState('out_for_delivery');
    } else if (
      nextStatus === 'processing' &&
      (trackingState === 'delivered_installed' ||
        trackingState === 'cancelled' ||
        trackingState === 'in_transit' ||
        trackingState === 'out_for_delivery')
    ) {
      setTrackingState('kyc_qc_in_progress');
    }
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const draft: AdminOrderUpdatePayload = {
      orderStatus,
      trackingState,
      paymentStatus,
      kycStatus,
      deliveryState,
      trackingLocation,
      city,
      pincode,
      guaranteedDeliveryBy,
      shippingAddress,
      trackingNote,
      trackingUpdatedAtIso: new Date().toISOString(),
    };

    const validation = validateAdminOrderUpdate(draft);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please check the order details before saving.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(order.id, validation.sanitized, order.userId, order.orderCode);
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to save order update. Please try again.'
      );
      setIsSaving(false);
    }
  };

  const progressBarTone =
    livePreview.stageTone === 'emerald'
      ? 'bg-emerald-600'
      : livePreview.stageTone === 'teal'
        ? 'bg-[#0F766E]'
        : livePreview.stageTone === 'red'
          ? 'bg-[#DC3226]'
          : 'bg-amber-500';

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-order-update-title"
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FFF5F5] border border-[#FADCD9] text-[#DC3226] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="admin-order-update-title"
                className="text-base sm:text-lg font-bold text-[#111827] leading-tight [text-wrap:balance]"
              >
                Update Order Status &amp; State —{' '}
                <span className="font-mono">{order.orderCode}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {order.customerName} · {order.customerPhone} · Syncs live to Customer Track Order
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close Update Order Status and State modal"
            className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          id="admin-order-update-form"
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 overflow-y-auto space-y-5"
          noValidate
        >
          {/* Live Customer Track Order Preview Strip */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#DC3226]" />
                <span>Live Customer Track Order Preview</span>
              </span>
              <span className="font-mono font-bold text-[#111827] tabular-nums">
                {livePreview.progressPercent}% Complete
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${progressBarTone}`}
                style={{ width: `${livePreview.progressPercent}%` }}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
              <span className="font-bold text-[#111827]">{livePreview.headline}</span>
              {livePreview.currentLocationLabel && (
                <span className="text-slate-600 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{livePreview.currentLocationLabel}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{livePreview.subheadline}</p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Order Status & Live Tracking State */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Status &amp; Live Tracking Stage
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="admin-tracking-state"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Live Tracking State *
                </label>
                <select
                  id="admin-tracking-state"
                  value={trackingState}
                  onChange={(e) =>
                    handleTrackingStageChange(e.target.value as OrderTrackingStage)
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                >
                  {ORDER_TRACKING_STAGES.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.label} ({stage.progressPercent}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-order-status"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Order Fulfillment Status *
                </label>
                <select
                  id="admin-order-status"
                  value={orderStatus}
                  onChange={(e) =>
                    handleOrderStatusChange(e.target.value as RentalOrder['orderStatus'])
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                >
                  <option value="processing">Processing</option>
                  <option value="dispatched_48h">Dispatched (48h Express)</option>
                  <option value="delivered_active">Delivered &amp; Rental Active</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-payment-status"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Payment Status
                </label>
                <select
                  id="admin-payment-status"
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as RentalOrder['paymentStatus'])
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                >
                  <option value="pending_verification">Pending Verification</option>
                  <option value="verified">Verified (UTR Confirmed)</option>
                  <option value="rejected">Rejected (Re-upload Needed)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-kyc-status"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  KYC Verification Status
                </label>
                <select
                  id="admin-kyc-status"
                  value={kycStatus}
                  onChange={(e) => setKycStatus(e.target.value as RentalOrder['kycStatus'])}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                >
                  <option value="pending">Pending Submission</option>
                  <option value="submitted">Submitted (Under Review)</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected (Re-upload Needed)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Delivery State, Hub Location & Address */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Delivery State, Current Hub &amp; ETA
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="admin-delivery-state"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Delivery State / UT
                </label>
                <select
                  id="admin-delivery-state"
                  value={deliveryState}
                  onChange={(e) => setDeliveryState(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                >
                  <option value="">Select Indian State / UT</option>
                  {INDIAN_STATES_AND_UTS.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-tracking-location"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Current Hub / Transit Location
                </label>
                <input
                  id="admin-tracking-location"
                  type="text"
                  maxLength={160}
                  value={trackingLocation}
                  onChange={(e) => setTrackingLocation(e.target.value)}
                  placeholder="e.g. Goregaon Express Hub, Mumbai"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-order-city"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Delivery City *
                </label>
                <input
                  id="admin-order-city"
                  type="text"
                  maxLength={80}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-order-pincode"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  6-Digit Pincode *
                </label>
                <input
                  id="admin-order-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="e.g. 400050"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-order-eta"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Estimated Delivery Date (ETA) *
                </label>
                <input
                  id="admin-order-eta"
                  type="text"
                  maxLength={80}
                  value={guaranteedDeliveryBy}
                  onChange={(e) => setGuaranteedDeliveryBy(e.target.value)}
                  placeholder="e.g. 1 Dec 2026 (By 6:00 PM)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-order-address"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Full Delivery Address *
                </label>
                <input
                  id="admin-order-address"
                  type="text"
                  maxLength={500}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Flat, Building, Street, Landmark"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-tracking-note"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Live Customer Tracking Update Note (Optional)
                  </label>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {trackingNote.length}/400
                  </span>
                </div>
                <textarea
                  id="admin-tracking-note"
                  rows={2}
                  maxLength={400}
                  value={trackingNote}
                  onChange={(e) => setTrackingNote(e.target.value)}
                  placeholder="e.g. Delivery partner Rajesh is arriving today between 3 PM and 5 PM with free doorstep setup."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#DC3226] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226]/20 resize-none"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Updates Firestore &amp; notifies customer immediately</span>
          </div>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 min-h-[42px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-order-update-form"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 min-h-[42px] rounded-xl bg-[#DC3226] hover:bg-[#B82218] disabled:opacity-60 text-white text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Live Update...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save &amp; Push Live Update</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
