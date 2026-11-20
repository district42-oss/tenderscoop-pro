import { CheckCircle2, Loader2, Plus, X } from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { CompanyProfile, Language } from '../types/tender';

interface CompanyProfileViewProps {
  lang: Language;
  profile: CompanyProfile;
  authToken: string;
  onProfileSaved: (updated: CompanyProfile) => void;
}

export const CompanyProfileView: React.FC<CompanyProfileViewProps> = ({
  lang,
  profile,
  authToken,
  onProfileSaved,
}) => {
  const t = getT(lang);
  const [form, setForm] = useState<CompanyProfile>(profile);
  const [domainsText, setDomainsText] = useState(profile.coreDomains.join(', '));
  const [newCert, setNewCert] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddCert = () => {
    const trimmed = newCert.trim();
    if (!trimmed) return;
    if (!form.certifications.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        certifications: [...prev.certifications, trimmed],
      }));
    }
    setNewCert('');
  };

  const handleRemoveCert = (cert: string) => {
    setForm((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c !== cert),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setErrorMsg(null);

    const payload: CompanyProfile = {
      ...form,
      coreDomains: domainsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        user?: { companyProfile: CompanyProfile };
        error?: string;
      };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Failed to update profile.');
      }
      onProfileSaved(data.user.companyProfile);
      setSavedNotice(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-bold text-slate-900 text-balance">
          {t.profile.title}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">{t.profile.subtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.companyName}
            </label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">{t.profile.country}</label>
            <input
              type="text"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.registrationId}
            </label>
            <input
              type="text"
              value={form.registrationId}
              onChange={(e) => setForm({ ...form, registrationId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.headcount}
            </label>
            <input
              type="number"
              min={1}
              value={form.headcount}
              onChange={(e) => setForm({ ...form, headcount: Number(e.target.value) || 1 })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.annualRevenue}
            </label>
            <input
              type="text"
              value={form.annualRevenue}
              onChange={(e) => setForm({ ...form, annualRevenue: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.maxGuarantee}
            </label>
            <input
              type="text"
              value={form.maxGuaranteeCapacity}
              onChange={(e) => setForm({ ...form, maxGuaranteeCapacity: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.contractRange}
            </label>
            <input
              type="text"
              value={form.preferredContractRange}
              onChange={(e) => setForm({ ...form, preferredContractRange: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {t.profile.geographicCoverage}
            </label>
            <input
              type="text"
              value={form.geographicCoverage}
              onChange={(e) => setForm({ ...form, geographicCoverage: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700">{t.profile.domains}</label>
          <input
            type="text"
            value={domainsText}
            onChange={(e) => setDomainsText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
          />
        </div>

        {/* Active Certifications List */}
        <div className="space-y-2.5">
          <label className="block text-xs font-medium text-slate-700">
            {t.profile.certifications}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCert}
              onChange={(e) => setNewCert(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCert();
                }
              }}
              placeholder={t.profile.addCertPlaceholder}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCert}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-200 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.profile.addBtn}</span>
            </button>
          </div>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {form.certifications.map((cert) => (
              <div
                key={cert}
                className="flex items-center justify-between px-3.5 py-2 text-xs text-slate-800"
              >
                <span className="font-medium">{cert}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCert(cert)}
                  aria-label={`Remove ${cert}`}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700">
            {t.profile.differentiators}
          </label>
          <textarea
            rows={3}
            value={form.competitiveDifferentiators}
            onChange={(e) => setForm({ ...form, competitiveDifferentiators: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none leading-relaxed"
          />
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}

        {savedNotice && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{t.profile.savedMsg}</span>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{saving ? t.profile.saving : t.profile.saveBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
