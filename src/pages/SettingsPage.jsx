import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Globe, RotateCcw, Settings, ShieldCheck } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/index.js';
import { useSecurity } from '../context/SecurityContext.jsx';

function readSecurePassStorageKeys() {
  if (typeof window === 'undefined') return [];
  const entries = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('securepass_')) {
        entries.push({ key: k, value: window.localStorage.getItem(k) || '' });
      }
    }
  } catch {
    // Ignore
  }
  return entries;
}

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { settings, updateSettings, resetSettings, logActivity } = useSecurity();
  const [resetToast, setResetToast] = useState(false);

  const storageEntries = readSecurePassStorageKeys();

  const handleLanguageChange = (code) => {
    if (code !== i18n.language) {
      i18n.changeLanguage(code);
      logActivity('language_changed', code.toUpperCase());
    }
  };

  const handleReset = () => {
    resetSettings();
    setResetToast(true);
    setTimeout(() => setResetToast(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('settings.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('settings.subtitle')}</p>
      </div>

      {/* Language & Direction */}
      <section className="sp-card p-6">
        <div className="flex items-center gap-2.5">
          <Globe className="h-5 w-5 text-[#39FF14]" />
          <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
            {t('settings.languageTitle')}
          </h2>
        </div>
        <p className="mt-1.5 text-xs text-[#8A9A8D]">{t('settings.languageDesc')}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = i18n.language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguageChange(lang.code)}
                className={`flex flex-col items-start justify-between rounded-xl border p-4 text-start transition ${
                  active
                    ? 'border-[#39FF14] bg-[#12351E]/75 shadow-[0_0_18px_rgba(57,255,20,0.16)]'
                    : 'border-[#39FF14]/15 bg-[#0A0F0B] hover:border-[#39FF14]/45'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#39FF14]">{lang.flag}</span>
                  <span className="rounded border border-[#39FF14]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#8A9A8D]">
                    {lang.dir.toUpperCase()}
                  </span>
                </div>
                <div className="mt-3 text-sm font-semibold text-[#F1F5F2]">{lang.nativeName}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Defaults & Privacy */}
      <section className="sp-card space-y-5 p-6">
        <div className="flex items-center gap-2.5">
          <Settings className="h-5 w-5 text-[#00E676]" />
          <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
            {t('settings.defaultsTitle')}
          </h2>
        </div>

        <div className="rounded-xl border border-[#39FF14]/15 bg-[#0A0F0B] p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="sp-default-len" className="text-xs font-semibold text-[#F1F5F2]">
              {t('settings.defaultLengthLabel')}
            </label>
            <span className="font-mono text-xs font-bold text-[#39FF14]">
              {settings.defaultLength} {t('common.characters')}
            </span>
          </div>
          <input
            id="sp-default-len"
            type="range"
            min={8}
            max={64}
            value={settings.defaultLength}
            onChange={(e) => updateSettings({ defaultLength: Number(e.target.value) })}
            className="sp-slider mt-3 w-full"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#39FF14]/15 bg-[#0A0F0B] p-4">
          <div>
            <div className="text-sm font-semibold text-[#F1F5F2]">{t('settings.autoMaskLabel')}</div>
            <div className="mt-0.5 text-xs text-[#8A9A8D]">{t('settings.autoMaskDesc')}</div>
          </div>
          <input
            type="checkbox"
            checked={settings.autoMask}
            onChange={(e) => updateSettings({ autoMask: e.target.checked })}
            className="h-4 w-4 shrink-0 accent-[#39FF14]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#39FF14]/15 bg-[#0A0F0B] p-4">
          <div>
            <div className="text-sm font-semibold text-[#F1F5F2]">
              {t('settings.reduceMotionLabel')}
            </div>
            <div className="mt-0.5 text-xs text-[#8A9A8D]">{t('settings.reduceMotionDesc')}</div>
          </div>
          <input
            type="checkbox"
            checked={settings.reduceMotion}
            onChange={(e) => updateSettings({ reduceMotion: e.target.checked })}
            className="h-4 w-4 shrink-0 accent-[#39FF14]"
          />
        </label>
      </section>

      {/* Storage Transparency */}
      <section className="sp-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#39FF14]" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                {t('settings.storageTitle')}
              </h2>
              <p className="text-xs text-[#8A9A8D]">{t('settings.storageDesc')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#39FF14]/25 bg-[#0A0F0B] px-3 py-2 text-xs font-medium text-[#F1F5F2] hover:border-[#39FF14]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('settings.clearPrefsBtn')}</span>
          </button>
        </div>

        {resetToast && (
          <div className="flex items-center gap-2 rounded-lg border border-[#39FF14]/35 bg-[#12351E]/60 px-3 py-2 text-xs text-[#39FF14]">
            <CheckCircle2 className="h-4 w-4" />
            <span>{t('settings.prefsResetSuccess')}</span>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-lg border border-[#39FF14]/20 bg-[#0A0F0B] px-3.5 py-2.5 font-mono text-xs text-[#00E676]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t('settings.noPasswordsStored')}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-[#39FF14]/15 font-mono text-[11px] uppercase text-[#8A9A8D]">
                <th className="px-3 py-2 text-start">{t('settings.storageKey')}</th>
                <th className="px-3 py-2 text-start">{t('settings.storageValue')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#39FF14]/10 font-mono">
              {storageEntries.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-3 py-3 text-[#8A9A8D]">
                    {t('settings.storageEmpty')}
                  </td>
                </tr>
              ) : (
                storageEntries.map((item) => (
                  <tr key={item.key}>
                    <td className="px-3 py-2 text-[#39FF14]">{item.key}</td>
                    <td className="px-3 py-2 text-[#F1F5F2]">{item.value}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
