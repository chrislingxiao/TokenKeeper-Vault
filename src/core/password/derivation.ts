// Password hashing using PBKDF2 and SHA-256
// MIT License - TokenKeeper Vault

const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 16; // 128 bits

/**
 * 生成随机 Salt
 */
export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
}

/**
 * 使用 PBKDF2 派生密钥
 * @param password 用户密码
 * @param salt 随机盐值
 * @returns 派生的密钥
 */
export async function deriveKey(
  password: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  // 将密码编码为 ArrayBuffer
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);

  // 导入密码作为原始密钥材料
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  // 使用 PBKDF2 派生密钥
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  return key;
}

/**
 * 仅派生密钥位（用于密码哈希）
 * @param password 用户密码
 * @param salt 随机盐值
 * @returns 派生的密钥位
 */
export async function deriveKeyBits(
  password: string,
  salt: Uint8Array
): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const keyBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return keyBits;
}

/**
 * 哈希密码（用于验证）
 * 格式: base64(salt) + ':' + base64(hash)
 * @param password 用户密码
 * @returns 密码哈希字符串
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = generateSalt();
  const hash = await deriveKeyBits(password, salt);

  // 转换为 base64
  const saltBase64 = arrayBufferToBase64(salt.buffer as ArrayBuffer);
  const hashBase64 = arrayBufferToBase64(hash);

  return `${saltBase64}:${hashBase64}`;
}

/**
 * 验证密码
 * @param password 用户输入的密码
 * @param hash 存储的密码哈希
 * @returns 是否匹配
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  const parts = hash.split(':');
  if (parts.length !== 2) {
    return false;
  }

  const [saltBase64, hashBase64] = parts;

  try {
    const salt = base64ToUint8Array(saltBase64);
    const expectedHash = base64ToArrayBuffer(hashBase64);

    const actualHash = await deriveKeyBits(password, salt);

    // 时间安全的比较
    return timingSafeEqual(new Uint8Array(expectedHash), new Uint8Array(actualHash));
  } catch {
    return false;
  }
}

/**
 * 时间安全的数组比较
 * 防止时序攻击
 */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a[i] ^ b[i];
  }

  return result === 0;
}

/**
 * ArrayBuffer 转 Base64
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Base64 转 ArrayBuffer
 */
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer as ArrayBuffer;
}

/**
 * Base64 转 Uint8Array
 */
function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
