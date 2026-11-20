import { ArrowRight, Check, KeyRound, Loader2, Lock, X } from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { Language, PlanId, UserAccount } from '../types/tender';

interface PaywallModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  authToken: string;
  onGoToPricing: () => void;
  onOpenProforma: () => void;
  onAccountUpdated: (user: UserAccount) => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  open,
  onClose,
  lang,
  authToken,
  onGoToPricing,
  onOpenProforma,
  onAccountUpdated,
}) => {
  const t = getT(lang);
  const [promoCode, setPromoCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);

  if (!open) return null;

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    setPromoError(null);
    setPromoSuccess(null);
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
      setPromoSuccess(`${t.pricing.promoSuccess} ${t.pricing.tiers[data.activatedPlan].name}`);
      window.setTimeout(() => {
        setPromoSuccess(null);
        setPromoCode('');
        onClose();
      }, 900);
    } catch {
      setPromoError(t.pricing.promoError);
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 bg-[#0B1528] text-white">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-300 shrink-0 mt-0.5">
              <Lock className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h3 id="paywall-modal-title" className="font-display text-base sm:text-lg font-bold leading-snug">
                {t.paywall.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{t.paywall.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Plan Value Summary */}
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/70">
            <div className="flex items-start gap-2.5 p-3.5 text-xs sm:text-sm text-slate-800">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="font-medium">{t.paywall.proHighlight}</span>
            </div>
            <div className="flex items-start gap-2.5 p-3.5 text-xs sm:text-sm text-slate-800">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="font-medium">{t.paywall.enterpriseHighlight}</span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToPricing();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900 transition-colors"
            >
              <span>{t.paywall.viewPricingBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProforma();
              }}
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              {t.paywall.proformaBtn}
            </button>
          </div>

          {/* Secret Admin / Promo Code Activation */}
          <form onSubmit={handleRedeem} className="pt-4 border-t border-slate-200 space-y-2">
            <label
              htmlFor="paywall-promo-code"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600"
            >
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              <span>{t.paywall.promoLabel}</span>
            </label>
            <div className="flex gap-2">
              <input
                id="paywall-promo-code"
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value);
                  setPromoError(null);
                }}
                placeholder={t.pricing.promoPlaceholder}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={redeeming || !promoCode.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
              >
                {redeeming && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{t.pricing.promoBtn}</span>
              </button>
            </div>
            {promoError && <p className="text-xs text-rose-700">{promoError}</p>}
            {promoSuccess && <p className="text-xs font-medium text-emerald-700">{promoSuccess}</p>}
          </form>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              {t.paywall.closeBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
