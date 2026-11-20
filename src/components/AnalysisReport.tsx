import {
  AlertTriangle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Landmark,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { getT } from '../i18n/translations';
import { Language, TenderAnalysis } from '../types/tender';

type AxisTab =
  | 'all'
  | 'commercial'
  | 'financial'
  | 'technical'
  | 'legal'
  | 'timeline'
  | 'strategy';

interface AnalysisReportProps {
  analysis: TenderAnalysis;
  lang: Language;
}

export const AnalysisReport: React.FC<AnalysisReportProps> = ({ analysis, lang }) => {
  const t = getT(lang);
  const [activeTab, setActiveTab] = useState<AxisTab>('all');

  const localized = analysis.localized?.[lang];
  const displayTitle = localized?.title || analysis.title;
  const displaySector = localized?.sector || analysis.sector;
  const displayValue = localized?.estimatedValue || analysis.estimatedValue;
  const displayDeadline = localized?.deadline || analysis.deadline;
  const displaySummary = localized?.executiveSummary || analysis.executiveSummary;
  const displayProfileNote = localized?.profileAlignmentNote || analysis.profileAlignmentNote;
  const report = localized?.report || analysis.report;

  const riskMeta = (() => {
    if (analysis.overallRisk === 'low') {
      return {
        label: t.report.riskLow,
        color: 'text-emerald-700',
        bg: 'bg-emerald-50 border-emerald-200',
        Icon: ShieldCheck,
      };
    }
    if (analysis.overallRisk === 'moderate') {
      return {
        label: t.report.riskModerate,
        color: 'text-amber-700',
        bg: 'bg-amber-50 border-amber-200',
        Icon: AlertTriangle,
      };
    }
    return {
      label: t.report.riskHigh,
      color: 'text-rose-700',
      bg: 'bg-rose-50 border-rose-200',
      Icon: ShieldAlert,
    };
  })();

  const decisionMeta = (() => {
    if (analysis.decision === 'go') {
      return {
        label: t.report.decisionGo,
        textClass: 'text-emerald-700',
        scoreBar: 'bg-emerald-600',
        Icon: CheckCircle2,
      };
    }
    if (analysis.decision === 'conditional_go') {
      return {
        label: t.report.decisionConditional,
        textClass: 'text-amber-700',
        scoreBar: 'bg-amber-600',
        Icon: AlertTriangle,
      };
    }
    return {
      label: t.report.decisionNoGo,
      textClass: 'text-rose-700',
      scoreBar: 'bg-rose-600',
      Icon: XCircle,
    };
  })();

  const RiskIcon = riskMeta.Icon;
  const DecisionIcon = decisionMeta.Icon;

  const show = (axis: Exclude<AxisTab, 'all'>) => activeTab === 'all' || activeTab === axis;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-7 space-y-6">
      {/* Executive Summary Header Block */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-mono text-slate-700 font-medium">{analysis.reference}</span>
              <span aria-hidden="true">·</span>
              <span>{analysis.client}</span>
              <span aria-hidden="true">·</span>
              <span>{displaySector}</span>
              {analysis.sourceFileName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[220px]">{analysis.sourceFileName}</span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
              {displayTitle}
            </h2>
          </div>

          {/* Score & Decision Summary */}
          <div className="flex items-center gap-5 shrink-0 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">{t.report.feasibilityScore}</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 leading-tight mt-0.5">
                {analysis.feasibilityScore}
                <span className="text-sm font-normal text-slate-500">/100</span>
              </p>
            </div>
            <div className="h-9 w-px bg-slate-200" aria-hidden="true" />
            <div className="space-y-1">
              <div className={`flex items-center gap-1.5 text-xs font-semibold ${decisionMeta.textClass}`}>
                <DecisionIcon className="h-4 w-4 shrink-0" />
                <span>{decisionMeta.label}</span>
              </div>
              <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${riskMeta.color}`}>
                <RiskIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{riskMeta.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-200 text-sm">
          <div>
            <p className="text-xs text-slate-500">{t.report.estimatedValue}</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
              {displayValue}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.report.deadline}</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
              {displayDeadline}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.report.client}</p>
            <p className="font-medium text-slate-900 mt-0.5 truncate">{analysis.client}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.report.riskLevel}</p>
            <p className={`font-semibold mt-0.5 ${riskMeta.color}`}>{riskMeta.label}</p>
          </div>
        </div>

        {/* Executive Summary & Profile Fit */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4 border-t border-slate-200">
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-slate-500">{t.report.executiveSummary}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{displaySummary}</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-slate-500">{t.report.profileAlignment}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{displayProfileNote}</p>
          </div>
        </div>
      </section>

      {/* 6-Axis Filter / Tab Bar */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg border border-slate-200">
          {(
            [
              { id: 'all', label: t.report.viewAllAxes },
              { id: 'commercial', label: t.report.axes.commercial },
              { id: 'financial', label: t.report.axes.financial },
              { id: 'technical', label: t.report.axes.technical },
              { id: 'legal', label: t.report.axes.legal },
              { id: 'timeline', label: t.report.axes.timeline },
              { id: 'strategy', label: t.report.axes.strategy },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Axis 1: Commercial Plan */}
      {show('commercial') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5">
            <Briefcase className="h-4 w-4 text-[#1E3A8A]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {t.report.commercial.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.report.commercial.marketObject}</p>
              <p className="text-slate-800 mt-1 leading-relaxed">{report.commercial.marketObject}</p>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.commercial.clientName}</p>
                <p className="text-slate-900 font-medium mt-0.5">
                  {report.commercial.clientName} ·{' '}
                  <span className="text-slate-500 font-normal">{report.commercial.clientType}</span>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {t.report.commercial.contractType}
                  </p>
                  <p className="text-slate-800 mt-0.5">{report.commercial.contractType}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {t.report.commercial.geographicScope}
                  </p>
                  <p className="text-slate-800 mt-0.5">{report.commercial.geographicScope}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-sm">
            <p className="text-xs font-medium text-slate-500">{t.report.commercial.scopeSummary}</p>
            <p className="text-slate-800 mt-1 leading-relaxed">{report.commercial.scopeSummary}</p>
          </div>

          {/* Attribution Criteria Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-700">
              {t.report.commercial.attributionTitle}
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold">{t.report.commercial.colCriterion}</th>
                    <th className="py-2.5 px-3.5 font-semibold text-right whitespace-nowrap">
                      {t.report.commercial.colWeight}
                    </th>
                    <th className="py-2.5 px-3.5 font-semibold">{t.report.commercial.colNotes}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.commercial.attributionCriteria.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3.5 font-medium text-slate-900">{row.criterion}</td>
                      <td className="py-2.5 px-3.5 text-right font-mono tabular-nums font-semibold text-[#1E3A8A]">
                        {row.weightPercent}%
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-600">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Axis 2: Financial Plan */}
      {show('financial') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5">
            <Landmark className="h-4 w-4 text-[#1E3A8A]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {t.report.financial.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.financial.estimatedBudget}
                </p>
                <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {report.financial.estimatedBudget}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.financial.paymentTerms}</p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">
                  {report.financial.paymentTerms}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.financial.delayPenalties}
                </p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">
                  {report.financial.delayPenalties}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.financial.guarantees}</p>
                <ul className="mt-1 space-y-1.5 text-slate-800">
                  {report.financial.guaranteesRequired.map((g, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.financial.profitability}</p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">
                  {report.financial.profitabilityAssessment}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-amber-700">{t.report.financial.risks}</p>
                <ul className="mt-1 space-y-1.5 text-slate-800">
                  {report.financial.financialRisks.map((r, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-1 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Axis 3: Technical & Logistics Plan */}
      {show('technical') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5">
            <Wrench className="h-4 w-4 text-[#1E3A8A]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {t.report.technical.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.technical.keyRequirements}
                </p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.technical.keyRequirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.technical.certifications}
                </p>
                <div className="mt-2 divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {report.technical.requiredCertifications.map((cert, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-slate-900">{cert.name}</span>
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className="text-slate-500">
                          {cert.required
                            ? t.report.technical.requiredTag
                            : t.report.technical.optionalTag}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0 ${
                          cert.companyHasIt ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {cert.companyHasIt ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{t.report.technical.certifiedMatch}</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>{t.report.technical.certifiedMissing}</span>
                          </>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.technical.humanResources}
                </p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.technical.humanResources.map((hr, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{hr}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.technical.equipment}</p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.technical.equipmentAndInfrastructure.map((eq, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{eq}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.technical.deliveryConstraints}
                </p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.technical.deliveryConstraints.map((dc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{dc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Axis 4: Legal & Compliance Plan */}
      {show('legal') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5">
            <Scale className="h-4 w-4 text-[#1E3A8A]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {t.report.legal.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.legal.criticalClauses}
                </p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.legal.criticalClauses.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.report.legal.legalObligations}
                </p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.legal.legalObligations.map((o, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.legal.insurances}</p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.legal.insuranceRequirements.map((ins, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{ins}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.legal.subcontracting}</p>
                <p className="text-slate-800 mt-1 leading-relaxed">
                  {report.legal.subcontractingRules}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{t.report.legal.termination}</p>
                <p className="text-slate-800 mt-1 leading-relaxed">
                  {report.legal.terminationConditions}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-amber-700">{t.report.legal.vigilance}</p>
                <ul className="mt-1.5 space-y-1.5 text-slate-800">
                  {report.legal.vigilancePoints.map((v, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-1 shrink-0" />
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Axis 5: Deadlines & Schedule */}
      {show('timeline') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5">
            <Calendar className="h-4 w-4 text-[#1E3A8A]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {t.report.timeline.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">{t.report.timeline.submissionDeadline}</p>
              <p className="font-mono tabular-nums font-semibold text-slate-900 mt-1">
                {report.timeline.submissionDeadline}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">{t.report.timeline.siteVisit}</p>
              <p className="font-medium text-slate-900 mt-1">{report.timeline.mandatorySiteVisit}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">{t.report.timeline.qaDeadline}</p>
              <p className="font-mono tabular-nums font-medium text-slate-900 mt-1">
                {report.timeline.qaDeadline}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">{t.report.timeline.executionDuration}</p>
              <p className="font-medium text-slate-900 mt-1">{report.timeline.executionDuration}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-700">
              {t.report.timeline.retroplanning}
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                      {t.report.timeline.colDate}
                    </th>
                    <th className="py-2.5 px-3.5 font-semibold">{t.report.timeline.colPhase}</th>
                    <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                      {t.report.timeline.colOwner}
                    </th>
                    <th className="py-2.5 px-3.5 font-semibold">{t.report.timeline.colNote}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.timeline.retroplanning.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3.5 font-mono tabular-nums text-xs font-medium text-[#1E3A8A] whitespace-nowrap">
                        {item.dateOrWindow}
                      </td>
                      <td className="py-2.5 px-3.5 font-medium text-slate-900">{item.phase}</td>
                      <td className="py-2.5 px-3.5 text-slate-600 whitespace-nowrap">{item.owner}</td>
                      <td className="py-2.5 px-3.5 text-slate-600">{item.statusNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Axis 6: Competition & Go/No-Go Strategy */}
      {show('strategy') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3.5">
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-[#1E3A8A]" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                {t.report.strategy.title}
              </h3>
            </div>
            <span className="text-xs font-medium text-slate-600">
              {t.report.strategy.competitionIntensity}:{' '}
              <strong className="text-slate-900">
                {report.strategy.competitionIntensity === 'low'
                  ? t.report.strategy.intensityLow
                  : report.strategy.competitionIntensity === 'moderate'
                  ? t.report.strategy.intensityModerate
                  : t.report.strategy.intensityHigh}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
            {/* Sub-scores */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-700">
                {t.report.strategy.subScoresTitle}
              </h4>
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
                {report.strategy.subScores.map((sub, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium">{sub.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {sub.score}/100
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          sub.score >= 75
                            ? 'bg-emerald-600'
                            : sub.score >= 55
                            ? 'bg-amber-500'
                            : 'bg-rose-600'
                        }`}
                        style={{ width: `${Math.max(4, Math.min(100, sub.score))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Competitors & Advantages */}
            <div className="lg:col-span-2 space-y-4">
              <p className="text-slate-700 leading-relaxed">{report.strategy.competitionSummary}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {t.report.strategy.probableCompetitors}
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-slate-800">
                    {report.strategy.probableCompetitors.map((comp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-slate-400 mt-0.5">•</span>
                        <span>{comp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {t.report.strategy.advantages}
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-slate-800">
                    {report.strategy.competitiveAdvantages.map((adv, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 mt-1 shrink-0" />
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Final Recommendation & Action Plan */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-5 text-sm">
            <div className="space-y-1.5">
              <div className={`flex items-center gap-2 text-xs font-semibold ${decisionMeta.textClass}`}>
                <DecisionIcon className="h-4 w-4" />
                <span>{t.report.strategy.finalVerdict}</span>
              </div>
              <p className="text-slate-800 leading-relaxed font-medium">
                {report.strategy.recommendationSummary}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">
                {t.report.strategy.immediateActions}
              </p>
              <ol className="space-y-1.5 text-slate-800 list-decimal list-inside">
                {report.strategy.immediateActions.map((act, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {act}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
