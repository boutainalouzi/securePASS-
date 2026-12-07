import React from 'react';
import { useTranslation } from 'react-i18next';

const STRENGTH_STYLES = {
  weak: {
    bar: 'bg-red-500',
    glow: 'shadow-[0_0_12px_rgba(239,68,68,0.45)]',
    badge: 'border-red-500/40 bg-red-500/10 text-red-400',
    segments: 1,
  },
  medium: {
    bar: 'bg-amber-400',
    glow: 'shadow-[0_0_12px_rgba(251,191,36,0.4)]',
    badge: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
    segments: 2,
  },
  strong: {
    bar: 'bg-[#00E676]',
    glow: 'shadow-[0_0_14px_rgba(0,230,118,0.45)]',
    badge: 'border-[#00E676]/40 bg-[#00E676]/10 text-[#00E676]',
    segments: 3,
  },
  very_strong: {
    bar: 'bg-[#39FF14]',
    glow: 'shadow-[0_0_16px_rgba(57,255,20,0.55)]',
    badge: 'border-[#39FF14]/50 bg-[#39FF14]/15 text-[#39FF14]',
    segments: 4,
  },
};

export default function StrengthMeter({ score = 0, strengthLevel = 'weak', entropyBits = 0 }) {
  const { t } = useTranslation();
  const style = STRENGTH_STYLES[strengthLevel] || STRENGTH_STYLES.weak;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-[#8A9A8D]">
            {t('analyzer.strengthLabel')}
          </span>
          <span className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${style.badge}`}>
            {t(`common.strength.${strengthLevel}`)}
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-[#8A9A8D]">
          <span>
            {clamped}/100
          </span>
          <span className="text-[#39FF14]">
            {entropyBits} {t('common.bits')}
          </span>
        </div>
      </div>

      {/* Continuous animated meter */}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0A0F0B] border border-[#39FF14]/15">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${style.bar} ${style.glow}`}
          style={{ width: `${Math.max(4, clamped)}%` }}
        />
      </div>

      {/* 4-tier segment indicator */}
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={`h-1 rounded-full transition-colors duration-300 ${
              seg <= style.segments ? style.bar : 'bg-[#12351E]/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
