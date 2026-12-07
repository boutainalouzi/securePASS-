import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  Info,
  KeyRound,
  LayoutDashboard,
  Lightbulb,
  SearchCheck,
  Settings,
  Shield,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/', key: 'overview', icon: LayoutDashboard },
  { path: '/security-center', key: 'securityCenter', icon: Activity },
  { path: '/analyzer', key: 'analyzer', icon: SearchCheck },
  { path: '/generator', key: 'generator', icon: KeyRound },
  { path: '/audit', key: 'audit', icon: ClipboardCheck },
  { path: '/cryptography', key: 'cryptography', icon: BookOpen },
  { path: '/tips', key: 'tips', icon: Lightbulb },
  { path: '/about', key: 'about', icon: Info },
  { path: '/settings', key: 'settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { t } = useTranslation();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#080C09] border-e border-[#39FF14]/15">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-[#39FF14]/15 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#39FF14]/40 bg-[#12351E]/60 shadow-[0_0_16px_rgba(57,255,20,0.2)]">
            <Shield className="h-5 w-5 text-[#39FF14]" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-wider text-[#F1F5F2]">
              {t('app.name')}
            </div>
            <div className="font-mono text-[10px] text-[#39FF14]">{t('app.badgeLocal')}</div>
          </div>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.collapseSidebar')}
            className="rounded-lg p-1.5 text-[#8A9A8D] hover:bg-[#0D1510] hover:text-[#39FF14] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'border-[#39FF14]/45 bg-[#12351E]/75 text-[#39FF14] shadow-[0_0_16px_rgba(57,255,20,0.12)]'
                    : 'border-transparent text-[#8A9A8D] hover:border-[#39FF14]/20 hover:bg-[#0D1510] hover:text-[#F1F5F2]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive ? 'text-[#39FF14]' : 'text-[#8A9A8D] group-hover:text-[#00E676]'
                    }`}
                  />
                  <span className="truncate">{t(`nav.${item.key}`)}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer diagnostic badge */}
      <div className="border-t border-[#39FF14]/15 p-4">
        <div className="rounded-lg border border-[#39FF14]/20 bg-[#0D1510] p-3">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-[#8A9A8D]">{t('app.version')}</span>
            <span className="flex items-center gap-1.5 text-[#39FF14]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14] sp-pulse-dot" />
              LOCAL
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#8A9A8D]">
            {t('common.localOnlyBadge')}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
