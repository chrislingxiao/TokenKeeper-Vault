// Background service worker for TokenKeeper Vault

console.log('TokenKeeper Vault background script loaded');

// Listen for installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('TokenKeeper Vault installed', details.reason);
  if (details.reason === 'install') {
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
        language: 'en',
      },
    });
  }
});

// Auto-lock alarm handler
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'autoLockWarning') {
    // Check if notifications are enabled
    const result = await chrome.storage.local.get('tk_settings');
    const settings = (result.tk_settings || { notifications: true }) as { notifications: boolean };
    
    if (!settings.notifications) return;
    
    // Show warning notification
    chrome.notifications.create('autoLockWarning', {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: 'TokenKeeper Vault',
      message: 'Vault will auto-lock soon. Please save your work.',
      priority: 1,
    });
  }
  
  if (alarm.name === 'autoLock') {
    // Perform actual lock
    await chrome.storage.local.set({ tk_is_locked: true });
    
    // Notify popup if it's open
    chrome.runtime.sendMessage({ action: 'locked' }).catch(() => {
      // Popup might not be open, ignore error
    });
  }
});

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId === 'autoLockWarning') {
    // Open popup when notification is clicked
    chrome.action.openPopup();
    chrome.notifications.clear(notificationId);
  }
});

// Simple message handler
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('Received message:', message);
  
  if (message.action === 'getTokens') {
    chrome.storage.local.get('tk_categories').then((result) => {
      const categories = (result.tk_categories || []) as any[];
      const tokens = categories.flatMap((cat: any) => cat.tokens);
      sendResponse({ tokens });
    });
    return true;
  }
  
  if (message.action === 'scheduleAutoLock') {
    const minutes = message.minutes || 5;
    
    // Clear existing alarms
    chrome.alarms.clear('autoLockWarning');
    chrome.alarms.clear('autoLock');
    
    if (minutes > 0) {
      // Schedule warning 30 seconds before lock
      const warningTime = Math.max(0.5, minutes - 0.5);
      chrome.alarms.create('autoLockWarning', { delayInMinutes: warningTime });
      
      // Schedule actual lock
      chrome.alarms.create('autoLock', { delayInMinutes: minutes });
    }
    
    sendResponse({ success: true });
    return true;
  }
  
  if (message.action === 'cancelAutoLock') {
    chrome.alarms.clear('autoLockWarning');
    chrome.alarms.clear('autoLock');
    sendResponse({ success: true });
    return true;
  }
  
  return false;
});
