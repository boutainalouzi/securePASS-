import zxcvbn from 'zxcvbn';

const COMMON_PASSWORDS_SET = new Set([
  'password', '123456', '12345678', '123456789', 'qwerty', 'abc123', 'letmein',
  'monkey', '111111', 'dragon', 'baseball', 'football', 'iloveyou', 'admin',
  'welcome', 'master', 'sunshine', 'princess', 'passw0rd', 'p@ssword', 'p@ssw0rd',
  'qwerty123', '1234567890', 'admin123', 'root', 'toor', 'password1', 'password123',
  'changeme', 'secret', 'trustno1', 'superman', 'batman', 'shadow', 'charlie',
]);

const KEYBOARD_PATTERNS = [
  'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', '0987654321',
  'qwerty', 'qwertz', 'azerty', 'asdfgh', 'zxcvbn', '1qaz2wsx', '1q2w3e4r',
  '!qaz@wsx', 'qazwsx', 'zaq12wsx', 'poiuytrewq', 'lkjhgfdsa', 'mnbvcxz',
];

const LEET_MAP = {
  '0': 'o',
  '1': 'i',
  '!': 'i',
  '3': 'e',
  '4': 'a',
  '@': 'a',
  '5': 's',
  '$': 's',
  '7': 't',
  '+': 't',
  '8': 'b',
  '9': 'g',
};

function hasSequentialChars(str, minRun = 3) {
  if (str.length < minRun) return false;
  const lower = str.toLowerCase();
  let asc = 1;
  let desc = 1;

  for (let i = 1; i < lower.length; i++) {
    const prev = lower.charCodeAt(i - 1);
    const curr = lower.charCodeAt(i);
    const isAlphaNum =
      (curr >= 48 && curr <= 57 && prev >= 48 && prev <= 57) ||
      (curr >= 97 && curr <= 122 && prev >= 97 && prev <= 122);

    if (isAlphaNum && curr - prev === 1) {
      asc += 1;
      desc = 1;
    } else if (isAlphaNum && prev - curr === 1) {
      desc += 1;
      asc = 1;
    } else {
      asc = 1;
      desc = 1;
    }

    if (asc >= minRun || desc >= minRun) return true;
  }
  return false;
}

function hasRepeatedChars(str) {
  return /(.)\1{2,}/.test(str);
}

function hasRepeatedSequence(str) {
  return /(.{2,})\1+/.test(str);
}

function hasKeyboardPattern(str) {
  const lower = str.toLowerCase();
  return KEYBOARD_PATTERNS.some((pattern) => {
    for (let i = 0; i <= pattern.length - 4; i++) {
      const sub = pattern.slice(i, i + 4);
      if (lower.includes(sub)) return true;
    }
    return false;
  });
}

function normalizeLeet(str) {
  return Array.from(str.toLowerCase())
    .map((ch) => LEET_MAP[ch] || ch)
    .join('');
}

function hasCommonSubstitution(str, zxcvbnResult) {
  const sequence = zxcvbnResult?.sequence || [];
  if (sequence.some((m) => m.l33t)) return true;

  const normalized = normalizeLeet(str);
  if (normalized !== str.toLowerCase()) {
    if (COMMON_PASSWORDS_SET.has(normalized)) return true;
    for (const common of COMMON_PASSWORDS_SET) {
      if (common.length >= 5 && normalized.includes(common)) return true;
    }
  }
  return false;
}

