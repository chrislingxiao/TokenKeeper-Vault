// Content script for TokenKeeper Vault
// Minimal implementation - auto-fill removed as per Phase 1 requirements

import { isExtensionContextValid } from '../../utils/messaging';

// Check if extension context is valid before any chrome.* call
function checkContext(): boolean {
  if (!isExtensionContextValid()) {
    console.log('[TokenKeeper] Extension context invalid, script orphaned');
    return false;
  }
  return true;
}

// Listen for messages from service worker
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!checkContext()) {
    sendResponse({ error: 'Context invalid' });
    return false;
  }
  
  if (message.type === 'PING') {
    sendResponse({ pong: true });
    return false;
  }
  
  return false;
});
