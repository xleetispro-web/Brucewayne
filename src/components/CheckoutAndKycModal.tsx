import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  CreditCard,
  Edit3,
  FileCheck2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  QrCode,
  ShieldCheck,
  Truck,
  Upload,
  UserCheck,
} from 'lucide-react';
import {
  CustomerAccountRecord,
  INDIAN_STATES_AND_UTS,
  PaymentConfigData,
  RentalProduct,
  TenureMonths,
  formatGuaranteed48hDate,
} from '../data/initialData';
import {
  MOJO_SECURED_LOGO_FALLBACK,
  MOJO_SECURED_LOGO_URL,
} from '../utils/catalogHelpers';
import {
  computeCartSavingsSummary,
  getDepositOfferBreakdown,
  getTenureOfferBreakdown,
} from '../utils/productPricingHelpers';
import {
  CHECKOUT_FLOW_STEPS,
  CardLinkSubmissionMode,
  CheckoutPaymentMethod,
  CheckoutStep,
  PAYMENT_METHOD_OPTIONS,
  computeCheckoutTotals,
  generateCardPaymentLinkRef,
  generatePaymentReceiptRef,
  getCheckoutBackNavigation,
  sanitizeCheckoutPaymentNote,
  validateStep1Details,
  validateStep2Payment,
  validateStep3Kyc,
} from '../utils/checkoutHelpers';
import {
  compressImageFileToDataUrl,
  generateCardPaymentLinkSlipDataUrl,
  generateDeterministicQrMatrix,
} from '../utils/kycAndQrHelpers';
import { ProductImage } from './ProductImage';

export interface CartItemEntry {
  product: RentalProduct;
  tenure: TenureMonths;
  quantity: number;
}

export interface CheckoutSubmissionPayload {
  checkoutType: 'account' | 'guest';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  pincode: string;
  paymentMethod: CheckoutPaymentMethod;
  utrNumber: string;
  paymentScreenshotDataUrl: string;
  aadhaarNumber: string;
  panNumber: string;
  aadhaarPhotoDataUrl: string;
  panPhotoDataUrl: string;
}

interface CheckoutAndKycModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToPortal?: () => void;
  cart: CartItemEntry[];
  selectedCity: string;
  detectedState?: string;
  defaultPincode: string;
  paymentConfig: PaymentConfigData;
  currentUser: { uid: string; email: string | null; displayName: string | null } | null;
  activeCustomer?: CustomerAccountRecord | null;
  onOpenCustomerAuth: () => void;
  onSignOut?: () => void;
  onSubmitOrderAndKyc: (payload: CheckoutSubmissionPayload) => Promise<string>;
}

