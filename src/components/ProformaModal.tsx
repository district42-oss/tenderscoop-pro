import { CheckCircle2, FileSpreadsheet, Loader2, X } from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { BillingCadence, Currency, Language, PlanId, ProformaRequest } from '../types/tender';

interface ProformaModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  authToken: string;
  defaultCompanyName: string;
  defaultEmail: string;
  initialPlan?: Exclude<PlanId, 'free_trial'>;
  initialCadence?: BillingCadence;
  currency?: Currency;
}

export const ProformaModal: React.FC<ProformaModalProps> = ({
  open,
  onClose,
  lang,
  authToken,
  defaultCompanyName,
  defaultEmail,
  initialPlan = 'pro',
  initialCadence = 'annual',
  currency = 'EUR',
}) => {
  const t = getT(lang);
  const [companyName, setCompanyName] = useState(defaultCompanyName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState<Exclude<PlanId, 'free_trial'>>(initialPlan);
  const [cadence, setCadence] = useState<BillingCadence>(initialCadence);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<ProformaRequest | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/billing/proforma-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          companyName,
          email,
          phone,
          plan,
          cadence,
          currency,
          notes,
        }),
      });
      const data = (await res.json()) as { proforma?: ProformaRequest; error?: string };
      if (!res.ok || !data.proforma) {
        throw new Error(data.error || 'Unable to submit proforma request.');
      }
      setSubmittedRequest(data.proforma);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proforma-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0B1528] text-white">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-4 w-4 text-blue-400 shrink-0" />
            <h3 id="proforma-modal-title" className="font-display text-sm sm:text-base font-semibold">
              {t.pricing.proformaModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {submittedRequest ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-semibold">{t.pricing.proformaSuccessTitle}</p>
                  <p className="leading-relaxed">
                    {t.pricing.proformaSuccessBody.replace('{ref}', submittedRequest.reference)}
                  </p>
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 space-y-1 bg-slate-50">
                <p>
                  <span className="font-medium text-slate-500">{t.pricing.proformaCompanyLabel}:</span>{' '}
                  <span className="font-semibold text-slate-900">{submittedRequest.companyName}</span>
                </p>
                <p>
                  <span className="font-medium text-slate-500">{t.pricing.proformaPlanLabel}:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {t.pricing.tiers[submittedRequest.plan].name} ({submittedRequest.cadence})
                  </span>
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRequest(null);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs sm:text-sm font-medium hover:bg-slate-800"
                >
                  {t.pricing.checkoutCloseBtn}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t.pricing.proformaModalSubtitle}
              </p>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  {t.pricing.proformaCompanyLabel}
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.pricing.proformaEmailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.pricing.proformaPhoneLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+213 555 00 00 00"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.pricing.proformaPlanLabel}
                  </label>
                  <select
                    value={plan}
                    onChange={(e) =>
                      setPlan(e.target.value === 'enterprise' ? 'enterprise' : 'pro')
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                  >
                    <option value="pro">
                      {t.pricing.tiers.pro.name} (39 €/mois)
                    </option>
                    <option value="enterprise">
                      {t.pricing.tiers.enterprise.name} (99 €/mois)
                    </option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    {lang === 'fr' ? 'Périodicité' : 'Billing cycle'}
                  </label>
                  <select
                    value={cadence}
                    onChange={(e) =>
                      setCadence(e.target.value === 'monthly' ? 'monthly' : 'annual')
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                  >
                    <option value="annual">{t.pricing.annual}</option>
                    <option value="monthly">{t.pricing.monthly}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  {t.pricing.proformaNotesLabel}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {t.pricing.checkoutCloseBtn}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs sm:text-sm font-semibold hover:bg-blue-900 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{t.pricing.proformaSubmitBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
