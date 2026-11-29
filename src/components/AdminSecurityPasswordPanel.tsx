import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  getAdminPasswordStrength,
  validateAdminPasswordChange,
} from '../utils/adminAuthHelpers';

interface AdminSecurityPasswordPanelProps {
  activeAdminPasskey: string | null;
  adminPasskeyUpdatedAt: string | null;
  activeSubPanelsCount: number;
  totalSubPanelsCount: number;
  onChangeAdminPasskey: (nextPasskey: string | null) => Promise<void>;
  onLockAdminSession: () => void;
  onOpenSubPanels: () => void;
  onNotify: (message: string) => void;
}

export const AdminSecurityPasswordPanel: React.FC<AdminSecurityPasswordPanelProps> = ({
  activeAdminPasskey,
  adminPasskeyUpdatedAt,
  activeSubPanelsCount,
  totalSubPanelsCount,
  onChangeAdminPasskey,
  onLockAdminSession,
  onOpenSubPanels,
  onNotify,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const hasCustomPassword = Boolean(activeAdminPasskey && activeAdminPasskey.trim().length >= 6);
  const strength = getAdminPasswordStrength(newPassword);

  const strengthColorClass =
    strength.score <= 1
      ? 'bg-red-500'
      : strength.score === 2
      ? 'bg-amber-500'
      : strength.score === 3
      ? 'bg-teal-500'
      : 'bg-emerald-600';

  const strengthTextClass =
    strength.score <= 1
      ? 'text-red-600'
      : strength.score === 2
      ? 'text-amber-600'
      : strength.score === 3
      ? 'text-teal-700'
      : 'text-emerald-700';

  const handleSubmitChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validationErr = validateAdminPasswordChange({
      currentPassword,
      newPassword,
      confirmPassword,
      activeCustomPasskey: activeAdminPasskey,
    });

    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setIsSaving(true);
    try {
      await onChangeAdminPasskey(newPassword.trim());
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setConfirmResetOpen(false);
      const msg =
        'Admin password updated! Your new password is now active across /admin and Login Modal.';
      setSuccessMsg(msg);
      onNotify('Main Admin password updated successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update password right now.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSaving(true);
    try {
      await onChangeAdminPasskey(null);
      setConfirmResetOpen(false);
      setSuccessMsg('Custom password removed. Default Admin passkey is active again.');
      onNotify('Admin password reset to default.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Columns: Change Password Form */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 space-y-6">
        <div className="flex items-start gap-3.5 border-b border-slate-100 pb-5">
          <div className="w-10 h-10 rounded-xl bg-[#FFF1F0] border border-[#FADCD9] text-[#DC3226] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Change Main Admin Password
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Update your master Admin passkey anytime. The new password syncs across devices and
              protects both the <span className="font-mono text-slate-700">/admin</span> gate and
              storefront admin sign-in.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700"
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitChange} className="space-y-4">
          <div>
            <label
              htmlFor="admin-current-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Current Admin Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-current-password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current Admin password"
                required
                className="w-full pl-10 pr-11 py-2.5 text-sm font-mono rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/10 focus:outline-none transition-all"
              />
              <button
                type="button"
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                onClick={() => setShowCurrent((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-new-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                New Admin Password *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  className="w-full pl-10 pr-11 py-2.5 text-sm font-mono rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/10 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  onClick={() => setShowNew((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-confirm-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Confirm New Password *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  className="w-full pl-10 pr-11 py-2.5 text-sm font-mono rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/10 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Password Strength Meter */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-slate-500 font-medium">
                Password Strength · 6–64 chars · No spaces
              </span>
              <span
                className={`font-semibold ${
                  newPassword.length === 0 ? 'text-slate-400' : strengthTextClass
                }`}
              >
                {newPassword.length === 0 ? 'Not entered' : strength.label}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((seg) => (
                <div
                  key={seg}
                  className={`h-1.5 rounded-full transition-colors ${
                    newPassword.length > 0 && strength.score >= seg
                      ? strengthColorClass
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            {confirmPassword.length > 0 && (
              <div
                className={`text-[11px] font-medium ${
                  newPassword.trim() === confirmPassword.trim()
                    ? 'text-emerald-700'
                    : 'text-red-600'
                }`}
              >
                {newPassword.trim() === confirmPassword.trim()
                  ? 'Passwords match.'
                  : 'Passwords do not match yet.'}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-xs disabled:opacity-50 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSaving ? 'Updating Password...' : 'Update Admin Password'}</span>
            </button>

            {hasCustomPassword && !confirmResetOpen && (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default</span>
              </button>
            )}
          </div>

          {hasCustomPassword && confirmResetOpen && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-amber-900 font-medium">
                Restore default passkey? Your custom password will stop working.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleResetToDefault}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Right 5 Columns: Access & Security Status Overview */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Security Posture</h3>
            <span
              className={`text-[11px] font-semibold ${
                hasCustomPassword ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {hasCustomPassword ? 'Custom Passkey Active' : 'Default Passkey Active'}
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-500">Protected Gates</span>
              <span className="font-semibold text-slate-800 font-mono">/admin · Login Modal</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-500">Last Password Update</span>
              <span className="font-mono text-slate-700 tabular-nums">
                {adminPasskeyUpdatedAt
                  ? new Date(adminPasskeyUpdatedAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Initial Default'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-500">Brute-Force Shield</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                5 Attempts · 15m Lockout
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-500">Multi-Device Sync</span>
              <span className="font-semibold text-teal-700">Live Firestore Sync</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Quick Security Controls</h3>
            <p className="text-xs text-slate-500 mt-1">
              Test your updated password immediately by locking this Admin session, or manage hired
              Chat Manager sub-panel access.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onLockAdminSession}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Admin Session &amp; Verify Password</span>
            </button>

            <button
              type="button"
              onClick={onOpenSubPanels}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center justify-between transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-teal-700" />
                <span>Manage Chat Sub-Panels</span>
              </span>
              <span className="font-mono tabular-nums text-slate-600">
                {activeSubPanelsCount} / {totalSubPanelsCount} Active
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
