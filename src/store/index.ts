import { create } from 'zustand';
import type { Token, Category, Settings } from '../core/types';
import { StorageService } from '../core/storage';

interface TokenStore {
  categories: Category[];
  settings: Settings;
  searchQuery: string;
  selectedToken: Token | null;
  isAddModalOpen: boolean;
  isEditModalOpen: boolean;
  isActionMenuOpen: boolean;
  actionMenuToken: Token | null;
  isCategoryViewOpen: boolean;
  selectedCategoryForView: Category | null;
  isSettingsOpen: boolean;
  isLocked: boolean;
  isLoading: boolean;
  isFirstUse: boolean;
  encryptionKey: CryptoKey | null;

  // Actions
  init: () => Promise<() => void>;
  openCategoryView: (category: Category) => void;
  closeCategoryView: () => void;
  openActionMenu: (token: Token) => void;
  closeActionMenu: () => void;
  setSearchQuery: (query: string) => void;
  selectToken: (token: Token | null) => void;
  openAddModal: () => void;
  closeAddModal: () => void;
  openEditModal: () => void;
  closeEditModal: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  setLanguage: (language: 'zh-CN' | 'en') => Promise<void>;
  addToken: (token: Token) => Promise<void>;
  updateToken: (id: string, updates: Partial<Token>) => Promise<void>;
  deleteToken: (id: string) => Promise<void>;
  lockApp: () => Promise<void>;
  unlockApp: (password: string) => Promise<boolean>;
  setupPassword: (password: string) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  decryptTokenValue: (encryptedTokenString: string) => Promise<string>;
  importData: (data: { categories: Category[]; settings: Settings }, oldPassword: string) => Promise<void>;
}