export const CheckoutAndKycModal: React.FC<CheckoutAndKycModalProps> = ({
  isOpen,
  onClose,
  onGoToPortal,
  cart,
  selectedCity,
  detectedState,
  defaultPincode,
  paymentConfig,
  currentUser,
  activeCustomer,
  onOpenCustomerAuth,
  onSignOut,
  onSubmitOrderAndKyc,
}) => {
  const resolveCityPart = (raw: string) =>
    raw && raw !== 'All Over India' && raw !== 'Detecting location...'
      ? raw.split(',')[0].trim()
      : '';
  const resolveStatePart = (rawCity: string, fallbackState?: string) => {
    if (fallbackState && fallbackState.trim()) return fallbackState.trim();
    if (rawCity && rawCity.includes(',')) {
      return rawCity.split(',')[1]?.trim() || '';
    }
    return '';
  };

  const [step, setStep] = useState<CheckoutStep>(1);
  const [checkoutType, setCheckoutType] = useState<'account' | 'guest'>(
    activeCustomer || currentUser ? 'account' : 'guest'
  );
  const [customerName, setCustomerName] = useState(
    activeCustomer?.fullName || currentUser?.displayName || ''
  );
  const [customerEmail, setCustomerEmail] = useState(
    activeCustomer?.email || currentUser?.email || ''
  );
  const [customerPhone, setCustomerPhone] = useState(activeCustomer?.phone || '');
  const [addressType, setAddressType] = useState<'Home' | 'Office' | 'PG / Hostel'>('Home');
  const [flatBuilding, setFlatBuilding] = useState('');
  const [areaStreet, setAreaStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState(activeCustomer?.city || resolveCityPart(selectedCity));
  const [stateName, setStateName] = useState(
    activeCustomer?.state || resolveStatePart(selectedCity, detectedState) || 'Delhi'
  );
  const [pincode, setPincode] = useState(
    activeCustomer?.pincode || (defaultPincode && defaultPincode !== '110001' ? defaultPincode : '')
  );
  const [shippingAddress, setShippingAddress] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('upi_qr');
  const [cardNetwork, setCardNetwork] = useState<string>('Visa');
  const [cardLinkMode, setCardLinkMode] = useState<CardLinkSubmissionMode>('request_link');
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentScreenshotDataUrl, setPaymentScreenshotDataUrl] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarPhotoDataUrl, setAadhaarPhotoDataUrl] = useState('');
  const [panPhotoDataUrl, setPanPhotoDataUrl] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderCode, setConfirmedOrderCode] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeCustomer?.city) {
      const nextCity = resolveCityPart(selectedCity);
      if (nextCity) setCity(nextCity);
    }
    if (!activeCustomer?.state) {
      const nextState = resolveStatePart(selectedCity, detectedState);
      if (nextState) setStateName(nextState);
    }
    if (!activeCustomer?.pincode && defaultPincode && defaultPincode !== '110001') {
      setPincode((prev) => prev || defaultPincode);
    }
  }, [selectedCity, detectedState, defaultPincode, activeCustomer]);

  useEffect(() => {
    if (isOpen) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [step, isOpen]);

  useEffect(() => {
    if (isOpen && step === 5) {
      setStep(1);
      setConfirmedOrderCode(null);
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const { monthlyRentTotal, refundableDepositTotal, payableNowTotal, totalUnits } =
    computeCheckoutTotals(cart);
  const cartSavings = computeCartSavingsSummary(cart);
  const guaranteedDateText = formatGuaranteed48hDate();
  const backNav = getCheckoutBackNavigation(step);

  const upiUri = `upi://pay?pa=${encodeURIComponent(
    paymentConfig.upiId
  )}&pn=${encodeURIComponent(paymentConfig.accountHolderName)}&am=${payableNowTotal}&cu=INR`;
  const qrMatrix = generateDeterministicQrMatrix(upiUri);

  const handleBackAction = () => {
    setErrorMsg(null);
    if (backNav.targetStep === 'close') {
      onClose();
    } else {
      setStep(backNav.targetStep);
    }
  };

  const copyText = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleStep1Next = () => {
    setErrorMsg(null);
    const cleanName = (
      customerName ||
      activeCustomer?.fullName ||
      currentUser?.displayName ||
      ''
    ).trim();
    const cleanEmail = (
      customerEmail ||
      activeCustomer?.email ||
      currentUser?.email ||
      ''
    ).trim();
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    const cleanPin = pincode.replace(/\D/g, '').slice(0, 6);
    const cleanCity = city.trim();
    const cleanFlat = flatBuilding.trim();
    const cleanArea = areaStreet.trim();
    const cleanLandmark = landmark.trim();

    const validationError = validateStep1Details({
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      flatBuilding: cleanFlat,
      areaStreet: cleanArea,
      city: cleanCity,
      stateName,
      pincode: cleanPin,
    });

    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    const formattedFullAddress = `[${addressType}] ${cleanFlat}, ${cleanArea}${
      cleanLandmark ? `, Landmark: ${cleanLandmark}` : ''
    }, ${cleanCity}, ${stateName} - ${cleanPin}`;

    setCustomerName(cleanName);
    setCustomerEmail(cleanEmail);
    setCustomerPhone(cleanPhone);
    setCity(cleanCity);
    setPincode(cleanPin);
    setShippingAddress(formattedFullAddress);
    setStep(2);
  };

  const handleStep2SummaryNext = () => {
    setErrorMsg(null);
    setStep(3);
  };

  const handleStep3PaymentNext = () => {
    setErrorMsg(null);
    const validationError = validateStep2Payment(
      utrNumber,
      paymentScreenshotDataUrl,
      paymentMethod,
      cardLinkMode
    );
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (paymentMethod === 'card_payment_link' && cardLinkMode === 'request_link') {
      const refCode =
        utrNumber.trim().startsWith('CARDLINK-') && utrNumber.trim().length >= 8
          ? utrNumber.trim()
          : generateCardPaymentLinkRef(cardNetwork);
      setUtrNumber(refCode);
      setPaymentScreenshotDataUrl(
        generateCardPaymentLinkSlipDataUrl(
          customerName.trim() || 'Rentmojo Customer',
          payableNowTotal,
          refCode,
          cardNetwork
        )
      );
    } else if (utrNumber.trim().length < 4) {
      setUtrNumber(generatePaymentReceiptRef(paymentMethod));
    }
    setStep(4);
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'aadhaar' | 'pan' | 'payment'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setErrorMsg(null);
      const dataUrl = await compressImageFileToDataUrl(file);
      if (target === 'aadhaar') {
        setAadhaarPhotoDataUrl(dataUrl);
      } else if (target === 'pan') {
        setPanPhotoDataUrl(dataUrl);
      } else {
        setPaymentScreenshotDataUrl(dataUrl);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process image file.');
    }
  };

  const handleFinalSubmit = async () => {
    setErrorMsg(null);
    const cleanAadhaar = aadhaarNumber.replace(/\D/g, '');
    const cleanPan = panNumber.trim().toUpperCase();

    const validationError = validateStep3Kyc(
      cleanAadhaar,
      cleanPan,
      aadhaarPhotoDataUrl,
      panPhotoDataUrl
    );
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const code = await onSubmitOrderAndKyc({
        checkoutType,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: `${city.trim()}, ${stateName}`,
        pincode: pincode.replace(/\D/g, ''),
        paymentMethod,
        utrNumber: utrNumber.trim(),
        paymentScreenshotDataUrl,
        aadhaarNumber: cleanAadhaar,
        panNumber: cleanPan,
        aadhaarPhotoDataUrl,
        panPhotoDataUrl,
      });
      setConfirmedOrderCode(code);
      setStep(5);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not complete order submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm text-[#1F2937] placeholder-slate-400 bg-white rounded-xl border border-slate-200 hover:border-slate-300 focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/10 focus:outline-none transition-all';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rentmojo Express Checkout"
      className="fixed inset-0 z-[70] bg-[#F6F7F9] flex flex-col overflow-hidden"
    >
      {/* FULL-WIDTH STICKY RENTOMOJO CHECKOUT TOP BAR */}
      <header
        data-testid="checkout-header"
        className="sticky top-0 z-20 bg-white border-b border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] shrink-0"
      >
        {/* Top Row: Back Button + Brand | Inline Stepper (xl+) | 100% Secure Trust Note */}
        <div className="px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 lg:gap-6">
            {/* Left Zone: Back Button + Brand Lockup (never shrinks or clips) */}
            <div
              data-testid="checkout-header-left"
              className="flex items-center gap-3 sm:gap-3.5 shrink-0"
            >
              <button
                type="button"
                onClick={handleBackAction}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-[13px] font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600 shrink-0" />
                <span>{backNav.label}</span>
              </button>

              <div
                data-testid="checkout-brand"
                className="hidden sm:flex items-center gap-2 pl-3.5 border-l border-slate-200 whitespace-nowrap shrink-0"
              >
                <div className="w-7 h-7 rounded-lg bg-[#DC3226] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 32 32" className="w-4 h-4 text-white" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M5 23V9.5h3.8v2.2c1-1.6 2.5-2.5 4.4-2.5 2 0 3.4.9 4.2 2.6 1.1-1.7 2.7-2.6 4.7-2.6 3.1 0 4.9 2.1 4.9 5.5V23h-3.9v-7.5c0-1.9-.9-3-2.5-3-1.6 0-2.6 1.1-2.6 3V23h-3.9v-7.5c0-1.9-.9-3-2.5-3-1.6 0-2.7 1.1-2.7 3V23H5z"
                    />
                  </svg>
                </div>
                <span className="text-[19px] font-bold tracking-[-0.03em] text-[#DC3226] lowercase leading-none">
                  rentmojo
                </span>
              </div>
            </div>

            {/* Center Zone (Desktop xl+ >=1280px): Spacious 4-Step Progress Stepper */}
            {step < 5 && (
              <nav
                aria-label="Checkout progress"
                data-testid="checkout-stepper-desktop"
                className="hidden xl:flex items-center justify-center gap-2.5 shrink-0"
              >
                {CHECKOUT_FLOW_STEPS.map((item, idx) => {
                  const isActive = step === item.num;
                  const isDone = step > item.num;
                  return (
                    <React.Fragment key={item.num}>
                      <button
                        type="button"
                        disabled={!isDone}
                        aria-current={isActive ? 'step' : undefined}
                        onClick={() => {
                          if (isDone) {
                            setErrorMsg(null);
                            setStep(item.num);
                          }
                        }}
                        className={`flex items-center gap-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'text-[#111827]'
                            : isDone
                            ? 'text-[#0F766E] hover:text-[#DC3226] cursor-pointer'
                            : 'text-slate-400 cursor-default'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums transition-all shrink-0 ${
                            isActive
                              ? 'bg-[#DC3226] text-white ring-4 ring-[#DC3226]/12'
                              : isDone
                              ? 'bg-[#E6F7F5] text-[#0F766E] border border-[#99F6E4]'
                              : 'bg-slate-100 text-slate-400 border border-slate-200/80'
                          }`}
                        >
                          {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : item.num}
                        </span>
                        <span>{item.label}</span>
                      </button>
                      {idx < CHECKOUT_FLOW_STEPS.length - 1 && (
                        <div
                          aria-hidden="true"
                          className={`w-8 h-[2px] rounded-full transition-colors shrink-0 ${
                            step > item.num ? 'bg-[#1DB2A6]' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
            )}

            {/* Right Zone: Quiet 100% Secure Trust Note */}
            <div
              data-testid="checkout-header-right"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
              <span className="hidden sm:inline">100% Secure Checkout</span>
              <span className="sm:hidden">Secure</span>
            </div>
          </div>
        </div>

        {/* Dedicated Connected 4-Step Progress Bar for Tablet & Mobile (<1280px) */}
        {step < 5 && (
          <nav
            aria-label="Checkout progress"
            data-testid="checkout-stepper-compact"
            className="xl:hidden border-t border-slate-100 bg-[#FAFBFD] px-4 sm:px-6 py-2.5"
          >
            <div className="max-w-2xl mx-auto flex items-center justify-between">
              {CHECKOUT_FLOW_STEPS.map((item, idx) => {
                const isActive = step === item.num;
                const isDone = step > item.num;
                return (
                  <React.Fragment key={item.num}>
                    <button
                      type="button"
                      disabled={!isDone}
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => {
                        if (isDone) {
                          setErrorMsg(null);
                          setStep(item.num);
                        }
                      }}
                      className={`flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-[#111827]'
                          : isDone
                          ? 'text-[#0F766E] hover:text-[#DC3226] cursor-pointer'
                          : 'text-slate-400 cursor-default'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-bold tabular-nums transition-all shrink-0 ${
                          isActive
                            ? 'bg-[#DC3226] text-white ring-3 sm:ring-4 ring-[#DC3226]/12'
                            : isDone
                            ? 'bg-[#E6F7F5] text-[#0F766E] border border-[#99F6E4]'
                            : 'bg-white text-slate-400 border border-slate-200'
                        }`}
                      >
                        {isDone ? <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" /> : item.num}
                      </span>
                      <span className="hidden sm:inline">{item.label}</span>
                      <span className="sm:hidden">{item.shortLabel}</span>
                    </button>
                    {idx < CHECKOUT_FLOW_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`flex-1 h-[2px] min-w-[10px] mx-1.5 sm:mx-3 rounded-full transition-colors ${
                          step > item.num ? 'bg-[#1DB2A6]' : 'bg-slate-200/90'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* FULL-PAGE SCROLLABLE BODY (Each step renders on its own dedicated page) */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        <div
          className={`${
            step === 3 ? 'max-w-5xl' : 'max-w-3xl'
          } mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8`}
        >
          {step === 5 ? (
            /* STEP 5: FULL-PAGE ORDER CONFIRMATION */
            <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-10 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                  Booking Received · Order {confirmedOrderCode}
                </div>
                <h1 className="text-2xl sm:text-[28px] font-bold text-[#111827] tracking-tight">
                  Thank you, {customerName}! Your rental is confirmed.
                </h1>
                <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                  We have received your payment confirmation and KYC documents. Our dispatch team
                  will verify and confirm your 48-hour delivery slot shortly.
                </p>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-5 text-left space-y-3 text-xs sm:text-[13px]">
                <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-slate-200/70">
                  <span className="text-slate-500">Order Reference</span>
                  <span className="font-mono font-semibold text-[#111827]">
                    {confirmedOrderCode}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-slate-200/70">
                  <span className="text-slate-500">Guaranteed Delivery By</span>
                  <span className="font-semibold text-[#0F766E]">{guaranteedDateText}</span>
                </div>
                <div className="flex items-start justify-between gap-4 pb-2.5 border-b border-slate-200/70">
                  <span className="text-slate-500 shrink-0">Delivery Location</span>
                  <span className="font-medium text-[#111827] text-right">
                    {city}, {stateName} — <span className="font-mono">{pincode}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-slate-200/70">
                  <span className="text-slate-500">Amount Paid Today</span>
                  <span className="font-semibold tabular-nums text-[#111827]">
                    ₹{payableNowTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-500">KYC Verification Status</span>
                  <span className="font-semibold text-amber-700">
                    Submitted · Verification in Progress
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Continue Shopping</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onGoToPortal) onGoToPortal();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] transition-colors shadow-xs"
                >
                  <span>View My Orders &amp; KYC Status</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Clean Post-Order Sign In / Sign Out Option */}
              <div className="pt-4 mt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                {activeCustomer || currentUser ? (
                  <>
                    <span>
                      Signed in as{' '}
                      <strong className="text-[#111827]">
                        {activeCustomer?.fullName || currentUser?.email}
                      </strong>
                    </span>
                    {onSignOut && (
                      <button
                        type="button"
                        onClick={() => {
                          onSignOut();
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span>Save this order to your profile for easy tracking anytime.</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomerAuth();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-[#DC3226] text-white font-semibold transition-colors"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In / Create Account</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* STEPS 1–4: DEDICATED SINGLE-PAGE-PER-STEP CHECKOUT FLOW */
            <div className="space-y-5">
              {errorMsg && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-[13px] font-medium text-red-700 leading-relaxed"
                  >
                    {errorMsg}
                  </div>
                )}

                {/* STEP 1: DELIVERY & CONTACT DETAILS */}
                {step === 1 && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                    {/* Card Header */}
                    <div className="px-5 sm:px-7 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <h1 className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">
                          Where should we deliver your rental?
                        </h1>
                        <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
                          Enter your contact and doorstep address for free 48-hour delivery &amp;
                          setup.
                        </p>
                      </div>

                      {/* Clean Guest / Account Switch */}
                      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
                        <button
                          type="button"
                          onClick={() => setCheckoutType('guest')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                            checkoutType === 'guest'
                              ? 'bg-white text-[#111827] shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Guest Checkout</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCheckoutType('account')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                            checkoutType === 'account'
                              ? 'bg-white text-[#111827] shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Account</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-5 sm:p-7 space-y-6">
                      {checkoutType === 'account' && !activeCustomer && !currentUser && (
                        <div className="p-4 rounded-xl bg-[#FFF8F7] border border-[#FADCD9] flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs sm:text-[13px] text-slate-700">
                            Sign in or create a Rentmojo account to save your delivery details &amp;
                            track orders easily.
                          </span>
                          <button
                            type="button"
                            onClick={onOpenCustomerAuth}
                            className="px-4 py-2 text-xs font-semibold bg-[#DC3226] text-white rounded-lg hover:bg-[#B82218] transition-colors whitespace-nowrap shrink-0"
                          >
                            Login / Sign Up
                          </button>
                        </div>
                      )}

                      {/* Calm 48-Hour Delivery Promise Strip */}
                      <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] flex items-start gap-3">
                        <Truck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                        <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                          <span className="font-semibold text-[#111827]">
                            Free 48-Hour Doorstep Delivery &amp; Installation:
                          </span>{' '}
                          {pincode.length === 6 ? (
                            <>
                              Your order to pincode{' '}
                              <span className="font-mono font-semibold text-[#111827]">
                                {pincode}
                              </span>{' '}
                              ({stateName}) arrives by{' '}
                              <span className="font-semibold text-[#0F766E]">
                                {guaranteedDateText}
                              </span>
                              .
                            </>
                          ) : (
                            <>
                              Available across all Indian pincodes — guaranteed delivery by{' '}
                              <span className="font-semibold text-[#0F766E]">
                                {guaranteedDateText}
                              </span>
                              .
                            </>
                          )}
                        </div>
                      </div>

                      {/* Section 1: Contact Details */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className="text-sm font-semibold text-[#111827]">
                            Contact Information
                          </h2>
                          <span className="text-xs text-slate-400">Used for invoice &amp; delivery updates</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label
                              htmlFor="checkout-full-name"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Full Name (as per ID) *
                            </label>
                            <input
                              id="checkout-full-name"
                              type="text"
                              name="fullName"
                              autoComplete="name"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="e.g. Aarav Sharma"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-email"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Email Address *
                            </label>
                            <input
                              id="checkout-email"
                              type="email"
                              name="email"
                              autoComplete="email"
                              value={customerEmail}
                              onChange={(e) => setCustomerEmail(e.target.value)}
                              placeholder="name@example.com"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-phone"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Mobile Number *
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 select-none">
                                +91
                              </span>
                              <input
                                id="checkout-phone"
                                type="tel"
                                name="phone"
                                autoComplete="tel"
                                value={customerPhone}
                                onChange={(e) =>
                                  setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                                }
                                placeholder="10-digit number"
                                maxLength={10}
                                className={`${inputClass} pl-11 font-mono`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Delivery Address */}
                      <div className="space-y-4 pt-2 border-t border-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                          <h2 className="text-sm font-semibold text-[#111827] flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#DC3226]" />
                            <span>Doorstep Delivery Address</span>
                          </h2>
                          <div className="flex items-center gap-1.5">
                            {(['Home', 'Office', 'PG / Hostel'] as const).map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setAddressType(t)}
                                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                  addressType === t
                                    ? 'bg-[#111827] text-white border-[#111827]'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="checkout-flat"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Flat / House No. / Building Name *
                            </label>
                            <input
                              id="checkout-flat"
                              type="text"
                              name="addressLine1"
                              autoComplete="address-line1"
                              value={flatBuilding}
                              onChange={(e) => setFlatBuilding(e.target.value)}
                              placeholder="e.g. Flat 402, Tower B, Prestige Residency"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-area"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Street / Road / Area / Locality *
                            </label>
                            <input
                              id="checkout-area"
                              type="text"
                              name="addressLine2"
                              autoComplete="address-line2"
                              value={areaStreet}
                              onChange={(e) => setAreaStreet(e.target.value)}
                              placeholder="e.g. Baner High Street, Near Balewadi"
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <label
                              htmlFor="checkout-landmark"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Landmark (Optional)
                            </label>
                            <input
                              id="checkout-landmark"
                              type="text"
                              name="landmark"
                              value={landmark}
                              onChange={(e) => setLandmark(e.target.value)}
                              placeholder="Near Metro / Mall"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-city"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              City / District *
                            </label>
                            <input
                              id="checkout-city"
                              type="text"
                              name="city"
                              autoComplete="address-level2"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              placeholder="e.g. Pune"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-state"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              State / UT *
                            </label>
                            <select
                              id="checkout-state"
                              name="state"
                              autoComplete="address-level1"
                              value={stateName}
                              onChange={(e) => setStateName(e.target.value)}
                              className={inputClass}
                            >
                              {INDIAN_STATES_AND_UTS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-pincode"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              6-Digit Pincode *
                            </label>
                            <input
                              id="checkout-pincode"
                              type="text"
                              name="pincode"
                              autoComplete="postal-code"
                              value={pincode}
                              onChange={(e) =>
                                setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                              }
                              placeholder="411005"
                              maxLength={6}
                              className={`${inputClass} font-mono`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Step 1 Action Bar with Explicit Back & Primary Continue */}
                      <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back to Store</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleStep1Next}
                          className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] transition-colors shadow-xs"
                        >
                          <span>Continue</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: DEDICATED ORDER SUMMARY PAGE */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                      <div className="px-5 sm:px-7 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h1 className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">
                            Order Summary ({totalUnits} {totalUnits === 1 ? 'Item' : 'Items'})
                          </h1>
                          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
                            Review your delivery address, rental items, and payable breakdown before
                            payment.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs font-semibold text-[#0F766E]">
                          <Truck className="w-3.5 h-3.5" />
                          <span>48h Delivery</span>
                        </span>
                      </div>

                      <div className="p-5 sm:p-7 space-y-6">
                        {/* Confirmed Delivery Address Review Card */}
                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1 text-xs sm:text-[13px] min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                              <MapPin className="w-4 h-4 text-[#DC3226] shrink-0" />
                              <span>Delivering to {customerName}</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{shippingAddress}</p>
                            <div className="text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                              <span className="font-mono">+91 {customerPhone}</span>
                              <span>·</span>
                              <span className="truncate">{customerEmail}</span>
                            </div>
                            <div className="text-[#0F766E] font-medium pt-1">
                              Guaranteed 48h Delivery by {guaranteedDateText}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setErrorMsg(null);
                              setStep(1);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#DC3226] bg-white border border-slate-200 hover:border-[#DC3226]/40 rounded-lg transition-colors self-start shrink-0"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Address</span>
                          </button>
                        </div>

                        {/* Itemized Rental Products */}
                        <div className="space-y-3">
                          <h2 className="text-sm font-semibold text-[#111827]">Rental Items</h2>
                          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden">
                            {cart.map((item) => {
                              const rentOffer = getTenureOfferBreakdown(item.product, item.tenure);
                              const depositOffer = getDepositOfferBreakdown(item.product);
                              const itemMonthly = rentOffer.rent * item.quantity;
                              const itemOriginalMonthly = rentOffer.originalRent * item.quantity;
                              const itemDeposit = depositOffer.deposit * item.quantity;
                              const itemOriginalDeposit = depositOffer.originalDeposit * item.quantity;
                              return (
                                <div
                                  key={`${item.product.id}-${item.tenure}`}
                                  className="p-4 bg-white flex items-start gap-3.5"
                                >
                                  <div className="w-16 h-16 rounded-xl bg-[#FAFAFA] border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0">
                                    <ProductImage
                                      src={item.product.imageUrl}
                                      alt={item.product.name}
                                      brand={item.product.brand}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold text-[#111827] leading-snug">
                                      {item.product.name}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5">
                                      {item.tenure} Months Plan · Qty {item.quantity}
                                    </div>
                                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                      <span className="inline-flex items-baseline gap-1.5">
                                        <span className="font-bold tabular-nums text-[#111827]">
                                          ₹{itemMonthly.toLocaleString('en-IN')}
                                          <span className="font-normal text-slate-400">/mo</span>
                                        </span>
                                        {rentOffer.hasOffer && (
                                          <>
                                            <span className="line-through text-slate-400 tabular-nums">
                                              ₹{itemOriginalMonthly.toLocaleString('en-IN')}
                                            </span>
                                            <span className="text-[10.5px] font-bold text-[#DC3226]">
                                              {rentOffer.discountPercent}% OFF
                                            </span>
                                          </>
                                        )}
                                      </span>
                                      {depositOffer.isNoDeposit ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#047857] tabular-nums">
                                          <span>No Deposit ₹0</span>
                                          {depositOffer.hasDepositDiscount && (
                                            <span className="line-through text-slate-400 font-normal">
                                              ₹{itemOriginalDeposit.toLocaleString('en-IN')}
                                            </span>
                                          )}
                                        </span>
                                      ) : (
                                        <span className="text-slate-500 tabular-nums">
                                          Deposit: ₹{itemDeposit.toLocaleString('en-IN')} (Refundable)
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Clean Price Breakdown */}
                        <div className="p-4 sm:p-5 rounded-xl bg-[#FAFAFA] border border-slate-200/80 space-y-2.5 text-xs sm:text-[13px]">
                          <div className="flex items-center justify-between text-slate-600 gap-2">
                            <span>1st Month Rent</span>
                            <span className="inline-flex items-center gap-2 font-semibold tabular-nums text-[#1F2937]">
                              {cartSavings.monthlySavingsTotal > 0 && (
                                <span className="text-xs font-normal line-through text-slate-400">
                                  ₹{cartSavings.originalMonthlyRentTotal.toLocaleString('en-IN')}
                                </span>
                              )}
                              <span>₹{monthlyRentTotal.toLocaleString('en-IN')}</span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600 gap-2">
                            <span className="flex items-center gap-1.5 flex-wrap">
                              <span>
                                {refundableDepositTotal === 0
                                  ? 'No Deposit Discount'
                                  : 'Refundable Security Deposit'}
                              </span>
                              {refundableDepositTotal === 0 && cartSavings.depositSavingsTotal > 0 && (
                                <span className="text-[10.5px] font-bold text-[#047857] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                  100% OFF
                                </span>
                              )}
                            </span>
                            <span className="inline-flex items-center gap-2 font-semibold tabular-nums">
                              {cartSavings.depositSavingsTotal > 0 && (
                                <span className="text-xs font-normal line-through text-slate-400">
                                  ₹{cartSavings.originalDepositTotal.toLocaleString('en-IN')}
                                </span>
                              )}
                              <span
                                className={
                                  refundableDepositTotal === 0
                                    ? 'text-[#047857] font-bold'
                                    : 'text-[#1F2937]'
                                }
                              >
                                ₹{refundableDepositTotal.toLocaleString('en-IN')}
                              </span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Delivery &amp; Installation</span>
                            <span className="font-semibold text-[#0F766E]">FREE</span>
                          </div>
                          {(cartSavings.monthlySavingsTotal > 0 ||
                            cartSavings.depositSavingsTotal > 0) && (
                            <div className="px-3 py-2 rounded-lg bg-emerald-50/90 border border-emerald-200/80 flex items-center justify-between text-xs text-[#065F46]">
                              <span className="font-semibold">Total Special Offer Savings</span>
                              <span className="font-bold tabular-nums">
                                Save ₹
                                {(
                                  cartSavings.monthlySavingsTotal + cartSavings.depositSavingsTotal
                                ).toLocaleString('en-IN')}{' '}
                                today
                              </span>
                            </div>
                          )}
                          <div className="pt-3 border-t border-dashed border-slate-300 flex items-baseline justify-between">
                            <div>
                              <span className="text-sm font-semibold text-[#111827] block">
                                Total Payable Today
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {refundableDepositTotal === 0
                                  ? 'Zero security deposit applied — pay 1st month rent only'
                                  : 'Deposit is 100% refundable on return'}
                              </span>
                            </div>
                            <span className="text-xl font-bold tabular-nums text-[#111827] tracking-[-0.02em]">
                              ₹{payableNowTotal.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        {/* Mojo Secured Assurance Strip */}
                        <div className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={MOJO_SECURED_LOGO_URL}
                              alt="Mojo Secured"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                if (!e.currentTarget.src.endsWith(MOJO_SECURED_LOGO_FALLBACK)) {
                                  e.currentTarget.src = MOJO_SECURED_LOGO_FALLBACK;
                                }
                              }}
                              className="w-9 h-9 object-contain shrink-0"
                            />
                            <div>
                              <div className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                                Mojo Secured Included Free
                              </div>
                              <div className="text-[11.5px] text-slate-500">
                                Quality-checked, sanitized &amp; damage-protected
                              </div>
                            </div>
                          </div>
                          <div className="pt-2.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB2A6] shrink-0" />
                              <span>Free cancellation before delivery with full refund</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB2A6] shrink-0" />
                              <span>Reject at doorstep if anything doesn&apos;t match</span>
                            </div>
                          </div>
                        </div>

                        {/* Step 2 Action Bar */}
                        <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setErrorMsg(null);
                              setStep(1);
                            }}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Address</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleStep2SummaryNext}
                            className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] transition-colors shadow-xs"
                          >
                            <span>Continue to Payment</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: 3-OPTION RENTMOJO FINTECH PAYMENT GATEWAY (UPI QR, BANK TRANSFER, SAFE CARD LINK) */}
                {step === 3 && (
                  <div className="bg-white rounded-2xl border border-[#D8E4DF] shadow-[0_18px_48px_-22px_rgba(8,36,32,0.18)] overflow-hidden">
                    {/* Deep Pine Fintech Merchant Top Bar */}
                    <div className="px-6 sm:px-8 py-5 bg-[#082420] text-white border-b border-[#0E3A33] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2ED486]">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>Rentmojo Secure Pay</span>
                        </div>
                        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                          Choose Your Payment Method
                        </h1>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A7C4BC]">
                          <span>
                            {totalUnits} {totalUnits === 1 ? 'Item' : 'Items'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>48h Express Delivery</span>
                          <span aria-hidden="true">·</span>
                          <span>256-bit SSL Encrypted</span>
                        </div>
                      </div>

                      <div className="px-4 py-3 rounded-xl bg-[#0D312C] border border-[#194A42] sm:text-right shrink-0">
                        <div className="text-[11px] font-medium text-[#9BBDB3]">
                          Total Payable Today
                        </div>
                        <div className="text-2xl font-bold tabular-nums text-white tracking-tight mt-0.5">
                          ₹{payableNowTotal.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-[#9BBDB3] tabular-nums mt-0.5">
                          Rent ₹{monthlyRentTotal.toLocaleString('en-IN')} ·{' '}
                          {refundableDepositTotal === 0
                            ? 'No Deposit ₹0'
                            : `Deposit ₹${refundableDepositTotal.toLocaleString('en-IN')}`}
                        </div>
                      </div>
                    </div>

                    {/* Seamless Split-Rail Fintech Checkout Body */}
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      {/* Left Rail: 3 Payment Options */}
                      <aside
                        className="lg:col-span-4 bg-[#F5F9F7] border-b lg:border-b-0 lg:border-r border-[#E1EAE6] flex flex-col justify-between"
                        aria-label="Payment Methods Rail"
                      >
                        <div>
                          <div className="px-5 pt-5 pb-3 text-xs font-semibold text-[#4E6760]">
                            Payment Options
                          </div>
                          <div
                            className="divide-y divide-[#E4ECE8] border-y border-[#E4ECE8]"
                            role="tablist"
                            aria-label="Payment Methods"
                          >
                            {PAYMENT_METHOD_OPTIONS.map((option, idx) => {
                              const isActive = paymentMethod === option.id;
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={isActive}
                                  onClick={() => {
                                    setErrorMsg(null);
                                    setPaymentMethod(option.id);
                                    if (
                                      option.id !== 'card_payment_link' &&
                                      utrNumber.startsWith('CARDLINK-')
                                    ) {
                                      setUtrNumber('');
                                      setPaymentScreenshotDataUrl('');
                                    }
                                  }}
                                  className={`w-full text-left px-5 py-4 transition-colors flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00A859] ${
                                    isActive
                                      ? 'bg-white text-[#082420]'
                                      : 'bg-transparent text-[#334155] hover:bg-white/60'
                                  }`}
                                >
                                  <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                      isActive
                                        ? 'bg-[#00A859] text-white'
                                        : 'bg-[#E6EFEA] text-[#35524A]'
                                    }`}
                                  >
                                    {option.id === 'upi_qr' && <QrCode className="w-4 h-4" />}
                                    {option.id === 'bank_transfer' && (
                                      <Building2 className="w-4 h-4" />
                                    )}
                                    {option.id === 'card_payment_link' && (
                                      <CreditCard className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-[13.5px] font-bold text-[#082420] leading-snug">
                                      {idx + 1}. {option.title}
                                    </div>
                                    <div className="text-[11.5px] text-[#5B7069] mt-0.5 leading-snug">
                                      {option.subtitle}
                                    </div>
                                    <div
                                      className={`text-[11px] font-semibold mt-1 ${
                                        isActive ? 'text-[#008F4C]' : 'text-[#64748B]'
                                      }`}
                                    >
                                      {option.badge}
                                    </div>
                                  </div>
                                  <ChevronRight
                                    className={`w-4 h-4 shrink-0 transition-transform ${
                                      isActive
                                        ? 'text-[#00A859] translate-x-0.5'
                                        : 'text-slate-300'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="px-5 py-4 text-[11.5px] text-[#536862] leading-relaxed">
                          <div className="font-semibold text-[#082420] mb-0.5">
                            100% Protected Checkout
                          </div>
                          Every order is verified by Rentmojo before dispatch. Your refundable
                          deposit is returned 100% on item pickup.
                        </div>
                      </aside>

                      {/* Right Workspace: Selected Payment Option & Confirmation */}
                      <div className="lg:col-span-8 bg-white p-6 sm:p-8 space-y-6">
                        {/* OPTION 1: SCAN & PAY UPI QR */}
                        {paymentMethod === 'upi_qr' && (
                          <div className="space-y-5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E6EEEA]">
                              <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#082420]">
                                  Scan &amp; Pay via UPI QR
                                </h2>
                                <p className="text-xs text-[#5B7069] mt-0.5">
                                  Google Pay · PhonePe · Paytm · BHIM · Zero convenience fee
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-[#008F4C]">
                                Instant confirmation
                              </span>
                            </div>

                            <div className="p-5 rounded-xl bg-[#F7FBF9] border border-[#DFEAE5] flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                              <div className="shrink-0 flex flex-col items-center">
                                <div className="p-3 bg-white rounded-xl border border-[#D4E3DC]">
                                  {paymentConfig.qrImageUrl ? (
                                    <img
                                      src={paymentConfig.qrImageUrl}
                                      alt="Rentmojo UPI Payment QR Code"
                                      referrerPolicy="no-referrer"
                                      className="w-40 h-40 object-contain block"
                                    />
                                  ) : (
                                    <svg
                                      viewBox="0 0 21 21"
                                      className="w-40 h-40 block"
                                      shapeRendering="crispEdges"
                                      aria-label="Rentmojo UPI QR Code"
                                    >
                                      {qrMatrix.map((row, rIdx) =>
                                        row.map((cell, cIdx) =>
                                          cell ? (
                                            <rect
                                              key={`${rIdx}-${cIdx}`}
                                              x={cIdx}
                                              y={rIdx}
                                              width={1}
                                              height={1}
                                              fill="#082420"
                                            />
                                          ) : null
                                        )
                                      )}
                                    </svg>
                                  )}
                                </div>
                                <span className="text-[11px] font-medium text-[#526962] mt-2">
                                  Scan with any UPI app
                                </span>
                              </div>

                              <div className="flex-1 min-w-0 w-full space-y-4">
                                <div>
                                  <div className="text-xs font-medium text-[#526962]">
                                    Official Merchant UPI ID
                                  </div>
                                  <div className="mt-1.5 flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-[#D4E3DC]">
                                    <span className="font-mono text-xs sm:text-sm font-semibold text-[#082420] break-all">
                                      {paymentConfig.upiId}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => copyText('upi', paymentConfig.upiId)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E9F9F0] hover:bg-[#D4F3E2] text-xs font-semibold text-[#007A40] transition-colors shrink-0"
                                    >
                                      {copiedField === 'upi' ? (
                                        <>
                                          <Check className="w-3.5 h-3.5 text-[#008F4C]" />
                                          <span>Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3.5 h-3.5" />
                                          <span>Copy</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between py-2.5 border-y border-[#E2ECE7] text-xs">
                                  <span className="text-[#526962]">Exact Payable Amount</span>
                                  <span className="font-bold tabular-nums text-[#082420] text-sm">
                                    ₹{payableNowTotal.toLocaleString('en-IN')}
                                  </span>
                                </div>

                                <p className="text-xs text-[#536862] leading-relaxed">
                                  {sanitizeCheckoutPaymentNote(paymentConfig.paymentNote)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* OPTION 2: BANK TRANSFER (IMPS / NEFT / RTGS) */}
                        {paymentMethod === 'bank_transfer' && (
                          <div className="space-y-5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E6EEEA]">
                              <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#082420]">
                                  Direct Bank Transfer
                                </h2>
                                <p className="text-xs text-[#5B7069] mt-0.5">
                                  IMPS · NEFT · RTGS · Transfer ₹
                                  {payableNowTotal.toLocaleString('en-IN')} to the verified account
                                  below
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-[#008F4C]">
                                Zero fee
                              </span>
                            </div>

                            <div className="divide-y divide-[#E7EFEC] border-y border-[#E1EAE6] text-xs sm:text-[13.5px]">
                              {[
                                { label: 'Bank Name', val: paymentConfig.bankName, key: 'bank' },
                                {
                                  label: 'Account Holder',
                                  val: paymentConfig.accountHolderName,
                                  key: 'holder',
                                },
                                {
                                  label: 'Account Number',
                                  val: paymentConfig.accountNumber,
                                  key: 'acc',
                                  mono: true,
                                },
                                {
                                  label: 'IFSC Code',
                                  val: paymentConfig.ifscCode,
                                  key: 'ifsc',
                                  mono: true,
                                },
                                { label: 'Branch', val: paymentConfig.branchName, key: 'branch' },
                              ].map((row) => (
                                <div
                                  key={row.key}
                                  className="flex items-center justify-between gap-4 py-3"
                                >
                                  <span className="text-[#5B7069] shrink-0">{row.label}</span>
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={`font-semibold text-[#082420] truncate ${
                                        row.mono ? 'font-mono' : ''
                                      }`}
                                    >
                                      {row.val}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => copyText(row.key, row.val)}
                                      aria-label={`Copy ${row.label}`}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[#008F4C] hover:bg-[#E9F9F0] transition-colors shrink-0 text-xs font-medium"
                                    >
                                      {copiedField === row.key ? (
                                        <>
                                          <Check className="w-3.5 h-3.5" />
                                          <span className="hidden sm:inline">Copied</span>
                                        </>
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <p className="text-xs text-[#536862] leading-relaxed">
                              {sanitizeCheckoutPaymentNote(paymentConfig.paymentNote)}
                            </p>
                          </div>
                        )}

                        {/* OPTION 3: CREDIT / DEBIT CARD (PCI-SAFE HOSTED LINK — NO RAW CARD/CVV INPUTS) */}
                        {paymentMethod === 'card_payment_link' && (
                          <div className="space-y-5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E6EEEA]">
                              <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#082420]">
                                  Credit &amp; Debit Cards
                                </h2>
                                <p className="text-xs text-[#5B7069] mt-0.5">
                                  PCI-DSS protected hosted payment link · Card numbers &amp; CVV are
                                  never collected on this page
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-[#008F4C]">
                                PCI-DSS Safe
                              </span>
                            </div>

                            {/* Card Network Preference */}
                            <div className="space-y-2">
                              <div className="text-xs font-semibold text-[#35524A]">
                                Preferred Card Network
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {['Visa', 'Mastercard', 'RuPay', 'Credit / Debit EMI'].map(
                                  (network) => (
                                    <button
                                      key={network}
                                      type="button"
                                      onClick={() => setCardNetwork(network)}
                                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                                        cardNetwork === network
                                          ? 'bg-[#082420] text-white border-[#082420]'
                                          : 'bg-white text-[#334155] border-[#D8E4DF] hover:border-[#00A859]/60'
                                      }`}
                                    >
                                      {network}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Mode Switch: Request Hosted Link vs Already Paid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setErrorMsg(null);
                                  setCardLinkMode('request_link');
                                }}
                                className={`p-4 rounded-xl border text-left transition-all ${
                                  cardLinkMode === 'request_link'
                                    ? 'bg-[#F2FCF7] border-[#00A859] ring-1 ring-[#00A859]/20'
                                    : 'bg-white border-[#DCE6E2] hover:border-[#9CC8B6]'
                                }`}
                              >
                                <div className="text-xs sm:text-[13px] font-bold text-[#082420]">
                                  Request Official Card Payment Link
                                </div>
                                <p className="text-xs text-[#536862] mt-1 leading-relaxed">
                                  Submit your order now and receive an official hosted card payment
                                  link to complete settlement securely.
                                </p>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setErrorMsg(null);
                                  setCardLinkMode('already_paid');
                                  if (utrNumber.startsWith('CARDLINK-')) {
                                    setUtrNumber('');
                                    setPaymentScreenshotDataUrl('');
                                  }
                                }}
                                className={`p-4 rounded-xl border text-left transition-all ${
                                  cardLinkMode === 'already_paid'
                                    ? 'bg-[#F2FCF7] border-[#00A859] ring-1 ring-[#00A859]/20'
                                    : 'bg-white border-[#DCE6E2] hover:border-[#9CC8B6]'
                                }`}
                              >
                                <div className="text-xs sm:text-[13px] font-bold text-[#082420]">
                                  Already Paid via Card Link?
                                </div>
                                <p className="text-xs text-[#536862] mt-1 leading-relaxed">
                                  Upload your card payment receipt screenshot below to confirm your
                                  transaction.
                                </p>
                              </button>
                            </div>

                            {cardLinkMode === 'request_link' && (
                              <div className="p-4 rounded-xl bg-[#F5FBF8] border border-[#D4EDE1] text-xs text-[#12382E] space-y-1">
                                <div className="font-semibold flex items-center gap-1.5 text-[#082420]">
                                  <ShieldCheck className="w-4 h-4 text-[#00A859] shrink-0" />
                                  <span>How Card Link Checkout Works</span>
                                </div>
                                <p className="text-xs text-[#3C5B52] leading-relaxed">
                                  Click <strong>Place the Order</strong> below to submit your order
                                  safely without entering card numbers here. Your order will appear
                                  in your account as <strong>Payment Pending Verification</strong>{' '}
                                  until your card transaction is completed via the official gateway
                                  link.
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Receipt Confirmation Section (Seamless Hairline Separation) */}
                        {(paymentMethod !== 'card_payment_link' ||
                          cardLinkMode === 'already_paid') && (
                          <div className="pt-6 border-t border-[#E6EEEA] space-y-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="text-sm font-bold text-[#082420]">
                                {paymentMethod === 'upi_qr'
                                  ? 'Confirm Your UPI Payment'
                                  : paymentMethod === 'bank_transfer'
                                  ? 'Confirm Your Bank Transfer'
                                  : 'Confirm Your Card Link Transaction'}
                              </div>
                              <span className="text-xs text-[#5B7069]">
                                Fast payment verification
                              </span>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#35524A] mb-2">
                                Payment Confirmation Screenshot *
                              </label>
                              <label className="cursor-pointer flex items-center justify-center gap-2.5 w-full px-5 py-3.5 rounded-xl border border-dashed border-[#B7D3C7] bg-[#F8FCFA] hover:border-[#00A859] hover:bg-[#EEFAF4] text-xs sm:text-[13.5px] font-semibold text-[#12382E] transition-colors">
                                <Upload className="w-4 h-4 text-[#00A859] shrink-0" />
                                <span>
                                  {paymentScreenshotDataUrl
                                    ? 'Replace Payment Screenshot'
                                    : 'Upload Payment Screenshot'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  aria-label="Upload Payment Screenshot"
                                  onChange={(e) => handleFileChange(e, 'payment')}
                                  className="hidden"
                                />
                              </label>
                            </div>

                            {paymentScreenshotDataUrl && (
                              <div className="flex items-center justify-between gap-3 bg-[#F5FBF8] p-3 rounded-xl border border-[#CBEAD9]">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={paymentScreenshotDataUrl}
                                    alt="Uploaded Payment Screenshot"
                                    referrerPolicy="no-referrer"
                                    className="w-16 h-12 object-cover rounded-lg border border-[#D4E3DC] shrink-0"
                                  />
                                  <div className="text-xs min-w-0">
                                    <div className="font-semibold text-[#007A40] flex items-center gap-1.5">
                                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                                      <span>Payment screenshot uploaded</span>
                                    </div>
                                    <div className="text-[11.5px] text-[#5B7069] truncate mt-0.5">
                                      Screenshot attached · Click Place the Order below
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setPaymentScreenshotDataUrl('')}
                                  className="text-xs font-semibold text-[#DC3226] hover:underline px-2 shrink-0"
                                >
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Integrated Fintech Gateway Action Footer */}
                    <div
                      data-testid="checkout-payment-footer"
                      className="px-6 sm:px-8 py-4 bg-[#F7FBF9] border-t border-[#E1EAE6] grid grid-cols-1 sm:grid-cols-3 items-center gap-3"
                    >
                      <div className="order-2 sm:order-1 flex justify-center sm:justify-start">
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg(null);
                            setStep(2);
                          }}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#334155] bg-white border border-[#D4E0DB] rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back to Summary</span>
                        </button>
                      </div>
                      <div className="order-1 sm:order-2 flex justify-center">
                        <button
                          type="button"
                          onClick={handleStep3PaymentNext}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 text-sm font-semibold bg-[#00A859] text-white rounded-xl hover:bg-[#008F4C] transition-colors shadow-xs whitespace-nowrap"
                        >
                          <span>Place the Order</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="hidden sm:block sm:order-3" aria-hidden="true" />
                    </div>
                  </div>
                )}

                {/* STEP 4: PAPERLESS AADHAAR & PAN KYC */}
                {step === 4 && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                    <div className="px-5 sm:px-7 py-5 border-b border-slate-100">
                      <h1 className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">
                        Quick Paperless KYC Verification
                      </h1>
                      <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
                        One-time identity verification for your rental agreement and fast 48-hour
                        dispatch.
                      </p>
                    </div>

                    <div className="p-5 sm:p-7 space-y-6">
                      {/* Reassuring Privacy & Encryption Note */}
                      <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                        <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                          <span className="font-semibold text-[#111827]">
                            Your documents are 100% private &amp; encrypted.
                          </span>{' '}
                          Used exclusively for rental identity verification and never shared with
                          third parties.
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Aadhaar Card Card */}
                        <div className="p-5 rounded-2xl border border-slate-200/90 bg-[#FAFAFA]/60 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-[#111827]">
                              Aadhaar Card
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              12 digits
                            </span>
                          </div>

                          <div>
                            <label
                              htmlFor="checkout-aadhaar"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              Aadhaar Number *
                            </label>
                            <input
                              id="checkout-aadhaar"
                              type="text"
                              value={aadhaarNumber}
                              onChange={(e) =>
                                setAadhaarNumber(e.target.value.replace(/\D/g, '').slice(0, 12))
                              }
                              placeholder="Enter 12-digit Aadhaar number"
                              maxLength={12}
                              className={`${inputClass} font-mono`}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">
                              Upload Aadhaar Card Photo (JPG / PNG) *
                            </label>
                            <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 px-4 py-5 rounded-xl border border-dashed border-slate-300 bg-white hover:border-[#DC3226] hover:bg-[#FFF9F9] text-center transition-colors">
                              <Upload className="w-5 h-5 text-[#DC3226]" />
                              <span className="text-xs font-semibold text-slate-700">
                                {aadhaarPhotoDataUrl
                                  ? 'Replace Aadhaar Card Photo'
                                  : 'Click to upload Aadhaar Card'}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                Clear front photo in JPG or PNG format
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                aria-label="Upload Aadhaar Card Photo"
                                onChange={(e) => handleFileChange(e, 'aadhaar')}
                                className="hidden"
                              />
                            </label>
                          </div>

                          {aadhaarPhotoDataUrl && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-emerald-700 flex items-center gap-1.5">
                                  <FileCheck2 className="w-3.5 h-3.5" />
                                  <span>Aadhaar photo attached</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setAadhaarPhotoDataUrl('')}
                                  className="text-[#DC3226] font-medium hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                              <img
                                src={aadhaarPhotoDataUrl}
                                alt="Uploaded Aadhaar Card preview"
                                referrerPolicy="no-referrer"
                                className="w-full h-36 object-cover rounded-xl border border-slate-200"
                              />
                            </div>
                          )}
                        </div>

                        {/* PAN Card Card */}
                        <div className="p-5 rounded-2xl border border-slate-200/90 bg-[#FAFAFA]/60 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-[#111827]">PAN Card</span>
                            <span className="text-[11px] font-medium text-slate-400">
                              10 characters
                            </span>
                          </div>

                          <div>
                            <label
                              htmlFor="checkout-pan"
                              className="block text-xs font-medium text-slate-700 mb-1.5"
                            >
                              PAN Number *
                            </label>
                            <input
                              id="checkout-pan"
                              type="text"
                              value={panNumber}
                              onChange={(e) =>
                                setPanNumber(e.target.value.toUpperCase().slice(0, 10))
                              }
                              placeholder="e.g. ABCDE1234F"
                              maxLength={10}
                              className={`${inputClass} font-mono uppercase`}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">
                              Upload PAN Card Photo (JPG / PNG) *
                            </label>
                            <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 px-4 py-5 rounded-xl border border-dashed border-slate-300 bg-white hover:border-[#DC3226] hover:bg-[#FFF9F9] text-center transition-colors">
                              <Upload className="w-5 h-5 text-[#DC3226]" />
                              <span className="text-xs font-semibold text-slate-700">
                                {panPhotoDataUrl
                                  ? 'Replace PAN Card Photo'
                                  : 'Click to upload PAN Card'}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                Clear front photo in JPG or PNG format
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                aria-label="Upload PAN Card Photo"
                                onChange={(e) => handleFileChange(e, 'pan')}
                                className="hidden"
                              />
                            </label>
                          </div>

                          {panPhotoDataUrl && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-emerald-700 flex items-center gap-1.5">
                                  <FileCheck2 className="w-3.5 h-3.5" />
                                  <span>PAN photo attached</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setPanPhotoDataUrl('')}
                                  className="text-[#DC3226] font-medium hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                              <img
                                src={panPhotoDataUrl}
                                alt="Uploaded PAN Card preview"
                                referrerPolicy="no-referrer"
                                className="w-full h-36 object-cover rounded-xl border border-slate-200"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Step 4 Action Bar */}
                      <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg(null);
                            setStep(3);
                          }}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back to Payment</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={handleFinalSubmit}
                          className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] disabled:opacity-50 transition-colors shadow-xs"
                        >
                          <span>
                            {isSubmitting
                              ? 'Confirming Your Order...'
                              : 'Confirm Order & Submit KYC'}
                          </span>
                          {!isSubmitting && <CheckCircle2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
