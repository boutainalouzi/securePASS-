import { PASSPHRASE_WORDS } from './wordlist.js';

export const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?/',
};

const SIMILAR_CHARS = new Set(['O', '0', 'I', 'l', '1', '|']);
const AMBIGUOUS_SYMBOLS = new Set(['{', '}', '[', ']', '(', ')', '/', '\\', '\'', '"', '`', '~', ',', ';', ':', '.', '<', '>']);

/**
 * Returns the active Web Crypto API implementation.
 * Throws if CSPRNG is unavailable rather than falling back to Math.random().
 */
function getCrypto() {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== 'function') {
    throw new Error('Web Crypto API (crypto.getRandomValues) is unavailable in this environment.');
  }
  return cryptoApi;
}

/**
 * Generates an unbiased random integer in [0, max) using rejection sampling
 * over 32-bit unsigned integers from crypto.getRandomValues().
 */
export function secureRandomInt(max) {
  if (!Number.isInteger(max) || max <= 0) {
    throw new Error('max must be a positive integer.');
  }
  if (max === 1) return 0;

  const cryptoApi = getCrypto();
  const maxUint32 = 0x100000000;
  const limit = Math.floor(maxUint32 / max) * max;
  const buffer = new Uint32Array(1);

  while (true) {
    cryptoApi.getRandomValues(buffer);
    const value = buffer[0];
    if (value < limit) {
      return value % max;
    }
  }
}

/**
 * Unbiased Fisher-Yates shuffle backed by rejection-sampled CSPRNG.
 */
export function secureShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function filterCharset(charset, { excludeSimilar, excludeAmbiguous }) {
  return Array.from(charset)
    .filter((ch) => {
      if (excludeSimilar && SIMILAR_CHARS.has(ch)) return false;
      if (excludeAmbiguous && AMBIGUOUS_SYMBOLS.has(ch)) return false;
      return true;
    })
    .join('');
}

/**
 * Builds filtered character categories based on user options.
 */
export function buildCharacterPool(options = {}) {
  const {
    uppercase = true,
    lowercase = true,
    numbers = true,
    symbols = true,
    excludeSimilar = false,
    excludeAmbiguous = false,
    customCharset = '',
  } = options;

  const categories = [];
  const filterOpts = { excludeSimilar, excludeAmbiguous };

  if (uppercase) {
    const filtered = filterCharset(CHAR_SETS.uppercase, filterOpts);
    if (filtered.length > 0) categories.push(filtered);
  }
  if (lowercase) {
    const filtered = filterCharset(CHAR_SETS.lowercase, filterOpts);
    if (filtered.length > 0) categories.push(filtered);
  }
  if (numbers) {
    const filtered = filterCharset(CHAR_SETS.numbers, filterOpts);
    if (filtered.length > 0) categories.push(filtered);
  }
  if (symbols) {
    const filtered = filterCharset(CHAR_SETS.symbols, filterOpts);
    if (filtered.length > 0) categories.push(filtered);
  }

  const sanitizedCustom = Array.from(new Set(Array.from(customCharset || '').filter((c) => !/\s/.test(c)))).join('');
  const filteredCustom = filterCharset(sanitizedCustom, filterOpts);
  if (filteredCustom.length > 0) {
    categories.push(filteredCustom);
  }

  const combinedSet = new Set();
  for (const cat of categories) {
    for (const ch of cat) {
      combinedSet.add(ch);
    }
  }

  return {
    categories,
    pool: Array.from(combinedSet).join(''),
  };
}

/**
 * Generates a single cryptographically random password guaranteeing
 * representation from every active character category.
 */
export function generateSecurePassword(options = {}) {
  const length = Math.min(64, Math.max(8, Number(options.length) || 16));
  const { categories, pool } = buildCharacterPool(options);

  if (!pool.length || categories.length === 0) {
    throw new Error('NO_CHARSET_SELECTED');
  }

  const chars = [];

  // Guarantee at least one character from each enabled category
  const guaranteedCount = Math.min(length, categories.length);
  const shuffledCategories = secureShuffle(categories);
  for (let i = 0; i < guaranteedCount; i++) {
    const cat = shuffledCategories[i];
    chars.push(cat[secureRandomInt(cat.length)]);
  }

  // Fill remaining positions uniformly from the full pool
  while (chars.length < length) {
    chars.push(pool[secureRandomInt(pool.length)]);
  }

  const password = secureShuffle(chars).join('');
  const entropyBits = Math.round(length * Math.log2(pool.length) * 10) / 10;

  return {
    password,
    length,
    poolSize: pool.length,
    entropyBits,
  };
}

/**
 * Generates a batch of cryptographically secure passwords.
 */
export function generateMultiplePasswords(count = 5, options = {}) {
  const safeCount = Math.min(12, Math.max(1, Number(count) || 1));
  const results = [];
  for (let i = 0; i < safeCount; i++) {
    results.push(generateSecurePassword(options));
  }
  return results;
}

/**
 * Generates a memorable passphrase from the local word list using CSPRNG.
 */
export function generatePassphrase(options = {}) {
  const wordCount = Math.min(10, Math.max(4, Number(options.wordCount) || 5));
  const separator = typeof options.separator === 'string' ? options.separator : '-';
  const capitalize = options.capitalize !== false;
  const includeNumber = Boolean(options.includeNumber);

  const selected = [];
  for (let i = 0; i < wordCount; i++) {
    const idx = secureRandomInt(PASSPHRASE_WORDS.length);
    let word = PASSPHRASE_WORDS[idx];
    if (capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    selected.push(word);
  }

  if (includeNumber) {
    const targetIdx = secureRandomInt(selected.length);
    const num = secureRandomInt(90) + 10; // two-digit suffix 10..99
    selected[targetIdx] = `${selected[targetIdx]}${num}`;
  }

  const passphrase = selected.join(separator);
  const wordEntropy = wordCount * Math.log2(PASSPHRASE_WORDS.length);
  const numberBonus = includeNumber ? Math.log2(90) + Math.log2(wordCount) : 0;
  const entropyBits = Math.round((wordEntropy + numberBonus) * 10) / 10;

  return {
    password: passphrase,
    wordCount,
    dictionarySize: PASSPHRASE_WORDS.length,
    entropyBits,
  };
}