export const useTokenStore = create<TokenStore>((set, get) => ({
  categories: [],
  settings: {
    autoLock: 5,
    notifications: true,
    defaultReminderDays: 7,
    language: 'en',
  },
  searchQuery: '',
  selectedToken: null,
  isAddModalOpen: false,
  isEditModalOpen: false,
  isActionMenuOpen: false,
  actionMenuToken: null,
  isCategoryViewOpen: false,
  selectedCategoryForView: null,
  isSettingsOpen: false,
  isLocked: true,
  isLoading: true,
  isFirstUse: false,
  encryptionKey: null,

  init: async () => {
    // Check if password is set (first use)
    const passwordHash = await StorageService.getPasswordHash();
    const isFirstUse = !passwordHash;
    
    // Check session status - if session is not active, force lock
    const sessionActive = await StorageService.isSessionActive();
    const storedIsLocked = await StorageService.getIsLocked();
    const shouldBeLocked = isFirstUse ? false : (storedIsLocked || !sessionActive);
    
    // If should be locked but storage says unlocked, fix it
    if (shouldBeLocked && !storedIsLocked) {
      await StorageService.setIsLocked(true);
    }
    
    // Initial load
    let [categories, settings] = await Promise.all([
      StorageService.getCategories(),
      StorageService.getSettings(),
    ]);
    
    // Force default language to 'en' on first use
    if (isFirstUse) {
      settings = { ...settings, language: 'en' };
    }
    
    // If should be unlocked but we have no encryption key (e.g., after extension reload),
    // we must force lock because we can't decrypt tokens without the key
    const finalIsLocked = shouldBeLocked;
    if (!finalIsLocked) {
      console.log('Init: session appears unlocked but encryptionKey will be null - forcing lock')
      await StorageService.setIsLocked(true);
    }
    
    set({ categories, settings, isLocked: !finalIsLocked ? true : finalIsLocked, isLoading: false, isFirstUse });

    // Set up reactive listeners for cross-context sync
    const unsubscribeCategories = StorageService.onCategoriesChanged((categories) => {
      set({ categories });
    });

    const unsubscribeSettings = StorageService.onSettingsChanged((settings) => {
      set({ settings });
    });

    // Listen for lock state changes (from background auto-lock)
    const lockStateListener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes.tk_is_locked) {
        const isLocked = changes.tk_is_locked.newValue;
        if (isLocked) {
          set({ isLocked: true, encryptionKey: null });
        }
      }
    };
    chrome.storage.onChanged.addListener(lockStateListener);

    // Listen for messages from background
    const messageListener = (message: any) => {
      if (message.action === 'locked') {
        set({ isLocked: true, encryptionKey: null });
      }
    };
    chrome.runtime.onMessage.addListener(messageListener);

    // Return cleanup function
    return () => {
      unsubscribeCategories();
      unsubscribeSettings();
      chrome.storage.onChanged.removeListener(lockStateListener);
      chrome.runtime.onMessage.removeListener(messageListener);
    };
  },

  lockApp: async () => {
    await StorageService.setIsLocked(true);
    await StorageService.setSessionActive(false);
    set({ isLocked: true, encryptionKey: null });
    
    // Cancel auto-lock alarm
    chrome.runtime.sendMessage({ action: 'cancelAutoLock' }).catch(() => {});
  },

  unlockApp: async (password: string) => {
    // Verify password
    const passwordHash = await StorageService.getPasswordHash();
    if (!passwordHash) {
      console.log('unlockApp: no password hash found')
      return false;
    }
    
    const { verifyPassword, deriveKey } = await import('../core/password');
    
    const isValid = await verifyPassword(password, passwordHash);
    console.log('unlockApp: password valid:', isValid)
    if (!isValid) {
      return false;
    }
    
    // Derive encryption key
    const salt = await StorageService.getEncryptionSalt();
    const key = await deriveKey(password, salt);
    
    await StorageService.setIsLocked(false);
    await StorageService.setSessionActive(true);
    await StorageService.updateLastActivity();
    set({ isLocked: false, encryptionKey: key });
    
    // Schedule auto-lock alarm
    const settings = get().settings;
    chrome.runtime.sendMessage({ 
      action: 'scheduleAutoLock', 
      minutes: settings.autoLock 
    }).catch(() => {});
    
    return true;
  },

  setupPassword: async (password: string) => {
    const { hashPassword, deriveKey, generateSalt } = await import('../core/password');
    
    // Hash password for storage
    const passwordHash = await hashPassword(password);
    await StorageService.setPasswordHash(passwordHash);
    
    // Generate salt and derive encryption key
    const salt = generateSalt();
    await StorageService.setEncryptionSalt(salt);
    const key = await deriveKey(password, salt);
    
    await StorageService.setIsLocked(false);
    await StorageService.setSessionActive(true);
    set({ isLocked: false, isFirstUse: false, encryptionKey: key });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  openCategoryView: (category) => set({ isCategoryViewOpen: true, selectedCategoryForView: category }),
  closeCategoryView: () => set({ isCategoryViewOpen: false, selectedCategoryForView: null }),
  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  openActionMenu: (token) => set({ isActionMenuOpen: true, actionMenuToken: token, selectedToken: token }),
  closeActionMenu: () => set({ isActionMenuOpen: false, actionMenuToken: null }),

  selectToken: (token) => set({ selectedToken: token }),

  openAddModal: () => set({ isAddModalOpen: true }),
  closeAddModal: () => set({ isAddModalOpen: false }),

  openEditModal: () => set({ isEditModalOpen: true }),
  closeEditModal: () => set({ isEditModalOpen: false, selectedToken: null }),

  updateSettings: async (newSettings) => {
    const settings = { ...get().settings, ...newSettings };
    await StorageService.setSettings(settings);
    set({ settings });
  },

  setLanguage: async (language) => {
    const settings = { ...get().settings, language };
    await StorageService.setSettings(settings);
    set({ settings });
  },

  addToken: async (token) => {
    const key = get().encryptionKey;
    if (!key) {
      throw new Error('Not unlocked');
    }
    
    // Encrypt the token value
    const { encrypt } = await import('../core/crypto/encryption');
    const encrypted = await encrypt(token.token, key);
    
    const tokenToStore: Token = {
      ...token,
      token: JSON.stringify(encrypted), // Store encrypted data as string
    };
    
    console.log('Adding token:', tokenToStore, 'to category:', token.category);
    console.log('Available categories:', get().categories.map(c => ({ id: c.id, name: c.name })));
    
    const categories = get().categories.map((cat) => {
      const catIdMatch = cat.id === token.category;
      const catNameMatch = cat.name.toLowerCase() === (token.category || '').toLowerCase();
      console.log(`Checking cat ${cat.name}: idMatch=${catIdMatch}, nameMatch=${catNameMatch}`);
      if (catIdMatch || catNameMatch) {
        // Check if token already exists (by id)
        const exists = cat.tokens.some((t) => t.id === token.id);
        if (exists) {
          return cat;
        }
        return { ...cat, tokens: [tokenToStore, ...cat.tokens] };
      }
      return cat;
    });
    await StorageService.setCategories(categories);
    set({ categories });
  },

  updateToken: async (id, updates) => {
    const key = get().encryptionKey;
    if (!key) {
      throw new Error('Not unlocked');
    }
    
    const { encrypt } = await import('../core/crypto/encryption');
    let updatedToken: Token | null = null;
    let originalIndex = -1;
    let sourceCategoryId: string | null = null;
    let newTokenValue: string | undefined;

    // Encrypt if token value is being updated
    if (updates.token) {
      const encrypted = await encrypt(updates.token, key);
      newTokenValue = JSON.stringify(encrypted);
    }

    // Find token and get its position
    get().categories.forEach((cat) => {
      const tokenIndex = cat.tokens.findIndex((t) => t.id === id);
      if (tokenIndex !== -1) {
        originalIndex = tokenIndex;
        sourceCategoryId = cat.id;
        updatedToken = { ...cat.tokens[tokenIndex], ...updates };
        
        // Apply encrypted token value
        if (newTokenValue) {
          (updatedToken as Token).token = newTokenValue;
        }
      }
    });

    if (!updatedToken) return;

    // Build new categories array
    const categories = get().categories.map((cat) => {
      // Remove from source category
      if (cat.id === sourceCategoryId) {
        // If same category, update in place
        if (!updates.category || updates.category === cat.id || updates.category === cat.name) {
          const newTokens = [...cat.tokens];
          newTokens[originalIndex] = updatedToken as Token;
          return { ...cat, tokens: newTokens };
        }
        // Different category, remove from here
        return { ...cat, tokens: cat.tokens.filter((t) => t.id !== id) };
      }
      
      // Add to target category at same position
      if (updates.category && (cat.id === updates.category || cat.name === updates.category)) {
        const newTokens = [...cat.tokens];
        const insertIndex = Math.min(originalIndex, newTokens.length);
        newTokens.splice(insertIndex, 0, updatedToken as Token);
        return { ...cat, tokens: newTokens };
      }
      
      return cat;
    });

    await StorageService.setCategories(categories);
    set({ categories });
  },

  deleteToken: async (id) => {
    const categories = get().categories.map((cat) => ({
      ...cat,
      tokens: cat.tokens.filter((token) => token.id !== id),
    }));
    await StorageService.setCategories(categories);
    set({ categories });
  },

  decryptTokenValue: async (encryptedTokenString: string): Promise<string> => {
    const key = get().encryptionKey;
    const isLocked = get().isLocked;
    console.log('decryptTokenValue - encryptionKey exists:', !!key, 'isLocked:', isLocked)
    if (!key) {
      throw new Error('Not unlocked');
    }
    
    try {
      const { decrypt } = await import('../core/crypto/encryption');
      const encryptedData = JSON.parse(encryptedTokenString);
      return await decrypt(encryptedData, key);
    } catch (err) {
      console.error('Decryption error:', err)
      // If decryption fails, throw error instead of returning plaintext
      throw new Error('Failed to decrypt token: ' + (err instanceof Error ? err.message : String(err)));
    }
  },

  importData: async (data: { categories: Category[]; settings: Settings; salt?: number[]; passwordHash?: string }, oldPassword: string) => {
    // Validate data structure
    if (!data.categories || !Array.isArray(data.categories)) {
      throw new Error('Invalid import data: missing categories');
    }
    
    const currentKey = get().encryptionKey;
    if (!currentKey) {
      throw new Error('Not unlocked');
    }
    
    // Derive key from old password to decrypt imported tokens
    const { deriveKey } = await import('../core/password');
    // Use salt from backup if available, otherwise fall back to current salt
    const salt = data.salt ? new Uint8Array(data.salt) : await StorageService.getEncryptionSalt();
    const oldKey = await deriveKey(oldPassword, salt);
    
    const { encrypt, decrypt } = await import('../core/crypto/encryption');
    
    // Re-encrypt all tokens with current key
    const reEncryptedCategories = await Promise.all(
      data.categories.map(async (cat) => ({
        ...cat,
        tokens: await Promise.all(
          cat.tokens.map(async (token) => {
            try {
              // Decrypt with old key
              const encryptedData = JSON.parse(token.token);
              const decrypted = await decrypt(encryptedData, oldKey);
              // Re-encrypt with current key
              const newEncrypted = await encrypt(decrypted, currentKey);
              return {
                ...token,
                token: JSON.stringify(newEncrypted),
              };
            } catch (err) {
              console.error('Failed to re-encrypt token:', token.id, err);
              throw new Error('Failed to decrypt imported token with provided password');
            }
          })
        ),
      }))
    );
    
    // Import re-encrypted categories
    await StorageService.setCategories(reEncryptedCategories);
    
    // Import settings (preserve current language preference)
    const currentLang = get().settings.language;
    const newSettings = { ...data.settings, language: currentLang };
    await StorageService.setSettings(newSettings);
    
    // Update state
    set({ 
      categories: reEncryptedCategories, 
      settings: newSettings,
      isLocked: false,
    });
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    // Verify old password
    const isValid = await get().unlockApp(oldPassword);
    if (!isValid) {
      throw new Error('Invalid old password');
    }
    
    const currentKey = get().encryptionKey;
    if (!currentKey) {
      throw new Error('Not unlocked');
    }
    
    const { deriveKey, hashPassword } = await import('../core/password');
    const { encrypt, decrypt } = await import('../core/crypto/encryption');
    
    // Generate new salt and derive new key
    const newSalt = crypto.getRandomValues(new Uint8Array(16));
    const newKey = await deriveKey(newPassword, newSalt);
    
    // Hash new password
    const newPasswordHash = await hashPassword(newPassword);
    
    // Re-encrypt all tokens with new key
    const categories = get().categories;
    const reEncryptedCategories = await Promise.all(
      categories.map(async (cat) => ({
        ...cat,
        tokens: await Promise.all(
          cat.tokens.map(async (token) => {
            // Decrypt with old key
            const encryptedData = JSON.parse(token.token);
            const decrypted = await decrypt(encryptedData, currentKey);
            // Re-encrypt with new key
            const newEncrypted = await encrypt(decrypted, newKey);
            return {
              ...token,
              token: JSON.stringify(newEncrypted),
            };
          })
        ),
      }))
    );
    
    // Save new password hash and salt
    await StorageService.setPasswordHash(newPasswordHash);
    await StorageService.setEncryptionSalt(newSalt);
    
    // Save re-encrypted categories
    await StorageService.setCategories(reEncryptedCategories);
    
    // Update state with new key
    set({ 
      categories: reEncryptedCategories,
      encryptionKey: newKey,
    });
  },
}));
