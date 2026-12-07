# SECUREPASS – Advanced Multilingual Cybersecurity Platform

SECUREPASS is a client-side cybersecurity web platform for **password intelligence, cryptographically secure credential generation, local policy auditing, and cryptography education**—designed with a matte black and neon green Security Operations Center (SOC) aesthetic and full support for **5 languages** including **Arabic RTL**.

---

## Key Capabilities

### 1. Client-Side Privacy Architecture
- **100% Local Processing**: All password evaluation (`zxcvbn` + structural pattern detectors) and generation execute strictly in browser memory.
- **Zero Persistence**: Passwords are never saved to `localStorage`, `sessionStorage`, cookies, URLs, or console logs.
- **Zero Credential Network Transmission**: No password data is ever sent to any backend or third-party API.
- **Honest Diagnostics**: Browser runtime checks verify actual `window.crypto`, `crypto.getRandomValues()`, `SubtleCrypto`, `isSecureContext`, and storage hygiene without simulating fake antivirus or packet scans.

### 2. Advanced Password Analyzer
- Real-time local analysis powered by `zxcvbn` + custom vulnerability detectors:
  - Short & critically short passwords
  - Repeated characters & repeated sub-sequences
  - Sequential characters (`abc`, `123`, `987`)
  - Common breached passwords & dictionary words
  - Keyboard walk patterns (`qwerty`, `asdf`, `qwertz`)
  - Predictable leet substitutions (`@`, `0`, `3`, `$`) and structural templates (`Word+Year`)
  - Limited character class diversity
- Displays 0–100 score ring, animated strength meter, effective guess entropy vs. pool entropy, crack-time scenarios (with algorithm/hardware disclaimers), detected vulnerabilities, positive traits, score breakdown, and personalized recommendations.

### 3. Cryptographic Password & Passphrase Generator
- Uses **Web Crypto API (`crypto.getRandomValues()`)** exclusively—never `Math.random()`.
- Unbiased character and word selection via **32-bit rejection sampling** (eliminating modulo bias) and **Fisher-Yates shuffling**.
- Length range: **8–64 characters**, guaranteed inclusion of every selected character category, batch generation (1–10), exclude similar characters (`O, 0, I, l, 1, |`), exclude ambiguous symbols, custom character sets, and memorable passphrases from a local word list.

### 4. Security Center, Local Audit & Cryptography Learning Center
- **Security Center**: Real browser capability telemetry + 8 threat intelligence cards (Brute-Force, Dictionary, Credential Stuffing, Phishing, Password Reuse, Weak Storage, Rainbow Tables, Social Engineering).
- **Security Audit**: Structured 7-point policy compliance audit with overall grade (`A+` to `F`).
- **Cryptography Guide**: Interactive Web Crypto `SHA-256` + salt avalanche visualizer, Hashing vs. Encryption matrix, core concepts (Salt, Pepper, Entropy, Rainbow Tables, why MD5/SHA-1 are broken), and modern KDF comparison (`Argon2id`, `scrypt`, `bcrypt`, `PBKDF2`).

### 5. Five-Language System with Full Arabic RTL
- **English (`en`)** — LTR
- **French (`fr`)** — LTR
- **Arabic (`ar`)** — Complete **RTL** layout (`document.documentElement.dir = "rtl"`)
- **Spanish (`es`)** — LTR
- **German (`de`)** — LTR
- Language preference persists in `localStorage` (`securepass_lang`).

---

## Tech Stack
- **React 18** + **Vite**
- **Tailwind CSS**
- **React Router**
- **i18next** & **react-i18next**
- **zxcvbn**
- **Lucide React**
- **Web Crypto API** (`getRandomValues`, `SubtleCrypto`)
- **Vitest** (automated testing)

---

## Getting Started

```bash
npm install
npm run dev
```

### Run Automated Tests
```bash
npm test
```

### Build for Production
```bash
npm run build
```
