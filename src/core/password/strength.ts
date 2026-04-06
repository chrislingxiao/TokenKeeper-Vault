// Password strength validation and management
// MIT License - TokenKeeper Vault

export interface PasswordStrengthResult {
  score: number; // 0-4
  valid: boolean;
  feedback: string[];
  percentage: number; // 0-100
}

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecial: boolean;
}

const DEFAULT_POLICY: PasswordPolicy = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecial: true,
};

// Special chars regex: !@#$%^&*()_+=[\]{}|;:,.<>?/~`-
// Note: - must be at the end of character class to avoid being interpreted as range

/**
 * 评估密码强度
 * @param password 要评估的密码
 * @param policy 密码策略（可选，使用默认策略）
 * @returns 强度评分和反馈
 */
export function validatePasswordStrength(
  password: string,
  policy: PasswordPolicy = DEFAULT_POLICY
): PasswordStrengthResult {
  const feedback: string[] = [];
  let score = 0;

  // 检查长度
  if (password.length >= policy.minLength) {
    score += 1;
    if (password.length >= 16) score += 0.5;
    if (password.length >= 20) score += 0.5;
  } else {
    feedback.push(`At least ${policy.minLength} characters (currently ${password.length})`);
  }

  // 检查大写字母
  if (policy.requireUppercase) {
    if (/[A-Z]/.test(password)) {
      score += 0.5;
    } else {
      feedback.push('Need at least one uppercase letter');
    }
  }

  // 检查小写字母
  if (policy.requireLowercase) {
    if (/[a-z]/.test(password)) {
      score += 0.5;
    } else {
      feedback.push('Need at least one lowercase letter');
    }
  }

  // 检查数字
  if (policy.requireNumbers) {
    if (/[0-9]/.test(password)) {
      score += 0.5;
    } else {
      feedback.push('Need at least one number');
    }
  }

  // 检查特殊字符 - 使用字面量正则避免模板字符串问题
  if (policy.requireSpecial) {
    if (/[!@#$%^&*()_+=[\]{}|;:,.<>?/~`-]/.test(password)) {
      score += 0.5;
    } else {
      feedback.push('Need at least one special character (!@#$%^&* etc.)');
    }
  }

  // 检查常见弱密码
  const commonPasswords = ['password', '123456', 'qwerty', 'abc123', '000000'];
  if (commonPasswords.some((p) => password.toLowerCase().includes(p))) {
    feedback.push('Password contains common weak patterns');
    score = Math.max(0, score - 1);
  }

  // 检查重复字符
  if (/(.)\1{2,}/.test(password)) {
    feedback.push('Avoid consecutive repeated characters (like "aaa")');
    score = Math.max(0, score - 0.5);
  }

  // 标准化分数为 0-4
  const normalizedScore = Math.min(4, Math.max(0, Math.floor(score)));
  const valid = feedback.length === 0 && normalizedScore >= 2;
  const percentage = (normalizedScore / 4) * 100;

  return {
    score: normalizedScore,
    valid,
    feedback,
    percentage,
  };
}

/**
 * 获取密码强度的人类可读标签
 */
export function getPasswordStrengthLabel(score: number): string {
  switch (score) {
    case 0:
      return 'Very Weak';
    case 1:
      return 'Weak';
    case 2:
      return 'Medium';
    case 3:
      return 'Strong';
    case 4:
      return 'Very Strong';
    default:
      return 'Unknown';
  }
}

/**
 * 获取密码强度的颜色
 */
export function getPasswordStrengthColor(score: number): string {
  switch (score) {
    case 0:
      return '#EF4444'; // red
    case 1:
      return '#F97316'; // orange
    case 2:
      return '#EAB308'; // yellow
    case 3:
      return '#84CC16'; // lime
    case 4:
      return '#22C55E'; // green
    default:
      return '#9CA3AF'; // gray
  }
}
