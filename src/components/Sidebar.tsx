import {
  Building2,
  CreditCard,
  FilePlus2,
  LogOut,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { getT } from '../i18n/translations';
import { Language, TenderAnalysis, UserAccount } from '../types/tender';

export type ActiveView = 'upload' | 'report' | 'profile' | 'pricing';

interface SidebarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  analyses: TenderAnalysis[];
  selectedAnalysisId: string | null;
  onSelectAnalysis: (id: string) => void;
  onDeleteAnalysis: (id: string) => void;
  user: UserAccount;
  onOpenAuth: () => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  lang,
  onChangeLang,
  activeView,
  onNavigate,
  analyses,
  selectedAnalysisId,
  onSelectAnalysis,
  onDeleteAnalysis,
  user,
  onOpenAuth,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) => {
  const t = getT(lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const filteredAnalyses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return analyses;
    return analyses.filter((item) => {
      const locTitle = item.localized?.[lang]?.title || item.title;
      return (
        locTitle.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q)
      );
    });
  }, [analyses, searchQuery, lang]);

  const decisionShort = (d: TenderAnalysis['decision']) => {
    if (d === 'go') return 'GO';
    if (d === 'conditional_go') return lang === 'fr' ? 'COND.' : 'COND.';
    return 'NO-GO';
  };

  const decisionColorClass = (d: TenderAnalysis['decision']) => {
    if (d === 'go') return 'text-emerald-400';
    if (d === 'conditional_go') return 'text-amber-400';
    return 'text-rose-400';
  };

  const planLabel = t.pricing.tiers[user.plan].name;

  const sidebarContent = (
    <aside className="flex h-full w-[272px] flex-col bg-[#0B1528] text-slate-200 border-r border-slate-800/80 select-none">
      {/* Brand Row */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigate('upload');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-white"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white font-display text-sm font-bold tracking-tight">
            T
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-white whitespace-nowrap">
            {t.brand}
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Workspace Navigation */}
      <nav className="px-3 pt-4 pb-3 space-y-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigate('upload');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeView === 'upload'
              ? 'bg-blue-600 text-white'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <FilePlus2 className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.nav.newAnalysis}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onNavigate('profile');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeView === 'profile'
              ? 'bg-slate-800 text-white'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <Building2 className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.nav.companyProfile}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onNavigate('pricing');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeView === 'pricing'
              ? 'bg-slate-800 text-white'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <CreditCard className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.nav.pricing}</span>
        </button>
      </nav>

      {/* Analysis History Section */}
      <div className="flex-1 flex flex-col min-h-0 border-t border-slate-800/80 pt-3">
        <div className="px-4 pb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">{t.nav.historyTitle}</span>
          <span className="text-xs font-mono tabular-nums text-slate-500">{analyses.length}</span>
        </div>

        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-md pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1 pb-3">
          {analyses.length === 0 ? (
            <p className="px-3 py-4 text-xs text-slate-500">{t.nav.noHistory}</p>
          ) : filteredAnalyses.length === 0 ? (
            <p className="px-3 py-4 text-xs text-slate-500">{t.nav.noMatchingHistory}</p>
          ) : (
            filteredAnalyses.map((item) => {
              const displayTitle = item.localized?.[lang]?.title || item.title;
              const isSelected = activeView === 'report' && selectedAnalysisId === item.id;
              return (
                <div
                  key={item.id}
                  className={`group relative rounded-md transition-colors ${
                    isSelected ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAnalysis(item.id);
                      onCloseMobile();
                    }}
                    className="w-full text-left px-3 py-2.5 pr-8"
                  >
                    <p className="text-xs font-medium leading-snug line-clamp-2 text-slate-100">
                      {displayTitle}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="truncate max-w-[110px]">{item.client}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.feasibilityScore}/100</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${decisionColorClass(item.decision)}`}>
                        {decisionShort(item.decision)}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteAnalysis(item.id);
                    }}
                    title="Delete"
                    aria-label={`Delete ${displayTitle}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute right-1.5 top-2.5 p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-900/60 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Language Switcher & User Account */}
      <div className="border-t border-slate-800/80 p-3 space-y-3 shrink-0 bg-[#08101F]">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-slate-400">
            {lang === 'fr' ? 'Langue' : 'Language'}
          </span>
          <div className="inline-flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-800">
            <button
              type="button"
              onClick={() => onChangeLang('fr')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                lang === 'fr' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-md bg-slate-900/90 border border-slate-800 p-2.5">
          <button
            type="button"
            onClick={onOpenAuth}
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90"
          >
            {user.avatarUrl && !avatarFailed ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-8 w-8 rounded-full object-cover shrink-0 border border-slate-700"
              />
            ) : (
              <span className="h-8 w-8 rounded-full bg-blue-900 text-blue-100 flex items-center justify-center text-xs font-semibold shrink-0">
                {user.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{user.name}</p>
              <p className="text-[11px] text-slate-400 truncate">
                {user.companyProfile.companyName} · {planLabel}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            title={t.nav.signOut}
            aria-label={t.nav.signOut}
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
