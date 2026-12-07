import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  KeyRound,
  Lock,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import ScoreRing from '../components/ScoreRing.jsx';
import { useSecurity } from '../context/SecurityContext.jsx';

const SAMPLE_DISTRIBUTION = [
  { key: 'weak', pct: 38, color: 'bg-red-500', text: 'text-red-400' },
  { key: 'medium', pct: 29, color: 'bg-amber-400', text: 'text-amber-300' },
  { key: 'strong', pct: 21, color: 'bg-[#00E676]', text: 'text-[#00E676]' },
  { key: 'veryStrong', pct: 12, color: 'bg-[#39FF14]', text: 'text-[#39FF14]' },
];

export default function DashboardPage() {
  const { t } = useTranslation();
  const { browserStatus, activityLog } = useSecurity();

  // Compute genuine environment readiness score from browser capabilities
  const readinessChecks = [
    browserStatus.hasWebCrypto,
    browserStatus.hasCSPRNG,
    browserStatus.hasSubtleCrypto,
    browserStatus.storageClean,
    browserStatus.isSecureContext,
  ];
  const passedCount = readinessChecks.filter(Boolean).length;
  const readinessScore = Math.round((passedCount / readinessChecks.length) * 100);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="sp-card relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-[#39FF14]/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#39FF14]/35 bg-[#12351E]/60 px-3 py-1 font-mono text-xs text-[#39FF14]">
              <span className="h-2 w-2 rounded-full bg-[#39FF14] sp-pulse-dot" />
              {t('dashboard.localStatusActive')}
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F1F5F2] sm:text-3xl">
              {t('dashboard.welcomeTitle')}
            </h1>
            <p className="text-sm leading-relaxed text-[#8A9A8D] sm:text-base">
              {t('dashboard.welcomeSubtitle')}
            </p>
            <p className="font-mono text-xs text-[#00E676]">{t('dashboard.localStatusDesc')}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-4 rounded-xl border border-[#39FF14]/20 bg-[#0A0F0B]/90 p-4">
            <ScoreRing
              score={readinessScore}
              size={112}
              strokeWidth={8}
              label="LOCAL"
              sublabel={`${passedCount}/5`}
            />
            <div className="max-w-[200px] space-y-1.5">
              <div className="text-sm font-semibold text-[#F1F5F2]">
                {t('dashboard.scoreCardTitle')}
              </div>
              <p className="text-xs leading-relaxed text-[#8A9A8D]">
                {t('dashboard.scoreCardSubtitle')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Telemetry KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sp-card sp-card-hover p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8A9A8D]">{t('dashboard.metrics.csprng')}</span>
            <Cpu className="h-4 w-4 text-[#39FF14]" />
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-[#39FF14]">
            {browserStatus.hasCSPRNG ? t('common.available') : t('common.unavailable')}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#8A9A8D]">crypto.getRandomValues()</div>
        </div>

        <div className="sp-card sp-card-hover p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8A9A8D]">{t('dashboard.metrics.entropyTarget')}</span>
            <Sparkles className="h-4 w-4 text-[#00E676]" />
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-[#F1F5F2]">
            {t('dashboard.metrics.entropyValue')}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#8A9A8D]">zxcvbn + CSPRNG</div>
        </div>

        <div className="sp-card sp-card-hover p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8A9A8D]">{t('dashboard.metrics.networkTx')}</span>
            <WifiOff className="h-4 w-4 text-[#39FF14]" />
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-[#39FF14]">
            {t('dashboard.metrics.zeroBytes')}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#8A9A8D]">{t('statusBar.none')}</div>
        </div>

        <div className="sp-card sp-card-hover p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8A9A8D]">{t('dashboard.metrics.storageState')}</span>
            <Lock className="h-4 w-4 text-[#00E676]" />
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-[#00E676]">
            {t('dashboard.metrics.clean')}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#8A9A8D]">0 password keys</div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/analyzer"
          className="sp-card sp-card-hover group flex flex-col justify-between p-5"
        >
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#39FF14]/30 bg-[#12351E]/60 text-[#39FF14]">
              <SearchCheck className="h-5 w-5" />
            </div>
            <h2 className="font-display text-base font-semibold text-[#F1F5F2] group-hover:text-[#39FF14]">
              {t('dashboard.quickAnalyzer')}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8A9A8D]">
              {t('dashboard.quickAnalyzerDesc')}
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#39FF14]">
            <span>{t('nav.analyzer')}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </div>
        </Link>

        <Link
          to="/generator"
          className="sp-card sp-card-hover group flex flex-col justify-between p-5"
        >
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#39FF14]/30 bg-[#12351E]/60 text-[#39FF14]">
              <KeyRound className="h-5 w-5" />
            </div>
            <h2 className="font-display text-base font-semibold text-[#F1F5F2] group-hover:text-[#39FF14]">
              {t('dashboard.quickGenerator')}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8A9A8D]">
              {t('dashboard.quickGeneratorDesc')}
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#39FF14]">
            <span>{t('nav.generator')}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </div>
        </Link>

        <Link
          to="/audit"
          className="sp-card sp-card-hover group flex flex-col justify-between p-5"
        >
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#39FF14]/30 bg-[#12351E]/60 text-[#39FF14]">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <h2 className="font-display text-base font-semibold text-[#F1F5F2] group-hover:text-[#39FF14]">
              {t('dashboard.quickAudit')}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8A9A8D]">
              {t('dashboard.quickAuditDesc')}
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#39FF14]">
            <span>{t('nav.audit')}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </div>
        </Link>
      </section>

      {/* Middle grid: Sample Strength Distribution + Local Privacy Architecture */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="sp-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                {t('dashboard.distributionTitle')}
              </h2>
              <p className="mt-1 text-xs text-[#8A9A8D]">{t('dashboard.distributionSubtitle')}</p>
            </div>
            <span className="rounded-md border border-[#39FF14]/25 bg-[#0A0F0B] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#00E676]">
              {t('common.demoLabel')}
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {SAMPLE_DISTRIBUTION.map((row) => (
              <div key={row.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F1F5F2]">
                    {t(`dashboard.distributionLabels.${row.key}`)}
                  </span>
                  <span className={`font-mono font-semibold ${row.text}`}>{row.pct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0A0F0B] border border-[#39FF14]/10">
                  <div
                    className={`h-full rounded-full ${row.color} transition-all duration-700`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sp-card p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#39FF14]" />
            <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
              {t('dashboard.privacyTitle')}
            </h2>
          </div>
          <ul className="mt-5 space-y-3">
            {['noServer', 'noStorage', 'csprng', 'noUrls'].map((itemKey) => (
              <li
                key={itemKey}
                className="flex items-start gap-3 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 text-xs sm:text-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#39FF14]" />
                <span className="text-[#F1F5F2]">{t(`dashboard.privacyItems.${itemKey}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bottom grid: Recommendations + Non-sensitive Activity + Security Tips */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recommendations */}
        <div className="sp-card p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#00E676]" />
            <h2 className="font-display text-base font-semibold text-[#F1F5F2]">
              {t('dashboard.recommendationsTitle')}
            </h2>
          </div>
          <ul className="mt-4 space-y-3">
            {['useLong', 'uniquePerSite', 'enableMfa', 'useManager'].map((key) => (
              <li
                key={key}
                className="rounded-lg border border-[#39FF14]/10 bg-[#0A0F0B] p-3 text-xs leading-relaxed text-[#8A9A8D]"
              >
                <span className="me-1.5 font-mono text-[#39FF14]">›</span>
                {t(`dashboard.recItems.${key}`)}
              </li>
            ))}
          </ul>
        </div>

        {/* Non-sensitive Recent Activity */}
        <div className="sp-card p-6">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#39FF14]" />
            <h2 className="font-display text-base font-semibold text-[#F1F5F2]">
              {t('dashboard.activityTitle')}
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#8A9A8D]">{t('dashboard.activitySubtitle')}</p>

          <div className="mt-4 space-y-2.5">
            {activityLog.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#39FF14]/20 bg-[#0A0F0B] p-4 text-center font-mono text-xs text-[#8A9A8D]">
                {t('dashboard.activityEmpty')}
              </div>
            ) : (
              activityLog.slice(0, 5).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#39FF14]/10 bg-[#0A0F0B] px-3 py-2 text-xs"
                >
                  <div className="min-w-0 truncate text-[#F1F5F2]">
                    {t(`dashboard.activityEvents.${ev.type}`)}
                    {ev.meta ? (
                      <span className="ms-1.5 font-mono text-[11px] text-[#00E676]">
                        [{ev.meta}]
                      </span>
                    ) : null}
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[#8A9A8D]">{ev.time}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Security Tips */}
        <div className="sp-card p-6">
          <h2 className="font-display text-base font-semibold text-[#F1F5F2]">
            {t('dashboard.tipsTitle')}
          </h2>
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3.5"
              >
                <div className="text-xs font-semibold text-[#39FF14]">
                  {t(`dashboard.tipCards.t${idx}Title`)}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#8A9A8D]">
                  {t(`dashboard.tipCards.t${idx}Desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
