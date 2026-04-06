// Messaging utilities following MV3 best practices

export type AsyncMessageHandler = (
  message: any,
  sender: chrome.runtime.MessageSender
) => Promise<any>;

/**
 * Wrap async handlers to avoid the return-true trap
 * Chrome checks for literal `true`, not `Promise<true>`
 */
export function asyncHandler(fn: AsyncMessageHandler) {
  return (
    message: any,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: any) => void
  ): true => {
    fn(message, sender)
      .then(result => sendResponse({ __ok: true, result }))
      .catch(err => sendResponse({ 
        __ok: false, 
        error: err.message,
        stack: err.stack 
      }));
    return true; // literal boolean true, critical for async
  };
}

/**
 * Client-side unwrapper for asyncHandler responses
 */
export async function sendMessage<T>(message: any): Promise<T> {
  const response = await chrome.runtime.sendMessage(message);
  if (response?.__ok === false) {
    const err = new Error(response.error);
    if (response.stack) console.error('Server stack:', response.stack);
    throw err;
  }
  return response?.__ok ? response.result : response;
}

/**
 * Check if extension context is still valid
 * Use before any chrome.runtime call in content scripts
 */
export function isExtensionContextValid(): boolean {
  try { 
    return !!chrome.runtime?.id; 
  } catch { 
    return false; 
  }
}
