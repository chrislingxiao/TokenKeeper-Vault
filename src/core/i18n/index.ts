export type Language = 'zh-CN' | 'en';

export const translations = {
  'zh-CN': {
    // Common
    appName: 'TokenKeeper Vault',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    copy: '复制',
    close: '关闭',
    confirm: '确定',
    
    // Lock Screen
    enterPassword: '输入密码',
    unlock: '解锁',
    
    // Main Screen
    searchToken: '搜索 Token...',
    addToken: '添加 Token',
    settings: '设置',
    tokens: '个密钥',
    more: '更多',
    
    // Categories
    aiModels: 'AI 模型',
    cloudServices: '云服务',
    devTools: '开发工具',
    database: '数据库',
    communication: '通讯工具',
    payment: '支付服务',
    apiServices: 'API 服务',
    
    // Add Token Modal
    addNewToken: '添加新密钥',
    fromClipboard: '从剪贴板提取',
    fromClipboardDesc: '智能分析剪贴板中的密钥',
    scanFile: '扫描文件/图片',
    scanFileDesc: '从图片或文本文件中识别 Token',
    manualInput: '手动输入',
    manualInputDesc: '手动录入密钥信息',
    manualAddToken: '手动添加 Token',
    back: '返回',
    pasteClipboard: '粘贴剪贴板内容',
    pasteInstruction: '请按 Ctrl+V (或 Cmd+V) 粘贴剪贴板内容',
    pasteHere: '在此粘贴...',
    recognize: '识别',
    name: '名称',
    provider: '提供商',
    tokenValue: 'Token 值',
    category: '类别',
    add: '添加',
    
    // Scan Results
    recognizedTokens: '识别到 {count} 个 Token',
    addThisToken: '添加此 Token',
    saveAll: '保存全部 ({count} 个)',
    
    // Edit Token
    editToken: '编辑 Token',
    saveChanges: '保存修改',
    createdAt: '创建时间',
    source: '来源',
    history: '操作历史',
    
    // Token Action Menu
    copyToken: '复制 Token',
    tokenDetails: '查看详情',
    deleteConfirm: '确定要删除这个 Token 吗？',
    
    // Settings
    general: '常规',
    importExport: '导入/导出',
    language: '语言',
    autoLock: '自动锁定',
    minute: '分钟',
    minutes: '分钟',
    hour: '小时',
    notificationReminder: '通知提醒',
    lockNow: '立即锁定',
    
    // Export/Import
    exportData: '导出数据',
    exportDesc: '将所有 Token 和设置导出为 JSON 文件，可用于备份或迁移到其他设备',
    exportBackup: '导出备份',
    importData: '导入数据',
    importDesc: '从备份文件恢复 Token 和设置',
    selectBackupFile: '选择备份文件',
    importHelpTitle: '导入和添加有什么区别？',
    importHelpAdd: '添加 Token（首页 + 按钮）：向保险库中添加新的 API 密钥，从剪贴板、文本文件识别，或手动输入。不会删除现有 Token。',
    importHelpImport: '导入数据（此处）：从备份文件恢复整个保险库，用于更换设备、误删除恢复。⚠️ 会覆盖现有数据。',
    
    // Category View
    noTokens: '暂无密钥',
    
    // Notifications
    lockWarning: '保险库即将自动锁定，请保存您的工作',
    
    // Import/Export messages
    import: '导入',
    importConfirm: '导入将覆盖现有数据，确定继续吗？\n\n注意：需要输入原备份的密码来解密数据。',
    importOptionsOnly: '导入功能需要在 Options 页面完成',
    importFailed: '导入失败：文件格式错误或密码错误',
    importSuccess: '导入成功！',
    decryptFailed: '解密失败：密码不匹配或数据损坏',
    
    // Error messages
    copyFailed: '复制失败：无法解密 Token',
    contentEmpty: '内容为空',
    noTokenRecognized: '未能识别到有效的 Token',
    fileEmpty: '文件内容为空',
    ocrNotAvailable: '图片识别功能暂时不可用。请使用截图工具的 OCR 功能复制文字后，选择"从剪贴板提取"。',
    fileProcessFailed: '文件处理失败',
    nameTokenRequired: '名称和 Token 不能为空',
    saveFailed: '保存失败',
    noTokensInVault: 'TokenKeeper Vault 中没有保存的 Token',
    noSearchResults: '未找到匹配的 Token',
    clearSearch: '清除搜索',
    unknownError: '未知错误',
    textFileOnly: '仅支持文本文件（.txt, .md, .env）',
    setupPasswordFailed: '设置密码失败，请重试',
    importPasswordHint: '请输入创建此备份时使用的密码（原密码），而非当前密码',
    
    // Add Token History
    manualCreate: '手动创建',
    autoRecognized: '自动识别',
    
    // Setup
    welcome: '欢迎使用 TokenKeeper',
    setupDesc: '请设置主密码来保护您的 API 密钥',
    setupWarning: '此密码用于加密数据，无法找回，请牢记',
    setMasterPassword: '设置主密码',
    confirmPassword: '确认密码',
    enterStrongPassword: '输入强密码...',
    enterPasswordAgain: '再次输入密码...',
    passwordStrength: '密码强度',
    passwordRequirements: '密码要求：',
    min12Chars: '至少12个字符',
    uppercase: '大写字母',
    lowercase: '小写字母',
    number: '数字',
    specialChar: '特殊字符',
    passwordMismatch: '密码不匹配',
    passwordMatch: '密码匹配',
    createVault: '创建保险库',
    creating: '创建中...',
    forgotPasswordHint: '忘记密码？数据将无法恢复，请牢记密码',
  },
  
  'en': {
    // Common
    appName: 'TokenKeeper Vault',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    copy: 'Copy',
    close: 'Close',
    confirm: 'Confirm',
    
    // Lock Screen
    enterPassword: 'Enter Password',
    unlock: 'Unlock',
    
    // Main Screen
    searchToken: 'Search Token...',
    addToken: 'Add Token',
    settings: 'Settings',
    tokens: 'tokens',
    more: 'more',
    
    // Categories
    aiModels: 'AI Models',
    cloudServices: 'Cloud Services',
    devTools: 'Dev Tools',
    database: 'Database',
    communication: 'Communication',
    payment: 'Payment',
    apiServices: 'API Services',
    
    // Add Token Modal
    addNewToken: 'Add New Token',
    fromClipboard: 'From Clipboard',
    fromClipboardDesc: 'Intelligently extract keys from clipboard',
    scanFile: 'Scan File/Image',
    scanFileDesc: 'Recognize tokens from images or text files',
    manualInput: 'Manual Input',
    manualInputDesc: 'Manually enter key information',
    manualAddToken: 'Add Token Manually',
    back: 'Back',
    pasteClipboard: 'Paste Clipboard Content',
    pasteInstruction: 'Press Ctrl+V (or Cmd+V) to paste clipboard content',
    pasteHere: 'Paste here...',
    recognize: 'Recognize',
    name: 'Name',
    provider: 'Provider',
    tokenValue: 'Token Value',
    category: 'Category',
    add: 'Add',
    
    // Scan Results
    recognizedTokens: 'Recognized {count} Tokens',
    addThisToken: 'Add This Token',
    saveAll: 'Save All ({count})',
    
    // Edit Token
    editToken: 'Edit Token',
    saveChanges: 'Save Changes',
    createdAt: 'Created At',
    source: 'Source',
    history: 'History',
    
    // Token Action Menu
    copyToken: 'Copy Token',
    tokenDetails: 'View Details',
    deleteConfirm: 'Are you sure you want to delete this token?',
    
    // Settings
    general: 'General',
    importExport: 'Import/Export',
    language: 'Language',
    autoLock: 'Auto Lock',
    minute: 'minute',
    minutes: 'minutes',
    hour: 'hour',
    notificationReminder: 'Notification Reminder',
    lockNow: 'Lock Now',
    
    // Export/Import
    exportData: 'Export Data',
    exportDesc: 'Export all tokens and settings to a JSON file for backup or migration',
    exportBackup: 'Export Backup',
    importData: 'Import Data',
    importDesc: 'Restore tokens and settings from backup file',
    selectBackupFile: 'Select Backup File',
    importHelpTitle: 'What\'s the difference between Import and Add?',
    importHelpAdd: 'Add Token (+ button): Add new API keys to the vault from clipboard, file scan, or manual input. Will not delete existing tokens.',
    importHelpImport: 'Import Data (here): Restore the entire vault from backup file. Used for device migration or recovery. ⚠️ Will overwrite existing data.',
    
    // Category View
    noTokens: 'No tokens',
    
    // Notifications
    lockWarning: 'Vault will auto-lock soon. Please save your work.',
    
    // Import/Export messages
    import: 'Import',
    importConfirm: 'Import will overwrite existing data. Continue?\n\nNote: You need the original backup password to decrypt data.',
    importOptionsOnly: 'Import feature needs to be completed in Options page',
    importFailed: 'Import failed: Invalid file format or wrong password',
    importSuccess: 'Import successful!',
    decryptFailed: 'Decryption failed: Password mismatch or corrupted data',
    
    // Error messages
    copyFailed: 'Copy failed: Unable to decrypt token',
    contentEmpty: 'Content is empty',
    noTokenRecognized: 'No valid token recognized',
    fileEmpty: 'File content is empty',
    ocrNotAvailable: 'Image recognition is temporarily unavailable. Please use screenshot tool OCR to copy text, then select "Extract from Clipboard".',
    fileProcessFailed: 'File processing failed',
    nameTokenRequired: 'Name and token are required',
    saveFailed: 'Save failed',
    noTokensInVault: 'No tokens saved in TokenKeeper Vault',
    noSearchResults: 'No matching tokens found',
    clearSearch: 'Clear search',
    unknownError: 'Unknown error',
    textFileOnly: 'Only text files supported (.txt, .md, .env)',
    setupPasswordFailed: 'Failed to set password, please try again',
    importPasswordHint: 'Enter the password used when creating this backup (original password), not your current password',
    
    // Add Token History
    manualCreate: 'Manual Create',
    autoRecognized: 'Auto Recognized',
    
    // Setup
    welcome: 'Welcome to TokenKeeper',
    setupDesc: 'Set a master password to protect your API keys',
    setupWarning: 'This password is used to encrypt data and cannot be recovered. Please remember it.',
    setMasterPassword: 'Set Master Password',
    confirmPassword: 'Confirm Password',
    enterStrongPassword: 'Enter a strong password...',
    enterPasswordAgain: 'Enter password again...',
    passwordStrength: 'Password Strength',
    passwordRequirements: 'Password Requirements:',
    min12Chars: 'At least 12 characters',
    uppercase: 'Uppercase letter',
    lowercase: 'Lowercase letter',
    number: 'Number',
    specialChar: 'Special character',
    passwordMismatch: 'Passwords do not match',
    passwordMatch: 'Passwords match',
    createVault: 'Create Vault',
    creating: 'Creating...',
    forgotPasswordHint: 'Forgot password? Data cannot be recovered. Please remember your password.',
  },
};

export function t(key: keyof typeof translations['zh-CN'], lang: Language): string {
  return translations[lang][key] || key;
}
