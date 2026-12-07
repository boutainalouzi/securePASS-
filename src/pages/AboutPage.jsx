import React from 'react';
import { useTranslation } from 'react-i18next';
import { Cpu, DatabaseZap, Lock, Shield, ShieldCheck } from 'lucide-react';

const PILLAR_KEYS = [
  { key: 'p1', icon: Cpu },
  { key: 'p2', icon: Shield },
  { key: 'p3', icon: Lock },
  { key: 'p4', icon: DatabaseZap },
];

export default function AboutPage() {
  const { t } = useTranslation();
  const stackItems = t('about.stackItems', { returnObjects: true }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('about.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('about.subtitle')}</p>
      </div>

      <section className="sp-card p-6">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#39FF14]" />
          <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
            {t('about.missionTitle')}
          </h2>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#8A9A8D]">
          {t('about.missionDesc')}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {PILLAR_KEYS.map(({ key, icon: Icon }) => (
            <div key={key} className="rounded-xl border border-[#39FF14]/15 bg-[#0A0F0B] p-4">
              <div className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-[#39FF14]" />
                <h3 className="font-display text-sm font-semibold text-[#F1F5F2]">
                  {t(`about.pillars.${key}Title`)}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#8A9A8D]">
                {t(`about.pillars.${key}Desc`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="sp-card p-6">
        <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
          {t('about.stackTitle')}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.isArray(stackItems) &&
            stackItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-4"
              >
                <div className="font-mono text-sm font-bold text-[#39FF14]">{item.name}</div>
                <div className="mt-1 text-xs text-[#8A9A8D]">{item.role}</div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
