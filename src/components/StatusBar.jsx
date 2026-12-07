import React from 'react';
import { useTranslation } from 'react-i18next';
import { Cpu, Lock, ShieldCheck, WifiOff } from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';

export default function StatusBar() {
  const { t } = useTranslation();
  const { browserStatus } = useSecurity();

  const items = [
    {
      key: 'clientSide',
      icon: Cpu,
      label: t('statusBar.clientSide'),
      value: t('statusBar.active'),
      ok: true,
      pulse: true,
    },
    {
      key: 'tx',
      icon: WifiOff,
      label: t('statusBar.dataTransmission'),
      value: t('statusBar.none'),
      ok: true,
      pulse: false,
    },
    {
      key: 'crypto',
      icon: Lock,
      label: t('statusBar.cryptoEngine'),
      value: browserStatus.hasCSPRNG ? t('statusBar.ready') : t('statusBar.unavailable'),
      ok: browserStatus.hasCSPRNG,
      pulse: false,
    },
    {
      key: 'privacy',
      icon: ShieldCheck,
      label: t('statusBar.privacyMode'),
      value: browserStatus.runtimeHealthy ? t('statusBar.isolated') : t('statusBar.attention'),
      ok: browserStatus.runtimeHealthy,
      pulse: false,
    },
  ];

  return (
    <div
      title={t('statusBar.tooltip')}
      className="flex flex-wrap items-center gap-2 border-b border-[#39FF14]/15 bg-[#080C09]/95 px-4 py-2 backdrop-blur-md"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.key}
            className="flex items-center gap-2 rounded-md border border-[#39FF14]/15 bg-[#0D1510]/80 px-2.5 py-1 font-mono text-[11px]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                item.ok ? 'bg-[#39FF14]' : 'bg-amber-400'
              } ${item.pulse ? 'sp-pulse-dot' : ''}`}
            />
            <Icon className="h-3.5 w-3.5 text-[#8A9A8D]" />
            <span className="text-[#8A9A8D]">{item.label}:</span>
            <span className={item.ok ? 'font-semibold text-[#39FF14]' : 'font-semibold text-amber-400'}>
              {item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
