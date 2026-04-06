// Simple background script for TokenKeeper Vault
// This is a plain JS file to avoid module loading issues

// Listen for installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('TokenKeeper Vault installed');
    chrome.storage.local.set({
      tk_is_locked: true,
      tk_categories: [
        { id: '1', name: 'aiModels', icon: '🤖', tokens: [], isExpanded: true },
        { id: '2', name: 'cloudServices', icon: '☁️', tokens: [], isExpanded: false },
        { id: '3', name: 'devTools', icon: '🔧', tokens: [], isExpanded: false },
        { id: '4', name: 'database', icon: '🗄️', tokens: [], isExpanded: false },
        { id: '5', name: 'communication', icon: '💬', tokens: [], isExpanded: false },
        { id: '6', name: 'payment', icon: '💳', tokens: [], isExpanded: false },
        { id: '7', name: 'apiServices', icon: '🔌', tokens: [], isExpanded: false },
      ],
      tk_settings: {
        autoLock: 5,
        notifications: true,
        defaultReminderDays: 7,
        language: 'zh-CN',
      },
    });
  }
});

// Message handler
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getTokenCount') {
    chrome.storage.local.get('tk_categories').then((result) => {
      const categories = result.tk_categories || [];
      const count = categories.reduce((sum, cat) => sum + cat.tokens.length, 0);
      sendResponse({ count });
    });
    return true;
  }
  
  if (message.action === 'getTokens') {
    chrome.storage.local.get('tk_categories').then((result) => {
      const categories = result.tk_categories || [];
      const tokens = categories.flatMap((cat) => cat.tokens);
      sendResponse({ tokens });
    });
    return true;
  }
  
  return false;
});

// Update badge on storage change
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.tk_categories) {
    const categories = changes.tk_categories.newValue || [];
    const count = categories.reduce((sum, cat) => sum + cat.tokens.length, 0);
    chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' });
    chrome.action.setBadgeBackgroundColor({ color: '#3b82f6' });
  }
});
