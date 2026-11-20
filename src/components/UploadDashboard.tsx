import {
  AlertCircle,
  ArrowRight,
  Building2,
  FileText,
  Loader2,
  Lock,
  UploadCloud,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { SAMPLE_TENDERS } from '../data/demoData';
import { getT } from '../i18n/translations';
import { AIProviderId, CompanyProfile, Language, TenderAnalysis, UserAccount } from '../types/tender';

interface UploadDashboardProps {
  lang: Language;
  companyProfile: CompanyProfile;
  authToken: string;
  quotaExhausted: boolean;
  onOpenPaywall: () => void;
  onEditProfile: () => void;
  onAnalysisComplete: (analysis: TenderAnalysis, updatedUser?: UserAccount) => void;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export const UploadDashboard: React.FC<UploadDashboardProps> = ({
  lang,
  companyProfile,
  authToken,
  quotaExhausted,
  onOpenPaywall,
  onEditProfile,
  onAnalysisComplete,
}) => {
  const t = getT(lang);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tenderText, setTenderText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    sizeKb: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsingFile, setParsingFile] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [provider, setProvider] = useState<AIProviderId>('gemini');
  const [outputLang, setOutputLang] = useState<Language>(lang);

  const handleFilePicked = async (file: File) => {
    setErrorMsg(null);
    const maxBytes = 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg(
        lang === 'fr'
          ? 'Le fichier dépasse la limite de 15 Mo.'
          : 'File exceeds the 15 MB size limit.'
      );
      return;
    }

    setParsingFile(true);
    try {
      const buf = await file.arrayBuffer();
      const base64 = arrayBufferToBase64(buf);
      const mimeType =
        file.type ||
        (file.name.toLowerCase().endsWith('.pdf')
          ? 'application/pdf'
          : file.name.toLowerCase().endsWith('.docx')
          ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          : 'text/plain');

      setSelectedFile({
        name: file.name,
        mimeType,
        base64,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });

      const parseRes = await fetch('/api/parse-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType,
          fileBase64: base64,
        }),
      });
      if (parseRes.ok) {
        const parsed = (await parseRes.json()) as { extractedText?: string };
        if (parsed.extractedText) {
          setTenderText(parsed.extractedText);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read uploaded file.');
    } finally {
      setParsingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFilePicked(file);
    }
  };

  const handleAnalyze = async () => {
    setErrorMsg(null);
    if (quotaExhausted) {
      onOpenPaywall();
      return;
    }
    if (!tenderText.trim() && !selectedFile) {
      setErrorMsg(t.upload.errorMissingInput);
      return;
    }

    setAnalyzing(true);
    setAnalysisStep(0);
    const timer1 = window.setTimeout(() => setAnalysisStep(1), 1800);
    const timer2 = window.setTimeout(() => setAnalysisStep(2), 3800);

    try {
      const isPdf = selectedFile?.mimeType === 'application/pdf';
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          text: tenderText,
          fileName: selectedFile?.name,
          fileMimeType: selectedFile?.mimeType,
          fileBase64: isPdf || !tenderText.trim() ? selectedFile?.base64 : undefined,
          language: outputLang,
          provider,
        }),
      });

      const rawBody = await response.text();
      let payload: {
        analysis?: TenderAnalysis;
        user?: UserAccount;
        code?: string;
        error?: string;
      } = {};
      try {
        payload = JSON.parse(rawBody) as {
          analysis?: TenderAnalysis;
          user?: UserAccount;
          code?: string;
          error?: string;
        };
      } catch {
        payload = {};
      }

      if (response.status === 403 && payload.code === 'QUOTA_EXCEEDED') {
        onOpenPaywall();
        return;
      }

      if (!response.ok || !payload.analysis) {
        throw new Error(
          payload.error ||
            (lang === 'fr'
              ? `Erreur serveur (${response.status}). Vérifiez la configuration de la clé GEMINI_API_KEY dans les secrets.`
              : `Server error (${response.status}). Check your GEMINI_API_KEY configuration in Secrets.`)
        );
      }

      onAnalysisComplete(payload.analysis, payload.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected analysis error.';
      if (msg === 'Failed to fetch') {
        setErrorMsg(
          lang === 'fr'
            ? 'Impossible de joindre le serveur d’analyse (/api/analyze). Vérifiez que le serveur Node/Express est bien démarré et réessayez.'
            : 'Unable to reach the analysis server (/api/analyze). Ensure the Node/Express backend is running and try again.'
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      setAnalyzing(false);
    }
  };

  const stepMessages = [
    t.upload.analyzingStep1,
    t.upload.analyzingStep2,
    t.upload.analyzingStep3,
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Intro Heading */}
      <div className="space-y-2 max-w-3xl">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          {t.upload.headline}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {t.upload.subtitle}
        </p>
      </div>

      {/* Active Company Calibration Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg bg-white border border-slate-200">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 min-w-0">
          <Building2 className="h-4 w-4 text-[#1E3A8A] shrink-0" />
          <span className="text-slate-500 shrink-0">{t.upload.activeProfileLabel}</span>
          <span className="font-semibold text-slate-900 truncate">
            {companyProfile.companyName}
          </span>
          <span className="hidden md:inline text-slate-400">·</span>
          <span className="hidden md:inline text-slate-500 truncate">
            {companyProfile.certifications.slice(0, 3).join(', ')}
          </span>
        </div>
        <button
          type="button"
          onClick={onEditProfile}
          className="text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {t.upload.editProfileLink}
        </button>
      </div>

      {/* Main Workspace Surface */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-lg border border-dashed transition-colors p-6 text-center ${
            isDragging
              ? 'border-blue-600 bg-blue-50/60'
              : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFilePicked(file);
            }}
          />

          {selectedFile ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-xl mx-auto bg-white border border-slate-200 rounded-lg px-4 py-3 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="h-5 w-5 text-[#1E3A8A] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {selectedFile.sizeKb} KB · {parsingFile ? t.upload.parsingFile : 'Ready'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.upload.removeFile}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <UploadCloud className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">{t.upload.dropzoneTitle}</p>
                <p className="text-xs text-slate-500">{t.upload.dropzoneSub}</p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                {t.upload.browseFile}
              </button>
            </div>
          )}
        </div>

        {/* Textarea Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="tender-text-input"
              className="text-xs sm:text-sm font-medium text-slate-800"
            >
              {t.upload.orPaste}
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="font-mono tabular-nums">
                {tenderText.length.toLocaleString()} {t.upload.charactersCount}
              </span>
              {tenderText.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTenderText('')}
                  className="text-slate-500 hover:text-slate-800"
                >
                  {t.upload.clearInput}
                </button>
              )}
            </div>
          </div>
          <textarea
            id="tender-text-input"
            rows={8}
            value={tenderText}
            onChange={(e) => setTenderText(e.target.value)}
            placeholder={t.upload.textareaPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none leading-relaxed"
          />
        </div>

        {/* Sample Tender Quick Loaders */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">{t.upload.samplesLabel}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SAMPLE_TENDERS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setTenderText(sample.text);
                  setErrorMsg(null);
                }}
                className="text-left rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 hover:border-slate-300 px-3.5 py-2.5 transition-colors"
              >
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {sample.label[lang]}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{sample.meta[lang]}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Engine & Output Language Controls + Submit */}
        <div className="pt-4 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                {t.upload.engineLabel}:
              </span>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setProvider('gemini')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    provider === 'gemini'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Gemini 2.5 Flash
                </button>
                <button
                  type="button"
                  onClick={() => setProvider('mistral')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    provider === 'mistral'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mistral Large
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                {t.upload.outputLangLabel}:
              </span>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setOutputLang('fr')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    outputLang === 'fr'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Français
                </button>
                <button
                  type="button"
                  onClick={() => setOutputLang('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    outputLang === 'en'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing || parsingFile || quotaExhausted}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              quotaExhausted
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-[#1E3A8A] text-white hover:bg-blue-900 disabled:opacity-60'
            }`}
          >
            {quotaExhausted ? (
              <>
                <Lock className="h-4 w-4" />
                <span>{t.upload.quotaBlockedBtn}</span>
              </>
            ) : analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.upload.analyzingTitle}</span>
              </>
            ) : (
              <>
                <span>{t.upload.runAnalysis}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {quotaExhausted && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-amber-900 text-xs sm:text-sm">
              <Lock className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
              <span>{t.upload.quotaBlockedNotice}</span>
            </div>
            <button
              type="button"
              onClick={onOpenPaywall}
              className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              {t.upload.quotaBlockedAction}
            </button>
          </div>
        )}

        {provider === 'mistral' && (
          <p className="text-xs text-slate-500">{t.upload.providerMistralNote}</p>
        )}

        {analyzing && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
            <Loader2 className="h-4 w-4 text-[#1E3A8A] animate-spin shrink-0" />
            <div className="text-xs text-slate-700 font-medium">
              {stepMessages[analysisStep]}
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-900"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
            <p className="text-xs sm:text-sm leading-relaxed">{errorMsg}</p>
          </div>
        )}
      </div>
    </div>
  );
};
