export interface Token {
  id: string;
  name: string;
  provider: string;
  token: string;
  category: string;
  createdAt: string;
  usedIn: string[];
  icon: string;
  source?: "clipboard" | "env" | "shell" | "ide" | "docker" | "manual" | "image";
  history: { action: string; time: string }[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  tokens: Token[];
  isExpanded: boolean;
}

export interface Settings {
  autoLock: number;
  notifications: boolean;
  defaultReminderDays: number;
  language: 'zh-CN' | 'en';
  encryptionKey?: string; // Derived from password, used to encrypt tokens
}

export interface EncryptedToken {
  id: string;
  encryptedData: string;
  encryptedKey: string;
  nonce: string;
  version: number;
  updatedAt: string;
}
