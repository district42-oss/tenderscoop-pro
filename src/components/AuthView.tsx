import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { Language, TenderAnalysis, UserAccount } from '../types/tender';

interface AuthViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onAuthSuccess: (token: string, user: UserAccount, analyses: TenderAnalysis[]) => void;
  onCancelToDemo?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  lang,
  onChangeLang,
  onAuthSuccess,
  onCancelToDemo,
}) => {
  const t = getT(lang);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        mode === 'login'
          ? { email, password }
          : { name, companyName, role, email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: UserAccount;
        analyses?: TenderAnalysis[];
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Authentication failed.');
      }
      onAuthSuccess(data.token, data.user, data.analyses || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const data = (await res.json()) as {
        token?: string;
        user?: UserAccount;
        analyses?: TenderAnalysis[];
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error('Unable to load demo workspace.');
      }
      onAuthSuccess(data.token, data.user, data.analyses || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-md w-full mx-auto my-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0B1528] text-white font-display text-sm font-bold">
              T
            </span>
            <span className="font-display text-lg font-bold text-slate-900">{t.brand}</span>
          </div>
          <div className="inline-flex items-center p-0.5 rounded-md bg-slate-200/70 border border-slate-200">
            <button
              type="button"
              onClick={() => onChangeLang('fr')}
              className={`px-2.5 py-1 text-xs font-medium rounded ${
                lang === 'fr' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-slate-900">
              {t.auth.welcomeTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.auth.welcomeSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.auth.tabLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.auth.tabRegister}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.auth.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      {t.auth.companyLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      {t.auth.roleLabel}
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                {t.auth.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                {t.auth.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs text-rose-800">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900 disabled:opacity-60 transition-colors"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'login' ? t.auth.loginBtn : t.auth.registerBtn}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <button
              type="button"
              onClick={handleDemoAccess}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <span>{t.auth.demoLoginBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-[11px] text-slate-500 text-center">{t.auth.demoHint}</p>
            {onCancelToDemo && (
              <button
                type="button"
                onClick={onCancelToDemo}
                className="w-full text-center text-xs font-medium text-[#1E3A8A] hover:underline pt-1"
              >
                {t.auth.continueWithoutSignIn}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
