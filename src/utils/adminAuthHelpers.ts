export const DEFAULT_ADMIN_PASSKEY = 'Rentmojo@2026';
export const LEGACY_ADMIN_PASSKEY = 'Rentm0j0@2026';
export const CUSTOM_ADMIN_KEY_STORAGE = 'rm0_custom_admin_key';
export const ADMIN_SECURITY_DOC_ID = 'master_gate';
export const MIN_ADMIN_PASSWORD_LENGTH = 6;
export const MAX_ADMIN_PASSWORD_LENGTH = 64;

export interface AdminSecurityConfigRecord {
  adminPasskey: string;
  updatedBy: string;
  updatedAtIso: string;
}

export interface PasswordStrengthInfo {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too Short' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
}

export function isAdminLoginIdentifier(identifier: string): boolean {
  const clean = identifier.trim().toLowerCase();
  return (
    clean === 'admin@rentmojo.in' ||
    clean === 'xleetispro@gmail.com' ||
    clean === 'admin'
  );
}

export function verifyAdminPasskey(
  inputPasskey: string,
  activeCustomPasskey?: string | null
): boolean {
  const trimmedInput = inputPasskey.trim();
  if (!trimmedInput) return false;

  const customKey = (activeCustomPasskey || '').trim();
  if (customKey.length >= MIN_ADMIN_PASSWORD_LENGTH) {
    return trimmedInput === customKey;
  }

  return (
    trimmedInput === DEFAULT_ADMIN_PASSKEY ||
    trimmedInput === LEGACY_ADMIN_PASSKEY
  );
}

export function validateAdminPasswordChange(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  activeCustomPasskey?: string | null;
}): string | null {
  const current = input.currentPassword.trim();
  const next = input.newPassword.trim();
  const confirm = input.confirmPassword.trim();

  if (!current) {
    return 'Please enter your current Admin password.';
  }

  if (!verifyAdminPasskey(current, input.activeCustomPasskey)) {
    return 'Current Admin password is incorrect. Please check and try again.';
  }

  if (next.length < MIN_ADMIN_PASSWORD_LENGTH) {
    return `New password must be at least ${MIN_ADMIN_PASSWORD_LENGTH} characters long.`;
  }

  if (next.length > MAX_ADMIN_PASSWORD_LENGTH) {
    return `New password must be ${MAX_ADMIN_PASSWORD_LENGTH} characters or fewer.`;
  }

  if (/\s/.test(next)) {
    return 'New password cannot contain spaces.';
  }

  if (next === current) {
    return 'New password must be different from your current password.';
  }

  if (next !== confirm) {
    return 'New password and Confirm password do not match.';
  }

  return null;
}

export function getAdminPasswordStrength(password: string): PasswordStrengthInfo {
  const clean = password.trim();
  if (clean.length < MIN_ADMIN_PASSWORD_LENGTH) {
    return { score: 0, label: 'Too Short' };
  }

  let points = 0;
  if (clean.length >= 8) points += 1;
  if (/[a-z]/.test(clean) && /[A-Z]/.test(clean)) points += 1;
  if (/\d/.test(clean)) points += 1;
  if (/[^A-Za-z0-9]/.test(clean)) points += 1;

  if (points <= 1) return { score: 1, label: 'Weak' };
  if (points === 2) return { score: 2, label: 'Fair' };
  if (points === 3) return { score: 3, label: 'Strong' };
  return { score: 4, label: 'Very Strong' };
}
