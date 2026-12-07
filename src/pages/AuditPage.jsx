import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Eraser,
  Eye,
  EyeOff,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { analyzePassword } from '../utils/passwordAnalyzer.js';
import ScoreRing from '../components/ScoreRing.jsx';
import StrengthMeter from '../components/StrengthMeter.jsx';
import { useSecurity } from '../context/SecurityContext.jsx';

function computeGrade(score, passedPolicies, totalPolicies) {
  if (score >= 88 && passedPolicies === totalPolicies) return 'A+';
  if (score >= 78 && passedPolicies >= totalPolicies - 1) return 'A';
  if (score >= 62) return 'B';
  if (score >= 42) return 'C';
  if (score >= 25) return 'D';
  return 'F';
}

export default function AuditPage() {
  const { t } = useTranslation();
  const { settings, logActivity } = useSecurity();
  const [input, setInput] = useState('');
  const [visible, setVisible] = useState(!settings.autoMask);
  const [auditResult, setAuditResult] = useState(null);

  const handleRunAudit = (e) => {
    e.preventDefault();
    if (!input) return;
    const res = analyzePassword(input);
    setAuditResult(res);
    logActivity('audit_completed');
  };

  const handleClear = () => {
    setInput('');
    setAuditResult(null);
  };

  const policyRows = auditResult
    ? [
        {
          key: 'minLength12',
          status: auditResult.length >= 12 ? 'pass' : 'fail',
        },
        {
          key: 'recommendedLength16',
          status: auditResult.length >= 16 ? 'pass' : auditResult.length >= 12 ? 'warn' : 'fail',
        },
        {
          key: 'charDiversity',
          status: auditResult.charClasses.count >= 3 ? 'pass' : 'fail',
        },
        {
          key: 'noCommonBreach',
          status: !auditResult.checks.commonPassword && !auditResult.checks.dictionaryWord ? 'pass' : 'fail',
        },
        {
          key: 'noSequences',
          status: !auditResult.checks.keyboardPattern && !auditResult.checks.sequentialChars ? 'pass' : 'fail',
        },
        {
          key: 'noSubstitutions',
          status: !auditResult.checks.commonSubstitution ? 'pass' : 'warn',
        },
        {
          key: 'entropyTarget',
          status: auditResult.guessEntropyBits >= 60 ? 'pass' : auditResult.guessEntropyBits >= 40 ? 'warn' : 'fail',
        },
      ]
    : [];

  const passedCount = policyRows.filter((p) => p.status === 'pass').length;
  const grade = auditResult ? computeGrade(auditResult.score, passedCount, policyRows.length) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('audit.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('audit.subtitle')}</p>
      </div>

      {/* Audit Input Form */}
      <section className="sp-card p-6">
        <form onSubmit={handleRunAudit} className="space-y-4">
          <label
            htmlFor="sp-audit-input"
            className="block font-mono text-xs font-semibold uppercase tracking-wider text-[#39FF14]"
          >
            {t('audit.inputLabel')}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <input
                id="sp-audit-input"
                type={visible ? 'text' : 'password'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('audit.inputPlaceholder')}
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-[#39FF14]/25 bg-[#0A0F0B] px-4 py-3 pe-12 font-mono text-sm text-[#F1F5F2] placeholder-[#8A9A8D]/60 outline-none focus:border-[#39FF14]"
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? t('common.hide') : t('common.show')}
                className="absolute inset-y-0 end-2 flex items-center rounded-lg p-2 text-[#8A9A8D] hover:text-[#39FF14]"
              >
                {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!input}
                className="inline-flex items-center gap-2 rounded-xl bg-[#39FF14] px-5 py-3 text-xs font-bold text-[#050706] transition hover:bg-[#00E676] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>{t('audit.runAuditBtn')}</span>
              </button>
              {auditResult && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#39FF14]/25 bg-[#0A0F0B] px-4 py-3 text-xs font-medium text-[#8A9A8D] transition hover:border-red-400/50 hover:text-red-400"
                >
                  <Eraser className="h-4 w-4" />
                  <span>{t('audit.clearBtn')}</span>
                </button>
              )}
            </div>
          </div>
          <p className="font-mono text-[11px] text-[#8A9A8D]">{t('audit.exportNote')}</p>
        </form>
      </section>

      {!auditResult ? (
        <section className="sp-card flex flex-col items-center justify-center p-10 text-center">
          <ClipboardCheck className="h-8 w-8 text-[#39FF14]" />
          <h2 className="mt-3 font-display text-lg font-semibold text-[#F1F5F2]">
            {t('audit.emptyTitle')}
          </h2>
          <p className="mt-1.5 max-w-md text-xs text-[#8A9A8D] sm:text-sm">
            {t('audit.emptyDesc')}
          </p>
        </section>
      ) : (
        <>
          {/* Summary */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="sp-card flex items-center justify-around gap-4 p-6">
              <ScoreRing
                score={auditResult.score}
                size={128}
                strokeWidth={10}
                label={t('analyzer.scoreLabel')}
              />
              <div className="text-center">
                <div className="text-xs font-medium uppercase tracking-wider text-[#8A9A8D]">
                  {t('audit.overallGrade')}
                </div>
                <div className="mt-1 font-mono text-4xl font-bold text-[#39FF14]">{grade}</div>
                <div className="mt-1 font-mono text-xs text-[#8A9A8D]">
                  {passedCount}/{policyRows.length} {t('audit.pass')}
                </div>
              </div>
            </div>

            <div className="sp-card flex flex-col justify-center gap-4 p-6 lg:col-span-2">
              <StrengthMeter
                score={auditResult.score}
                strengthLevel={auditResult.strengthLevel}
                entropyBits={auditResult.guessEntropyBits}
              />
              <p className="text-xs text-[#8A9A8D]">{t('common.disclaimerNote')}</p>
            </div>
          </section>

          {/* Policy Checks */}
          <section className="sp-card p-6">
            <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
              {t('audit.policyChecksTitle')}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {policyRows.map((row) => {
                const isPass = row.status === 'pass';
                const isWarn = row.status === 'warn';
                return (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      {isPass ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#39FF14]" />
                      ) : isWarn ? (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                      )}
                      <span className="text-xs text-[#F1F5F2] sm:text-sm">
                        {t(`audit.policies.${row.key}`)}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                        isPass
                          ? 'border-[#39FF14]/40 bg-[#12351E]/60 text-[#39FF14]'
                          : isWarn
                          ? 'border-amber-400/40 bg-amber-400/10 text-amber-300'
                          : 'border-red-500/40 bg-red-500/10 text-red-300'
                      }`}
                    >
                      {t(`audit.${row.status}`)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Findings & Remediation */}
          <section className="sp-card p-6">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#39FF14]" />
              <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
                {t('audit.reportHeader')}
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2.5">
                {auditResult.vulnerabilities.length === 0 ? (
                  <div className="rounded-lg border border-[#39FF14]/25 bg-[#12351E]/40 p-4 text-xs text-[#39FF14]">
                    {t('analyzer.noVulnerabilities')}
                  </div>
                ) : (
                  auditResult.vulnerabilities.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-lg border border-amber-400/25 bg-[#0A0F0B] p-3.5 text-xs"
                    >
                      <div className="font-semibold text-amber-300">
                        {t(`analyzer.vulnMap.${v.id}.title`)}
                      </div>
                      <div className="mt-1 text-[#8A9A8D]">
                        {t(`analyzer.vulnMap.${v.id}.desc`)}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2.5">
                {auditResult.recommendations.map((rec) => (
                  <div
                    key={rec}
                    className="rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 text-xs text-[#F1F5F2]"
                  >
                    <span className="me-2 font-mono text-[#39FF14]">›</span>
                    {t(`analyzer.recMap.${rec}`)}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
