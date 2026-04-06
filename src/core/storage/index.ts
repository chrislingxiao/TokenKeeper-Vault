import type { Category, Settings } from '../types';

const STORAGE_KEYS = {
  CATEGORIES: 'tk_categories',
  SETTINGS: 'tk_settings',
  IS_LOCKED: 'tk_is_locked',
  ENCRYPTION_KEY: 'tk_encryption_key',
  PASSWORD_HASH: 'tk_password_hash',
  ENCRYPTION_SALT: 'tk_encryption_salt',
} as const;

// Session storage for ephemeral state (survives SW restart, clears on browser close)
const SESSION_KEYS = {
  SESSION_ACTIVE: 'tk_session_active',
  LAST_ACTIVITY: 'tk_last_activity',
} as const;

export class StorageService {
  // ===== Local Storage (Persistent) =====
  
  static async getCategories(): Promise<Category[]> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.CATEGORIES);
    return (result[STORAGE_KEYS.CATEGORIES] as Category[]) || defaultCategories;
  }

  static async setCategories(categories: Category[]): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.CATEGORIES]: categories });
  }

  static async getSettings(): Promise<Settings> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
    const stored = result[STORAGE_KEYS.SETTINGS] as Partial<Settings> | undefined;
    return { ...defaultSettings, ...stored };
  }

  static async setSettings(settings: Settings): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
  }

  static async getIsLocked(): Promise<boolean> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.IS_LOCKED);
    return (result[STORAGE_KEYS.IS_LOCKED] as boolean) ?? true;
  }

  static async setIsLocked(isLocked: boolean): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.IS_LOCKED]: isLocked });
  }

  // ===== Session Storage (Ephemeral) =====
  
  static async isSessionActive(): Promise<boolean> {
    const result = await chrome.storage.session.get(SESSION_KEYS.SESSION_ACTIVE);
    return (result[SESSION_KEYS.SESSION_ACTIVE] as boolean) ?? false;
  }

  static async setSessionActive(active: boolean): Promise<void> {
    await chrome.storage.session.set({ 
      [SESSION_KEYS.SESSION_ACTIVE]: active,
      [SESSION_KEYS.LAST_ACTIVITY]: Date.now()
    });
  }

  static async updateLastActivity(): Promise<void> {
    await chrome.storage.session.set({ [SESSION_KEYS.LAST_ACTIVITY]: Date.now() });
  }

  // ===== Password & Encryption =====
  
  static async getPasswordHash(): Promise<string | null> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.PASSWORD_HASH);
    return (result[STORAGE_KEYS.PASSWORD_HASH] as string) || null;
  }

  static async setPasswordHash(hash: string): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.PASSWORD_HASH]: hash });
  }

  static async getEncryptionSalt(): Promise<Uint8Array> {
    const result = await chrome.storage.local.get(STORAGE_KEYS.ENCRYPTION_SALT);
    const stored = result[STORAGE_KEYS.ENCRYPTION_SALT] as string;
    if (stored) {
      // Convert base64 back to Uint8Array
      const binary = atob(stored);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }
    // Return empty array if not set
    return new Uint8Array(16);
  }

  static async setEncryptionSalt(salt: Uint8Array): Promise<void> {
    // Convert Uint8Array to base64
    let binary = '';
    for (let i = 0; i < salt.byteLength; i++) {
      binary += String.fromCharCode(salt[i]);
    }
    const base64 = btoa(binary);
    await chrome.storage.local.set({ [STORAGE_KEYS.ENCRYPTION_SALT]: base64 });
  }

  // ===== Clear All =====
  
  static async clearAll(): Promise<void> {
    await chrome.storage.local.remove([
      STORAGE_KEYS.CATEGORIES,
      STORAGE_KEYS.SETTINGS,
      STORAGE_KEYS.IS_LOCKED,
      STORAGE_KEYS.ENCRYPTION_KEY,
      STORAGE_KEYS.PASSWORD_HASH,
      STORAGE_KEYS.ENCRYPTION_SALT,
    ]);
    await chrome.storage.session.remove([
      SESSION_KEYS.SESSION_ACTIVE,
      SESSION_KEYS.LAST_ACTIVITY,
    ]);
  }

  // ===== Reactive Listeners =====
  
  static onCategoriesChanged(callback: (categories: Category[]) => void): () => void {
    const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes[STORAGE_KEYS.CATEGORIES]) {
        callback((changes[STORAGE_KEYS.CATEGORIES].newValue || []) as Category[]);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }

  static onSettingsChanged(callback: (settings: Settings) => void): () => void {
    const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes[STORAGE_KEYS.SETTINGS]) {
        const stored = changes[STORAGE_KEYS.SETTINGS].newValue as Partial<Settings> | undefined;
        callback({ ...defaultSettings, ...stored });
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }
}

// Default categories
const defaultCategories: Category[] = [
  { id: '1', name: 'aiModels', icon: '🤖', tokens: [], isExpanded: true },
  { id: '2', name: 'cloudServices', icon: '☁️', tokens: [], isExpanded: false },
  { id: '3', name: 'devTools', icon: '🔧', tokens: [], isExpanded: false },
  { id: '4', name: 'database', icon: '🗄️', tokens: [], isExpanded: false },
  { id: '5', name: 'communication', icon: '💬', tokens: [], isExpanded: false },
  { id: '6', name: 'payment', icon: '💳', tokens: [], isExpanded: false },
  { id: '7', name: 'apiServices', icon: '🔌', tokens: [], isExpanded: false },
];

// Default settings
const defaultSettings: Settings = {
  autoLock: 5,
  notifications: true,
  defaultReminderDays: 7,
  language: 'en',
};
