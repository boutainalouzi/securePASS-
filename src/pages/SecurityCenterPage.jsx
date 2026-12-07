import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Info,
  RefreshCw,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';

const THREAT_KEYS = [
  'bruteForce',
  'dictionary',
  'credentialStuffing',
  'phishing',
  'passwordReuse',
  'weakStorage',
  'rainbowTable',
  'socialEngineering',
];

export default function SecurityCenterPage() {
  const { t } = useTranslation();
  const { browserStatus, refreshBrowserStatus, logActivity } = useSecurity();

  const handleRefresh = () => {
    refreshBrowserStatus();
    logActivity('diagnostics_refreshed');
  };

  const checks = [
    {
      id: 'clientProcessing',
      label: t('securityCenter.checks.clientProcessing'),
      value: t('securityCenter.checkValues.strictlyLocal'),
      ok: browserStatus.clientSideProcessing,
    },
    {
      id: 'networkTransmission',
      label: t('securityCenter.checks.networkTransmission'),
      value: t('securityCenter.checkValues.noneZero'),
      ok: !browserStatus.passwordNetworkTransmission,
    },
    {
      id: 'webCrypto',
      label: t('securityCenter.checks.webCrypto'),
      value: browserStatus.hasWebCrypto ? t('common.available') : t('common.unavailable'),
      ok: browserStatus.hasWebCrypto,
    },
    {
      id: 'csprng',
      label: t('securityCenter.checks.csprng'),
      value: browserStatus.hasCSPRNG ? t('common.available') : t('common.unavailable'),
      ok: browserStatus.hasCSPRNG,
    },
    {
      id: 'subtleCrypto',
      label: t('securityCenter.checks.subtleCrypto'),
      value: browserStatus.hasSubtleCrypto ? t('common.available') : t('common.unavailable'),
      ok: browserStatus.hasSubtleCrypto,
    },
    {
      id: 'secureContext',
      label: t('securityCenter.checks.secureContext'),
      value: browserStatus.isSecureContext ? t('common.enabled') : t('securityCenter.checkValues.attentionNeeded'),
      ok: browserStatus.isSecureContext,
    },
    {
      id: 'storageHygiene',
      label: t('securityCenter.checks.storageHygiene'),
      value: browserStatus.storageClean
        ? t('securityCenter.checkValues.cleanZeroKeys')
        : t('securityCenter.checkValues.attentionNeeded'),
      ok: browserStatus.storageClean,
    },
    {
      id: 'clipboardApi',
      label: t('securityCenter.checks.clipboardApi'),
      value: browserStatus.hasClipboardApi ? t('common.available') : t('common.unavailable'),
      ok: browserStatus.hasClipboardApi,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">
            {t('securityCenter.title')}
          </h1>
          <p className="mt-1 text-sm text-[#8A9A8D]">{t('securityCenter.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-[#39FF14]/30 bg-[#0D1510] px-3.5 py-2 text-xs font-medium text-[#39FF14] transition hover:border-[#39FF14] hover:bg-[#12351E]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t('common.regenerate')}</span>
        </button>
      </div>

      {/* Real Browser Security Monitor */}
      <section className="sp-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#39FF14]" />
            <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
              {t('securityCenter.monitorTitle')}
            </h2>
          </div>
          <span className="rounded-md border border-[#39FF14]/30 bg-[#12351E]/60 px-2.5 py-1 font-mono text-[11px] text-[#39FF14]">
            {t('securityCenter.monitorBadge')}
          </span>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#39FF14]/20 bg-[#0A0F0B] p-3 text-xs text-[#8A9A8D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00E676]" />
          <p>{t('securityCenter.monitorDisclaimer')}</p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {checks.map((chk) => (
            <div
              key={chk.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-4 py-3"
            >
              <div className="flex items-center gap-2.5">
                {chk.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#39FF14]" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                )}
                <span className="text-xs font-medium text-[#F1F5F2] sm:text-sm">{chk.label}</span>
              </div>
              <span
                className={`shrink-0 font-mono text-xs font-semibold ${
                  chk.ok ? 'text-[#39FF14]' : 'text-amber-400'
                }`}
              >
                {chk.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Audit Callout */}
      <section className="sp-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#39FF14]/35 bg-[#12351E]/70 text-[#39FF14]">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[#F1F5F2]">
              {t('securityCenter.auditShortcutTitle')}
            </h2>
            <p className="mt-1 text-xs text-[#8A9A8D]">
              {t('securityCenter.auditShortcutDesc')}
            </p>
          </div>
        </div>
        <Link
          to="/audit"
          className="shrink-0 rounded-lg bg-[#39FF14] px-4 py-2 text-xs font-bold text-[#050706] transition hover:bg-[#00E676]"
        >
          {t('securityCenter.openAuditBtn')}
        </Link>
      </section>

      {/* Threat Intelligence Cards */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-[#39FF14]" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
              {t('securityCenter.intelTitle')}
            </h2>
            <p className="text-xs text-[#8A9A8D]">{t('securityCenter.intelSubtitle')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {THREAT_KEYS.map((key) => (
            <article key={key} className="sp-card sp-card-hover flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#F1F5F2]">
                    {t(`securityCenter.threats.${key}.title`)}
                  </h3>
                  <span className="rounded border border-[#39FF14]/25 bg-[#12351E]/60 px-2 py-0.5 font-mono text-[10px] text-[#39FF14]">
                    {t(`securityCenter.threats.${key}.tag`)}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#8A9A8D]">
                  {t(`securityCenter.threats.${key}.summary`)}
                </p>
              </div>
              <div className="mt-4 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 text-xs text-[#00E676]">
                {t(`securityCenter.threats.${key}.defense`)}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
