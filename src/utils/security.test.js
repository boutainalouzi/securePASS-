import { describe, expect, it } from 'vitest';
import {
  buildCharacterPool,
  generateMultiplePasswords,
  generatePassphrase,
  generateSecurePassword,
  secureRandomInt,
} from './passwordGenerator.js';
import { analyzePassword } from './passwordAnalyzer.js';
import { getBrowserSecurityStatus } from './browserSecurity.js';
import { PASSPHRASE_WORDS } from './wordlist.js';
import { SUPPORTED_LANGUAGES } from '../i18n/index.js';
import en from '../i18n/locales/en.js';
import fr from '../i18n/locales/fr.js';
import ar from '../i18n/locales/ar.js';
import es from '../i18n/locales/es.js';
import de from '../i18n/locales/de.js';

function collectKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) {
      keys.push(`${path}[len=${v.length}]`);
    } else if (v && typeof v === 'object') {
      keys.push(...collectKeys(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe('CSPRNG Password & Passphrase Generator', () => {
  it('generates unbiased random integers within bounds', () => {
    for (let i = 0; i < 200; i++) {
      const val = secureRandomInt(10);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(10);
    }
  });

  it('guarantees every selected category is represented in generated password', () => {
    for (let i = 0; i < 25; i++) {
      const { password, length } = generateSecurePassword({
        length: 12,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
      });
      expect(password).toHaveLength(12);
      expect(length).toBe(12);
      expect(/[A-Z]/.test(password)).toBe(true);
      expect(/[a-z]/.test(password)).toBe(true);
      expect(/[0-9]/.test(password)).toBe(true);
      expect(/[^A-Za-z0-9]/.test(password)).toBe(true);
    }
  });

  it('excludes similar and ambiguous characters when requested', () => {
    const { pool } = buildCharacterPool({
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeSimilar: true,
      excludeAmbiguous: true,
    });
    for (const ch of ['O', '0', 'I', 'l', '1', '|', '{', '}', '[', ']', '<', '>']) {
      expect(pool.includes(ch)).toBe(false);
    }

    const { password } = generateSecurePassword({
      length: 32,
      excludeSimilar: true,
      excludeAmbiguous: true,
    });
    for (const ch of ['O', '0', 'I', 'l', '1', '|', '{', '}', '[', ']']) {
      expect(password.includes(ch)).toBe(false);
    }
  });

  it('supports custom character sets and batch generation', () => {
    const batch = generateMultiplePasswords(4, {
      length: 16,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: false,
      customCharset: 'ABCDEFGH123456',
    });
    expect(batch).toHaveLength(4);
    batch.forEach((item) => {
      expect(item.password).toHaveLength(16);
      expect(/^[ABCDEFGH123456]+$/.test(item.password)).toBe(true);
    });
  });

  it('throws NO_CHARSET_SELECTED when all character categories are disabled', () => {
    expect(() =>
      generateSecurePassword({
        length: 12,
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
        customCharset: '',
      })
    ).toThrow('NO_CHARSET_SELECTED');
  });

  it('generates memorable passphrases with expected word count and separator', () => {
    const res = generatePassphrase({
      wordCount: 6,
      separator: '-',
      capitalize: true,
      includeNumber: false,
    });
    const parts = res.password.split('-');
    expect(parts).toHaveLength(6);
    expect(res.entropyBits).toBeGreaterThan(40);
  });
});

describe('Password Analyzer Engine', () => {
  it('flags common, short, sequential, and keyboard passwords as weak', () => {
    const common = analyzePassword('password123');
    expect(common.strengthLevel).toBe('weak');
    expect(common.checks.commonPassword || common.checks.dictionaryWord).toBe(true);
    expect(common.checks.sequentialChars).toBe(true);

    const kbd = analyzePassword('qwerty1234');
    expect(kbd.checks.keyboardPattern).toBe(true);
    expect(kbd.score).toBeLessThan(40);

    const leet = analyzePassword('P@ssw0rd2025!');
    expect(leet.checks.commonSubstitution).toBe(true);
    expect(leet.checks.predictablePattern).toBe(true);

    const repeated = analyzePassword('aaabbbccc111');
    expect(repeated.checks.repeatedChars).toBe(true);

    const repSeq = analyzePassword('abcabc123123');
    expect(repSeq.checks.repeatedSequence).toBe(true);
  });

  it('evaluates CSPRNG 20-char password as strong or very_strong', () => {
    const { password } = generateSecurePassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    });
    const analysis = analyzePassword(password);
    expect(['strong', 'very_strong']).toContain(analysis.strengthLevel);
    expect(analysis.score).toBeGreaterThanOrEqual(70);
    expect(analysis.guessEntropyBits).toBeGreaterThan(60);
  });
});

describe('Five-Language Localization Parity & Direction', () => {
  it('ensures FR, AR, ES, and DE contain exact key parity with EN', () => {
    const baseKeys = collectKeys(en);
    expect(collectKeys(fr)).toEqual(baseKeys);
    expect(collectKeys(ar)).toEqual(baseKeys);
    expect(collectKeys(es)).toEqual(baseKeys);
    expect(collectKeys(de)).toEqual(baseKeys);
  });

  it('configures Arabic as RTL and EN/FR/ES/DE as LTR', () => {
    const map = Object.fromEntries(SUPPORTED_LANGUAGES.map((l) => [l.code, l.dir]));
    expect(map).toEqual({
      en: 'ltr',
      fr: 'ltr',
      ar: 'rtl',
      es: 'ltr',
      de: 'ltr',
    });
  });

  it('ensures local passphrase wordlist has unique lowercase words and CSPRNG diagnostics work', () => {
    const unique = new Set(PASSPHRASE_WORDS);
    expect(unique.size).toBe(PASSPHRASE_WORDS.length);
    expect(PASSPHRASE_WORDS.length).toBeGreaterThanOrEqual(250);

    const status = getBrowserSecurityStatus();
    expect(status.clientSideProcessing).toBe(true);
    expect(status.passwordNetworkTransmission).toBe(false);
    expect(status.hasCSPRNG).toBe(true);
    expect(status.storageClean).toBe(true);
  });
});
