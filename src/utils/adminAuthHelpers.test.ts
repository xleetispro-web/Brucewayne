import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ADMIN_PASSKEY,
  LEGACY_ADMIN_PASSKEY,
  getAdminPasswordStrength,
  isAdminLoginIdentifier,
  validateAdminPasswordChange,
  verifyAdminPasskey,
} from './adminAuthHelpers';

test('verifyAdminPasskey accepts default and legacy passkeys when no custom key is set', () => {
  assert.equal(verifyAdminPasskey(DEFAULT_ADMIN_PASSKEY, null), true);
  assert.equal(verifyAdminPasskey(LEGACY_ADMIN_PASSKEY, ''), true);
  assert.equal(verifyAdminPasskey('WrongPass@123', null), false);
});

test('verifyAdminPasskey enforces custom passkey and revokes default passkeys once set', () => {
  assert.equal(verifyAdminPasskey('MyNewSecret#99', 'MyNewSecret#99'), true);
  assert.equal(verifyAdminPasskey(DEFAULT_ADMIN_PASSKEY, 'MyNewSecret#99'), false);
  assert.equal(verifyAdminPasskey(LEGACY_ADMIN_PASSKEY, 'MyNewSecret#99'), false);
});

test('isAdminLoginIdentifier matches authorized admin login aliases case-insensitively', () => {
  assert.equal(isAdminLoginIdentifier('admin@rentmojo.in'), true);
  assert.equal(isAdminLoginIdentifier('ADMIN'), true);
  assert.equal(isAdminLoginIdentifier('xleetispro@gmail.com'), true);
  assert.equal(isAdminLoginIdentifier('customer@gmail.com'), false);
});

test('validateAdminPasswordChange catches wrong current password, weak/short passwords, spaces, and mismatch', () => {
  assert.match(
    validateAdminPasswordChange({
      currentPassword: 'WrongPassword',
      newPassword: 'Strong#Password2027',
      confirmPassword: 'Strong#Password2027',
      activeCustomPasskey: null,
    }) || '',
    /Current Admin password is incorrect/i
  );

  assert.match(
    validateAdminPasswordChange({
      currentPassword: DEFAULT_ADMIN_PASSKEY,
      newPassword: '123',
      confirmPassword: '123',
      activeCustomPasskey: null,
    }) || '',
    /at least 6 characters/i
  );

  assert.match(
    validateAdminPasswordChange({
      currentPassword: DEFAULT_ADMIN_PASSKEY,
      newPassword: 'Pass With Space',
      confirmPassword: 'Pass With Space',
      activeCustomPasskey: null,
    }) || '',
    /cannot contain spaces/i
  );

  assert.match(
    validateAdminPasswordChange({
      currentPassword: DEFAULT_ADMIN_PASSKEY,
      newPassword: DEFAULT_ADMIN_PASSKEY,
      confirmPassword: DEFAULT_ADMIN_PASSKEY,
      activeCustomPasskey: null,
    }) || '',
    /must be different/i
  );

  assert.match(
    validateAdminPasswordChange({
      currentPassword: DEFAULT_ADMIN_PASSKEY,
      newPassword: 'NewAdmin#2027',
      confirmPassword: 'NewAdmin#2028',
      activeCustomPasskey: null,
    }) || '',
    /do not match/i
  );

  assert.equal(
    validateAdminPasswordChange({
      currentPassword: DEFAULT_ADMIN_PASSKEY,
      newPassword: 'NewAdmin#2027',
      confirmPassword: 'NewAdmin#2027',
      activeCustomPasskey: null,
    }),
    null
  );
});

test('getAdminPasswordStrength scores password complexity accurately', () => {
  assert.equal(getAdminPasswordStrength('abc').label, 'Too Short');
  assert.equal(getAdminPasswordStrength('abcdef').label, 'Weak');
  assert.equal(getAdminPasswordStrength('Abcdef12').score >= 3, true);
  assert.equal(getAdminPasswordStrength('Rentmojo#2027!').label, 'Very Strong');
});
