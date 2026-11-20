import { Download, Menu, Plus } from 'lucide-react';
import React from 'react';
import { getT } from '../i18n/translations';
import { Language, PLAN_LIMITS, TenderAnalysis, UserAccount } from '../types/tender';
import { ActiveView } from './Sidebar';

interface TopBarProps {
  lang: Language;
  activeView: ActiveView;
  selectedAnalysis: TenderAnalysis | null;
  user: UserAccount;
  onOpenMobileSidebar: () => void;
  onExportPdf: () => void;
  exportingPdf: boolean;
  onNewAnalysis: () => void;
  onGoToPricing: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  activeView,
  selectedAnalysis,
  user,
  onOpenMobileSidebar,
  onExportPdf,
  exportingPdf,
  onNewAnalysis,
  onGoToPricing,
}) => {
  const t = getT(lang);

  const pageTitle = (() => {
    if (activeView === 'upload') return t.topbar.newAnalysis;
    if (activeView === 'profile') return t.topbar.companyProfile;
    if (activeView === 'pricing') return t.topbar.pricing;
    if (activeView === 'report' && selectedAnalysis) {
      return `${t.topbar.reportPrefix} · ${selectedAnalysis.reference}`;
    }
    return t.topbar.newAnalysis;
  })();

  const limit = PLAN_LIMITS[user.plan];
  const remaining = limit === null ? null : Math.max(0, limit - user.analysesUsedThisMonth);

  const quotaLabel = (() => {
    if (user.plan === 'enterprise') {
      return t.topbar.enterpriseUnlimited;
    }
    if (user.plan === 'pro' && remaining !== null) {
      return t.topbar.proRemaining.replace('{count}', String(remaining));
    }
    if (remaining === 0) {
      return t.topbar.freeTrialExhausted;
    }
    if (remaining === 1) {
      return t.topbar.freeTrialRemainingSingle;
    }
    return t.topbar.freeTrialRemainingPlural.replace('{count}', String(remaining ?? 2));
  })();

  const isExhausted = remaining !== null && remaining <= 0;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 h-16 px-4 sm:px-8 bg-white border-b border-slate-200 shrink-0">
      {/* Zone 1: Mobile trigger + View Breadcrumb Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open menu"
          className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-display text-sm sm:text-base font-semibold text-slate-900 truncate whitespace-nowrap">
          {pageTitle}
        </h1>
      </div>

      {/* Zone 2: Discreet Quota Counter */}
      <div className="flex items-center min-w-0">
        <button
          type="button"
          onClick={onGoToPricing}
          className={`text-xs font-medium tabular-nums truncate hover:underline transition-colors whitespace-nowrap ${
            isExhausted ? 'text-amber-700' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          {quotaLabel}
        </button>
      </div>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center shrink-0">
        {activeView === 'report' && selectedAnalysis ? (
          <button
            type="button"
            onClick={onExportPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs sm:text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>{exportingPdf ? t.topbar.exporting : t.topbar.exportPdf}</span>
          </button>
        ) : activeView !== 'upload' ? (
          <button
            type="button"
            onClick={onNewAnalysis}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs sm:text-sm font-medium hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{t.topbar.newAnalysisBtn}</span>
          </button>
        ) : null}
      </div>
    </header>
  );
};
