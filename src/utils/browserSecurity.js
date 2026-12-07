/**
 * Real browser capability & client-side privacy diagnostics.
 * Never simulates fake malware scans, network sniffing, or server telemetry.
 * Never stores, logs, or transmits any user passwords.
 */

export function getBrowserSecurityStatus() {
  const hasWindow = typeof window !== 'undefined';
  const cryptoObj = globalThis.crypto;
  const hasWebCrypto = Boolean(cryptoObj);
  const hasCSPRNG = Boolean(cryptoObj && typeof cryptoObj.getRandomValues === 'function');
  const hasSubtleCrypto = Boolean(cryptoObj && cryptoObj.subtle);
  const isSecureContext = hasWindow ? Boolean(window.isSecureContext) : false;
  const hasClipboardApi = hasWindow ? Boolean(window.navigator?.clipboard?.writeText) : false;

  // Verify no sensitive password keys exist in web storage
  let storageClean = true;
  const allowedStorageKeys = ['securepass_lang', 'securepass_settings'];
  let storedKeyCount = 0;

  if (hasWindow) {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('securepass_')) {
          storedKeyCount += 1;
          if (!allowedStorageKeys.includes(key)) {
            storageClean = false;
          }
        }
      }
      if (window.sessionStorage.length > 0) {
        for (let i = 0; i < window.sessionStorage.length; i++) {
          const key = window.sessionStorage.key(i);
          if (key && key.toLowerCase().includes('pass')) {
            storageClean = false;
          }
        }
      }
    } catch {
      // Storage may be restricted in private environments
    }
  }

  return {
    clientSideProcessing: true,
    passwordNetworkTransmission: false,
    hasWebCrypto,
    hasCSPRNG,
    hasSubtleCrypto,
    isSecureContext,
    hasClipboardApi,
    storageClean,
    storedKeyCount,
    runtimeHealthy: hasCSPRNG && storageClean,
  };
}

/**
 * Computes a real SHA-256 hex digest using Web Crypto SubtleCrypto
 * solely for educational cryptography demonstrations (non-password demo text).
 */
export async function computeSha256Hex(inputText) {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.subtle) {
    return null;
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(inputText);
  const hashBuffer = await cryptoObj.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
