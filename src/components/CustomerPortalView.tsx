import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Upload,
  User,
  UserPlus,
} from 'lucide-react';
import {
  CustomerAccountRecord,
  KycRecord,
  RentalOrder,
} from '../data/initialData';
import {
  StatusDisplayMeta,
  getKycStatusMeta,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  maskAadhaarNumber,
} from '../utils/customerPortalHelpers';
import { compressImageFileToDataUrl } from '../utils/kycAndQrHelpers';
import { formatCityAndState, getTrackingStageMeta } from '../utils/orderTrackingHelpers';
import { TrackOrderModal } from './TrackOrderModal';

interface CustomerPortalViewProps {
  orders: RentalOrder[];
  allOrdersForTracking: RentalOrder[];
  kycList: KycRecord[];
  activeCustomer: CustomerAccountRecord | null;
  currentUser: { uid: string; email: string | null; displayName: string | null } | null;
  onOpenCustomerAuth: () => void;
  onSignOut: () => Promise<void> | void;
  onBackToStore: () => void;
  onUpdateKycDocs: (
    kycId: string,
    orderId: string,
    payload: {
      aadhaarNumber: string;
      panNumber: string;
      fullAddress: string;
      pincode: string;
      aadhaarPhotoDataUrl: string;
      panPhotoDataUrl: string;
    }
  ) => Promise<void>;
  onUpdateOrderPaymentScreenshot: (orderId: string, screenshotDataUrl: string) => Promise<void>;
}

type AccountSection = 'orders' | 'kyc' | 'profile';

