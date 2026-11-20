import { jsPDF } from 'jspdf';
import { Language, TenderAnalysis, TenderAnalysis as TA } from '../types/tender';

function getLocalizedReport(analysis: TenderAnalysis, lang: Language) {
  const loc = analysis.localized?.[lang];
  if (!loc) {
    return {
      title: analysis.title,
      sector: analysis.sector,
      estimatedValue: analysis.estimatedValue,
      deadline: analysis.deadline,
      executiveSummary: analysis.executiveSummary,
      profileAlignmentNote: analysis.profileAlignmentNote,
      report: analysis.report,
    };
  }
  return loc;
}

export function exportAnalysisToPdf(analysis: TA, lang: Language, companyName: string): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const data = getLocalizedReport(analysis, lang);
  const { report } = data;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const isFr = lang === 'fr';

  // Header Banner (Midnight Navy)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TenderScope', margin, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    isFr
      ? `Rapport d'analyse d'appel d'offres · Préparé pour ${companyName}`
      : `Tender Intelligence Report · Prepared for ${companyName}`,
    margin,
    21
  );
  doc.text(`${analysis.reference} · ${new Date().toLocaleDateString(isFr ? 'fr-FR' : 'en-US')}`, margin, 27);

  // Score box in header right
  doc.setFillColor(30, 58, 138);
  doc.roundedRect(pageWidth - margin - 42, 7, 42, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`${analysis.feasibilityScore}/100`, pageWidth - margin - 21, 16, { align: 'center' });
  doc.setFontSize(8);
  const decisionLabel =
    analysis.decision === 'go'
      ? 'GO'
      : analysis.decision === 'conditional_go'
      ? isFr
        ? 'GO CONDITIONNEL'
        : 'CONDITIONAL GO'
      : 'NO-GO';
  doc.text(decisionLabel, pageWidth - margin - 21, 22.5, { align: 'center' });

  y = 44;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(title, margin + 3, y + 5.6);
    y += 12;
  };

  const addKeyValue = (label: string, value: string) => {
    ensureSpace(10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`${label}:`, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const lines = doc.splitTextToSize(value || '-', contentWidth - 4);
    y += 4.5;
    ensureSpace(lines.length * 4.5);
    doc.text(lines, margin, y);
    y += lines.length * 4.5 + 2.5;
  };

  const addBulletList = (label: string, items: string[]) => {
    ensureSpace(10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`${label}:`, margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    for (const item of items) {
      const lines = doc.splitTextToSize(`• ${item}`, contentWidth - 4);
      ensureSpace(lines.length * 4.5 + 1);
      doc.text(lines, margin + 2, y);
      y += lines.length * 4.5 + 1;
    }
    y += 2;
  };

  // Title & Metadata
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(data.title, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${analysis.client}  ·  ${data.sector}  ·  ${data.estimatedValue}  ·  ${isFr ? 'Échéance' : 'Deadline'}: ${data.deadline}`,
    margin,
    y
  );
  y += 7;

  addKeyValue(isFr ? 'Synthèse exécutive' : 'Executive Summary', data.executiveSummary);
  addKeyValue(isFr ? 'Adéquation profil entreprise' : 'Company Profile Alignment', data.profileAlignmentNote);

  // 1. Commercial
  addSectionHeader(isFr ? '1. Plan Commercial' : '1. Commercial Plan');
  addKeyValue(isFr ? 'Objet du marché' : 'Contract Subject', report.commercial.marketObject);
  addKeyValue(isFr ? 'Donneur d’ordre' : 'Client', `${report.commercial.clientName} (${report.commercial.clientType})`);
  addKeyValue(isFr ? 'Périmètre' : 'Scope', report.commercial.scopeSummary);
  addBulletList(
    isFr ? 'Critères d’attribution' : 'Award Criteria',
    report.commercial.attributionCriteria.map(
      (c) => `${c.criterion} (${c.weightPercent}%) — ${c.notes}`
    )
  );

  // 2. Financial
  addSectionHeader(isFr ? '2. Plan Financier' : '2. Financial Plan');
  addKeyValue(isFr ? 'Budget estimé' : 'Estimated Budget', report.financial.estimatedBudget);
  addKeyValue(isFr ? 'Modalités de paiement' : 'Payment Terms', report.financial.paymentTerms);
  addBulletList(isFr ? 'Cautions & garanties' : 'Bank Guarantees', report.financial.guaranteesRequired);
  addKeyValue(isFr ? 'Pénalités de retard' : 'Delay Penalties', report.financial.delayPenalties);
  addKeyValue(isFr ? 'Rentabilité' : 'Profitability', report.financial.profitabilityAssessment);
  addBulletList(isFr ? 'Risques financiers' : 'Financial Risks', report.financial.financialRisks);

  // 3. Technical
  addSectionHeader(isFr ? '3. Plan Technique & Logistique' : '3. Technical & Logistics Plan');
  addBulletList(isFr ? 'Exigences clés' : 'Key Requirements', report.technical.keyRequirements);
  addBulletList(
    isFr ? 'Certifications requises' : 'Required Certifications',
    report.technical.requiredCertifications.map(
      (c) =>
        `${c.name} [${c.required ? (isFr ? 'Obligatoire' : 'Mandatory') : isFr ? 'Souhaitée' : 'Preferred'}] — ${
          c.companyHasIt ? (isFr ? 'Détenue' : 'Held') : isFr ? 'À couvrir' : 'Gap'
        }`
    )
  );
  addBulletList(isFr ? 'Moyens humains' : 'Staffing', report.technical.humanResources);
  addBulletList(isFr ? 'Moyens matériels' : 'Equipment', report.technical.equipmentAndInfrastructure);
  addBulletList(isFr ? 'Contraintes de livraison' : 'Delivery Constraints', report.technical.deliveryConstraints);

  // 4. Legal
  addSectionHeader(isFr ? '4. Plan Juridique' : '4. Legal & Compliance Plan');
  addBulletList(isFr ? 'Clauses critiques' : 'Critical Clauses', report.legal.criticalClauses);
  addBulletList(isFr ? 'Obligations légales' : 'Legal Obligations', report.legal.legalObligations);
  addBulletList(isFr ? 'Assurances exigées' : 'Insurance Requirements', report.legal.insuranceRequirements);
  addKeyValue(isFr ? 'Sous-traitance' : 'Subcontracting', report.legal.subcontractingRules);
  addKeyValue(isFr ? 'Résiliation' : 'Termination', report.legal.terminationConditions);
  addBulletList(isFr ? 'Points de vigilance' : 'Vigilance Points', report.legal.vigilancePoints);

  // 5. Timeline
  addSectionHeader(isFr ? '5. Délais & Calendrier' : '5. Deadlines & Schedule');
  addKeyValue(isFr ? 'Date limite de dépôt' : 'Submission Deadline', report.timeline.submissionDeadline);
  addKeyValue(isFr ? 'Visite de site' : 'Site Visit', report.timeline.mandatorySiteVisit);
  addKeyValue(isFr ? 'Clôture Q&R' : 'Q&A Cutoff', report.timeline.qaDeadline);
  addKeyValue(isFr ? 'Durée d’exécution' : 'Execution Duration', report.timeline.executionDuration);
  addBulletList(
    isFr ? 'Rétroplanning conseillé' : 'Recommended Retro-Planning',
    report.timeline.retroplanning.map(
      (m) => `${m.dateOrWindow} · ${m.phase} (${m.owner}) — ${m.statusNote}`
    )
  );

  // 6. Strategy
  addSectionHeader(isFr ? '6. Concurrence & Stratégie (Go / No-Go)' : '6. Competition & Go / No-Go Strategy');
  addKeyValue(isFr ? 'Analyse concurrentielle' : 'Competition Analysis', report.strategy.competitionSummary);
  addBulletList(isFr ? 'Concurrents probables' : 'Probable Competitors', report.strategy.probableCompetitors);
  addBulletList(isFr ? 'Avantages compétitifs' : 'Competitive Advantages', report.strategy.competitiveAdvantages);
  addKeyValue(
    isFr ? 'Recommandation finale' : 'Final Recommendation',
    `${decisionLabel} (${analysis.feasibilityScore}/100) — ${report.strategy.recommendationSummary}`
  );
  addBulletList(isFr ? 'Actions immédiates' : 'Immediate Actions', report.strategy.immediateActions);

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `TenderScope · ${analysis.reference} · ${i}/${totalPages}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: 'right' }
    );
  }

  const safeRef = analysis.reference.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`TenderScope_${safeRef}.pdf`);
}
