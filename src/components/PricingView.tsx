import { Check, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { Currency, Language, PlanId } from '../types/tender';

interface PricingViewProps {
  lang: Language;
  currentPlan: PlanId;
  authToken: string;
  onPlanUpdated: (plan: PlanId) => void;
}

export const PricingView: React.FC<PricingViewProps> = ({
  lang,
  currentPlan,
  authToken,
  onPlanUpdated,
}) => {
  const t = getT(lang);
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [annual, setAnnual] = useState<boolean>(true);
  const [updatingPlan, setUpdatingPlan] = useState<PlanId | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const prices: Record<PlanId, { EUR: number; USD: number }> = {
    free_trial: { EUR: 0, USD: 0 },
    pro: { EUR: annual ? 119 : 149, USD: annual ? 129 : 159 },
    enterprise: { EUR: annual ? 390 : 490, USD: annual ? 420 : 529 },
  };

  const formatMoney = (amount: number) => {
    if (currency === 'EUR') return `${amount} €`;
    return `$${amount}`;
  };

  const handleSelectPlan = async (plan: PlanId) => {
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

  const planList: Array<{
    id: PlanId;
    highlighted?: boolean;
    highlights: Record<Language, string[]>;
  }> = [
    {
      id: 'free_trial',
      highlights: {
        fr: [
          '3 analyses complètes / mois',
          'Import texte & PDF jusqu’à 5 Mo',
          '1 profil entreprise & 1 utilisateur',
          'Export PDF avec filigrane TenderScope',
        ],
        en: [
          '3 full analyses / month',
          'Text & PDF upload up to 5 MB',
          '1 company profile & 1 user seat',
          'Watermarked PDF executive export',
        ],
      },
    },
    {
      id: 'pro',
      highlighted: true,
      highlights: {
        fr: [
          '30 analyses complètes / mois',
          'Extraction PDF & DOCX avancée (15 Mo)',
          'Calibration automatique profil entreprise',
          'Export PDF marque blanche · 5 utilisateurs',
        ],
        en: [
          '30 full analyses / month',
          'Advanced PDF & DOCX parsing (15 MB)',
          'Automatic company profile calibration',
          'Unbranded PDF export · 5 user seats',
        ],
      },
    },
    {
      id: 'enterprise',
      highlights: {
        fr: [
          'Analyses illimitées multi-entités',
          'Routage hybride Gemini 2.5 Flash + Mistral Large',
          'API REST, webhooks CRM & SSO SAML',
          'Utilisateurs illimités & SLA dédié 99,9 %',
        ],
        en: [
          'Unlimited multi-entity tender analyses',
          'Hybrid Gemini 2.5 Flash + Mistral Large routing',
          'REST API, CRM webhooks & SAML SSO',
          'Unlimited seats & dedicated 99.9% SLA',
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
      label: { fr: 'Volume d’analyses mensuel', en: 'Monthly tender volume' },
      free: { fr: '3 dossiers', en: '3 tenders' },
      pro: { fr: '30 dossiers', en: '30 tenders' },
      ent: { fr: 'Illimité', en: 'Unlimited' },
    },
    {
      label: { fr: 'Formats pris en charge', en: 'Supported document formats' },
      free: { fr: 'Texte, PDF (5 Mo)', en: 'Text, PDF (5 MB)' },
      pro: { fr: 'PDF, DOCX, TXT (15 Mo)', en: 'PDF, DOCX, TXT (15 MB)' },
      ent: { fr: 'Lots DCE multi-fichiers', en: 'Multi-file DCE packages' },
    },
    {
      label: { fr: 'Moteurs d’analyse IA', en: 'AI analysis engines' },
      free: { fr: 'Gemini 2.5 Flash', en: 'Gemini 2.5 Flash' },
      pro: { fr: 'Gemini 2.5 Flash + Mistral', en: 'Gemini 2.5 Flash + Mistral' },
      ent: { fr: 'Multi-modèles + privé', en: 'Multi-model + private' },
    },
    {
      label: { fr: 'Membres d’équipe inclus', en: 'Included team seats' },
      free: { fr: '1 siège', en: '1 seat' },
      pro: { fr: '5 sièges', en: '5 seats' },
      ent: { fr: 'Illimité', en: 'Unlimited' },
    },
    {
      label: { fr: 'Export rapport PDF', en: 'PDF report export' },
      free: { fr: 'Standard', en: 'Standard' },
      pro: { fr: 'Personnalisé entreprise', en: 'Company branded' },
      ent: { fr: 'Personnalisé + API JSON', en: 'Branded + JSON API' },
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {planList.map((plan) => {
          const tierCopy = t.pricing.tiers[plan.id];
          const isCurrent = currentPlan === plan.id;
          const amount = prices[plan.id][currency];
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
                  <h3 className="font-display text-lg font-bold">{tierCopy.name}</h3>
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

              <div className="pt-6 mt-6 border-t border-slate-200/15">
                <button
                  type="button"
                  disabled={isCurrent || updatingPlan === plan.id}
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    isCurrent
                      ? plan.highlighted
                        ? 'bg-slate-800 text-slate-300 cursor-default'
                        : 'bg-slate-100 text-slate-500 cursor-default'
                      : plan.highlighted
                      ? 'bg-blue-600 text-white hover:bg-blue-500'
                      : 'bg-[#0F172A] text-white hover:bg-slate-800'
                  }`}
                >
                  {updatingPlan === plan.id && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{isCurrent ? t.pricing.currentPlan : tierCopy.cta}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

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
    </div>
  );
};
