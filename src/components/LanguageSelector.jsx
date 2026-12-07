import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/index.js';
import { useSecurity } from '../context/SecurityContext.jsx';

export default function LanguageSelector({ compact = false }) {
  const { i18n, t } = useTranslation();
  const { logActivity } = useSecurity();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const current = SUPPORTED_LANGUAGES.find((l) => l.code === i18n.language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    function onOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const handleSelect = (code) => {
    if (code !== i18n.language) {
      i18n.changeLanguage(code);
      logActivity('language_changed', code.toUpperCase());
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('nav.language')}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border border-[#39FF14]/25 bg-[#0D1510] px-3 py-1.5 text-xs font-medium text-[#F1F5F2] transition hover:border-[#39FF14]/60 hover:text-[#39FF14]"
      >
        <Globe className="h-3.5 w-3.5 text-[#39FF14]" />
        <span className="font-mono font-semibold text-[#39FF14]">{current.flag}</span>
        {!compact && <span className="hidden sm:inline">{current.nativeName}</span>}
        <ChevronDown className={`h-3.5 w-3.5 text-[#8A9A8D] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute end-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-[#39FF14]/25 bg-[#0A0F0B] p-1 shadow-[0_12px_36px_rgba(0,0,0,0.75)]"
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = lang.code === current.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(lang.code)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-xs transition ${
                  active
                    ? 'bg-[#12351E] font-semibold text-[#39FF14]'
                    : 'text-[#F1F5F2] hover:bg-[#0D1510] hover:text-[#39FF14]'
                }`}
              >
                <span>{lang.nativeName}</span>
                <span className="font-mono text-[10px] text-[#8A9A8D]">
                  {lang.flag} • {lang.dir.toUpperCase()}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
