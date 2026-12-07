import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, ShieldCheck } from 'lucide-react';
import Sidebar from './Sidebar.jsx';
import StatusBar from './StatusBar.jsx';
import LanguageSelector from './LanguageSelector.jsx';
import { useSecurity } from '../context/SecurityContext.jsx';

export default function Layout({ children }) {
  const { t } = useTranslation();
  const { settings } = useSecurity();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className={`min-h-screen bg-[#050706] text-[#F1F5F2] sp-cyber-grid ${
        settings.reduceMotion ? 'sp-reduce-motion' : ''
      }`}
    >
      {!settings.reduceMotion && <div className="sp-scanline" aria-hidden="true" />}

      <div className="flex min-h-screen">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-20 border-b border-[#39FF14]/15 bg-[#050706]/90 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label={t('nav.collapseSidebar')}
                  className="rounded-lg border border-[#39FF14]/20 bg-[#0D1510] p-2 text-[#F1F5F2] hover:border-[#39FF14]/50 hover:text-[#39FF14] lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#39FF14] lg:hidden" />
                  <span className="font-mono text-xs uppercase tracking-widest text-[#8A9A8D]">
                    {t('app.tagline')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden rounded-md border border-[#39FF14]/20 bg-[#0D1510] px-2.5 py-1 font-mono text-[11px] text-[#00E676] md:inline-block">
                  {t('common.localOnlyBadge')}
                </span>
                <LanguageSelector />
              </div>
            </div>

            <StatusBar />
          </header>

          {/* Main page viewport */}
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl sp-page-enter">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
