import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, Lightbulb, Lock, ShieldCheck, UserCheck } from 'lucide-react';

const CATEGORY_KEYS = ['all', 'creation', 'storage', 'auth', 'hygiene'];

const CATEGORY_ICONS = {
  creation: KeyRound,
  storage: Lock,
  auth: ShieldCheck,
  hygiene: UserCheck,
};

export default function TipsPage() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('all');

  const items = t('tips.items', { returnObjects: true }) || [];
  const filtered =
    activeCategory === 'all' ? items : items.filter((item) => item.category === activeCategory);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('tips.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('tips.subtitle')}</p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_KEYS.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-[#39FF14]/50 bg-[#12351E] text-[#39FF14] shadow-[0_0_12px_rgba(57,255,20,0.16)]'
                  : 'border-[#39FF14]/15 bg-[#0D1510] text-[#8A9A8D] hover:border-[#39FF14]/35 hover:text-[#F1F5F2]'
              }`}
            >
              {t(`tips.categories.${cat}`)}
            </button>
          );
        })}
      </div>

      {/* Tip Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.isArray(filtered) &&
          filtered.map((tip) => {
            const Icon = CATEGORY_ICONS[tip.category] || Lightbulb;
            return (
              <article key={tip.id} className="sp-card sp-card-hover p-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#39FF14]/30 bg-[#12351E]/60 text-[#39FF14]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block font-mono text-[10px] uppercase tracking-wider text-[#00E676]">
                      {t(`tips.categories.${tip.category}`)}
                    </span>
                    <h2 className="font-display text-base font-semibold text-[#F1F5F2]">
                      {tip.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#8A9A8D]">{tip.desc}</p>
                  </div>
                </div>
              </article>
            );
          })}
      </div>
    </div>
  );
}