const toneClasses: Record<StatusDisplayMeta['tone'], string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const CustomerPortalView: React.FC<CustomerPortalViewProps> = ({
  orders,
  allOrdersForTracking,
  kycList,
  activeCustomer,
  currentUser,
  onOpenCustomerAuth,
  onSignOut,
  onBackToStore,
  onUpdateKycDocs,
  onUpdateOrderPaymentScreenshot,
}) => {
  const [activeTab, setActiveTab] = useState<AccountSection>('orders');
  const [reuploadKycId, setReuploadKycId] = useState<string | null>(null);
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [panInput, setPanInput] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [pincodeInput, setPincodeInput] = useState('');
  const [aadhaarPhoto, setAadhaarPhoto] = useState('');
  const [panPhoto, setPanPhoto] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [trackPrefill, setTrackPrefill] = useState<{
    orderCode: string;
    phone: string;
    autoLookup: boolean;
  }>({ orderCode: '', phone: '', autoLookup: false });

  const handleOpenTrackModal = (order?: RentalOrder) => {
    if (order) {
      setTrackPrefill({
        orderCode: order.orderCode,
        phone: order.customerPhone,
        autoLookup: true,
      });
    } else {
      setTrackPrefill({
        orderCode: '',
        phone: activeCustomer?.phone || '',
        autoLookup: false,
      });
    }
    setIsTrackModalOpen(true);
  };

  const isSignedIn = Boolean(activeCustomer || currentUser);
  const latestOrder = orders[0] || null;
  const latestKyc = kycList[0] || null;

  const displayName =
    activeCustomer?.fullName ||
    currentUser?.displayName ||
    latestOrder?.customerName ||
    'Guest Shopper';
  const displayEmail =
    activeCustomer?.email ||
    currentUser?.email ||
    latestOrder?.customerEmail ||
    'Not signed in';
  const displayPhone = activeCustomer?.phone || latestOrder?.customerPhone || '';
  const displayCity = activeCustomer
    ? `${activeCustomer.city}, ${activeCustomer.state}`
    : latestOrder?.city || '';
  const displayPincode = activeCustomer?.pincode || latestOrder?.pincode || '';

  const overallKycStatus: RentalOrder['kycStatus'] =
    latestKyc?.status || latestOrder?.kycStatus || 'pending';
  const overallKycMeta = getKycStatusMeta(overallKycStatus);

  const handleOpenReupload = (kyc: KycRecord) => {
    setReuploadKycId(kyc.id);
    setAadhaarInput(kyc.aadhaarNumber || '');
    setPanInput(kyc.panNumber || '');
    setAddressInput(kyc.fullAddress || '');
    setPincodeInput(kyc.pincode || '');
    setAadhaarPhoto(kyc.aadhaarPhotoDataUrl || '');
    setPanPhoto(kyc.panPhotoDataUrl || '');
    setErrorMsg(null);
    setStatusMessage(null);
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'aadhaar' | 'pan'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      if (target === 'aadhaar') setAadhaarPhoto(compressed);
      else setPanPhoto(compressed);
    } catch {
      setErrorMsg('Please choose a valid JPG or PNG image.');
    }
  };

  const handlePaymentReceiptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    orderId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      await onUpdateOrderPaymentScreenshot(orderId, compressed);
      setStatusMessage('Payment screenshot uploaded successfully.');
    } catch {
      setErrorMsg('Could not upload screenshot. Please try a JPG or PNG file.');
    }
  };

  const handleSubmitReupload = async (e: React.FormEvent, kyc: KycRecord) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanAadhaar = aadhaarInput.replace(/\D/g, '');
    const cleanPan = panInput.trim().toUpperCase();
    const cleanPin = pincodeInput.replace(/\D/g, '');

    if (cleanAadhaar.length !== 12) {
      setErrorMsg('Please enter a valid 12-digit Aadhaar number.');
      return;
    }
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
      setErrorMsg('Please enter a valid 10-character PAN (e.g. ABCDE1234F).');
      return;
    }
    if (cleanPin.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit pincode.');
      return;
    }
    if (!aadhaarPhoto || !panPhoto) {
      setErrorMsg('Please attach clear photos of both your Aadhaar and PAN card.');
      return;
    }

    setIsSaving(true);
    try {
      await onUpdateKycDocs(kyc.id, kyc.orderId, {
        aadhaarNumber: cleanAadhaar,
        panNumber: cleanPan,
        fullAddress: addressInput.trim() || kyc.fullAddress,
        pincode: cleanPin,
        aadhaarPhotoDataUrl: aadhaarPhoto,
        panPhotoDataUrl: panPhoto,
      });
      setReuploadKycId(null);
      setStatusMessage('Updated KYC documents submitted for verification.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit KYC documents.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Clean E-Commerce Account Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-full bg-[#FFF5F5] border border-[#FADCD9] text-[#DC3226] font-bold text-lg flex items-center justify-center shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#111827] truncate">
              {isSignedIn ? `Hello, ${displayName}` : 'My Account & Orders'}
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-500 truncate mt-0.5">
              {isSignedIn
                ? displayEmail
                : 'Sign in or create an account to save your orders and profile across devices'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenTrackModal()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#FADCD9] bg-[#FFF5F5] hover:bg-[#FFE9E7] text-xs sm:text-[13px] font-semibold text-[#DC3226] transition-colors whitespace-nowrap"
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>Track Order</span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Continue Shopping</span>
          </button>

          {isSignedIn ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCustomerAuth}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs sm:text-[13px] font-semibold transition-colors shadow-xs whitespace-nowrap"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Sign In / Create Account</span>
            </button>
          )}
        </div>
      </div>

      {/* Clean 3-Section E-Commerce Navigation: ONLY My Orders, KYC Status, My Profile */}
      <nav
        aria-label="Customer account sections"
        className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-px"
      >
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-[#DC3226] text-[#DC3226]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Orders</span>
          <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold tabular-nums">
            {orders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('kyc')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'kyc'
              ? 'border-[#DC3226] text-[#DC3226]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>KYC Status</span>
          <span
            className={`ml-0.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
              toneClasses[overallKycMeta.tone]
            }`}
          >
            {overallKycMeta.label}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-[#DC3226] text-[#DC3226]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>My Profile</span>
        </button>
      </nav>

      {/* Inline Feedback Banner */}
      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-[13px] font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-[13px] font-medium text-red-700 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* SECTION 1: MY ORDERS */}
      {activeTab === 'orders' && (
        <section aria-label="My Orders" className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Package className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-[#111827]">No orders placed yet</h2>
              <p className="text-xs sm:text-[13px] text-slate-500 max-w-md mx-auto">
                {isSignedIn
                  ? 'Explore phones, laptops, appliances, and furniture on flexible monthly plans with free 48-hour delivery.'
                  : 'Place a rental order or sign in to view your existing Rentmojo orders.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onBackToStore}
                  className="px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs sm:text-[13px] font-semibold transition-colors"
                >
                  Browse Rental Store
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenTrackModal()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#FADCD9] bg-[#FFF5F5] hover:bg-[#FFE9E7] text-[#DC3226] text-xs sm:text-[13px] font-semibold transition-colors"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Existing Order</span>
                </button>
                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={onOpenCustomerAuth}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-[13px] font-semibold transition-colors"
                  >
                    Sign In to Existing Account
                  </button>
                )}
              </div>
            </div>
          ) : (
            orders.map((order) => {
              const orderMeta = getOrderStatusMeta(order.orderStatus);
              const kycMeta = getKycStatusMeta(order.kycStatus);
              const payMeta = getPaymentStatusMeta(order.paymentStatus);

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
                >
                  {/* Order Top Summary Strip */}
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
                      <div>
                        <span className="text-slate-500 block text-[11px]">Order ID</span>
                        <span className="font-mono font-semibold text-[#111827]">
                          {order.orderCode}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[11px]">Placed On</span>
                        <span className="font-medium text-slate-800">
                          {new Date(order.createdAtIso).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[11px]">Total Paid</span>
                        <span className="font-semibold tabular-nums text-[#111827]">
                          ₹{order.payableNowTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                        toneClasses[orderMeta.tone]
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{orderMeta.label}</span>
                    </span>
                  </div>

                  {/* Order Body */}
                  <div className="p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <h2 className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
                          {order.itemsSummary}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{order.tenureMonths} Months Plan</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Expected by {order.guaranteedDeliveryBy}</span>
                          </span>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0 text-xs space-y-0.5">
                        <div className="text-slate-600">
                          Monthly Rent:{' '}
                          <span className="font-semibold tabular-nums text-[#111827]">
                            ₹{order.monthlyRentTotal.toLocaleString('en-IN')}/mo
                          </span>
                        </div>
                        <div className="text-slate-500">
                          Refundable Deposit:{' '}
                          <span className="font-medium tabular-nums text-slate-700">
                            ₹{order.refundableDepositTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Clean Status & Delivery Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-start gap-2 text-slate-600">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-800 block">
                            Delivery Address
                          </span>
                          <span>
                            {order.shippingAddress},{' '}
                            {formatCityAndState(order.city, order.deliveryState)} — {order.pincode}
                          </span>
                          {(order.trackingState || order.trackingLocation) && (
                            <span className="block text-[11.5px] text-[#0F766E] font-medium mt-1">
                              {getTrackingStageMeta(order.trackingState)?.label || orderMeta.label}
                              {order.trackingLocation ? ` · ${order.trackingLocation}` : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center sm:justify-end gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-semibold ${
                            toneClasses[payMeta.tone]
                          }`}
                        >
                          {payMeta.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('kyc')}
                          className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-semibold hover:opacity-90 transition-opacity ${
                            toneClasses[kycMeta.tone]
                          }`}
                        >
                          KYC: {kycMeta.label}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenTrackModal(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-300 bg-white hover:border-[#DC3226] hover:text-[#DC3226] text-[11.5px] font-semibold text-slate-700 transition-colors"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Track Live Progress</span>
                        </button>
                      </div>
                    </div>

                    {/* Optional Compact Receipt Upload ONLY if missing or payment rejected */}
                    {(!order.paymentScreenshotDataUrl || order.paymentStatus === 'rejected') && (
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-600">
                          {order.paymentStatus === 'rejected'
                            ? 'Please upload a clearer payment confirmation screenshot.'
                            : 'Payment receipt not attached yet.'}
                        </span>
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#DC3226] hover:text-[#DC3226] text-xs font-semibold text-slate-700 transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Payment Receipt</span>
                          <input
                            type="file"
                            accept="image/*"
                            aria-label="Upload Payment Receipt"
                            onChange={(e) => handlePaymentReceiptUpload(e, order.id)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* SECTION 2: KYC STATUS */}
      {activeTab === 'kyc' && (
        <section aria-label="KYC Status" className="space-y-4">
          {kycList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-[#111827]">No KYC submitted yet</h2>
              <p className="text-xs sm:text-[13px] text-slate-500 max-w-md mx-auto">
                KYC verification (Aadhaar &amp; PAN) is completed automatically during checkout when
                you book a rental plan.
              </p>
              <button
                type="button"
                onClick={onBackToStore}
                className="mt-1 px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs sm:text-[13px] font-semibold transition-colors"
              >
                Explore Rentals
              </button>
            </div>
          ) : (
            kycList.map((kyc) => {
              const meta = getKycStatusMeta(kyc.status);
              const isEditingThis = reuploadKycId === kyc.id;
              return (
                <div
                  key={kyc.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-base font-bold text-[#111827]">
                          Identity Verification (Aadhaar &amp; PAN)
                        </h2>
                        <span
                          className={`px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${
                            toneClasses[meta.tone]
                          }`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{meta.description}</p>
                    </div>

                    {kyc.status === 'rejected' && !isEditingThis && (
                      <button
                        type="button"
                        onClick={() => handleOpenReupload(kyc)}
                        className="px-4 py-2 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold transition-colors"
                      >
                        Re-upload KYC Documents
                      </button>
                    )}
                  </div>

                  {kyc.adminRemarks && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <span className="font-semibold">Verification Note: </span>
                      {kyc.adminRemarks}
                    </div>
                  )}

                  {!isEditingThis ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-500 block text-[11px]">Aadhaar Number</span>
                        <span className="font-mono font-semibold text-[#111827] mt-1 block">
                          {maskAadhaarNumber(kyc.aadhaarNumber)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-500 block text-[11px]">PAN Number</span>
                        <span className="font-mono font-semibold text-[#111827] mt-1 block">
                          {kyc.panNumber}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-500 block text-[11px]">Verified Address</span>
                        <span className="font-medium text-slate-800 mt-1 block">
                          {kyc.fullAddress} ({kyc.pincode})
                        </span>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => handleSubmitReupload(e, kyc)}
                      className="space-y-4 pt-1"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            12-Digit Aadhaar Number *
                          </label>
                          <input
                            type="text"
                            value={aadhaarInput}
                            onChange={(e) =>
                              setAadhaarInput(e.target.value.replace(/\D/g, '').slice(0, 12))
                            }
                            maxLength={12}
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 focus:border-[#DC3226] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            10-Character PAN Number *
                          </label>
                          <input
                            type="text"
                            value={panInput}
                            onChange={(e) =>
                              setPanInput(e.target.value.toUpperCase().slice(0, 10))
                            }
                            maxLength={10}
                            className="w-full px-3 py-2 text-sm font-mono uppercase rounded-lg border border-slate-300 focus:border-[#DC3226] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 hover:border-[#DC3226] text-xs font-semibold text-slate-700">
                          <Upload className="w-4 h-4 text-[#DC3226]" />
                          <span>
                            {aadhaarPhoto ? 'Replace Aadhaar Photo' : 'Upload Aadhaar Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, 'aadhaar')}
                            className="hidden"
                          />
                        </label>

                        <label className="cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 hover:border-[#DC3226] text-xs font-semibold text-slate-700">
                          <Upload className="w-4 h-4 text-[#DC3226]" />
                          <span>{panPhoto ? 'Replace PAN Photo' : 'Upload PAN Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, 'pan')}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={() => setReuploadKycId(null)}
                          className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="px-5 py-2 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold disabled:opacity-50"
                        >
                          {isSaving ? 'Submitting...' : 'Submit Updated KYC'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </section>
      )}

      {/* SECTION 3: MY PROFILE */}
      {activeTab === 'profile' && (
        <section aria-label="My Profile" className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#111827]">My Profile</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isSignedIn
                  ? 'Your registered Rentmojo account details.'
                  : 'Create an account or sign in to save your delivery details and track orders anytime.'}
              </p>
            </div>
            {isSignedIn ? (
              <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                Signed In
              </span>
            ) : (
              <span className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
                Guest Session
              </span>
            )}
          </div>

          {isSignedIn ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-[13px]">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <User className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[11px] text-slate-500 block">Full Name</span>
                    <span className="font-semibold text-[#111827]">{displayName}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-500 block">Email Address</span>
                    <span className="font-semibold text-[#111827] break-all">{displayEmail}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[11px] text-slate-500 block">Mobile Number</span>
                    <span className="font-mono font-semibold text-[#111827]">
                      {displayPhone ? `+91 ${displayPhone}` : 'Not added'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[11px] text-slate-500 block">Default Delivery City</span>
                    <span className="font-semibold text-[#111827]">
                      {displayCity || 'Not set'}
                      {displayPincode ? ` — ${displayPincode}` : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Signed in on this device. You can safely sign out anytime.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-[#DC3226] text-white text-xs sm:text-[13px] font-semibold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Account</span>
                </button>
              </div>
            </>
          ) : (
            <div className="p-6 rounded-xl bg-[#FAFAFA] border border-slate-200 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-[#FFF5F5] text-[#DC3226] flex items-center justify-center mx-auto">
                <UserPlus className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#111827]">
                Sign in or create your Rentmojo account
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Keep your order history, KYC status, and saved delivery address accessible whenever
                you return.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenCustomerAuth}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs sm:text-[13px] font-semibold transition-colors shadow-xs"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
      <TrackOrderModal
        isOpen={isTrackModalOpen}
        onClose={() => setIsTrackModalOpen(false)}
        allOrders={allOrdersForTracking}
        customerOwnOrders={orders}
        initialOrderCode={trackPrefill.orderCode}
        initialPhone={trackPrefill.phone}
        autoLookup={trackPrefill.autoLookup}
      />
    </div>
  );
};
