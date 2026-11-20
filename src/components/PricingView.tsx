import { Check, ExternalLink, KeyRound, Loader2, X } from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { BillingCadence, Currency, Language, PlanId, UserAccount } from '../types/tender';
import { ProformaModal } from './ProformaModal';

interface PricingViewProps {
  lang: Language;
  currentPlan: PlanId;
  authToken: string;
  userCompanyName: string;
  userEmail: string;
  onPlanUpdated: (plan: PlanId) => void;
  onAccountUpdated: (user: UserAccount) => void;
}

const CHECKOUT_URLS: Record<Exclude<PlanId, 'free_trial'>, string | undefined> = {
  pro: import.meta.env.VITE_CHECKOUT_PRO_URL,
  enterprise: import.meta.env.VITE_CHECKOUT_ENTERPRISE_URL,
};

export const PricingView: React.FC<PricingViewProps> = ({
  lang,
  currentPlan,
  authToken,
  userCompanyName,
  userEmail,
  onPlanUpdated,
  onAccountUpdated,
}) => {
  const t = getT(lang);
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [annual, setAnnual] = useState<boolean>(false);
  const [updatingPlan, setUpdatingPlan] = useState<PlanId | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [proformaOpen, setProformaOpen] = useState(false);
  const [proformaInitialPlan, setProformaInitialPlan] =
    useState<Exclude<PlanId, 'free_trial'>>('pro');

  const [checkoutTargetPlan, setCheckoutTargetPlan] = useState<Exclude<
    PlanId,
    'free_trial'
  > | null>(null);

  const [promoCode, setPromoCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Prices: Découverte (0 €), Pro (39 €/mo or -20% => 31 €/mo), Entreprise (99 €/mo or -20% => 79 €/mo)
  const prices: Record<PlanId, { EUR: number; USD: number }> = {
    free_trial: { EUR: 0, USD: 0 },
    pro: { EUR: annual ? 31 : 39, USD: annual ? 34 : 42 },
    enterprise: { EUR: annual ? 79 : 99, USD: annual ? 87 : 109 },
  };

  const formatMoney = (amount: number) => {
    if (currency === 'EUR') return `${amount} €`;
    return `$${amount}`;
  };

  const cadence: BillingCadence = annual ? 'annual' : 'monthly';

  const handleActivatePlan = async (plan: PlanId) => {
    setUpdatingPlan(plan);
    setNotice(null);
    try {
      const res = await fetch('/api/plan', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ plan }),
      });
      if (res.ok) {
        onPlanUpdated(plan);
        setNotice(`${t.pricing.planUpdated} ${t.pricing.tiers[plan].name}`);
      }
    } finally {
      setUpdatingPlan(null);
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    setPromoError(null);
    setNotice(null);
    setRedeeming(true);
    try {
      const res = await fetch('/api/billing/redeem-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ code: promoCode }),
      });
      const data = (await res.json()) as {
        user?: UserAccount;
        activatedPlan?: PlanId;
        error?: string;
      };
      if (!res.ok || !data.user || !data.activatedPlan) {
        setPromoError(t.pricing.promoError);
        return;
      }
      onAccountUpdated(data.user);
      setNotice(`${t.pricing.promoSuccess} ${t.pricing.tiers[data.activatedPlan].name}`);
      setPromoCode('');
    } catch {
      setPromoError(t.pricing.promoError);
    } finally {
      setRedeeming(false);
    }
  };

  const planList: Array<{
    id: PlanId;
    highlighted?: boolean;
    highlights: Record<Language, string[]>;
  }> = [
    {
      id: 'free_trial',
      highlights: {
        fr: [
          '2 analyses offertes',
          'Aperçu des 6 axes d’analyse',
          '1 profil entreprise',
          'Historique des 2 dossiers',
        ],
        en: [
          '2 complimentary analyses',
          'Preview of all 6 analysis axes',
          '1 company profile',
          'History for 2 tender evaluations',
        ],
      },
    },
    {
      id: 'pro',
      highlighted: true,
      highlights: {
        fr: [
          '30 analyses / mois',
          'Export PDF complet sans filigrane',
          'Historique illimité des appels d’offres',
          'Analyse de fichiers PDF / DOCX jusqu’à 15 Mo',
        ],
        en: [
          '30 analyses / month',
          'Complete unbranded PDF export',
          'Unlimited tender analysis history',
          'PDF / DOCX document analysis up to 15 MB',
        ],
      },
    },
    {
      id: 'enterprise',
      highlights: {
        fr: [
          'Analyses illimitées',
          'Profils d’entreprise multiples',
          'Routage hybride Gemini 2.5 Flash + Mistral Large',
          'Support prioritaire & accompagnement dédié',
        ],
        en: [
          'Unlimited tender analyses',
          'Multiple company profiles',
          'Hybrid Gemini 2.5 Flash + Mistral Large routing',
          'Priority support & dedicated onboarding',
        ],
      },
    },
  ];

  const comparisonRows: Array<{
    label: Record<Language, string>;
    free: Record<Language, string>;
    pro: Record<Language, string>;
    ent: Record<Language, string>;
  }> = [
    {
      label: { fr: 'Volume d’analyses', en: 'Analysis quota' },
      free: { fr: '2 analyses offertes', en: '2 free analyses' },
      pro: { fr: '30 / mois', en: '30 / month' },
      ent: { fr: 'Illimité', en: 'Unlimited' },
    },
    {
      label: { fr: 'Rapport sur 6 axes', en: '6-axis report' },
      free: { fr: 'Aperçu des 6 axes', en: '6-axis preview' },
      pro: { fr: 'Complet + score Go/No-Go', en: 'Full + Go/No-Go score' },
      ent: { fr: 'Complet + multi-entités', en: 'Full + multi-entity' },
    },
    {
      label: { fr: 'Taille maximale des fichiers', en: 'Max file size' },
      free: { fr: 'Texte / 5 Mo', en: 'Text / 5 MB' },
      pro: { fr: 'Jusqu’à 15 Mo (PDF, DOCX)', en: 'Up to 15 MB (PDF, DOCX)' },
      ent: { fr: '15 Mo + lots multi-fichiers', en: '15 MB + multi-file DCE' },
    },
    {
      label: { fr: 'Export rapport PDF', en: 'PDF report export' },
      free: { fr: 'Standard', en: 'Standard' },
      pro: { fr: 'Export PDF complet', en: 'Full PDF export' },
      ent: { fr: 'PDF complet + API JSON', en: 'Full PDF + JSON API' },
    },
    {
      label: { fr: 'Profils entreprise & support', en: 'Company profiles & support' },
      free: { fr: '1 profil · Standard', en: '1 profile · Standard' },
      pro: { fr: '1 profil · Historique illimité', en: '1 profile · Unlimited history' },
      ent: { fr: 'Multiples · Support prioritaire', en: 'Multiple · Priority support' },
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            {t.pricing.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">{t.pricing.subtitle}</p>
        </div>

        {/* Currency & Cadence Controls */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center p-1 bg-slate-200/70 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setCurrency('EUR')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                currency === 'EUR' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              EUR €
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                currency === 'USD' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              USD $
            </button>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-200/70 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                !annual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.pricing.monthly}
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                annual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.pricing.annual}
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {planList.map((plan) => {
          const tierCopy = t.pricing.tiers[plan.id];
          const isCurrent = currentPlan === plan.id;
          const amount = prices[plan.id][currency];
          const externalUrl = plan.id !== 'free_trial' ? CHECKOUT_URLS[plan.id] : undefined;

          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-xl p-6 border ${
                plan.highlighted
                  ? 'bg-[#0B1528] text-white border-[#0B1528]'
                  : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-bold">{tierCopy.name}</h3>
                    {plan.highlighted && (
                      <span className="text-[11px] font-semibold text-blue-300 whitespace-nowrap">
                        {t.pricing.popularLabel}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-1 ${
                      plan.highlighted ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {tierCopy.audience}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/20">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-3xl font-bold">
                      {formatMoney(amount)}
                    </span>
                    <span
                      className={`text-xs ${
                        plan.highlighted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {t.pricing.perMonth}
                    </span>
                  </div>
                  {annual && amount > 0 && (
                    <p
                      className={`text-[11px] mt-1 ${
                        plan.highlighted ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {t.pricing.billedAnnually}
                    </p>
                  )}
                </div>

                <ul className="space-y-2.5 pt-2 text-xs sm:text-sm">
                  {plan.highlights[lang].map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        className={`h-4 w-4 mt-0.5 shrink-0 ${
                          plan.highlighted ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                      <span className={plan.highlighted ? 'text-slate-200' : 'text-slate-700'}>
                        {line}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200/15 space-y-2.5">
                {plan.id === 'free_trial' ? (
                  <button
                    type="button"
                    disabled={isCurrent || updatingPlan === plan.id}
                    onClick={() => handleActivatePlan('free_trial')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-100 text-slate-600 cursor-default"
                  >
                    <span>{isCurrent ? t.pricing.currentPlan : tierCopy.cta}</span>
                  </button>
                ) : (
                  <>
                    {isCurrent ? (
                      <div
                        className={`w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold ${
                          plan.highlighted
                            ? 'bg-slate-800 text-slate-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {t.pricing.currentPlan}
                      </div>
                    ) : externalUrl ? (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                          plan.highlighted
                            ? 'bg-blue-600 text-white hover:bg-blue-500'
                            : 'bg-[#0F172A] text-white hover:bg-slate-800'
                        }`}
                      >
                        <span>{t.pricing.subscribeNow}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCheckoutTargetPlan(plan.id as Exclude<PlanId, 'free_trial'>)}
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                          plan.highlighted
                            ? 'bg-blue-600 text-white hover:bg-blue-500'
                            : 'bg-[#0F172A] text-white hover:bg-slate-800'
                        }`}
                      >
                        <span>{t.pricing.subscribeNow}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setProformaInitialPlan(plan.id as Exclude<PlanId, 'free_trial'>);
                        setProformaOpen(true);
                      }}
                      className={`w-full text-center px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        plan.highlighted
                          ? 'border-slate-700 text-slate-200 hover:bg-slate-800/80'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {t.pricing.proformaCta}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Promo / Secret Admin Activation Code Box */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <KeyRound className="h-4 w-4 text-[#1E3A8A]" />
            <span>{t.pricing.promoTitle}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">{t.pricing.promoSubtitle}</p>
          {promoError && <p className="text-xs font-medium text-rose-700 pt-1">{promoError}</p>}
        </div>

        <form onSubmit={handleRedeemCode} className="flex items-center gap-2.5 shrink-0">
          <input
            type="text"
            value={promoCode}
            onChange={(e) => {
              setPromoCode(e.target.value);
              setPromoError(null);
            }}
            placeholder={t.pricing.promoPlaceholder}
            className="w-52 sm:w-60 rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={redeeming || !promoCode.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
          >
            {redeeming && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{t.pricing.promoBtn}</span>
          </button>
        </form>
      </section>

      {/* Concrete Capability Comparison Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            {t.pricing.comparisonTitle}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-5 font-semibold">{t.pricing.colFeature}</th>
                <th className="py-3 px-5 font-semibold">{t.pricing.tiers.free_trial.name}</th>
                <th className="py-3 px-5 font-semibold text-[#1E3A8A]">
                  {t.pricing.tiers.pro.name}
                </th>
                <th className="py-3 px-5 font-semibold">{t.pricing.tiers.enterprise.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-medium text-slate-900">{row.label[lang]}</td>
                  <td className="py-3 px-5 text-slate-600 font-mono tabular-nums">
                    {row.free[lang]}
                  </td>
                  <td className="py-3 px-5 text-slate-900 font-medium font-mono tabular-nums">
                    {row.pro[lang]}
                  </td>
                  <td className="py-3 px-5 text-slate-700 font-mono tabular-nums">
                    {row.ent[lang]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* External Checkout Ready Connector Modal (when Lemon Squeezy / Paddle URL is not set in env) */}
      {checkoutTargetPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-[#0B1528] text-white">
              <h4 className="font-display text-sm sm:text-base font-semibold">
                {t.pricing.checkoutModalTitle}
              </h4>
              <button
                type="button"
                onClick={() => setCheckoutTargetPlan(null)}
                className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-700">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <p className="font-semibold text-slate-900">
                  {t.pricing.tiers[checkoutTargetPlan].name} —{' '}
                  {formatMoney(prices[checkoutTargetPlan][currency])} {t.pricing.perMonth}
                </p>
                <p className="text-xs text-slate-500">
                  {annual ? t.pricing.annual : t.pricing.monthly} · {currency}
                </p>
              </div>
              <p className="leading-relaxed text-slate-600">{t.pricing.checkoutModalDesc}</p>
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  disabled={updatingPlan === checkoutTargetPlan}
                  onClick={async () => {
                    await handleActivatePlan(checkoutTargetPlan);
                    setCheckoutTargetPlan(null);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3A8A] text-white font-semibold hover:bg-blue-900"
                >
                  {updatingPlan === checkoutTargetPlan && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <span>{t.pricing.checkoutSimulateBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutTargetPlan(null)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                >
                  {t.pricing.checkoutCloseBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bank Transfer / Proforma Request Modal */}
      <ProformaModal
        open={proformaOpen}
        onClose={() => setProformaOpen(false)}
        lang={lang}
        authToken={authToken}
        defaultCompanyName={userCompanyName}
        defaultEmail={userEmail}
        initialPlan={proformaInitialPlan}
        initialCadence={cadence}
        currency={currency}
      />
    </div>
  );
};
