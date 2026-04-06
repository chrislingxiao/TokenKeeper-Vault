# TokenKeeper-Vault 后续开发计划

> 生成时间: 2026-04-04
> 版本: v1.0.0 → v2.0.0

---

## 目录

1. [开发阶段概览](#开发阶段概览)
2. [阶段 1: 核心安全功能](#阶段-1-核心安全功能)
3. [阶段 2: 忘记密码流程](#阶段-2-忘记密码流程)
4. [阶段 3: 导入功能完善](#阶段-3-导入功能完善)
5. [阶段 4: 移动端 App](#阶段-4-移动端-app)
6. [技术架构](#技术架构)
7. [安全规范](#安全规范)
8. [附录](#附录)

---

## 开发阶段概览

| 阶段 | 名称 | 预计工时 | 优先级 | 依赖 |
|------|------|---------|--------|------|
| 1 | 核心安全功能 | 6-8 小时 | P0 | 无 |
| 2 | 忘记密码流程 | 4-6 小时 | P0 | 阶段 1 完成 |
| 3 | 导入功能完善 | 1-2 小时 | P1 | 阶段 1 完成 |
| 4 | 移动端 App | 12-16 小时 | P2 | 阶段 1-2 完成 |

---

## 阶段 1: 核心安全功能

### 目标
实现真正的密码保护和端到端加密，替换当前的测试模式。

### 1.1 密码系统基础

#### 文件结构
```
src/core/password/
├── index.ts          # 主入口
├── strength.ts       # 密码强度验证
├── derivation.ts     # 密钥派生 (PBKDF2)
└── hash.ts           # 密码哈希存储
```

#### 密码强度要求
```typescript
interface PasswordPolicy {
  minLength: 12;           // 最少12位
  requireUppercase: true;  // 需要大写字母
  requireLowercase: true;  // 需要小写字母
  requireNumbers: true;    // 需要数字
  requireSpecial: true;    // 需要特殊字符
  specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?';
}
```

#### 关键函数
```typescript
// 验证密码强度
function validatePasswordStrength(password: string): {
  valid: boolean;
  score: number;      // 0-4
  feedback: string[]; // 改进建议
}

// 派生加密密钥
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>;

// 哈希密码（用于验证）
async function hashPassword(password: string): Promise<string>;
async function verifyPassword(password: string, hash: string): Promise<boolean>;
```

#### UI 修改
- `LockScreen.tsx`: 真实密码验证
- 新增 `SetupScreen.tsx`: 首次使用设置密码
- 密码输入显示强度指示器

### 1.2 Token 加密存储

#### 文件结构
```
src/core/crypto/
├── index.ts          # 主入口
├── encryption.ts     # AES-GCM 加密/解密
├── key-management.ts # 密钥管理
└── storage-adapter.ts # StorageService 适配
```

#### 加密流程
```
用户密码
    ↓
PBKDF2 (100000 次迭代)
    ↓
派生密钥 (256-bit)
    ↓
AES-GCM 加密 Token
    ↓
存储密文 + IV + Salt
```

#### 数据结构
```typescript
interface EncryptedToken {
  id: string;
  encryptedData: string;  // base64
  iv: string;             // base64, 96-bit
  salt: string;           // base64, 128-bit
  version: 1;
}

interface EncryptedStorage {
  salt: string;           // 全局 salt
  tokens: EncryptedToken[];
  lastModified: number;
}
```

#### 关键函数
```typescript
// 加密
async function encryptToken(
  token: string, 
  key: CryptoKey
): Promise<{ ciphertext: ArrayBuffer; iv: Uint8Array }>;

// 解密
async function decryptToken(
  encryptedData: ArrayBuffer,
  iv: Uint8Array,
  key: CryptoKey
): Promise<string>;

// 存储适配
class EncryptedStorageService {
  async saveToken(token: Token, password: string): Promise<void>;
  async loadTokens(password: string): Promise<Token[]>;
}
```

### 1.3 密码修改

#### 流程
```
1. 验证旧密码
2. 用旧密码解密所有 Token
3. 用新密码重新加密
4. 更新密码哈希
5. 保存新密文
```

#### UI 位置
设置 → 常规 → 修改密码

---

## 阶段 2: 忘记密码流程

### 目标
通过 Email + 短信验证码双重验证重置密码。

### 2.1 后端服务 (Cloudflare Workers)

#### 项目结构
```
tokenkeeper-backend/
├── src/
│   ├── index.ts           # Worker 入口
│   ├── routes/
│   │   ├── auth.ts        # 认证路由
│   │   ├── email.ts       # 邮件发送
│   │   └── sms.ts         # 短信发送
│   ├── services/
│   │   ├── aws-ses.ts     # AWS SES 集成
│   │   ├── twilio.ts      # Twilio 集成
│   │   ├── aliyun-sms.ts  # 阿里云短信
│   │   └── verification.ts # 验证码管理
│   └── utils/
│       ├── crypto.ts      # 加密工具
│       └── validators.ts  # 输入验证
├── wrangler.toml
└── package.json
```

#### API 端点

```typescript
// 1. 请求验证码
POST /api/auth/forgot-password
Body: { email: string; phone?: string }
Response: { 
  success: boolean; 
  message: string;
  emailSent: boolean;
  smsSent: boolean;
}

// 2. 验证验证码
POST /api/auth/verify-code
Body: { 
  email: string; 
  emailCode: string;
  phone?: string;
  smsCode?: string;
}
Response: { 
  success: boolean; 
  resetToken: string;  // JWT, 有效期 10 分钟
}

// 3. 重置密码
POST /api/auth/reset-password
Body: { 
  resetToken: string;
  newPassword: string;
}
Response: { success: boolean }
```

#### 服务选择逻辑
```typescript
function selectSMSService(phone: string): 'twilio' | 'aliyun' {
  // 中国手机号: +86 开头
  if (phone.startsWith('+86') || phone.startsWith('86')) {
    return 'aliyun';
  }
  return 'twilio';
}
```

#### 验证码存储 (KV)
```
Key: verify:{email}
Value: {
  emailCode: string;      // 6 位数字
  smsCode?: string;       // 6 位数字
  attempts: number;       // 尝试次数
  expiresAt: number;      // 过期时间 (15 分钟)
}
```

### 2.2 前端流程

#### 页面流程
```
LockScreen
    ↓ 点击"忘记密码"
ForgotPasswordStep1 (输入邮箱)
    ↓ 发送验证码
ForgotPasswordStep2 (输入邮箱验证码)
    ↓ 如果绑定手机
ForgotPasswordStep3 (输入短信验证码)
    ↓ 验证通过
ResetPassword (设置新密码)
    ↓ 重置成功
LockScreen (用新密码登录)
```

#### 组件结构
```
src/ui/components/forgot-password/
├── ForgotPasswordFlow.tsx    # 流程容器
├── Step1Email.tsx            # 邮箱输入
├── Step2EmailCode.tsx        # 邮箱验证码
├── Step3SMSCode.tsx          # 短信验证码
└── Step4NewPassword.tsx      # 新密码设置
```

### 2.3 配置

#### 环境变量 (Wrangler Secrets)
```
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION
TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN
TWILIO_PHONE_NUMBER
ALIBABA_CLOUD_ACCESS_KEY_ID
ALIBABA_CLOUD_ACCESS_KEY_SECRET
ALIBABA_CLOUD_SMS_SIGN_NAME
JWT_SECRET
```

---

## 阶段 3: 导入功能完善

### 目标
实现真正的数据导入，支持加密备份恢复。

### 导入流程
```
1. 用户选择备份文件
2. 解析 JSON 结构
3. 检测是否加密
   ├── 未加密: 直接导入
   └── 已加密: 请求密码
4. 解密旧数据
5. 合并或覆盖现有数据
6. 用当前密码重新加密
7. 保存到存储
```

### 备份文件格式
```typescript
interface BackupFile {
  version: '1.0';
  exportDate: string;
  encrypted: boolean;
  data: {
    categories: Category[];
    settings: Settings;
  } | EncryptedStorage;  // 加密时为密文
}
```

### UI 修改
设置 → 导入/导出 → 导入数据
- 支持拖拽文件
- 显示导入预览
- 冲突解决选项（跳过/覆盖/合并）

---

## 阶段 4: 移动端 App

### 目标
开发 iOS/Android 配套应用，实现跨设备同步。

### 技术选型

| 方案 | 优点 | 缺点 | 推荐 |
|------|------|------|------|
| React Native | 共享 JS 逻辑、热更新 | 性能略低 | ✅ |
| Flutter | 性能好、UI 统一 | 需学 Dart | 备选 |
| Native | 性能最佳 | 开发成本高 | 不推荐 |

### 项目结构
```
tokenkeeper-mobile/
├── src/
│   ├── components/      # React Native 组件
│   ├── screens/         # 页面
│   ├── services/        # API 调用
│   ├── crypto/          # 加密逻辑（共享）
│   ├── store/           # 状态管理
│   └── utils/           # 工具函数
├── ios/                 # iOS 原生代码
├── android/             # Android 原生代码
├── shared/              # 与 Extension 共享代码
│   ├── types/
│   └── crypto/
└── package.json
```

### 功能清单

#### MVP 功能
- [ ] 密码登录
- [ ] Token 列表（按类别）
- [ ] 添加/编辑/删除 Token
- [ ] 复制 Token
- [ ] 生物识别解锁（指纹/面容）

#### 进阶功能
- [ ] 扫码同步（与 Extension 配对）
- [ ] 云端同步（自动）
- [ ] 离线模式
- [ ] 小组件（Widget）
- [ ] 推送通知

### 加密适配
```typescript
// React Native 使用原生加密库
import * as Crypto from 'expo-crypto';

// 保持与 Web Crypto API 相同的接口
async function deriveKey(password: string, salt: Uint8Array): Promise<Uint8Array>;
async function encryptAESGCM(plaintext: string, key: Uint8Array): Promise<EncryptedData>;
async function decryptAESGCM(ciphertext: Uint8Array, iv: Uint8Array, key: Uint8Array): Promise<string>;
```

### 同步机制
```
Extension ←→ Cloudflare Workers ←→ Mobile App
                ↓
           D1 Database (加密存储)
```

---

## 技术架构

### 整体架构图
```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Chrome         │     │  Cloudflare     │     │  Mobile App     │
│  Extension      │◄───►│  Workers        │◄───►│  (iOS/Android)  │
│  (TokenVault)   │     │  (Backend)      │     │                 │
└────────┬────────┘     └────────┬────────┘     └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│  chrome.storage │     │  D1 Database    │
│  (本地加密)      │     │  (云端加密)      │
└─────────────────┘     └─────────────────┘
```

### 第三方服务

| 服务 | 用途 | 成本 |
|------|------|------|
| AWS SES | 发送邮件 | 按量付费 |
| Twilio | 国际短信 | 按量付费 |
| 阿里云短信 | 国内短信 | 按量付费 |
| Cloudflare Workers | 后端服务 | 免费额度 |
| Cloudflare D1 | 数据库 | 免费额度 |

---

## 安全规范

### 密码安全
- [ ] 密码强度评分 ≥ 3
- [ ] PBKDF2 迭代次数 ≥ 100000
- [ ] 密码哈希使用 Argon2id 或 bcrypt
- [ ] 禁止明文存储任何密码

### 加密安全
- [ ] AES-256-GCM 模式
- [ ] 随机 IV 每次加密
- [ ] 独立 Salt 每个用户
- [ ] 密钥永不离开设备（除非用户主动导出）

### 传输安全
- [ ] 全站 HTTPS
- [ ] API 使用 JWT 认证
- [ ] 验证码有效期 ≤ 15 分钟
- [ ] 验证码尝试次数 ≤ 3 次

### 审计日志
- [ ] 记录登录时间/IP
- [ ] 记录密码修改
- [ ] 记录 Token 导出

---

## 附录

### A. 密码强度评分算法
```typescript
function calculatePasswordScore(password: string): number {
  let score = 0;
  
  // 长度
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  
  // 复杂度
  if (/[a-z]/.test(password)) score += 0.5;
  if (/[A-Z]/.test(password)) score += 0.5;
  if (/[0-9]/.test(password)) score += 0.5;
  if (/[^a-zA-Z0-9]/.test(password)) score += 0.5;
  
  return Math.min(4, Math.floor(score));
}
```

### B. 开发检查清单

#### 阶段 1 完成标准
- [ ] 弱密码无法通过验证
- [ ] Token 在 storage 中是密文
- [ ] 内存中 Token 也是加密状态
- [ ] 密码修改后旧数据无法解密

#### 阶段 2 完成标准
- [ ] 邮箱验证码 5 分钟内到达
- [ ] 短信验证码 1 分钟内到达
- [ ] 验证码错误 3 次后锁定
- [ ] 重置令牌 10 分钟后过期

#### 阶段 3 完成标准
- [ ] 可导入未加密备份
- [ ] 可导入加密备份（需密码）
- [ ] 导入后数据完整性检查

#### 阶段 4 完成标准
- [ ] iOS App 可登录
- [ ] Android App 可登录
- [ ] 与 Extension 数据一致

### C. 参考文档
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [PBKDF2 Specification](https://tools.ietf.org/html/rfc2898)
- [AES-GCM Specification](https://tools.ietf.org/html/rfc5288)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [React Native Crypto](https://docs.expo.dev/versions/latest/sdk/crypto/)

---

## 变更记录

| 日期 | 版本 | 变更 |
|------|------|------|
| 2026-04-04 | v1.0 | 初始计划 |

---

*文档结束*
