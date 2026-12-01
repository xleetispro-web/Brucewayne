import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Send,
  Minimize2,
  PhoneCall,
  UserCheck,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Edit3,
  Mail,
} from 'lucide-react';
import {
  ChatMessageItem,
  CustomerAccountRecord,
  LiveChatSession,
} from '../data/initialData';
import { validatePreChatDetails } from '../utils/chatHelpers';
import {
  CHAT_LAUNCHER_POS_STORAGE_KEY,
  DEFAULT_CHAT_LAUNCHER_POS,
  clampChatLauncherPosition,
} from '../utils/storefrontHelpers';

interface LaxmiLiveChatWidgetProps {
  liveChats: LiveChatSession[];
  activeCustomer: CustomerAccountRecord | null;
  detectedIp: string;
  detectedCity: string;
  detectedState?: string;
  isCloudConnected?: boolean;
  onUpsertChatSession: (session: LiveChatSession, notifyAdmin?: boolean) => Promise<void>;
}

export const LaxmiLiveChatWidget: React.FC<LaxmiLiveChatWidgetProps> = ({
  liveChats,
  activeCustomer,
  detectedIp,
  detectedCity,
  detectedState,
  onUpsertChatSession,
}) => {
  // Persist open/minimized state across page changes and browser reloads
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    return localStorage.getItem('rm0_laxmi_widget_open') === 'true';
  });

  // Draggable launcher position — defaults to bottom-left corner on first visit (matching RentoMojo)
  const [launcherPos, setLauncherPos] = useState<{ left: number; bottom: number }>(() => {
    try {
      const saved = localStorage.getItem(CHAT_LAUNCHER_POS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.left === 'number' && typeof parsed?.bottom === 'number') {
          return {
            left: Math.max(8, parsed.left),
            bottom: Math.max(12, parsed.bottom),
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return { ...DEFAULT_CHAT_LAUNCHER_POS };
  });
  const [isDraggingLauncher, setIsDraggingLauncher] = useState<boolean>(false);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startLeft: number;
    startBottom: number;
    width: number;
    height: number;
  }>({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startLeft: DEFAULT_CHAT_LAUNCHER_POS.left,
    startBottom: DEFAULT_CHAT_LAUNCHER_POS.bottom,
    width: 132,
    height: 40,
  });
  const launcherRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clampLauncherToViewport = () => {
      const rect = launcherRef.current?.getBoundingClientRect();
      const elWidth = rect?.width || 132;
      const elHeight = rect?.height || 40;
      setLauncherPos((prev) => {
        const next = clampChatLauncherPosition(
          prev,
          window.innerWidth,
          window.innerHeight,
          elWidth,
          elHeight
        );
        if (next.left === prev.left && next.bottom === prev.bottom) return prev;
        return next;
      });
    };
    clampLauncherToViewport();
    window.addEventListener('resize', clampLauncherToViewport);
    return () => window.removeEventListener('resize', clampLauncherToViewport);
  }, []);

  const handleLauncherPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = launcherRef.current?.getBoundingClientRect();
    dragStateRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: launcherPos.left,
      startBottom: launcherPos.bottom,
      width: rect?.width || 132,
      height: rect?.height || 40,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleLauncherPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragStateRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      setIsDraggingLauncher(true);
    }
    if (d.moved) {
      const next = clampChatLauncherPosition(
        {
          left: d.startLeft + dx,
          bottom: d.startBottom - dy,
        },
        window.innerWidth,
        window.innerHeight,
        d.width,
        d.height
      );
      setLauncherPos(next);
      try {
        localStorage.setItem(CHAT_LAUNCHER_POS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleLauncherPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragStateRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    d.pointerId = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingLauncher(false);
    if (!d.moved) {
      setIsOpen(true);
    }
  };

  const [sessionId, setSessionId] = useState<string>(() => {
    const saved = localStorage.getItem('rm0_laxmi_active_session_id');
    if (saved) return saved;
    const newId = `chat_${Date.now()}`;
    localStorage.setItem('rm0_laxmi_active_session_id', newId);
    return newId;
  });

  const [inputText, setInputText] = useState<string>('');
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);

  // Pre-Chat Customer Details Form State (Name, 10-Digit Mobile, Email, City, Enquiry required before chatting)
  const [formName, setFormName] = useState<string>('');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formEmail, setFormEmail] = useState<string>('');
  const [formCity, setFormCity] = useState<string>('');
  const [formQuery, setFormQuery] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    localStorage.setItem('rm0_laxmi_widget_open', isOpen ? 'true' : 'false');
  }, [isOpen]);

  // Find or initialize current customer's persistent chat session
  const existingSession = liveChats.find((c) => c.id === sessionId);

  const resolvedDefaultCity =
    activeCustomer?.city ||
    (detectedCity &&
    detectedCity !== 'All Over India' &&
    detectedCity !== 'Detecting location...'
      ? detectedCity
      : 'India');

  const resolvedDefaultState =
    activeCustomer?.state ||
    detectedState ||
    (detectedCity && detectedCity.includes(',') ? detectedCity.split(',')[1]?.trim() : '') ||
    'India';

  const currentSession: LiveChatSession = existingSession || {
    id: sessionId,
    customerName: activeCustomer?.fullName || '',
    customerPhone: activeCustomer?.phone || '',
    customerEmail: activeCustomer?.email || '',
    city: resolvedDefaultCity,
    state: resolvedDefaultState,
    ipAddress: detectedIp || 'Live IP',
    enquiryProduct: '',
    onboardingComplete: false,
    status: 'bot_onboarding',
    unreadForAdmin: 0,
    unreadForCustomer: 0,
    messages: [
      {
        id: 'msg_welcome_laxmi',
        sender: 'laxmi_bot',
        senderName: 'Laxmi Sharma (Rentmojo Live Support)',
        text: 'Namaste! Main Laxmi Sharma hu, Rentmojo Live Support se. Support se live chat shuru karne ke liye kripya niche apna Pura Naam, 10-Digit Mobile Number aur Email Address bharein.',
        timestampIso: new Date().toISOString(),
      },
    ],
    createdAtIso: new Date().toISOString(),
    updatedAtIso: new Date().toISOString(),
  };

  // Sync pre-chat form inputs when customer logs in or session updates
  useEffect(() => {
    if (currentSession.customerName && !formName) {
      setFormName(currentSession.customerName);
    } else if (activeCustomer?.fullName && !formName) {
      setFormName(activeCustomer.fullName);
    }
    if (currentSession.customerPhone && !formPhone) {
      setFormPhone(currentSession.customerPhone);
    } else if (activeCustomer?.phone && !formPhone) {
      setFormPhone(activeCustomer.phone);
    }
    if (currentSession.customerEmail && !formEmail) {
      setFormEmail(currentSession.customerEmail);
    } else if (activeCustomer?.email && !formEmail) {
      setFormEmail(activeCustomer.email);
    }
    if (!formCity) {
      setFormCity(currentSession.city || resolvedDefaultCity);
    }
  }, [
    currentSession.customerName,
    currentSession.customerPhone,
    currentSession.customerEmail,
    currentSession.city,
    activeCustomer,
    resolvedDefaultCity,
    formName,
    formPhone,
    formEmail,
    formCity,
  ]);

  const isChatUnlocked = Boolean(currentSession.onboardingComplete && !isEditingProfile);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (existingSession && existingSession.unreadForCustomer > 0) {
        onUpsertChatSession(
          {
            ...existingSession,
            unreadForCustomer: 0,
          },
          false
        );
      }
    }
  }, [isOpen, currentSession.messages.length, existingSession?.unreadForCustomer]);

  // Pre-Chat Customer Details Form Submission (Unlocks Live Chat ONLY after Name, Phone & Email are verified)
  const handleStartChatWithForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = validatePreChatDetails({
      name: formName,
      phone: formPhone,
      email: formEmail,
      city: formCity || resolvedDefaultCity,
      enquiry: formQuery,
      requireEnquiry: !isEditingProfile,
    });

    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }

    const { name: cleanName, phone: cleanPhone, email: cleanEmail } = validation.cleaned;
    const cleanCity = validation.cleaned.city || resolvedDefaultCity;
    const cleanQuery =
      validation.cleaned.enquiry ||
      currentSession.enquiryProduct ||
      'Rental Product Support Enquiry';

    const nowIso = new Date().toISOString();

    if (isEditingProfile) {
      setIsEditingProfile(false);
      await onUpsertChatSession(
        {
          ...currentSession,
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerEmail: cleanEmail,
          city: cleanCity,
          ipAddress: detectedIp || currentSession.ipAddress || 'Live IP',
          updatedAtIso: nowIso,
        },
        false
      );
      return;
    }

    const customerSummaryMsg: ChatMessageItem = {
      id: `m_cust_${Date.now()}`,
      sender: 'customer',
      senderName: cleanName,
      text: `Name: ${cleanName}\nMobile: +91 ${cleanPhone}\nEmail: ${cleanEmail}\nCity: ${cleanCity}\nEnquiry: ${cleanQuery}`,
      timestampIso: nowIso,
    };

    const botConnectedMsg: ChatMessageItem = {
      id: `m_bot_${Date.now() + 1}`,
      sender: 'laxmi_bot',
      senderName: 'Laxmi Sharma (Rentmojo Live Support)',
      text: `Dhanyavaad ${cleanName} ji! Aapki details (+91 ${cleanPhone} · ${cleanEmail}) aur enquiry ("${cleanQuery}") humari Rentmojo Support Team ko bhej di gayi hai. Ab aap niche message type karke seedha live baat kar sakte hain!`,
      timestampIso: new Date().toISOString(),
    };

    setIsEditingProfile(false);

    await onUpsertChatSession(
      {
        ...currentSession,
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: cleanEmail,
        city: cleanCity,
        ipAddress: detectedIp || currentSession.ipAddress || 'Live IP',
        enquiryProduct: cleanQuery.slice(0, 180),
        onboardingComplete: true,
        status: 'waiting_for_admin',
        unreadForAdmin: (currentSession.unreadForAdmin || 0) + 1,
        messages: [...currentSession.messages, customerSummaryMsg, botConnectedMsg],
        updatedAtIso: nowIso,
      },
      true
    );
  };

  // Direct Live Message Handler (Only active once customer completes Pre-Chat Details)
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isChatUnlocked) return;
    const text = inputText.trim();
    if (!text) return;
    setInputText('');

    const nowIso = new Date().toISOString();
    const customerMsg: ChatMessageItem = {
      id: `m_cust_${Date.now()}`,
      sender: 'customer',
      senderName: currentSession.customerName || activeCustomer?.fullName || 'Customer',
      text,
      timestampIso: nowIso,
    };

    const nextMessages = [...currentSession.messages, customerMsg];

    await onUpsertChatSession(
      {
        ...currentSession,
        status:
          currentSession.status === 'resolved' ? 'waiting_for_admin' : currentSession.status,
        ipAddress: detectedIp || currentSession.ipAddress,
        unreadForAdmin: (currentSession.unreadForAdmin || 0) + 1,
        messages: nextMessages,
        updatedAtIso: nowIso,
      },
      true
    );
  };

  const handleStartNewChat = () => {
    const freshId = `chat_${Date.now()}`;
    localStorage.setItem('rm0_laxmi_active_session_id', freshId);
    setSessionId(freshId);
    setFormName(activeCustomer?.fullName || '');
    setFormPhone(activeCustomer?.phone || '');
    setFormEmail(activeCustomer?.email || '');
    setFormQuery('');
    setFormError(null);
    setIsEditingProfile(false);
  };

  return (
    <>
      {/* Expanded Persistent Chat Window — Always Above Product, Checkout/Payment & Track Order Modals */}
      {isOpen && (
        <div className="fixed inset-x-2.5 bottom-2.5 sm:inset-x-auto sm:bottom-4 sm:left-4 z-[90] w-auto sm:w-[400px] h-[78vh] max-h-[560px] min-h-[380px] rounded-2xl bg-white border-2 border-slate-900 shadow-2xl flex flex-col overflow-hidden">
          {/* Top Agent Identity Header: Ask Laxmi Live Support */}
          <div className="bg-slate-900 text-white px-3.5 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-[#DF2927] flex items-center justify-center font-extrabold text-sm text-white border border-white/30">
                  L
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900 absolute -bottom-0.5 -right-0.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5 truncate">
                  <span>Ask Laxmi</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-bold uppercase shrink-0">
                    Online
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {currentSession.onboardingComplete && (
                <button
                  type="button"
                  onClick={handleStartNewChat}
                  title="Start New Chat"
                  aria-label="Start New Chat"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Minimize Chat"
                aria-label="Minimize Chat"
                className="p-1.5 rounded-lg bg-slate-800 text-white hover:bg-[#DF2927] transition-colors"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Customer Live Identity / Connect Support Bar */}
          <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2 text-[11px] text-slate-800 shrink-0">
            {currentSession.onboardingComplete && currentSession.customerName && currentSession.customerPhone ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <div className="truncate">
                  <strong className="font-extrabold text-slate-900">
                    {currentSession.customerName}
                  </strong>
                  <span className="mx-1 text-slate-400">·</span>
                  <span className="font-mono font-bold text-teal-700">
                    +91 {currentSession.customerPhone}
                  </span>
                  {currentSession.customerEmail && (
                    <>
                      <span className="mx-1 text-slate-400">·</span>
                      <span className="text-slate-600">{currentSession.customerEmail}</span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-slate-800 font-bold">
                <PhoneCall className="w-3.5 h-3.5 text-[#DF2927] shrink-0" />
                <span>Connect Support</span>
              </div>
            )}

            {currentSession.onboardingComplete && (
              <button
                type="button"
                onClick={() => setIsEditingProfile((prev) => !prev)}
                className="text-[10px] font-bold text-[#DF2927] hover:underline flex items-center gap-0.5 shrink-0"
              >
                <Edit3 className="w-3 h-3" />
                <span>{isEditingProfile ? 'Back to Chat' : 'Edit Details'}</span>
              </button>
            )}
          </div>

          {/* Messages & Pre-Chat Form Stream */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-[#F8FAFC]">
            {currentSession.messages.map((msg) => {
              const isCust = msg.sender === 'customer';
              const isSupportReply = msg.sender === 'admin';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCust ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] font-extrabold text-slate-600 mb-1 px-1 flex items-center gap-1">
                    {isCust
                      ? `${currentSession.customerName || msg.senderName || 'You'}`
                      : isSupportReply
                      ? 'Rentmojo Live Support'
                      : 'Laxmi Sharma · Live Support'}
                  </span>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isCust
                        ? 'bg-[#DF2927] text-white rounded-br-xs'
                        : isSupportReply
                        ? 'bg-slate-900 text-white border-2 border-teal-400 rounded-bl-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    {isSupportReply && (
                      <div className="text-[10px] font-mono font-bold text-teal-300 mb-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Support Team Reply</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1">
                    {new Date(msg.timestampIso).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              );
            })}

            {/* Required Pre-Chat Customer Details Form (Chat input stays hidden until submitted) */}
            {(!currentSession.onboardingComplete || isEditingProfile) && (
              <form
                onSubmit={handleStartChatWithForm}
                noValidate
                className="p-3.5 rounded-xl bg-white border-2 border-[#DF2927]/30 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#DF2927] shrink-0" />
                    <span>Customer Details</span>
                  </div>
                  <span className="text-[10px] font-bold text-[#1DB2A6] shrink-0">
                    Connect Support
                  </span>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-2 rounded-lg bg-red-50 border border-red-200 text-[11px] font-semibold text-red-700"
                  >
                    {formError}
                  </div>
                )}

                <div className="space-y-2">
                  <div>
                    <label
                      htmlFor="laxmi-form-name"
                      className="block text-[10px] font-bold text-slate-700 mb-0.5"
                    >
                      Aapka Pura Naam (Full Name) *
                    </label>
                    <input
                      id="laxmi-form-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      required
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label
                        htmlFor="laxmi-form-phone"
                        className="block text-[10px] font-bold text-slate-700 mb-0.5"
                      >
                        10-Digit Mobile No. *
                      </label>
                      <input
                        id="laxmi-form-phone"
                        type="tel"
                        value={formPhone}
                        onChange={(e) =>
                          setFormPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                        }
                        placeholder="9876543210"
                        maxLength={10}
                        required
                        className="w-full px-2.5 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="laxmi-form-city"
                        className="block text-[10px] font-bold text-slate-700 mb-0.5"
                      >
                        City / Area
                      </label>
                      <input
                        id="laxmi-form-city"
                        type="text"
                        value={formCity}
                        onChange={(e) => setFormCity(e.target.value)}
                        placeholder="Pune / Mumbai"
                        className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="laxmi-form-email"
                      className="block text-[10px] font-bold text-slate-700 mb-0.5"
                    >
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="laxmi-form-email"
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="rahul@example.com"
                        required
                        className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                      />
                    </div>
                  </div>

                  {!isEditingProfile && (
                    <div>
                      <label
                        htmlFor="laxmi-form-query"
                        className="block text-[10px] font-bold text-slate-700 mb-0.5"
                      >
                        Aapki Enquiry (Product / Question) *
                      </label>
                      <input
                        id="laxmi-form-query"
                        type="text"
                        value={formQuery}
                        onChange={(e) => setFormQuery(e.target.value)}
                        placeholder="e.g. Need iPhone 18 Pro 256GB on 12M rent"
                        required
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:border-[#DF2927] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-3 rounded-lg bg-[#DF2927] hover:bg-[#c92221] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isEditingProfile
                      ? 'Save Updated Details'
                      : 'Ask Laxmi · Start Live Chat'}
                  </span>
                </button>
              </form>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Message Input Footer — Shown ONLY AFTER customer fills & submits their details */}
          {isChatUnlocked && (
            <form
              onSubmit={handleSendMessage}
              className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                aria-label="Message Ask Laxmi Support"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask Laxmi about product, payment or order..."
                className="flex-1 px-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:border-[#DF2927] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2.5 rounded-xl bg-[#DF2927] hover:bg-[#c92221] text-white font-bold text-xs flex items-center gap-1 transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Compact Moveable Floating Launcher — Always Visible Above Product, Checkout/Payment & Order Status Screens */}
      {!isOpen && (
        <div
          ref={launcherRef}
          style={{
            left: `${launcherPos.left}px`,
            bottom: `${launcherPos.bottom}px`,
          }}
          className="fixed z-[90]"
        >
          <button
            type="button"
            onPointerDown={handleLauncherPointerDown}
            onPointerMove={handleLauncherPointerMove}
            onPointerUp={handleLauncherPointerUp}
            onPointerCancel={handleLauncherPointerUp}
            aria-label="Ask Laxmi"
            title="Ask Laxmi · Tap to chat or drag to move"
            className={`touch-none select-none px-3.5 py-2.5 rounded-full bg-[#DF2927] hover:bg-[#c92221] text-white shadow-lg border border-white/80 flex items-center gap-2 whitespace-nowrap transition-shadow ${
              isDraggingLauncher
                ? 'cursor-grabbing scale-105 ring-4 ring-[#DF2927]/30'
                : 'cursor-grab hover:scale-[1.03]'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold leading-none tracking-tight">
              Ask Laxmi
            </span>
            {currentSession.unreadForCustomer > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-slate-900 text-amber-300 text-[10px] font-bold flex items-center justify-center tabular-nums">
                {currentSession.unreadForCustomer}
              </span>
            )}
          </button>
        </div>
      )}
    </>
  );
};