function hasPredictablePattern(str, zxcvbnResult) {
  const sequence = zxcvbnResult?.sequence || [];
  const hasDateOrYear = sequence.some((m) => m.pattern === 'date' || m.pattern === 'regex');
  const endsWithDigits = /^[A-Z][a-z]{2,}[0-9]{1,4}[!@#$%^&*]?$/.test(str);
  const yearPattern = /(19\d{2}|20[0-3]\d)/.test(str);
  return hasDateOrYear || endsWithDigits || yearPattern;
}

function calculatePoolEntropy(password) {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;
  if (pool === 0) return 0;
  return Math.round(password.length * Math.log2(pool) * 10) / 10;
}

function formatCrackTimeKey(seconds) {
  if (!Number.isFinite(seconds) || seconds < 1) return { key: 'instant', count: 0 };
  if (seconds < 60) return { key: 'seconds', count: Math.round(seconds) };
  if (seconds < 3600) return { key: 'minutes', count: Math.round(seconds / 60) };
  if (seconds < 86400) return { key: 'hours', count: Math.round(seconds / 3600) };
  if (seconds < 2592000) return { key: 'days', count: Math.round(seconds / 86400) };
  if (seconds < 31536000) return { key: 'months', count: Math.round(seconds / 2592000) };
  const years = seconds / 31536000;
  if (years < 1000) return { key: 'years', count: Math.round(years) };
  if (years < 1e6) return { key: 'thousands_years', count: Math.round(years / 1000) };
  if (years < 1e9) return { key: 'millions_years', count: Math.round(years / 1e6) };
  return { key: 'centuries_plus', count: 1000 };
}

/**
 * Analyzes a password completely client-side using zxcvbn + structural vulnerability detectors.
 * Never logs, persists, or transmits the input password.
 */
export function analyzePassword(password) {
  if (!password || typeof password !== 'string') {
    return null;
  }

  // zxcvbn supports up to 100 chars cleanly; slice only for zxcvbn performance if extraordinarily long
  const evalTarget = password.length > 128 ? password.slice(0, 128) : password;
  const zx = zxcvbn(evalTarget);

  const length = password.length;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const charClasses = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;

  const lower = password.toLowerCase();
  const sequenceMatches = zx.sequence || [];

  const checks = {
    isShort: length < 12,
    isVeryShort: length < 8,
    repeatedChars: hasRepeatedChars(password) || sequenceMatches.some((m) => m.pattern === 'repeat' && m.repeat_count >= 3),
    sequentialChars: hasSequentialChars(password) || sequenceMatches.some((m) => m.pattern === 'sequence'),
    commonPassword:
      COMMON_PASSWORDS_SET.has(lower) ||
      sequenceMatches.some((m) => m.pattern === 'dictionary' && m.rank && m.rank <= 5000 && m.matched_word?.length >= password.length - 2),
    dictionaryWord: sequenceMatches.some((m) => m.pattern === 'dictionary'),
    predictablePattern: hasPredictablePattern(password, zx),
    keyboardPattern: hasKeyboardPattern(password) || sequenceMatches.some((m) => m.pattern === 'spatial'),
    commonSubstitution: hasCommonSubstitution(password, zx),
    repeatedSequence: hasRepeatedSequence(password),
    weakCombination: charClasses < 3 || (/^[A-Z][a-z]+[0-9]+$/.test(password) && length < 14),
  };

  // Vulnerabilities list (keys for full 5-language translation)
  const vulnerabilities = [];
  if (checks.isVeryShort) {
    vulnerabilities.push({ id: 'very_short', severity: 'critical' });
  } else if (checks.isShort) {
    vulnerabilities.push({ id: 'short_length', severity: 'high' });
  }
  if (checks.commonPassword) {
    vulnerabilities.push({ id: 'common_password', severity: 'critical' });
  }
  if (checks.dictionaryWord && !checks.commonPassword) {
    vulnerabilities.push({ id: 'dictionary_word', severity: 'high' });
  }
  if (checks.keyboardPattern) {
    vulnerabilities.push({ id: 'keyboard_pattern', severity: 'high' });
  }
  if (checks.sequentialChars) {
    vulnerabilities.push({ id: 'sequential_chars', severity: 'medium' });
  }
  if (checks.repeatedChars) {
    vulnerabilities.push({ id: 'repeated_chars', severity: 'medium' });
  }
  if (checks.repeatedSequence) {
    vulnerabilities.push({ id: 'repeated_sequence', severity: 'medium' });
  }
  if (checks.commonSubstitution) {
    vulnerabilities.push({ id: 'common_substitution', severity: 'medium' });
  }
  if (checks.predictablePattern) {
    vulnerabilities.push({ id: 'predictable_pattern', severity: 'medium' });
  }
  if (checks.weakCombination) {
    vulnerabilities.push({ id: 'weak_combination', severity: 'medium' });
  }

  // Positive security characteristics
  const positives = [];
  if (length >= 16) positives.push('excellent_length');
  else if (length >= 12) positives.push('good_length');
  if (charClasses === 4) positives.push('all_char_classes');
  else if (charClasses === 3) positives.push('diverse_char_classes');
  if (!checks.dictionaryWord && !checks.commonPassword) positives.push('no_common_dictionary');
  if (!checks.keyboardPattern && !checks.sequentialChars) positives.push('no_predictable_sequences');
  if (!checks.repeatedChars && !checks.repeatedSequence) positives.push('no_repetitions');
  if (zx.guesses_log10 >= 12) positives.push('high_guess_resistance');

  // Recommendations
  const recommendations = [];
  if (length < 14) recommendations.push('increase_length');
  if (!hasUpper || !hasLower || !hasDigit || !hasSymbol) recommendations.push('mix_all_types');
  if (checks.commonPassword || checks.dictionaryWord) recommendations.push('avoid_dictionary_words');
  if (checks.keyboardPattern || checks.sequentialChars) recommendations.push('avoid_keyboard_sequences');
  if (checks.commonSubstitution) recommendations.push('dont_rely_on_leet');
  if (checks.predictablePattern) recommendations.push('avoid_dates_and_templates');
  if (checks.repeatedChars || checks.repeatedSequence) recommendations.push('eliminate_repetitions');
  recommendations.push('use_unique_per_account');
  recommendations.push('consider_password_manager');

  // Score calculation (0 - 100) anchored in zxcvbn guessability + structural modifiers
  const guessEntropy = Math.round(Math.log2(Math.max(1, zx.guesses)) * 10) / 10;
  const poolEntropy = calculatePoolEntropy(password);

  // Map zxcvbn guesses_log10 (roughly 0..16+) to base 0..76
  const baseGuessScore = Math.min(76, Math.max(0, (zx.guesses_log10 / 14) * 76));
  const lengthBonus = Math.min(14, Math.max(0, (length - 6) * 1.4));
  const diversityBonus = charClasses * 2.5; // up to 10
  const penaltyCount =
    (checks.commonPassword ? 25 : 0) +
    (checks.keyboardPattern ? 8 : 0) +
    (checks.sequentialChars ? 6 : 0) +
    (checks.repeatedChars ? 6 : 0) +
    (checks.repeatedSequence ? 6 : 0) +
    (checks.commonSubstitution ? 5 : 0) +
    (checks.predictablePattern ? 6 : 0) +
    (checks.weakCombination ? 5 : 0);

  let score = Math.round(baseGuessScore + lengthBonus + diversityBonus - penaltyCount);
  if (checks.isVeryShort) score = Math.min(score, 32);
  if (checks.commonPassword) score = Math.min(score, 18);
  score = Math.max(0, Math.min(100, score));

  let strengthLevel = 'weak';
  if (score >= 80 && length >= 14 && zx.score >= 4) {
    strengthLevel = 'very_strong';
  } else if (score >= 60 && zx.score >= 3) {
    strengthLevel = 'strong';
  } else if (score >= 35 && zx.score >= 2) {
    strengthLevel = 'medium';
  } else {
    strengthLevel = 'weak';
  }

  // Score breakdown reasons
  const scoreReasons = [];
  scoreReasons.push({
    key: 'guess_resistance_factor',
    impact: zx.guesses_log10 >= 10 ? 'positive' : zx.guesses_log10 >= 6 ? 'neutral' : 'negative',
    value: `${guessEntropy} bits`,
  });
  scoreReasons.push({
    key: 'length_factor',
    impact: length >= 14 ? 'positive' : length >= 10 ? 'neutral' : 'negative',
    value: `${length}`,
  });
  scoreReasons.push({
    key: 'diversity_factor',
    impact: charClasses >= 4 ? 'positive' : charClasses >= 3 ? 'neutral' : 'negative',
    value: `${charClasses}/4`,
  });
  if (penaltyCount > 0) {
    scoreReasons.push({
      key: 'pattern_penalty_factor',
      impact: 'negative',
      value: `-${penaltyCount}`,
    });
  }

  const crackTimes = {
    onlineThrottled: formatCrackTimeKey(zx.crack_times_seconds.online_throttling_100_per_hour),
    onlineUnthrottled: formatCrackTimeKey(zx.crack_times_seconds.online_no_throttling_10_per_second),
    offlineSlowHash: formatCrackTimeKey(zx.crack_times_seconds.offline_slow_hashing_1e4_per_second),
    offlineFastHash: formatCrackTimeKey(zx.crack_times_seconds.offline_fast_hashing_1e10_per_second),
  };

  return {
    score,
    zxcvbnScore: zx.score,
    strengthLevel,
    length,
    charClasses: {
      upper: hasUpper,
      lower: hasLower,
      digit: hasDigit,
      symbol: hasSymbol,
      count: charClasses,
    },
    guessEntropyBits: guessEntropy,
    poolEntropyBits: poolEntropy,
    guessesLog10: Math.round(zx.guesses_log10 * 100) / 100,
    crackTimes,
    checks,
    vulnerabilities,
    positives,
    recommendations,
    scoreReasons,
  };
}
