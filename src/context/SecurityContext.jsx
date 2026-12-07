import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getBrowserSecurityStatus } from '../utils/browserSecurity.js';

export const SETTINGS_STORAGE_KEY = 'securepass_settings';

export const DEFAULT_SETTINGS = {
  defaultLength: 16,
  autoMask: true,
  reduceMotion: false,
};

function loadSettings() {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      defaultLength: Math.min(64, Math.max(8, Number(parsed.defaultLength) || 16)),
      autoMask: typeof parsed.autoMask === 'boolean' ? parsed.autoMask : true,
      reduceMotion: typeof parsed.reduceMotion === 'boolean' ? parsed.reduceMotion : false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const SecurityContext = createContext(null);

export function SecurityProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);
  const [activityLog, setActivityLog] = useState([]);
  // Kept strictly in memory for passing a newly generated password to the analyzer without storage
  const [stagedPassword, setStagedPassword] = useState('');
  const [browserStatus, setBrowserStatus] = useState(() => getBrowserSecurityStatus());
  const eventCounterRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const refreshBrowserStatus = useCallback(() => {
    setBrowserStatus(getBrowserSecurityStatus());
  }, []);

  /**
   * Logs non-sensitive operational event metadata strictly in memory.
   * Never accepts or stores password content.
   */
  const logActivity = useCallback((type, meta = '') => {
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 8);
    eventCounterRef.current += 1;
    const eventId = `${Date.now()}-${eventCounterRef.current}`;
    setActivityLog((prev) => [
      {
        id: eventId,
        time: timeStr,
        type,
        meta,
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  }, []);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      activityLog,
      logActivity,
      stagedPassword,
      setStagedPassword,
      browserStatus,
      refreshBrowserStatus,
    }),
    [
      settings,
      updateSettings,
      resetSettings,
      activityLog,
      logActivity,
      stagedPassword,
      browserStatus,
      refreshBrowserStatus,
    ]
  );

  return <SecurityContext.Provider value={value}>{children}</SecurityContext.Provider>;
}

export function useSecurity() {
  const ctx = useContext(SecurityContext);
  if (!ctx) {
    throw new Error('useSecurity must be used within SecurityProvider');
  }
  return ctx;
}
