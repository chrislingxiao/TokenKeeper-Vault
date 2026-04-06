# TokenKeeper 项目记录

## 项目概述

**TokenKeeper** 是一个跨平台的 Token 管理解决方案，目标是支持 Chrome/Edge 扩展、iOS/Android 应用，并实现数据实时同步和端到端加密。

### 现有项目

#### 1. TokenKeeper (桌面版)
- **位置**: `~/Development/TokenKeeper/`
- **技术栈**: Electron + React + TypeScript
- **功能**: 
  - Token 管理（分类、搜索、复制）
  - 智能识别（剪贴板、文件、图片 OCR）
  - 本地加密存储
  - 锁屏保护

#### 2. TokenKeeper-Vault (Chrome 扩展)
- **位置**: `~/Development/TokenKeeper-Vault/`
- **创建日期**: 2026-04-03
- **技术栈**: 
  - React + TypeScript
  - Chrome Extension Manifest V3
  - Tailwind CSS
  - Zustand (状态管理)
  - Tesseract.js (OCR)

### Chrome 扩展功能

- 🔐 **锁屏界面** - 密码保护
- 📋 **Token 管理** - 分类展示、搜索、复制、删除
- 🔍 **智能识别** - 从剪贴板/图片提取 Token（OCR）
- ➕ **手动添加** - 表单输入
- ⚙️ **设置页面** - 自动锁定、语言、导入/导出
- 🔌 **Content Script** - 检测网页 API key 输入框

### 技术亮点

使用了 **chrome-extension skill** 进行优化：
- ✅ Service Worker 使用 `asyncHandler` 正确处理异步消息
- ✅ 使用 `chrome.storage.session` 存储临时状态
- ✅ Content Script 包含孤儿检测（扩展更新后提示刷新）
- ✅ 使用 `chrome.storage.onChanged` 实现跨上下文自动同步

### 加载方式

```bash
cd ~/Development/TokenKeeper-Vault
npm install
npm run build
```

然后在 Chrome 中：
1. 打开 `chrome://extensions/`
2. 开启"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择 `dist` 文件夹

### 后续计划

根据 CROSS_PLATFORM_PLAN.md：
1. ✅ Chrome Extension (已完成)
2. ⏳ iOS App (SwiftUI)
3. ⏳ Android App (Kotlin)
4. ⏳ 后端同步服务 (Cloudflare Workers)
5. ⏳ 端到端加密实现

### 相关文档

- 跨平台规划: `~/Development/TokenKeeper/docs/CROSS_PLATFORM_PLAN.md`
- 线框图规格: `~/Development/TokenKeeper/docs/TokenKeeper_Wireframe_Specs.md`
