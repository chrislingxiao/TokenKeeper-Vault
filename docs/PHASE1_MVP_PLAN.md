# TokenKeeper-Vault Phase 1 MVP 开发计划

> 目标：完成核心功能并发布到 Chrome Web Store
> 时间：2 周（14 天）
> 版本：v1.0.0 MVP

---

## 目录

1. [MVP 功能范围](#mvp-功能范围)
2. [开发任务清单](#开发任务清单)
3. [时间规划](#时间规划)
4. [发布准备](#发布准备)
5. [验收标准](#验收标准)
6. [风险与应对](#风险与应对)

---

## MVP 功能范围

### ✅ 包含功能

| 模块 | 功能 | 优先级 |
|------|------|--------|
| **安全** | 密码登录（高复杂度要求） | P0 |
| **安全** | AES-GCM 加密存储 Token | P0 |
| **管理** | 添加/编辑/删除 Token | P0 |
| **管理** | 7 个预设类别 | P0 |
| **管理** | 复制 Token 到剪贴板 | P0 |
| **导入** | 剪贴板智能识别 | P1 |
| **导入** | 文本文件扫描 | P1 |
| **基础** | 中文/英文双语 | P1 |

### ❌ 不包含功能（后续版本）

- 图片 OCR 扫描
- 云端同步
- 忘记密码（Email/短信）
- 移动端 App
- 自动锁定通知
- Token 过期提醒
- 团队协作

---

## 开发任务清单

### Week 1: 核心安全功能

#### Day 1-2: 密码系统
```
□ 创建 src/core/password/index.ts
  □ 密码强度验证（12位+大小写+数字+特殊字符）
  □ 密码评分函数（0-4分）
  □ 实时强度指示器 UI

□ 修改 src/ui/components/LockScreen.tsx
  □ 移除测试模式
  □ 真实密码验证
  □ 错误提示（剩余尝试次数）

□ 创建 src/ui/components/SetupScreen.tsx
  □ 首次使用设置密码
  □ 确认密码输入
  □ 密码要求提示
```

#### Day 3-4: 加密存储
```
□ 创建 src/core/crypto/index.ts
  □ PBKDF2 密钥派生（100000 次迭代）
  □ AES-GCM 加密/解密
  □ 随机 IV 生成
  □ Salt 管理

□ 修改 src/core/storage/index.ts
  □ 存储前自动加密 Token
  □ 读取时自动解密
  □ 加密数据版本管理

□ 数据结构更新
  □ EncryptedToken 接口
  □ 存储格式迁移（兼容旧数据）
```

#### Day 5-7: 集成与测试
```
□ 集成测试
  □ 密码 → 加密 → 存储 → 解密 → 显示
  □ 错误处理（密码错误、数据损坏）
  □ 性能测试（大量 Token）

□ 修复现有 Bug
  □ 国际化剩余文本
  □ UI 细节调整
```

### Week 2: 完善与发布

#### Day 8-10: 导入功能
```
□ 剪贴板识别优化
  □ 支持更多 Token 格式
  □ 改进识别准确率

□ 文本文件导入
  □ .txt 文件读取
  □ .env 文件解析
  □ 批量导入预览

□ 导入结果展示
  □ 成功/失败统计
  □ 重复项提示
```

#### Day 11-12: 发布准备
```
□ 图标与素材
  □ 128x128 商店图标
  □ 截图（5张）
  □ 宣传图（可选）

□ 商店信息
  □ 英文描述
  □ 中文描述
  □ 隐私政策页面

□ 打包与测试
  □ 生产构建
  □ 多浏览器测试
  □ 性能优化
```

#### Day 13-14: 发布与反馈
```
□ Chrome Web Store 提交
  □ 注册开发者账号（$5）
  □ 上传扩展包
  □ 填写商店信息
  □ 等待审核（1-3天）

□ 准备反馈渠道
  □ GitHub Issues
  □ 邮箱反馈
  □ 简单问卷

□ 制定迭代计划
  □ 收集 2 周用户反馈
  □ 确定 v1.1 优先级
```

---

## 时间规划

```
Week 1
├── Day 1-2:  密码系统
├── Day 3-4:  加密存储
├── Day 5-7:  集成测试
└── Weekend:  Bug 修复

Week 2
├── Day 8-10: 导入功能完善
├── Day 11-12: 发布准备
├── Day 13:   提交审核
└── Day 14:   缓冲/应急
```

---

## 发布准备

### Chrome Web Store 要求

#### 1. 开发者账号
- 费用：$5 一次性
- 需要 Google 账号
- 验证身份（信用卡）

#### 2. 扩展包结构
```
tokenkeeper-vault-v1.0.0.zip
├── manifest.json
├── service-worker-loader.js
├── src/
│   ├── extension/
│   ├── ui/
│   ├── core/
│   └── utils/
├── assets/
├── icons/
└── _locales/          # 多语言支持
    ├── en/
    └── zh_CN/
```

#### 3. 商店信息

**英文描述：**
```
TokenKeeper Vault - Secure API Key Manager for Developers

🔐 End-to-End Encryption
Your API keys are encrypted with AES-GCM using a key derived from your master password. Even we can't access your data.

🏷️ Smart Categorization
Automatically organizes your tokens into categories: AI Models, Cloud Services, Databases, Payment, and more.

📋 Quick Access
One-click copy to clipboard. No more digging through .env files or notes.

🌍 Bilingual Support
Available in English and 简体中文.

🚀 Developer-First
Built for developers who manage multiple API keys across projects.

Features:
• Password-protected vault
• AES-256-GCM encryption
• 7 preset categories
• Clipboard auto-detection
• Text file import
• Clean, modern UI

Privacy: All data is stored locally. No cloud, no tracking.
```

**中文描述：**
```
TokenKeeper Vault - 开发者专用的 API 密钥管理器

🔐 端到端加密
使用主密码派生的密钥进行 AES-GCM 加密。即使我们也无法访问您的数据。

🏷️ 智能分类
自动将 Token 分类：AI 模型、云服务、数据库、支付等。

📋 快速访问
一键复制到剪贴板。不再需要在 .env 文件或笔记中翻找。

🌍 双语支持
支持 English 和 简体中文。

🚀 开发者优先
为管理多个项目 API 密钥的开发者打造。

功能：
• 密码保护保险库
• AES-256-GCM 加密
• 7 个预设类别
• 剪贴板自动识别
• 文本文件导入
• 简洁现代界面

隐私：所有数据本地存储。无云端，无追踪。
```

#### 4. 截图要求
- 尺寸：1280x800 或 640x400
- 格式：PNG 或 JPEG
- 数量：至少 1 张，最多 5 张

**建议截图：**
1. 解锁界面（展示密码保护）
2. 主界面（展示分类列表）
3. Token 详情（展示加密存储）
4. 添加 Token（展示智能识别）
5. 设置界面（展示多语言）

#### 5. 隐私政策

创建 `PRIVACY.md`：
```markdown
# Privacy Policy

## Data Collection
TokenKeeper Vault does not collect any personal data.

## Data Storage
All data is stored locally on your device using Chrome's storage API.
We do not have access to your data.

## Encryption
Your API keys are encrypted using AES-256-GCM with a key derived from your master password.

## Third Parties
We do not share data with any third parties.

## Contact
For questions, contact: support@tokenkeeper.app
```

---

## 验收标准

### 功能验收

| 测试项 | 通过标准 |
|--------|---------|
| 密码强度 | 弱密码无法通过，显示具体改进建议 |
| 加密验证 | 存储文件中 Token 值为密文，非明文 |
| 解密验证 | 正确密码可解密显示，错误密码拒绝 |
| 复制功能 | 点击复制后，剪贴板内容正确 |
| 导入功能 | 可识别 .env 文件中的常见 API Key |
| 多语言 | 切换语言后，所有界面文本更新 |

### 性能验收

| 指标 | 目标 |
|------|------|
| 解锁时间 | < 2 秒（100 个 Token） |
| 加密时间 | < 500ms/Token |
| 包大小 | < 2MB |
| 内存占用 | < 100MB |

### 安全验收

| 检查项 | 标准 |
|--------|------|
| 密码哈希 | 使用 PBKDF2 或 Argon2id |
| 加密算法 | AES-256-GCM |
| 密钥派生 | 最少 100000 次迭代 |
| 内存安全 | 密码不在内存中持久存储 |

---

## 风险与应对

| 风险 | 概率 | 影响 | 应对措施 |
|------|------|------|---------|
| Chrome 审核拒绝 | 中 | 高 | 提前阅读政策，确保无违规内容 |
| 加密性能问题 | 低 | 中 | 使用 Web Worker 异步处理 |
| 用户反馈差 | 中 | 高 | 准备快速迭代，1 周内发布修复 |
| 竞品抢先发布 | 高 | 中 | 加快开发进度，先发布 MVP |
| 密码忘记无法恢复 | 中 | 高 | 明确提示用户，v1.1 添加恢复功能 |

---

## 发布后监控

### 关键指标

| 指标 | 目标（2周） |
|------|-----------|
| 下载量 | 100+ |
| 活跃用户 | 50+ |
| 评分 | 4.0+ |
| 崩溃率 | < 1% |

### 反馈收集

```
Week 1-2: 观察期
- 每日查看商店评价
- 记录用户反馈
- 监控崩溃报告

Week 3: 分析期
- 整理反馈优先级
- 确定 v1.1 功能
- 制定开发计划
```

---

## 附录

### 开发检查清单

**发布前必须完成：**
- [ ] 密码强度验证正常工作
- [ ] Token 加密存储验证
- [ ] 所有文本支持双语
- [ ] 生产构建无错误
- [ ] 商店信息填写完整
- [ ] 隐私政策页面就绪
- [ ] 截图准备完成

**发布后监控：**
- [ ] 商店页面正常显示
- [ ] 可正常安装
- [ ] 核心功能可用
- [ ] 无崩溃报告

### 资源链接

- [Chrome Web Store 开发者文档](https://developer.chrome.com/docs/webstore/)
- [Manifest V3 迁移指南](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Web Crypto API 文档](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

---

*计划生成时间: 2026-04-04*
*版本: v1.0 MVP*
