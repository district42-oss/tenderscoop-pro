import { Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AnalysisReport } from './components/AnalysisReport';
import { AuthView } from './components/AuthView';
import { CompanyProfileView } from './components/CompanyProfileView';
import { PricingView } from './components/PricingView';
import { ActiveView, Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { UploadDashboard } from './components/UploadDashboard';
import { CompanyProfile, Language, PlanId, TenderAnalysis, UserAccount } from './types/tender';
import { exportAnalysisToPdf } from './utils/exportPdf';

const TOKEN_STORAGE_KEY = 'tenderscope_auth_token';
const LANG_STORAGE_KEY = 'tenderscope_lang';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'fr';
  });

  const [authToken, setAuthToken] = useState<string | null>(() =>
    window.localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<UserAccount | null>(null);
  const [analyses, setAnalyses] = useState<TenderAnalysis[]>([]);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('upload');
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleChangeLang = (next: Language) => {
    setLang(next);
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  };

  useEffect(() => {
    let cancelled = false;
    const bootstrapSession = async () => {
      try {
        if (authToken) {
          const meRes = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${authToken}` },
          });
          if (meRes.ok) {
            const payload = (await meRes.json()) as {
              user: UserAccount;
              analyses: TenderAnalysis[];
            };
            if (!cancelled) {
              setUser(payload.user);
              setAnalyses(payload.analyses);
              if (payload.analyses.length > 0) {
                setSelectedAnalysisId(payload.analyses[0].id);
              }
              setBootstrapping(false);
              return;
            }
          }
        }

        // Default to pre-seeded B2B demo workspace on first visit
        const demoRes = await fetch('/api/auth/demo', { method: 'POST' });
        if (demoRes.ok) {
          const demoData = (await demoRes.json()) as {
            token: string;
            user: UserAccount;
            analyses: TenderAnalysis[];
          };
          if (!cancelled) {
            window.localStorage.setItem(TOKEN_STORAGE_KEY, demoData.token);
            setAuthToken(demoData.token);
            setUser(demoData.user);
            setAnalyses(demoData.analyses);
            if (demoData.analyses.length > 0) {
              setSelectedAnalysisId(demoData.analyses[0].id);
            }
          }
        } else if (!cancelled) {
          setShowAuthScreen(true);
        }
      } catch {
        if (!cancelled) {
          setShowAuthScreen(true);
        }
      } finally {
        if (!cancelled) {
          setBootstrapping(false);
        }
      }
    };

    void bootstrapSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedAnalysis = useMemo(
    () => analyses.find((a) => a.id === selectedAnalysisId) || null,
    [analyses, selectedAnalysisId]
  );

  const handleAuthSuccess = (
    token: string,
    nextUser: UserAccount,
    nextAnalyses: TenderAnalysis[]
  ) => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setAuthToken(token);
    setUser(nextUser);
    setAnalyses(nextAnalyses);
    setSelectedAnalysisId(nextAnalyses[0]?.id || null);
    setActiveView('upload');
    setShowAuthScreen(false);
  };

  const handleSignOut = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setAuthToken(null);
    setUser(null);
    setAnalyses([]);
    setSelectedAnalysisId(null);
    setShowAuthScreen(true);
  };

  const handleDeleteAnalysis = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/analyses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setAnalyses((prev) => {
        const remaining = prev.filter((item) => item.id !== id);
        if (selectedAnalysisId === id) {
          setSelectedAnalysisId(remaining[0]?.id || null);
          if (remaining.length === 0) setActiveView('upload');
        }
        return remaining;
      });
    }
  };

  const handleAnalysisComplete = (newAnalysis: TenderAnalysis) => {
    setAnalyses((prev) => [newAnalysis, ...prev]);
    setSelectedAnalysisId(newAnalysis.id);
    setActiveView('report');
  };

  const handleProfileSaved = (updatedProfile: CompanyProfile) => {
    setUser((prev) => (prev ? { ...prev, companyProfile: updatedProfile } : prev));
  };

  const handlePlanUpdated = (plan: PlanId) => {
    setUser((prev) => (prev ? { ...prev, plan } : prev));
  };

  const handleExportPdf = () => {
    if (!selectedAnalysis || !user) return;
    setExportingPdf(true);
    try {
      exportAnalysisToPdf(selectedAnalysis, lang, user.companyProfile.companyName);
    } finally {
      window.setTimeout(() => setExportingPdf(false), 300);
    }
  };

  if (bootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 text-[#1E3A8A] animate-spin" />
      </div>
    );
  }

  if (showAuthScreen || !user || !authToken) {
    return (
      <AuthView
        lang={lang}
        onChangeLang={handleChangeLang}
        onAuthSuccess={handleAuthSuccess}
        onCancelToDemo={user ? () => setShowAuthScreen(false) : undefined}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        lang={lang}
        onChangeLang={handleChangeLang}
        activeView={activeView}
        onNavigate={setActiveView}
        analyses={analyses}
        selectedAnalysisId={selectedAnalysisId}
        onSelectAnalysis={(id) => {
          setSelectedAnalysisId(id);
          setActiveView('report');
        }}
        onDeleteAnalysis={handleDeleteAnalysis}
        user={user}
        onOpenAuth={() => setShowAuthScreen(true)}
        onSignOut={handleSignOut}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          lang={lang}
          activeView={activeView}
          selectedAnalysis={selectedAnalysis}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onExportPdf={handleExportPdf}
          exportingPdf={exportingPdf}
          onNewAnalysis={() => setActiveView('upload')}
        />

        <main className="flex-1">
          {activeView === 'upload' && (
            <UploadDashboard
              lang={lang}
              companyProfile={user.companyProfile}
              authToken={authToken}
              onEditProfile={() => setActiveView('profile')}
              onAnalysisComplete={handleAnalysisComplete}
            />
          )}

          {activeView === 'report' && selectedAnalysis && (
            <AnalysisReport analysis={selectedAnalysis} lang={lang} />
          )}

          {activeView === 'report' && !selectedAnalysis && (
            <UploadDashboard
              lang={lang}
              companyProfile={user.companyProfile}
              authToken={authToken}
              onEditProfile={() => setActiveView('profile')}
              onAnalysisComplete={handleAnalysisComplete}
            />
          )}

          {activeView === 'profile' && (
            <CompanyProfileView
              lang={lang}
              profile={user.companyProfile}
              authToken={authToken}
              onProfileSaved={handleProfileSaved}
            />
          )}

          {activeView === 'pricing' && (
            <PricingView
              lang={lang}
              currentPlan={user.plan}
              authToken={authToken}
              onPlanUpdated={handlePlanUpdated}
            />
          )}
        </main>
      </div>
    </div>
  );
}
