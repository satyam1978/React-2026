import CryptoJS from 'crypto-js';

export const API_URL =
  import.meta.env.VITE_API_URL || '/drypad_backend/api.php';

export const THEME_COLORS = [
  { name: 'yellow', code: '#fef08a' },
  { name: 'green', code: '#bbf7d0' },
  { name: 'blue', code: '#bfdbfe' },
  { name: 'red', code: '#fecaca' },
  { name: 'gray', code: '#e5e7eb' },
];

export const secureEncrypt = (data, secret) => CryptoJS.AES.encrypt(data, secret).toString();
const PIN_VERIFIER_TEXT = 'drypad-encryption-pin-verifier-v1';

export const createPinVerifier = (secret) =>
  CryptoJS.AES.encrypt(PIN_VERIFIER_TEXT, secret).toString();

export const verifyPinVerifier = (secret, verifier) => {
  try {
    const bytes = CryptoJS.AES.decrypt(verifier, secret);
    return bytes.toString(CryptoJS.enc.Utf8) === PIN_VERIFIER_TEXT;
  } catch {
    return false;
  }
};

export const secureDecrypt = (data, isEncrypted, secret) => {
  if (!isEncrypted) return data; 
  if (!secret) return "🔒 [Locked - Enter PIN]";
  try {
    const bytes = CryptoJS.AES.decrypt(data, secret);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    if (!originalText) return decodeURIComponent(atob(data));
    return originalText;
  } catch {
    try { return decodeURIComponent(atob(data)); } catch { return "🔒 [Decryption Failed]"; }
  } 
};

export const generateAuthCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();
export const isStrongPassword = (pass) => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/.test(pass);