import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { LiveChatSession } from '../data/initialData';
import {
  AdminChatFilter,
  filterAndSortLiveChats,
  getCustomerInitials,
} from '../utils/chatHelpers';
import {
  ChatSubPanelRecord,
  authenticateSubPanel,
  findActiveSubPanelById,
  normalizePanelCode,
} from '../utils/subPanelHelpers';

interface ChatManagerSubPanelProps {
  initialPanelCode?: string;
  chatSubPanels: ChatSubPanelRecord[];
  liveChats: LiveChatSession[];
  onReplyChat: (
    chatId: string,
    replyText: string,
    nextStatus?: LiveChatSession['status'],
    senderLabel?: string
  ) => Promise<void>;
  onMarkChatRead: (chatId: string) => Promise<void>;
  onTouchSubPanelActivity: (panelId: string, incrementReply?: boolean) => Promise<void>;
  onExitToStorefront: () => void;
}

const SUBPANEL_SESSION_STORAGE_KEY = 'rm0_active_chat_subpanel_id';

export const ChatManagerSubPanel: React.FC<ChatManagerSubPanelProps> = ({
  initialPanelCode = '',
  chatSubPanels,
  liveChats,
  onReplyChat,
  onMarkChatRead,
  onTouchSubPanelActivity,
  onExitToStorefront,
}) => {
  const [loggedInPanelId, setLoggedInPanelId] = useState<string | null>(() => {
    return sessionStorage.getItem(SUBPANEL_SESSION_STORAGE_KEY);
  });
  const [panelCodeInput, setPanelCodeInput] = useState<string>(
    normalizePanelCode(initialPanelCode)
  );
  const [accessKeyInput, setAccessKeyInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [revokedNotice, setRevokedNotice] = useState<string | null>(null);

  // Sync URL-provided panel code when navigating via direct shareable link
  useEffect(() => {
    const clean = normalizePanelCode(initialPanelCode);
    if (clean) {
      setPanelCodeInput(clean);
    }
  }, [initialPanelCode]);

  // Real-time revocation check: if Main Admin closes or deletes this sub-panel, lock out immediately!
  const activePanel: ChatSubPanelRecord | null = useMemo(
    () => findActiveSubPanelById(chatSubPanels, loggedInPanelId),
    [chatSubPanels, loggedInPanelId]
  );

  useEffect(() => {
    if (loggedInPanelId && !activePanel) {
      const existingRecord = chatSubPanels.find((p) => p.id === loggedInPanelId);
      // Only revoke once sub-panels have loaded (or if explicitly closed)
      if (existingRecord && existingRecord.status === 'closed') {
        sessionStorage.removeItem(SUBPANEL_SESSION_STORAGE_KEY);
        setLoggedInPanelId(null);
        setRevokedNotice(
          `Your Sub-Panel (${existingRecord.panelCode}) was closed by Main Admin. Live chat access has been revoked.`
        );
      } else if (chatSubPanels.length > 0 && !existingRecord) {
        sessionStorage.removeItem(SUBPANEL_SESSION_STORAGE_KEY);
        setLoggedInPanelId(null);
        setRevokedNotice(
          'This Sub-Panel is no longer active or was removed by Main Admin. Please contact Main Admin.'
        );
      }
    }
  }, [loggedInPanelId, activePanel, chatSubPanels]);

  // Chat workspace state
  const [selectedChatId, setSelectedChatId] = useState<string>(liveChats[0]?.id || '');
  const [replyInput, setReplyInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<AdminChatFilter>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    if (liveChats.length > 0 && !liveChats.some((c) => c.id === selectedChatId)) {
      setSelectedChatId(liveChats[0].id);
    }
  }, [liveChats, selectedChatId]);

  useEffect(() => {
    if (activePanel && messagesScrollRef.current) {
      messagesScrollRef.current.scrollTop = messagesScrollRef.current.scrollHeight;
    }
  }, [activePanel, selectedChatId, liveChats]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setRevokedNotice(null);

    const result = authenticateSubPanel(chatSubPanels, panelCodeInput, accessKeyInput);
    if (!result.ok) {
      setAuthError(result.message);
      return;
    }

    sessionStorage.setItem(SUBPANEL_SESSION_STORAGE_KEY, result.panel.id);
    setLoggedInPanelId(result.panel.id);
    setAccessKeyInput('');
    await onTouchSubPanelActivity(result.panel.id, false);
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(SUBPANEL_SESSION_STORAGE_KEY);
    setLoggedInPanelId(null);
    setAccessKeyInput('');
    setAuthError(null);
  };

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    void onMarkChatRead(chatId);
  };

  // =========================================================================
  // VIEW 1: CHAT MANAGER LOGIN GATE (STRICTLY CHAT-ONLY SUB-PANEL)
  // =========================================================================
  if (!activePanel) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-950 text-white">
        <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-2xl space-y-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#1DB2A6] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> Chat Manager Sub-Panel
            </span>
            <button
              type="button"
              onClick={onExitToStorefront}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Storefront
            </button>
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Rentmojo Live Chat Desk Login
            </h1>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Enter the Panel Code and Access Passkey created by Main Admin. This sub-panel provides
              access strictly to Live Customer Chats.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Assigned Scope:</span>
            <span className="font-mono font-semibold text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Live Chat Access Only
            </span>
          </div>

          {revokedNotice && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-950/80 border border-red-700 text-xs font-medium text-red-200 flex items-start gap-2.5 leading-relaxed"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{revokedNotice}</span>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-950/70 border border-red-800 text-xs font-medium text-red-200 leading-relaxed"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="subpanel-code"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Sub-Panel Code *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="subpanel-code"
                  type="text"
                  value={panelCodeInput}
                  onChange={(e) => setPanelCodeInput(normalizePanelCode(e.target.value))}
                  placeholder="e.g. CHAT-4829"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm font-mono uppercase rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-[#E62E2D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="subpanel-passkey"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Access Passkey *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="subpanel-passkey"
                  type="password"
                  value={accessKeyInput}
                  onChange={(e) => setAccessKeyInput(e.target.value)}
                  placeholder="Enter Passkey from Main Admin"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-[#E62E2D] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!panelCodeInput.trim() || !accessKeyInput.trim()}
              className="w-full py-2.5 px-4 text-xs font-bold bg-[#DF2927] text-white rounded-lg hover:bg-[#c92221] disabled:opacity-40 transition-colors"
            >
              Unlock Chat Manager Sub-Panel
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500 text-center">
            Controlled by Main Admin · Access can be paused or closed anytime.
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: AUTHENTICATED CHAT-ONLY WORKSPACE
  // =========================================================================
  const totalUnread = liveChats.reduce((sum, c) => sum + (c.unreadForAdmin || 0), 0);
  const waitingCount = liveChats.filter((c) => c.status === 'waiting_for_admin').length;
  const resolvedCount = liveChats.filter((c) => c.status === 'resolved').length;

  const filteredChats = filterAndSortLiveChats(liveChats, searchQuery, statusFilter);
  const activeChat =
    liveChats.find((c) => c.id === selectedChatId) || filteredChats[0] || liveChats[0] || null;

  const handleSendManagerReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !replyInput.trim()) return;
    const text = replyInput.trim();
    setReplyInput('');
    await onReplyChat(
      activeChat.id,
      text,
      'active_live',
      `${activePanel.managerName} (Chat Support)`
    );
    await onTouchSubPanelActivity(activePanel.id, true);
    showToast(`Reply sent to ${activeChat.customerName || 'Customer'}`);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Top Header: Clearly Scoped Chat Manager Sub-Panel */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#1DB2A6]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                CHAT MANAGER SUB-PANEL · {activePanel.panelCode}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                CHAT ACCESS ONLY
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight mt-1 truncate">
              Welcome, {activePanel.managerName}
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              {activePanel.roleNote || 'Live Customer Chat Support Desk'} · Manage customer enquiries
              &amp; send live replies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-2 text-xs font-bold bg-slate-800 hover:bg-[#DF2927] text-white rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Chat-Only KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <div className="text-xs text-slate-500">Total Customer Chats</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {liveChats.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <div className="text-xs text-slate-500">Unread Messages</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#DF2927] mt-1">
              {totalUnread}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <div className="text-xs text-slate-500">Waiting for Support</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 mt-1">
              {waitingCount}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <div className="text-xs text-slate-500">Resolved Conversations</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 mt-1">
              {resolvedCount}
            </div>
          </div>
        </div>

        {/* Full Live Customer Chat Workspace (Strictly Chat-Only) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs min-h-[580px]">
          {/* Left 4 Columns: Customer Chat List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
            <div className="p-3.5 bg-slate-900 text-white space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#1DB2A6]" />
                    <span>Customer Chats ({liveChats.length})</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Select any customer below to reply live
                  </div>
                </div>
                {totalUnread > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#DF2927] text-white text-[10px] font-mono font-bold">
                    {totalUnread} New
                  </span>
                )}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, email, city..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:border-[#1DB2A6] focus:outline-none"
                />
              </div>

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
                      label: `Done (${resolvedCount})`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`py-1 px-1.5 rounded-md transition-colors truncate ${
                      statusFilter === f.id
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
              {filteredChats.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No matching customer chats found.
                </div>
              ) : (
                filteredChats.map((chat) => {
                  const isSelected = activeChat?.id === chat.id;
                  const lastMsg = chat.messages[chat.messages.length - 1];
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => handleSelectChat(chat.id)}
                      className={`w-full p-3.5 text-left transition-colors flex items-start gap-3 ${
                        isSelected
                          ? 'bg-red-50/90 border-l-4 border-[#DF2927]'
                          : 'bg-white hover:bg-slate-50'
                      }`}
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
                            <span className="inline-flex items-center gap-1 truncate max-w-[165px]">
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
                  );
                })
              )}
            </div>
          </div>

          {/* Right 8 Columns: Active Customer Conversation */}
          <div className="lg:col-span-8 flex flex-col justify-between bg-white">
            {activeChat ? (
              <>
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#DF2927] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                      {getCustomerInitials(activeChat.customerName || 'Customer')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-extrabold text-slate-900">
                          {activeChat.customerName || 'Customer'}
                        </h2>
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-teal-300 font-mono text-xs font-bold">
                          +91 {activeChat.customerPhone || 'N/A'}
                        </span>
                        {activeChat.customerEmail && (
                          <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 text-xs font-medium">
                            {activeChat.customerEmail}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-xs font-semibold">
                          {activeChat.city || 'India'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Customer Enquiry:{' '}
                        <strong className="text-slate-900">
                          {activeChat.enquiryProduct || 'General Support'}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await onReplyChat(
                        activeChat.id,
                        '',
                        activeChat.status === 'resolved' ? 'active_live' : 'resolved'
                      );
                      await onTouchSubPanelActivity(activePanel.id, false);
                      showToast('Chat status updated');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 shrink-0"
                  >
                    {activeChat.status === 'resolved' ? 'Reopen Chat' : 'Mark Resolved'}
                  </button>
                </div>

                {/* Message Thread */}
                <div
                  ref={messagesScrollRef}
                  className="flex-1 p-5 overflow-y-auto space-y-3 max-h-[430px] bg-slate-50/50"
                >
                  {activeChat.messages.map((m) => {
                    const isSupportMsg = m.sender === 'admin';
                    const isCustMsg = m.sender === 'customer';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isSupportMsg ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[10px] font-bold text-slate-500 mb-1">
                          {isSupportMsg
                            ? m.senderName || `${activePanel.managerName} (Chat Support)`
                            : isCustMsg
                            ? `${activeChat.customerName || m.senderName} (Customer)`
                            : 'Laxmi Support'}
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

                {/* Reply Input */}
                <form
                  onSubmit={handleSendManagerReply}
                  className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
                >
                  <input
                    type="text"
                    aria-label={`Reply to ${activeChat.customerName || 'Customer'}`}
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    placeholder={`Reply as ${activePanel.managerName} to ${
                      activeChat.customerName || 'Customer'
                    }...`}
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
                Select a customer from the left list to start chatting live.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
