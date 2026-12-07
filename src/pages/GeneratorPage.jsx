import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  SearchCheck,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  generateMultiplePasswords,
  generatePassphrase,
} from '../utils/passwordGenerator.js';
import { analyzePassword } from '../utils/passwordAnalyzer.js';
import StrengthMeter from '../components/StrengthMeter.jsx';
import { useSecurity } from '../context/SecurityContext.jsx';

export default function GeneratorPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { settings, setStagedPassword, logActivity } = useSecurity();

  const [mode, setMode] = useState('password'); // 'password' | 'passphrase'
  const [length, setLength] = useState(settings.defaultLength || 16);
  const [count, setCount] = useState(3);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [customCharset, setCustomCharset] = useState('');

  // Passphrase options
  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState(true);
  const [includeNumber, setIncludeNumber] = useState(true);

  // Output state (in memory only)
  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [revealedMap, setRevealedMap] = useState({});
  const [copiedIndex, setCopiedIndex] = useState(null);

  const runGeneration = useCallback(
    (logIt = true) => {
      setErrorMsg('');
      try {
        if (mode === 'password') {
          const batch = generateMultiplePasswords(count, {
            length,
            uppercase,
            lowercase,
            numbers,
            symbols,
            excludeSimilar,
            excludeAmbiguous,
            customCharset,
          });
          setResults(batch);
          if (logIt) logActivity('password_generated', `${batch.length}x`);
        } else {
          const safeCount = Math.min(10, Math.max(1, Number(count) || 1));
          const batch = [];
          for (let i = 0; i < safeCount; i++) {
            batch.push(
              generatePassphrase({
                wordCount,
                separator,
                capitalize,
                includeNumber,
              })
            );
          }
          setResults(batch);
          if (logIt) logActivity('passphrase_generated', `${batch.length}x`);
        }
        setRevealedMap({});
        setCopiedIndex(null);
      } catch (err) {
        if (err.message === 'NO_CHARSET_SELECTED') {
          setErrorMsg(t('generator.errorNoCharset'));
        } else {
          setErrorMsg(t('generator.errorCryptoUnavailable'));
        }
        setResults([]);
      }
    },
    [
      mode,
      count,
      length,
      uppercase,
      lowercase,
      numbers,
      symbols,
      excludeSimilar,
      excludeAmbiguous,
      customCharset,
      wordCount,
      separator,
      capitalize,
      includeNumber,
      logActivity,
      t,
    ]
  );

  // Initial generation without spamming activity log
  useEffect(() => {
    runGeneration(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const primary = results[0] || null;
  const primaryAnalysis = useMemo(
    () => (primary ? analyzePassword(primary.password) : null),
    [primary]
  );

  const isRevealed = (idx) => {
    if (idx in revealedMap) return revealedMap[idx];
    return !settings.autoMask;
  };

  const toggleReveal = (idx) => {
    setRevealedMap((prev) => ({ ...prev, [idx]: !isRevealed(idx) }));
  };

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      setErrorMsg(t('common.copyFailed'));
    }
  };

  const handleInspect = (pwd) => {
    setStagedPassword(pwd);
    navigate('/analyzer');
  };

  const maskPassword = (str) => '•'.repeat(Math.min(32, str.length));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('generator.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('generator.subtitle')}</p>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex rounded-xl border border-[#39FF14]/20 bg-[#080C09] p-1">
        <button
          type="button"
          onClick={() => setMode('password')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
            mode === 'password'
              ? 'bg-[#12351E] text-[#39FF14] shadow-[0_0_12px_rgba(57,255,20,0.18)]'
              : 'text-[#8A9A8D] hover:text-[#F1F5F2]'
          }`}
        >
          {t('generator.modePassword')}
        </button>
        <button
          type="button"
          onClick={() => setMode('passphrase')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
            mode === 'passphrase'
              ? 'bg-[#12351E] text-[#39FF14] shadow-[0_0_12px_rgba(57,255,20,0.18)]'
              : 'text-[#8A9A8D] hover:text-[#F1F5F2]'
          }`}
        >
          {t('generator.modePassphrase')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Panel */}
        <section className="sp-card space-y-5 p-6 lg:col-span-5">
          {mode === 'password' ? (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="sp-gen-length" className="text-xs font-semibold text-[#F1F5F2]">
                    {t('generator.lengthLabel')}
                  </label>
                  <span className="rounded border border-[#39FF14]/30 bg-[#0A0F0B] px-2.5 py-0.5 font-mono text-xs font-bold text-[#39FF14]">
                    {length} {t('common.characters')}
                  </span>
                </div>
                <input
                  id="sp-gen-length"
                  type="range"
                  min={8}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="sp-slider mt-3 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#8A9A8D]">
                  <span>8</span>
                  <span>32</span>
                  <span>64</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8A9A8D]">
                  {t('generator.charsetsTitle')}
                </div>
                {[
                  { id: 'upper', label: t('generator.uppercase'), state: uppercase, set: setUppercase },
                  { id: 'lower', label: t('generator.lowercase'), state: lowercase, set: setLowercase },
                  { id: 'nums', label: t('generator.numbers'), state: numbers, set: setNumbers },
                  { id: 'syms', label: t('generator.symbols'), state: symbols, set: setSymbols },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-3.5 py-2.5 text-xs text-[#F1F5F2] hover:border-[#39FF14]/40"
                  >
                    <span>{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={opt.state}
                      onChange={(e) => opt.set(e.target.checked)}
                      className="h-4 w-4 accent-[#39FF14]"
                    />
                  </label>
                ))}
              </div>

              {/* Advanced Options */}
              <div className="space-y-3 border-t border-[#39FF14]/15 pt-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#39FF14]">
                  <Sliders className="h-3.5 w-3.5" />
                  <span>{t('generator.advancedTitle')}</span>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#39FF14]/10 bg-[#0A0F0B] px-3 py-2 text-xs text-[#8A9A8D]">
                  <span>{t('generator.excludeSimilar')}</span>
                  <input
                    type="checkbox"
                    checked={excludeSimilar}
                    onChange={(e) => setExcludeSimilar(e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-[#39FF14]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#39FF14]/10 bg-[#0A0F0B] px-3 py-2 text-xs text-[#8A9A8D]">
                  <span>{t('generator.excludeAmbiguous')}</span>
                  <input
                    type="checkbox"
                    checked={excludeAmbiguous}
                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-[#39FF14]"
                  />
                </label>

                <div>
                  <label htmlFor="sp-custom-chars" className="block text-xs text-[#8A9A8D]">
                    {t('generator.customCharsetLabel')}
                  </label>
                  <input
                    id="sp-custom-chars"
                    type="text"
                    value={customCharset}
                    onChange={(e) => setCustomCharset(e.target.value)}
                    placeholder={t('generator.customCharsetPlaceholder')}
                    className="mt-1.5 w-full rounded-lg border border-[#39FF14]/20 bg-[#0A0F0B] px-3 py-2 font-mono text-xs text-[#F1F5F2] placeholder-[#8A9A8D]/60 outline-none focus:border-[#39FF14]"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="sp-word-count" className="text-xs font-semibold text-[#F1F5F2]">
                    {t('generator.wordCountLabel')}
                  </label>
                  <span className="rounded border border-[#39FF14]/30 bg-[#0A0F0B] px-2.5 py-0.5 font-mono text-xs font-bold text-[#39FF14]">
                    {wordCount}
                  </span>
                </div>
                <input
                  id="sp-word-count"
                  type="range"
                  min={4}
                  max={10}
                  value={wordCount}
                  onChange={(e) => setWordCount(Number(e.target.value))}
                  className="sp-slider mt-3 w-full"
                />
              </div>

              <div>
                <label htmlFor="sp-sep-select" className="block text-xs font-semibold text-[#F1F5F2]">
                  {t('generator.separatorLabel')}
                </label>
                <select
                  id="sp-sep-select"
                  value={separator}
                  onChange={(e) => setSeparator(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-[#39FF14]/25 bg-[#0A0F0B] px-3 py-2.5 text-xs text-[#F1F5F2] outline-none focus:border-[#39FF14]"
                >
                  <option value="-">{t('generator.separators.dash')}</option>
                  <option value="_">{t('generator.separators.underscore')}</option>
                  <option value=".">{t('generator.separators.dot')}</option>
                  <option value=" ">{t('generator.separators.space')}</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-3.5 py-2.5 text-xs text-[#F1F5F2]">
                <span>{t('generator.capitalizeWords')}</span>
                <input
                  type="checkbox"
                  checked={capitalize}
                  onChange={(e) => setCapitalize(e.target.checked)}
                  className="h-4 w-4 accent-[#39FF14]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-3.5 py-2.5 text-xs text-[#F1F5F2]">
                <span>{t('generator.includeNumber')}</span>
                <input
                  type="checkbox"
                  checked={includeNumber}
                  onChange={(e) => setIncludeNumber(e.target.checked)}
                  className="h-4 w-4 accent-[#39FF14]"
                />
              </label>
            </>
          )}

          {/* Batch Quantity */}
          <div className="border-t border-[#39FF14]/15 pt-4">
            <div className="flex items-center justify-between">
              <label htmlFor="sp-batch-count" className="text-xs font-semibold text-[#F1F5F2]">
                {t('generator.batchLabel')}
              </label>
              <span className="font-mono text-xs font-bold text-[#39FF14]">{count}</span>
            </div>
            <input
              id="sp-batch-count"
              type="range"
              min={1}
              max={10}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="sp-slider mt-2 w-full"
            />
          </div>

          <button
            type="button"
            onClick={() => runGeneration(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#39FF14] px-4 py-3 text-sm font-bold text-[#050706] shadow-[0_0_20px_rgba(57,255,20,0.28)] transition hover:bg-[#00E676]"
          >
            <KeyRound className="h-4 w-4" />
            <span>{t('generator.generateBtn')}</span>
          </button>
        </section>

        {/* Generated Output Panel */}
        <section className="space-y-5 lg:col-span-7">
          {errorMsg && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          {primary && (
            <div className="sp-card space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#F1F5F2]">
                  {t('generator.primaryOutputTitle')}
                </h2>
                <div className="flex items-center gap-2 font-mono text-xs text-[#39FF14]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {t('generator.entropyLabel')}: {primary.entropyBits} {t('common.bits')}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#39FF14]/35 bg-[#0A0F0B] p-4">
                <div className="break-all font-mono text-base font-semibold tracking-wide text-[#39FF14] sm:text-lg">
                  {isRevealed(0) ? primary.password : maskPassword(primary.password)}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(primary.password, 0)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#39FF14]/35 bg-[#12351E]/70 px-3 py-2 text-xs font-semibold text-[#39FF14] transition hover:bg-[#12351E]"
                >
                  {copiedIndex === 0 ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedIndex === 0 ? t('common.copied') : t('common.copy')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleReveal(0)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#39FF14]/20 bg-[#0A0F0B] px-3 py-2 text-xs font-medium text-[#F1F5F2] transition hover:border-[#39FF14]/50"
                >
                  {isRevealed(0) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{isRevealed(0) ? t('common.hide') : t('common.show')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => runGeneration(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#39FF14]/20 bg-[#0A0F0B] px-3 py-2 text-xs font-medium text-[#F1F5F2] transition hover:border-[#39FF14]/50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t('common.regenerate')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleInspect(primary.password)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#00E676]/30 bg-[#0A0F0B] px-3 py-2 text-xs font-medium text-[#00E676] transition hover:border-[#00E676]"
                >
                  <SearchCheck className="h-3.5 w-3.5" />
                  <span>{t('generator.sendToAnalyzer')}</span>
                </button>
              </div>

              {primaryAnalysis && (
                <StrengthMeter
                  score={primaryAnalysis.score}
                  strengthLevel={primaryAnalysis.strengthLevel}
                  entropyBits={primary.entropyBits}
                />
              )}

              <p className="font-mono text-[11px] leading-relaxed text-[#8A9A8D]">
                {t('generator.csprngNote')}
              </p>
            </div>
          )}

          {/* Batch list */}
          {results.length > 1 && (
            <div className="sp-card p-6">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#8A9A8D]">
                {t('generator.batchOutputTitle')} ({results.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {results.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-2 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 break-all font-mono text-xs text-[#F1F5F2]">
                      {isRevealed(idx) ? item.password : maskPassword(item.password)}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="me-1 font-mono text-[10px] text-[#00E676]">
                        {item.entropyBits}b
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleReveal(idx)}
                        aria-label={isRevealed(idx) ? t('common.hide') : t('common.show')}
                        className="rounded p-1.5 text-[#8A9A8D] hover:bg-[#0D1510] hover:text-[#39FF14]"
                      >
                        {isRevealed(idx) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.password, idx)}
                        aria-label={t('common.copy')}
                        className="rounded p-1.5 text-[#8A9A8D] hover:bg-[#0D1510] hover:text-[#39FF14]"
                      >
                        {copiedIndex === idx ? (
                          <Check className="h-3.5 w-3.5 text-[#39FF14]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInspect(item.password)}
                        aria-label={t('generator.sendToAnalyzer')}
                        className="rounded p-1.5 text-[#8A9A8D] hover:bg-[#0D1510] hover:text-[#00E676]"
                      >
                        <SearchCheck className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
