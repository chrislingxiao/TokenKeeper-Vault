// Password module - Main entry point
// MIT License - TokenKeeper Vault

export {
  validatePasswordStrength,
  getPasswordStrengthLabel,
  getPasswordStrengthColor,
  type PasswordStrengthResult,
  type PasswordPolicy,
} from './strength';

export {
  deriveKey,
  deriveKeyBits,
  hashPassword,
  verifyPassword,
  generateSalt,
} from './derivation';
