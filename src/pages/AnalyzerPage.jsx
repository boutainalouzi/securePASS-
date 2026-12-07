import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eraser,
  Eye,
  EyeOff,
  Info,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { analyzePassword } from '../utils/passwordAnalyzer.js';
import ScoreRing from '../components/ScoreRing.jsx';
import StrengthMeter from '../components/StrengthMeter.jsx';
import { useSecurity } from '../context/SecurityContext.jsx';

const SEVERITY_BADGE = {
  critical: 'border-red-500/45 bg-red-500/15 text-red-300',
  high: 'border-orange-500/45 bg-orange-500/15 text-orange-300',
  medium: 'border-amber-400/45 bg-amber-400/15 text-amber-300',
  low: 'border-[#39FF14]/35 bg-[#12351E]/70 text-[#39FF14]',
};

export default function AnalyzerPage() {
  const { t } = useTranslation();
  const { settings, stagedPassword, setStagedPassword, logActivity } = useSecurity();
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(!settings.autoMask);
  const loggedSessionRef = useRef(false);

  // Consume staged password passed in memory from Generator
  useEffect(() => {
    if (stagedPassword) {
      setPassword(stagedPassword);
      setStagedPassword('');
    }
  }, [stagedPassword, setStagedPassword]);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  useEffect(() => {
    if (password && !loggedSessionRef.current) {
      loggedSessionRef.current = true;
      logActivity('password_analyzed');
    } else if (!password) {
      loggedSessionRef.current = false;
    }
  }, [password, logActivity]);

  const formatCrackTime = (entry) => {
    if (!entry) return '';
    return t(`analyzer.timeUnits.${entry.key}`, { count: entry.count });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('analyzer.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('analyzer.subtitle')}</p>
      </div>

      {/* Password Input Card */}
      <section className="sp-card p-6">
        <label
          htmlFor="sp-analyzer-input"
          className="block font-mono text-xs font-semibold uppercase tracking-wider text-[#39FF14]"
        >
          {t('analyzer.inputLabel')}
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <input
              id="sp-analyzer-input"
              type={visible ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('analyzer.inputPlaceholder')}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-[#39FF14]/25 bg-[#0A0F0B] px-4 py-3.5 pe-24 font-mono text-sm text-[#F1F5F2] placeholder-[#8A9A8D]/60 outline-none transition focus:border-[#39FF14] focus:shadow-[0_0_16px_rgba(57,255,20,0.18)]"
            />
            <div className="absolute inset-y-0 end-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? t('common.hide') : t('common.show')}
                className="rounded-lg p-2 text-[#8A9A8D] transition hover:bg-[#0D1510] hover:text-[#39FF14]"
              >
                {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              {password && (
                <button
                  type="button"
                  onClick={() => setPassword('')}
                  aria-label={t('common.clear')}
                  className="rounded-lg p-2 text-[#8A9A8D] transition hover:bg-[#0D1510] hover:text-red-400"
                >
                  <Eraser className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 text-xs text-[#8A9A8D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00E676]" />
          <span>{t('common.disclaimerNote')}</span>
        </div>
      </section>

      {!analysis ? (
        <section className="sp-card flex flex-col items-center justify-center p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#39FF14]/30 bg-[#12351E]/60 text-[#39FF14]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-[#F1F5F2]">
            {t('analyzer.emptyTitle')}
          </h2>
          <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#8A9A8D] sm:text-sm">
            {t('analyzer.emptyDesc')}
          </p>
        </section>
      ) : (
        <>
          {/* Primary Score & Telemetry Summary */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="sp-card flex flex-col items-center justify-center gap-4 p-6 lg:col-span-1">
              <ScoreRing
                score={analysis.score}
                size={148}
                strokeWidth={11}
                label={t('analyzer.scoreLabel')}
                sublabel={t(`common.strength.${analysis.strengthLevel}`)}
              />
            </div>

            <div className="sp-card flex flex-col justify-between gap-5 p-6 lg:col-span-2">
              <StrengthMeter
                score={analysis.score}
                strengthLevel={analysis.strengthLevel}
                entropyBits={analysis.guessEntropyBits}
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3">
                  <div className="text-[11px] text-[#8A9A8D]">{t('analyzer.guessEntropyLabel')}</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#39FF14]">
                    {analysis.guessEntropyBits} {t('common.bits')}
                  </div>
                </div>
                <div className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3">
                  <div className="text-[11px] text-[#8A9A8D]">{t('analyzer.poolEntropyLabel')}</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#F1F5F2]">
                    {analysis.poolEntropyBits} {t('common.bits')}
                  </div>
                </div>
                <div className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3">
                  <div className="text-[11px] text-[#8A9A8D]">{t('analyzer.guessesLogLabel')}</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#00E676]">
                    10^{analysis.guessesLog10}
                  </div>
                </div>
                <div className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3">
                  <div className="text-[11px] text-[#8A9A8D]">{t('analyzer.lengthLabel')}</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#F1F5F2]">
                    {analysis.length} {t('common.characters')}
                  </div>
                </div>
              </div>

              {/* Character Class Composition */}
              <div>
                <div className="mb-2 text-xs font-medium text-[#8A9A8D]">
                  {t('analyzer.charMixTitle')}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {['upper', 'lower', 'digit', 'symbol'].map((cls) => {
                    const active = analysis.charClasses[cls];
                    return (
                      <div
                        key={cls}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs ${
                          active
                            ? 'border-[#39FF14]/40 bg-[#12351E]/60 text-[#39FF14]'
                            : 'border-[#39FF14]/10 bg-[#0A0F0B] text-[#8A9A8D]'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? 'bg-[#39FF14]' : 'bg-[#8A9A8D]/30'
                          }`}
                        />
                        <span className="truncate">{t(`analyzer.classes.${cls}`)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Crack-Time Scenarios */}
          <section className="sp-card p-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#39FF14]" />
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                  {t('analyzer.crackTimesTitle')}
                </h2>
                <p className="text-xs text-[#8A9A8D]">{t('analyzer.crackTimesSubtitle')}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Object.entries(analysis.crackTimes).map(([scenarioKey, timeObj]) => (
                <div
                  key={scenarioKey}
                  className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-4"
                >
                  <div className="text-xs text-[#8A9A8D]">
                    {t(`analyzer.scenarios.${scenarioKey}`)}
                  </div>
                  <div className="mt-2 font-mono text-base font-bold text-[#39FF14]">
                    {formatCrackTime(timeObj)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Vulnerabilities & Positives */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="sp-card p-6">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-400" />
                <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                  {t('analyzer.vulnerabilitiesTitle')}
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {analysis.vulnerabilities.length === 0 ? (
                  <div className="flex items-center gap-2.5 rounded-lg border border-[#39FF14]/25 bg-[#12351E]/40 p-4 text-xs text-[#39FF14]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{t('analyzer.noVulnerabilities')}</span>
                  </div>
                ) : (
                  analysis.vulnerabilities.map((vuln) => (
                    <div
                      key={vuln.id}
                      className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F2]">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                          {t(`analyzer.vulnMap.${vuln.id}.title`)}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                            SEVERITY_BADGE[vuln.severity]
                          }`}
                        >
                          {t(`common.severity.${vuln.severity}`)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#8A9A8D]">
                        {t(`analyzer.vulnMap.${vuln.id}.desc`)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="sp-card p-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#39FF14]" />
                <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                  {t('analyzer.positivesTitle')}
                </h2>
              </div>

              <div className="mt-4 space-y-2.5">
                {analysis.positives.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#39FF14]/20 bg-[#0A0F0B] p-4 text-xs text-[#8A9A8D]">
                    {t('analyzer.noPositives')}
                  </div>
                ) : (
                  analysis.positives.map((posKey) => (
                    <div
                      key={posKey}
                      className="flex items-start gap-2.5 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 text-xs text-[#F1F5F2]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#39FF14]" />
                      <span>{t(`analyzer.positiveMap.${posKey}`)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Recommendations & Score Breakdown */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="sp-card p-6">
              <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                {t('analyzer.recommendationsTitle')}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {analysis.recommendations.map((recKey) => (
                  <li
                    key={recKey}
                    className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 text-xs leading-relaxed text-[#F1F5F2]"
                  >
                    <span className="me-2 font-mono text-[#39FF14]">›</span>
                    {t(`analyzer.recMap.${recKey}`)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="sp-card p-6">
              <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                {t('analyzer.scoreReasonsTitle')}
              </h2>
              <div className="mt-4 space-y-3">
                {analysis.scoreReasons.map((reason) => {
                  const badgeColor =
                    reason.impact === 'positive'
                      ? 'text-[#39FF14]'
                      : reason.impact === 'negative'
                      ? 'text-red-400'
                      : 'text-amber-300';
                  return (
                    <div
                      key={reason.key}
                      className="flex items-center justify-between rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-4 py-3 text-xs"
                    >
                      <span className="text-[#F1F5F2]">
                        {t(`analyzer.reasonMap.${reason.key}`)}
                      </span>
                      <span className={`font-mono font-bold ${badgeColor}`}>{reason.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
