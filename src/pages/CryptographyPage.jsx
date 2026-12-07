import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Cpu, Hash, Lock, RefreshCw, ShieldAlert } from 'lucide-react';
import { computeSha256Hex } from '../utils/browserSecurity.js';
import { secureRandomInt } from '../utils/passwordGenerator.js';
import { useSecurity } from '../context/SecurityContext.jsx';

const CONCEPT_KEYS = [
  'cryptography',
  'passwordHashing',
  'salt',
  'pepper',
  'entropy',
  'bruteForce',
  'rainbowTables',
  'legacyBroken',
];

const KDF_KEYS = ['argon2id', 'scrypt', 'bcrypt', 'pbkdf2'];

function generateRandomHexSalt(byteLen = 8) {
  const hexChars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < byteLen * 2; i++) {
    out += hexChars[secureRandomInt(16)];
  }
  return out;
}

export default function CryptographyPage() {
  const { t } = useTranslation();
  const { logActivity } = useSecurity();

  const [sampleText, setSampleText] = useState('securepass-demo');
  const [useSalt, setUseSalt] = useState(true);
  const [saltHex, setSaltHex] = useState(() => {
    try {
      return generateRandomHexSalt(8);
    } catch {
      return '9f3a7b2c1d8e04a1';
    }
  });
  const [digest, setDigest] = useState('');

  useEffect(() => {
    let cancelled = false;
    const payload = useSalt ? `${saltHex}:${sampleText}` : sampleText;
    computeSha256Hex(payload).then((hex) => {
      if (!cancelled) {
        setDigest(hex || t('common.unavailable'));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sampleText, useSalt, saltHex, t]);

  const handleResalt = () => {
    try {
      setSaltHex(generateRandomHexSalt(8));
      logActivity('hash_demo_run');
    } catch {
      // Ignore if Web Crypto unavailable
    }
  };

  const comparisonRows = t('crypto.comparisonRows', { returnObjects: true }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F1F5F2]">{t('crypto.title')}</h1>
        <p className="mt-1 text-sm text-[#8A9A8D]">{t('crypto.subtitle')}</p>
      </div>

      {/* Interactive SHA-256 Educational Visualizer */}
      <section className="sp-card p-6">
        <div className="flex items-center gap-2.5">
          <Hash className="h-5 w-5 text-[#39FF14]" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
              {t('crypto.interactiveHashTitle')}
            </h2>
            <p className="text-xs text-[#8A9A8D]">{t('crypto.interactiveHashSubtitle')}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <input
              type="text"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              placeholder={t('crypto.interactivePlaceholder')}
              className="w-full rounded-xl border border-[#39FF14]/25 bg-[#0A0F0B] px-4 py-3 font-mono text-xs text-[#F1F5F2] outline-none focus:border-[#39FF14]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] px-3.5 py-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#F1F5F2]">
                <input
                  type="checkbox"
                  checked={useSalt}
                  onChange={(e) => setUseSalt(e.target.checked)}
                  className="h-4 w-4 accent-[#39FF14]"
                />
                <span>{t('crypto.saltToggle')}</span>
              </label>

              {useSalt && (
                <button
                  type="button"
                  onClick={handleResalt}
                  className="inline-flex items-center gap-1 rounded border border-[#39FF14]/30 px-2 py-1 font-mono text-[11px] text-[#39FF14] hover:bg-[#12351E]"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>{saltHex}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[#39FF14]/25 bg-[#0A0F0B] p-4 lg:col-span-7">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#8A9A8D]">
                {t('crypto.digestOutputLabel')}
              </div>
              <div className="mt-2 break-all font-mono text-xs font-semibold leading-relaxed text-[#39FF14] sm:text-sm">
                {digest}
              </div>
            </div>
            <p className="mt-3 text-[11px] text-amber-300/90">{t('crypto.avalancheNote')}</p>
          </div>
        </div>
      </section>

      {/* Hashing vs Encryption Comparison Table */}
      <section className="sp-card p-6">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-[#00E676]" />
          <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
            {t('crypto.comparisonTitle')}
          </h2>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-start text-xs">
            <thead>
              <tr className="border-b border-[#39FF14]/20 font-mono text-[11px] uppercase text-[#39FF14]">
                <th className="px-3 py-3 text-start">•</th>
                <th className="px-3 py-3 text-start">{t('crypto.hashingCol')}</th>
                <th className="px-3 py-3 text-start">{t('crypto.encryptionCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#39FF14]/10">
              {Array.isArray(comparisonRows) &&
                comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#0A0F0B]/70">
                    <td className="px-3 py-3 font-semibold text-[#F1F5F2]">{row.aspect}</td>
                    <td className="px-3 py-3 text-[#00E676]">{row.hash}</td>
                    <td className="px-3 py-3 text-[#8A9A8D]">{row.enc}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Concepts Grid */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#39FF14]" />
          <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
            {t('crypto.conceptsTitle')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONCEPT_KEYS.map((key) => {
            const isLegacy = key === 'legacyBroken';
            return (
              <article
                key={key}
                className="sp-card sp-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#F1F5F2]">
                      {t(`crypto.concepts.${key}.title`)}
                    </h3>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                        isLegacy
                          ? 'border-red-500/40 bg-red-500/10 text-red-300'
                          : 'border-[#39FF14]/30 bg-[#12351E]/60 text-[#39FF14]'
                      }`}
                    >
                      {t(`crypto.concepts.${key}.badge`)}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#8A9A8D]">
                    {t(`crypto.concepts.${key}.summary`)}
                  </p>
                </div>
                <div className="mt-3 rounded-lg border border-[#39FF14]/15 bg-[#0A0F0B] p-3 font-mono text-[11px] text-[#00E676]">
                  {t(`crypto.concepts.${key}.example`)}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Modern KDF Comparison */}
      <section className="sp-card p-6">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-5 w-5 text-[#39FF14]" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F1F5F2]">
              {t('crypto.kdfTitle')}
            </h2>
            <p className="text-xs text-[#8A9A8D]">{t('crypto.kdfSubtitle')}</p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-start text-xs">
            <thead>
              <tr className="border-b border-[#39FF14]/20 font-mono text-[11px] uppercase text-[#39FF14]">
                <th className="px-3 py-3 text-start">{t('crypto.kdfHeaders.algorithm')}</th>
                <th className="px-3 py-3 text-start">{t('crypto.kdfHeaders.memoryHard')}</th>
                <th className="px-3 py-3 text-start">{t('crypto.kdfHeaders.gpuResistance')}</th>
                <th className="px-3 py-3 text-start">{t('crypto.kdfHeaders.recommendation')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#39FF14]/10">
              {KDF_KEYS.map((kdf) => (
                <tr key={kdf} className="hover:bg-[#0A0F0B]/70">
                  <td className="px-3 py-3.5 align-top">
                    <div className="font-mono font-bold text-[#39FF14]">
                      {t(`crypto.kdfs.${kdf}.name`)}
                    </div>
                    <div className="mt-1 max-w-xs text-[11px] text-[#8A9A8D]">
                      {t(`crypto.kdfs.${kdf}.desc`)}
                    </div>
                  </td>
                  <td className="px-3 py-3.5 align-top font-mono text-[#F1F5F2]">
                    {t(`crypto.kdfs.${kdf}.memoryHard`)}
                  </td>
                  <td className="px-3 py-3.5 align-top font-mono text-[#00E676]">
                    {t(`crypto.kdfs.${kdf}.gpuResistance`)}
                  </td>
                  <td className="px-3 py-3.5 align-top text-[#F1F5F2]">
                    {t(`crypto.kdfs.${kdf}.rec`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/5 p-3 text-xs text-red-300">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{t('crypto.concepts.legacyBroken.example')}</span>
        </div>
      </section>
    </div>
  );
}
