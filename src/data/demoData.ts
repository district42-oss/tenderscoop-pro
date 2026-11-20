import type { CompanyProfile, Language, TenderAnalysis } from '../types/tender.ts';

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: 'Nexora Engineering & Cloud SAS',
  country: 'France',
  registrationId: 'FR84 529 418 720',
  annualRevenue: '€24,500,000',
  maxGuaranteeCapacity: '€2,500,000',
  headcount: 148,
  coreDomains: [
    'Smart Grid & IoT Telemetry',
    'Enterprise Cloud & ERP Modernization',
    'Zero-Trust Cybersecurity',
    'Industrial SCADA Integration',
  ],
  certifications: ['ISO 9001:2015', 'ISO 27001', 'ISO 14001', 'Qualifelec IRVE', 'SOC 2 Type II'],
  preferredContractRange: '€250k – €4.5M',
  geographicCoverage: 'France, Benelux, DACH, UK, Nordics',
  competitiveDifferentiators:
    '18+ public-sector IoT & smart-city deployments in Europe; dedicated 24/7 SOC team in Lyon; proprietary LoRaWAN/MQTT edge gateway software with 99.95% SLA track record.',
};

export const DEMO_ANALYSES: TenderAnalysis[] = [
  {
    id: 'demo-lyon-smartgrid',
    reference: 'AO-MGL-2026-0418',
    title: 'Modernisation du réseau de télérelève énergétique et plateforme IoT multi-fluides',
    client: 'Métropole Grand Lyon',
    sector: 'Smart City & Énergie',
    estimatedValue: '2 450 000 € HT',
    deadline: '2026-12-18 12:00 CET',
    createdAt: '2026-11-18T09:15:00Z',
    sourceFileName: 'DCE_MGL_Telerelève_2026.pdf',
    sourceLanguage: 'fr',
    aiProvider: 'gemini',
    overallRisk: 'low',
    feasibilityScore: 86,
    decision: 'go',
    executiveSummary:
      'Marché public structurant sur 48 mois portant sur le déploiement de 14 500 capteurs connectés et d’une plateforme de supervision centralisée. Le dossier présente un niveau de risque maîtrisé et une très forte adéquation avec les références Smart Grid et certifications ISO 27001 de Nexora.',
    profileAlignmentNote:
      'Alignement excellent (92%) : l’enveloppe (2,45 M€) est dans la tranche cible (250k€–4,5M€) et toutes les certifications critiques (ISO 9001, ISO 27001, ISO 14001) sont déjà détenues.',
    report: {
      commercial: {
        marketObject:
          'Fourniture, installation et maintenance d’une infrastructure de télérelève multi-fluides (eau, chauffage urbain, électricité) incluant une plateforme SaaS hébergée SecNumCloud ou ISO 27001.',
        clientName: 'Métropole Grand Lyon — Direction de la Transition Énergétique',
        clientType: 'Collectivité territoriale (Marché public européen)',
        contractType: 'Accord-cadre à bons de commande avec part forfaitaire (4 ans)',
        scopeSummary:
          'Lot unique couvrant le déploiement de 14 500 endpoints LoRaWAN/NB-IoT sur 280 bâtiments publics, intégration API avec la GMAO existante, formation de 45 agents et MCO sur 4 ans.',
        geographicScope: '58 communes de la Métropole de Lyon (France)',
        attributionCriteria: [
          {
            criterion: 'Valeur technique & architecture IoT',
            weightPercent: 45,
            notes: 'Interopérabilité open-standard, cybersécurité embarquée, résilience réseau.',
          },
          {
            criterion: 'Prix global des prestations (DQE + BPU)',
            weightPercent: 35,
            notes: 'Comparaison sur scénario type de 14 500 points sur 48 mois.',
          },
          {
            criterion: 'Performance environnementale & RSE',
            weightPercent: 12,
            notes: 'Éco-conception capteurs, durée de vie batterie ≥ 10 ans, réemploi.',
          },
          {
            criterion: 'Délais de déploiement & plan de continuité',
            weightPercent: 8,
            notes: 'Engagement sur le planning pilote T1 2027 et capacité de montée en charge.',
          },
        ],
      },
      financial: {
        estimatedBudget: '2 450 000 € HT (plafond accord-cadre : 3 100 000 € HT)',
        currency: 'EUR',
        paymentTerms:
          '30 jours fin de mois par mandat administratif ; avance forfaitaire de 15 % dès notification ; facturation au jalon de recette par tranche de 1 000 capteurs.',
        guaranteesRequired: [
          'Retenue de garantie de 5 % (remplaçable par garantie à première demande)',
          'Caution de restitution d’avance de 15 % pour l’avance forfaitaire',
        ],
        delayPenalties:
          '1/2000e du montant de la tranche par jour calendaire de retard sur déploiement ; 250 € HT par heure de dépassement sur SLA P1 (rétablissement < 4h).',
        profitabilityAssessment:
          'Marge brute prévisionnelle estimée à 26–29 % grâce à la réutilisation du middleware IoT propriétaire et aux coûts d’hébergement mutualisés.',
        financialRisks: [
          'Exposition modérée à l’inflation des composants radio sur les commandes années 3–4 (clause de révision annuelle indexée Syntec plafonnée à +4 %).',
          'Pénalités SLA P1 strictes nécessitant un stock tampon local de 3 % de passerelles.',
        ],
      },
      technical: {
        keyRequirements: [
          'Protocoles ouverts LoRaWAN 1.0.4 et NB-IoT sans verrouillage propriétaire',
          'Chiffrement bout-en-bout AES-128/256 et rotation automatisée des clés',
          'API REST & MQTT documentée compatible avec la GMAO Carl Source',
          'Disponibilité plateforme SaaS garantie à 99,9 % (RPO < 1h, RTO < 4h)',
        ],
        requiredCertifications: [
          { name: 'ISO 9001:2015', required: true, companyHasIt: true },
          { name: 'ISO 27001', required: true, companyHasIt: true },
          { name: 'ISO 14001', required: false, companyHasIt: true },
          { name: 'Qualification SecNumCloud (hébergeur)', required: true, companyHasIt: false },
        ],
        humanResources: [
          '1 Directeur de projet certifié PMP/PRINCE2 (≥ 8 ans d’expérience)',
          '2 Architectes IoT / Cybersécurité',
          '4 Techniciens terrain habilités BR/B2V pour pose en chaufferies',
        ],
        equipmentAndInfrastructure: [
          '14 500 compteurs / capteurs radio multi-fluides certifiés CE & RED',
          '120 passerelles LoRaWAN extérieures IP67 redondées 4G/Fibre',
          'Environnement de pré-production et laboratoire de tests CEM',
        ],
        deliveryConstraints: [
          'Phase pilote de 15 bâtiments livrée sous 90 jours après OS',
          'Interventions en établissements scolaires strictement hors périodes d’examens',
        ],
      },
      legal: {
        criticalClauses: [
          'Réversibilité complète des données et schémas API exigée en fin de marché (préavis 6 mois, forfait inclus)',
          'Clause de propriété intellectuelle : cession des développements spécifiques à la collectivité, maintien des licences progicielles standards',
        ],
        legalObligations: [
          'Conformité RGPD et hébergement souverain UE obligatoire (pas de transfert hors EEE)',
          'Directive NIS2 et exigences de traçabilité des accès prestataires',
        ],
        insuranceRequirements: [
          'RC Professionnelle & Exploitation ≥ 5 000 000 € par sinistre',
          'RC Cyber ≥ 2 000 000 € incluant notification et remédiation',
        ],
        subcontractingRules:
          'Sous-traitance autorisée jusqu’à 40 % du montant du marché avec déclaration DC4 obligatoire dès l’offre.',
        terminationConditions:
          'Résiliation pour faute après mise en demeure restée infructueuse sous 15 jours ; résiliation pour motif d’intérêt général avec indemnisation à 5 % de la part restante.',
        vigilancePoints: [
          'Vérifier la lettre d’engagement d’hébergement SecNumCloud auprès de notre partenaire cloud souverain (Outscale/OVH SecNumCloud) avant dépôt.',
          'Plafonner contractuellement la responsabilité globale si possible via les questions/réponses (actuellement non plafonnée dans le CCAP).',
        ],
      },
      timeline: {
        submissionDeadline: '18 Décembre 2026 à 12h00 CET (plateforme AWS-Achat)',
        mandatorySiteVisit: 'Oui — 26 Novembre 2026 à 09h30 (Hôtel de la Métropole, 3 sites témoins)',
        qaDeadline: '04 Décembre 2026 à 17h00 CET',
        executionDuration: '48 mois (12 mois déploiement + 36 mois MCO)',
        retroplanning: [
          {
            phase: 'Visite de site & relevés techniques',
            dateOrWindow: '26 Nov 2026',
            owner: 'Lead Technique IoT',
            statusNote: 'Obligatoire — obtenir l’attestation signée pour le dossier administratif.',
          },
          {
            phase: 'Envoi des questions juridiques & hébergement',
            dateOrWindow: '01 Déc 2026',
            owner: 'Direction Juridique',
            statusNote: 'Demander clarification sur le plafond de responsabilité et le calendrier tranche 2.',
          },
          {
            phase: 'Finalisation partenariat hébergeur SecNumCloud',
            dateOrWindow: '05 Déc 2026',
            owner: 'Architecte Cloud',
            statusNote: 'Obtenir attestation DC4 et certificat SecNumCloud à jour.',
          },
          {
            phase: 'Bouclage chiffrage DQE/BPU & revue comité Go',
            dateOrWindow: '11 Déc 2026',
            owner: 'Bid Manager & CFO',
            statusNote: 'Validation finale de la marge cible ≥ 26 % et caution.',
          },
          {
            phase: 'Dépôt dématérialisé final (J-2)',
            dateOrWindow: '16 Déc 2026',
            owner: 'Bid Manager',
            statusNote: 'Upload anticipé avec signature électronique eIDAS.',
          },
        ],
      },
      strategy: {
        competitionIntensity: 'moderate',
        competitionSummary:
          'Marché technique nécessitant à la fois une maîtrise terrain IoT et une crédibilité cybersécurité souveraine, ce qui filtre les intégrateurs purement IT ou purement CVC.',
        probableCompetitors: [
          'Bouygues Énergies & Services (fort ancrage local mais structure de prix plus lourde)',
          'Eiffage Énergie Systèmes (généraliste solide, moins agile sur l’analytics SaaS)',
          'Birdz / Veolia (spécialiste télérelève mais solutions souvent jugées semi-propriétaires)',
        ],
        competitiveAdvantages: [
          'Architecture 100 % ouverte LoRaWAN/MQTT répondant directement aux 45 % de pondération technique',
          'SOC interne basé à Lyon garantissant une proximité immédiate et un SLA P1 crédible',
          '3 références municipales similaires livrées sans dépassement de délai entre 2024 et 2026',
        ],
        feasibilityScore: 86,
        subScores: [
          { label: 'Adéquation Technique', score: 92 },
          { label: 'Capacité Financière', score: 88 },
          { label: 'Viabilité Juridique', score: 78 },
          { label: 'Positionnement Concurrentiel', score: 85 },
        ],
        decision: 'go',
        recommendationSummary:
          'GO prioritaire. Le marché valorise à 45 % la valeur technique et la cybersécurité, nos deux points forts majeurs. La seule exigence externe (hébergement SecNumCloud) se sécurise aisément via un contrat de sous-traitance DC4 avec notre partenaire cloud qualifié.',
        immediateActions: [
          'Inscrire 2 ingénieurs à la visite obligatoire du 26 novembre dès aujourd’hui',
          'Solliciter le devis et l’attestation SecNumCloud auprès du partenaire cloud souverain',
          'Préparer 3 questions ciblées pour le CCAP (plafond de responsabilité et révision prix)',
        ],
      },
    },
    localized: {
      en: {
        title: 'Energy Smart-Metering Network & Multi-Utility IoT Platform Modernization',
        sector: 'Smart City & Energy',
        estimatedValue: '€2,450,000 excl. VAT',
        deadline: '2026-12-18 12:00 CET',
        executiveSummary:
          'Strategic 48-month public contract covering the rollout of 14,500 connected sensors and a centralized supervision platform. Risk exposure is well contained and alignment with Nexora’s Smart Grid track record and ISO 27001 certification is exceptional.',
        profileAlignmentNote:
          'Strong fit (92%): Contract value (€2.45M) sits comfortably within target range (€250k–€4.5M) and all primary quality/security certifications are already active.',
        report: {
          commercial: {
            marketObject:
              'Supply, installation, and maintenance of a multi-utility smart-metering network (water, district heating, electricity) plus a SecNumCloud/ISO 27001 SaaS analytics platform.',
            clientName: 'Métropole Grand Lyon — Energy Transition Directorate',
            clientType: 'Public Metropolitan Authority (EU Public Procurement)',
            contractType: 'Framework Agreement with Purchase Orders (48 months)',
            scopeSummary:
              'Single lot covering 14,500 LoRaWAN/NB-IoT endpoints across 280 public buildings, API integration with legacy CMMS, training for 45 staff, and 4-year managed operations.',
            geographicScope: '58 municipalities within Greater Lyon (France)',
            attributionCriteria: [
              {
                criterion: 'Technical Merit & IoT Architecture',
                weightPercent: 45,
                notes: 'Open-standard interoperability, embedded cybersecurity, network resilience.',
              },
              {
                criterion: 'Total Price (DQE + Unit Price Schedule)',
                weightPercent: 35,
                notes: 'Evaluated on a 14,500-endpoint scenario over 48 months.',
              },
              {
                criterion: 'Environmental Performance & CSR',
                weightPercent: 12,
                notes: 'Sensor eco-design, battery lifespan ≥ 10 years, hardware reuse.',
              },
              {
                criterion: 'Rollout Timeline & Continuity Plan',
                weightPercent: 8,
                notes: 'Q1 2027 pilot commitment and field deployment ramp-up.',
              },
            ],
          },
          financial: {
            estimatedBudget: '€2,450,000 excl. VAT (framework cap: €3,100,000 excl. VAT)',
            currency: 'EUR',
            paymentTerms:
              '30 days net via public mandate; 15% mobilization advance upon award; milestone billing per 1,000-sensor acceptance batch.',
            guaranteesRequired: [
              '5% performance holdback (replaceable by first-demand bank guarantee)',
              '15% advance payment guarantee bond',
            ],
            delayPenalties:
              '1/2000th of batch value per calendar day late on rollout; €250/hr beyond 4-hour P1 SLA restoration window.',
            profitabilityAssessment:
              'Projected gross margin of 26–29% enabled by proprietary IoT middleware reuse and shared cloud hosting.',
            financialRisks: [
              'Moderate hardware component inflation risk on years 3–4 (Syntec indexation capped at +4%/yr).',
              'Strict P1 SLA penalties require holding a 3% local buffer stock of gateways.',
            ],
          },
          technical: {
            keyRequirements: [
              'Open LoRaWAN 1.0.4 and NB-IoT protocols with zero vendor lock-in',
              'End-to-end AES-128/256 encryption with automated key rotation',
              'Documented REST & MQTT APIs compatible with Carl Source CMMS',
              '99.9% SaaS uptime SLA (RPO < 1h, RTO < 4h)',
            ],
            requiredCertifications: [
              { name: 'ISO 9001:2015', required: true, companyHasIt: true },
              { name: 'ISO 27001', required: true, companyHasIt: true },
              { name: 'ISO 14001', required: false, companyHasIt: true },
              { name: 'SecNumCloud Hosting Qualification', required: true, companyHasIt: false },
            ],
            humanResources: [
              '1 PMP/PRINCE2-certified Project Director (≥ 8 years experience)',
              '2 IoT & Cybersecurity Solution Architects',
              '4 Field Technicians with BR/B2V electrical clearance',
            ],
            equipmentAndInfrastructure: [
              '14,500 CE/RED-certified multi-utility radio meters & sensors',
              '120 IP67 outdoor LoRaWAN gateways with 4G/Fiber failover',
              'Pre-production staging & EMC test bench',
            ],
            deliveryConstraints: [
              '15-building pilot delivered within 90 days of Notice to Proceed',
              'School building installations restricted outside exam periods',
            ],
          },
          legal: {
            criticalClauses: [
              'Full data and API schema reversibility mandatory at contract end (6-month notice, included in lump sum)',
              'IP clause: bespoke integrations assigned to authority; standard SaaS platform remains vendor IP',
            ],
            legalObligations: [
              'GDPR compliance and strict EU sovereign hosting (no non-EEA data transfers)',
              'NIS2 directive compliance and full vendor access audit logging',
            ],
            insuranceRequirements: [
              'Professional & General Liability ≥ €5,000,000 per claim',
              'Cyber Liability ≥ €2,000,000 including breach notification and remediation',
            ],
            subcontractingRules:
              'Subcontracting permitted up to 40% of contract value with mandatory DC4 declaration at bid submission.',
            terminationConditions:
              'Termination for cause after 15-day cure notice; termination for convenience compensated at 5% of remaining backlog.',
            vigilancePoints: [
              'Secure signed SecNumCloud hosting commitment (Outscale/OVH) prior to submission.',
              'Request liability cap clarification during Q&A (currently uncapped in draft CCAP).',
            ],
          },
          timeline: {
            submissionDeadline: 'December 18, 2026 at 12:00 CET (e-procurement portal)',
            mandatorySiteVisit: 'Yes — November 26, 2026 at 09:30 CET (3 reference sites)',
            qaDeadline: 'December 4, 2026 at 17:00 CET',
            executionDuration: '48 months (12 months deployment + 36 months operations)',
            retroplanning: [
              {
                phase: 'Mandatory site visit & field survey',
                dateOrWindow: 'Nov 26, 2026',
                owner: 'IoT Technical Lead',
                statusNote: 'Mandatory — obtain signed attendance certificate.',
              },
              {
                phase: 'Submit legal & hosting clarification questions',
                dateOrWindow: 'Dec 1, 2026',
                owner: 'Legal Counsel',
                statusNote: 'Clarify liability cap and phase-2 rollout schedule.',
              },
              {
                phase: 'Lock SecNumCloud hosting partner DC4',
                dateOrWindow: 'Dec 5, 2026',
                owner: 'Cloud Architect',
                statusNote: 'Collect signed DC4 and active SecNumCloud certificate.',
              },
              {
                phase: 'Final pricing review & Executive Go Sign-off',
                dateOrWindow: 'Dec 11, 2026',
                owner: 'Bid Manager & CFO',
                statusNote: 'Confirm ≥ 26% gross margin and bank guarantee readiness.',
              },
              {
                phase: 'Early portal upload (D-2 buffer)',
                dateOrWindow: 'Dec 16, 2026',
                owner: 'Bid Manager',
                statusNote: 'Upload signed archive with eIDAS qualified signature.',
              },
            ],
          },
          strategy: {
            competitionIntensity: 'moderate',
            competitionSummary:
              'Requires both field IoT execution and sovereign cybersecurity credentials, filtering out pure IT consultancies and pure MEP contractors.',
            probableCompetitors: [
              'Bouygues Énergies & Services (strong local footprint, higher overhead pricing)',
              'Eiffage Énergie Systèmes (solid generalist, less agile on SaaS analytics)',
              'Birdz / Veolia (deep metering expertise, often perceived as semi-proprietary)',
            ],
            competitiveAdvantages: [
              '100% open LoRaWAN/MQTT architecture directly addressing the 45% technical weight',
              'In-house Lyon-based SOC supporting a credible 4-hour P1 SLA commitment',
              '3 comparable municipal deployments delivered on schedule between 2024 and 2026',
            ],
            feasibilityScore: 86,
            subScores: [
              { label: 'Technical Fit', score: 92 },
              { label: 'Financial Capacity', score: 88 },
              { label: 'Legal Viability', score: 78 },
              { label: 'Competitive Edge', score: 85 },
            ],
            decision: 'go',
            recommendationSummary:
              'Priority GO. Technical merit and cybersecurity carry 45% of total scoring weight—both core Nexora strengths. The sole external gap (SecNumCloud hosting) is straightforward to cover via a DC4 sovereign cloud partner.',
            immediateActions: [
              'Register 2 engineers for the mandatory Nov 26 site visit today',
              'Request SecNumCloud DC4 commitment & pricing from sovereign cloud partner',
              'Draft 3 targeted Q&A clarifications on liability cap and price indexation',
            ],
          },
        },
      },
    },
  },
  {
    id: 'demo-northsea-erp',
    reference: 'RFP-NSP-2026-892',
    title: 'Cloud ERP Migration & Zero-Trust Cybersecurity Transformation',
    client: 'NorthSea Port Logistics Authority',
    sector: 'Maritime Logistics & Cloud IT',
    estimatedValue: '$1,850,000 USD',
    deadline: '2026-12-29 16:00 UTC',
    createdAt: '2026-11-15T14:40:00Z',
    sourceFileName: 'NSP_Cloud_ERP_ZeroTrust_RFP.docx',
    sourceLanguage: 'en',
    aiProvider: 'gemini',
    overallRisk: 'moderate',
    feasibilityScore: 69,
    decision: 'conditional_go',
    executiveSummary:
      'International tender to migrate legacy on-premise ERP workloads across 4 port terminals to a resilient multi-region cloud with Zero-Trust IAM and 24/7 SOC monitoring. Strong cybersecurity match for Nexora, but requires partnering for SAP S/4HANA certified migration specialists and negotiating an unlimited IP indemnity clause.',
    profileAlignmentNote:
      'Moderate-High Fit (69%): Budget ($1.85M) fits well and ISO 27001 / SOC 2 Type II are covered, but the tender demands SAP S/4HANA Platinum/Gold partner accreditation that Nexora must source via co-bidding.',
    report: {
      commercial: {
        marketObject:
          'End-to-end cloud migration of port financial/logistics ERP modules, Zero-Trust network segmentation, and 36-month managed SOC/SIEM services.',
        clientName: 'NorthSea Port Logistics Authority (Rotterdam / Antwerp Corridor)',
        clientType: 'Bi-national Port Infrastructure Operator',
        contractType: 'Fixed-price transition + 36-month Managed Services SLA',
        scopeSummary:
          'Assessment, cloud landing zone build, ERP migration for 1,200 concurrent users, Okta/Entra Zero-Trust rollout, and NIS2-aligned 24/7 SOC.',
        geographicScope: 'Netherlands & Belgium (EU data residency mandatory)',
        attributionCriteria: [
          {
            criterion: 'Technical Architecture & Zero-Trust Compliance',
            weightPercent: 40,
            notes: 'NIS2 resilience, zero-downtime cutover strategy, automated IaC.',
          },
          {
            criterion: 'Commercial Proposal & TCO (3 Years)',
            weightPercent: 30,
            notes: 'Fixed migration fee plus predictable monthly managed service rate.',
          },
          {
            criterion: 'Team Credentials & Maritime References',
            weightPercent: 20,
            notes: 'Named SAP/Cloud architects and critical-infrastructure case studies.',
          },
          {
            criterion: 'Transition Timeline & Risk Governance',
            weightPercent: 10,
            notes: 'Parallel run validation and rollback procedures.',
          },
        ],
      },
      financial: {
        estimatedBudget: '$1,850,000 USD (approx. €1.71M EUR)',
        currency: 'USD',
        paymentTerms:
          '45 days net from invoice approval; 20% at Blueprint sign-off, 40% at Go-Live, 40% spread over 36 monthly managed-service installments.',
        guaranteesRequired: [
          '10% Performance Bond valid through Go-Live + 90 days stabilization',
          'Parent company guarantee or $185,000 irrevocable letter of credit',
        ],
        delayPenalties:
          '0.5% of migration fee per week of delay on Go-Live, capped at 10%; service credits up to 15% of monthly fee for SOC MTTD > 15 min.',
        profitabilityAssessment:
          'Target margin 21–24% if subcontracted SAP specialists are locked at fixed T&M caps; FX exposure (USD contract vs EUR payroll) requires forward hedging.',
        financialRisks: [
          'Fixed-price migration risk if legacy custom ABAP code exceeds documented 180 objects.',
          'USD/EUR exchange rate volatility across a 36-month managed services horizon.',
        ],
      },
      technical: {
        keyRequirements: [
          'Zero-downtime ERP cutover window ≤ 6 hours during weekend maintenance',
          'Multi-AZ EU cloud landing zone (Terraform IaC) with NIS2 audit trails',
          'Zero-Trust micro-segmentation + phishing-resistant MFA (FIDO2)',
          '24/7 SOC integration with MTTD ≤ 15 minutes and MTTR ≤ 60 minutes',
        ],
        requiredCertifications: [
          { name: 'ISO 27001', required: true, companyHasIt: true },
          { name: 'SOC 2 Type II', required: true, companyHasIt: true },
          { name: 'SAP S/4HANA Certified Migration Partner', required: true, companyHasIt: false },
          { name: 'ISO 22301 (Business Continuity)', required: false, companyHasIt: false },
        ],
        humanResources: [
          '1 Lead Cloud & Zero-Trust Architect (CISSP / CCSP)',
          '2 Senior SAP Basis / Migration Consultants (5+ years)',
          '24/7 Tier-2/Tier-3 SOC Analysts (EU cleared)',
        ],
        equipmentAndInfrastructure: [
          'Dedicated SIEM / SOAR connectors and immutable backup vault',
          'Automated CI/CD security scanning pipeline (SAST/DAST)',
        ],
        deliveryConstraints: [
          'No disruption to 24/7 port customs clearance APIs during migration',
          'All engineering data must remain strictly within EU-West/Central regions',
        ],
      },
      legal: {
        criticalClauses: [
          'Uncapped indemnification for third-party IP infringement and gross-negligence data breach',
          'Right of audit by national maritime cybersecurity regulator on 48h notice',
        ],
        legalObligations: [
          'EU NIS2 Directive (Essential Entity status) — mandatory 24h incident reporting support',
          'Dutch/Belgian labor compliance for on-site cutover personnel',
        ],
        insuranceRequirements: [
          'Cyber & Tech E&O Insurance ≥ $10,000,000 aggregate',
          'Commercial General Liability ≥ $5,000,000',
        ],
        subcontractingRules:
          'Consortium or named subcontractor permitted; prime contractor remains 100% jointly and severally liable.',
        terminationConditions:
          '90-day termination for convenience after month 12 with early-exit unamortized setup fee recovery.',
        vigilancePoints: [
          'Cyber insurance limit ($10M) exceeds current $2M–€5M baseline — obtain broker endorsement quote before pricing lock.',
          'Negotiate cap on IP indemnity and verify legacy custom code inventory during Q&A.',
        ],
      },
      timeline: {
        submissionDeadline: 'December 29, 2026 at 16:00 UTC',
        mandatorySiteVisit: 'Optional virtual architecture briefing — Dec 2, 2026',
        qaDeadline: 'December 11, 2026',
        executionDuration: '6 months transition + 36 months managed operations',
        retroplanning: [
          {
            phase: 'Identify & sign Teaming Agreement with SAP Gold Partner',
            dateOrWindow: 'Nov 28, 2026',
            owner: 'Alliances Director',
            statusNote: 'Critical blocker — secure named SAP Basis CVs and partner certificate.',
          },
          {
            phase: 'Attend virtual architecture briefing & submit discovery Q&A',
            dateOrWindow: 'Dec 2–8, 2026',
            owner: 'Cloud Practice Lead',
            statusNote: 'Request exact count of custom ERP interfaces and ABAP objects.',
          },
          {
            phase: 'Obtain $10M Cyber E&O insurance quote & FX hedge estimate',
            dateOrWindow: 'Dec 12, 2026',
            owner: 'Finance & Legal',
            statusNote: 'Include incremental premium in commercial TCO.',
          },
          {
            phase: 'Executive Go/No-Go Gate 2 & Proposal Submission',
            dateOrWindow: 'Dec 23–29, 2026',
            owner: 'Bid Director',
            statusNote: 'Submit 48h prior to Dec 29 UTC cutoff.',
          },
        ],
      },
      strategy: {
        competitionIntensity: 'high',
        competitionSummary:
          'Attracts major European systems integrators (Capgemini, Atos/Eviden, Sopra Steria) alongside boutique Benelux cybersecurity firms.',
        probableCompetitors: [
          'Capgemini Benelux (deep SAP credentials, slower governance & higher day rates)',
          'Ordina / Sopra Steria (strong port/public footprint in Benelux)',
          'Accenture Security (premium pricing, strong Zero-Trust narrative)',
        ],
        competitiveAdvantages: [
          'Existing Lyon 24/7 SOC infrastructure lowers managed-service cost vs building dedicated pods',
          'SOC 2 Type II + ISO 27001 already audited and ready for NIS2 due diligence',
          'Agile mid-market governance offering faster executive escalation than Tier-1 GSIs',
        ],
        feasibilityScore: 69,
        subScores: [
          { label: 'Technical Fit', score: 74 },
          { label: 'Financial Capacity', score: 72 },
          { label: 'Legal Viability', score: 60 },
          { label: 'Competitive Edge', score: 70 },
        ],
        decision: 'conditional_go',
        recommendationSummary:
          'CONDITIONAL GO. Proceed only if a fixed-cap teaming agreement with a certified SAP S/4HANA partner is signed by Nov 28 AND the $10M Cyber E&O endorsement cost fits within a ≥ 20% net margin.',
        immediateActions: [
          'Open teaming discussions with 2 pre-vetted SAP S/4HANA Benelux partners within 48 hours',
          'Request broker quote for $10M Cyber & Tech E&O coverage rider',
          'Submit Q&A request for legacy ERP custom object inventory to bound fixed-price migration risk',
        ],
      },
    },
    localized: {
      fr: {
        title: 'Migration ERP Cloud & Transformation Cybersécurité Zero-Trust',
        sector: 'Logistique Portuaire & Cloud IT',
        estimatedValue: '1 850 000 $ USD',
        deadline: '2026-12-29 16:00 UTC',
        executiveSummary:
          'Appel d’offres international visant à migrer les environnements ERP critiques de 4 terminaux portuaires vers un cloud multi-zones avec IAM Zero-Trust et SOC 24/7. Forte cohérence sur le volet cybersécurité, mais nécessite impérativement une co-traitance certifiée SAP S/4HANA et une renégociation du plafond d’assurance cyber.',
        profileAlignmentNote:
          'Adéquation modérée à bonne (69 %) : budget (1,85 M$) dans nos standards et ISO 27001 / SOC 2 Type II détenus, mais l’accréditation Partenaire SAP S/4HANA manque en interne.',
        report: {
          commercial: {
            marketObject:
              'Migration cloud de bout en bout des modules ERP financiers/logistiques, segmentation Zero-Trust et services managés SOC/SIEM sur 36 mois.',
            clientName: 'NorthSea Port Logistics Authority (Corridor Rotterdam / Anvers)',
            clientType: 'Autorité portuaire binationale',
            contractType: 'Forfait de transition + Services Managés SLA 36 mois',
            scopeSummary:
              'Audit, Cloud Landing Zone, migration ERP pour 1 200 utilisateurs, déploiement Zero-Trust et SOC 24/7 conforme NIS2.',
            geographicScope: 'Pays-Bas & Belgique (hébergement UE obligatoire)',
            attributionCriteria: [
              {
                criterion: 'Architecture technique & conformité Zero-Trust',
                weightPercent: 40,
                notes: 'Résilience NIS2, bascule sans coupure, Infrastructure-as-Code.',
              },
              {
                criterion: 'Proposition financière & TCO (3 ans)',
                weightPercent: 30,
                notes: 'Forfait migration + redevance mensuelle services managés.',
              },
              {
                criterion: 'Références portuaires & profils experts',
                weightPercent: 20,
                notes: 'CV nominatifs SAP/Cloud et références infrastructures critiques.',
              },
              {
                criterion: 'Planning de transition & gestion des risques',
                weightPercent: 10,
                notes: 'Validation en double run et plan de retour arrière.',
              },
            ],
          },
          financial: {
            estimatedBudget: '1 850 000 $ USD (env. 1,71 M€ EUR)',
            currency: 'USD',
            paymentTerms:
              '45 jours nets ; 20 % au Blueprint, 40 % au Go-Live, 40 % lissés sur 36 mensualités de services managés.',
            guaranteesRequired: [
              'Garantie de bonne exécution de 10 % jusqu’à Go-Live + 90 jours',
              'Lettre de crédit irrévocable de 185 000 $ ou garantie maison-mère',
            ],
            delayPenalties:
              '0,5 % du forfait migration par semaine de retard (plafonné à 10 %) ; pénalités SLA jusqu’à 15 % de la facture mensuelle si MTTD > 15 min.',
            profitabilityAssessment:
              'Marge cible 21–24 % sous réserve de verrouiller les tarifs du partenaire SAP au forfait et de couvrir le risque de change USD/EUR.',
            financialRisks: [
              'Risque de dépassement au forfait si le code spécifique ABAP dépasse 180 objets.',
              'Exposition au taux de change USD/EUR sur 36 mois.',
            ],
          },
          technical: {
            keyRequirements: [
              'Fenêtre de bascule ERP ≤ 6 heures en week-end',
              'Landing Zone Cloud UE multi-AZ (Terraform IaC) journalisée NIS2',
              'Micro-segmentation Zero-Trust + MFA résistant au phishing (FIDO2)',
              'SOC 24/7 avec MTTD ≤ 15 min et MTTR ≤ 60 min',
            ],
            requiredCertifications: [
              { name: 'ISO 27001', required: true, companyHasIt: true },
              { name: 'SOC 2 Type II', required: true, companyHasIt: true },
              { name: 'Partenaire certifié SAP S/4HANA', required: true, companyHasIt: false },
              { name: 'ISO 22301 (Continuité d’activité)', required: false, companyHasIt: false },
            ],
            humanResources: [
              '1 Architecte Cloud & Zero-Trust (CISSP / CCSP)',
              '2 Consultants Seniors SAP Basis / Migration (≥ 5 ans)',
              'Analystes SOC 24/7 habilités UE',
            ],
            equipmentAndInfrastructure: [
              'Connecteurs SIEM/SOAR dédiés et coffre de sauvegarde immuable',
              'Pipeline CI/CD avec scan de sécurité automatisé (SAST/DAST)',
            ],
            deliveryConstraints: [
              'Aucune interruption des API douanières portuaires (fonctionnement 24/7)',
              'Données hébergées exclusivement en régions Cloud UE-Ouest/Central',
            ],
          },
          legal: {
            criticalClauses: [
              'Indemnisation non plafonnée en cas de violation de propriété intellectuelle ou faute lourde sur données',
              'Droit d’audit du régulateur maritime national avec préavis de 48h',
            ],
            legalObligations: [
              'Directive européenne NIS2 (Entité Essentielle) — support de notification sous 24h',
              'Conformité droit du travail néerlandais/belge lors des interventions sur site',
            ],
            insuranceRequirements: [
              'Assurance Cyber & RC Tech ≥ 10 000 000 $',
              'RC Exploitation ≥ 5 000 000 $',
            ],
            subcontractingRules:
              'Co-traitance ou sous-traitance autorisée avec responsabilité solidaire intégrale du mandataire.',
            terminationConditions:
              'Résiliation pour convenance possible après le 12e mois (préavis 90 jours) avec remboursement des coûts de setup non amortis.',
            vigilancePoints: [
              'Le plafond d’assurance Cyber exigé (10 M$) dépasse notre police actuelle — chiffrer l’avenant courtier immédiatement.',
              'Demander l’inventaire exact des interfaces et objets ABAP en phase Q&R.',
            ],
          },
          timeline: {
            submissionDeadline: '29 Décembre 2026 à 16h00 UTC',
            mandatorySiteVisit: 'Session technique virtuelle facultative — 2 Décembre 2026',
            qaDeadline: '11 Décembre 2026',
            executionDuration: '6 mois de transition + 36 mois d’exploitation',
            retroplanning: [
              {
                phase: 'Signature accord de groupement Partenaire SAP Gold',
                dateOrWindow: '28 Nov 2026',
                owner: 'Direction Alliances',
                statusNote: 'Point bloquant — sécuriser les CV nominatifs et certificats SAP.',
              },
              {
                phase: 'Briefing architecture & envoi Q&R périmètre ABAP',
                dateOrWindow: '2–8 Déc 2026',
                owner: 'Lead Practice Cloud',
                statusNote: 'Obtenir la volumétrie exacte des flux spécifiques.',
              },
              {
                phase: 'Devis extension RC Cyber 10 M$ & couverture change',
                dateOrWindow: '12 Déc 2026',
                owner: 'Finance & Juridique',
                statusNote: 'Intégrer le surcoût au TCO commercial.',
              },
              {
                phase: 'Comité Go/No-Go final & dépôt offre',
                dateOrWindow: '23–29 Déc 2026',
                owner: 'Bid Director',
                statusNote: 'Soumission 48h avant la clôture UTC.',
              },
            ],
          },
          strategy: {
            competitionIntensity: 'high',
            competitionSummary:
              'Forte concurrence des ESN européennes généralistes (Capgemini, Sopra Steria, Eviden) et acteurs cyber du Benelux.',
            probableCompetitors: [
              'Capgemini Benelux (très fort sur SAP, mais TJM élevés)',
              'Ordina / Sopra Steria (bien implanté sur les ports du Benelux)',
              'Accenture Security (positionnement premium Zero-Trust)',
            ],
            competitiveAdvantages: [
              'SOC 24/7 existant à Lyon réduisant fortement le coût marginal des services managés',
              'Double certification SOC 2 Type II + ISO 27001 immédiatement opposable pour NIS2',
              'Gouvernance agile d’ETI offrant une réactivité supérieure aux grands intégrateurs',
            ],
            feasibilityScore: 69,
            subScores: [
              { label: 'Adéquation Technique', score: 74 },
              { label: 'Capacité Financière', score: 72 },
              { label: 'Viabilité Juridique', score: 60 },
              { label: 'Positionnement Concurrentiel', score: 70 },
            ],
            decision: 'conditional_go',
            recommendationSummary:
              'GO CONDITIONNEL. Poursuivre uniquement si un partenariat SAP S/4HANA est verrouillé d’ici le 28 novembre ET si l’extension d’assurance Cyber 10 M$ préserve une marge nette ≥ 20 %.',
            immediateActions: [
              'Contacter 2 partenaires SAP S/4HANA pré-qualifiés au Benelux sous 48h',
              'Demander une cotation d’avenant RC Cyber 10 M$ au courtier',
              'Poser une question écrite sur le nombre exact d’objets spécifiques ERP à migrer',
            ],
          },
        },
      },
    },
  },
  {
    id: 'demo-solar-epc',
    reference: 'EPC-SOL-2026-109',
    title: 'Construction clé en main (EPC) d’une micro-centrale solaire hybride 12 MWc + BESS 8 MWh',
    client: 'Office National de l’Électricité & Eau',
    sector: 'Énergie Renouvelable & Génie Civil',
    estimatedValue: '9 600 000 € HT',
    deadline: '2026-12-10 10:00 GMT',
    createdAt: '2026-11-11T11:20:00Z',
    sourceFileName: 'Cahier_Charges_EPC_12MWc_BESS.pdf',
    sourceLanguage: 'fr',
    aiProvider: 'gemini',
    overallRisk: 'high',
    feasibilityScore: 41,
    decision: 'no_go',
    executiveSummary:
      'Contrat EPC clé en main de 9,6 M€ comprenant génie civil, fourniture PV 12 MWc, stockage batterie 8 MWh et raccordement HTB. Le marché excède largement la capacité de cautionnement bancaire de l’entreprise (2,5 M€) et impose des qualifications génie civil haute tension hors cœur de métier.',
    profileAlignmentNote:
      'Faible adéquation (41 %) : montant (9,6 M€) > 2x la tranche cible, caution exigée incompatible avec le plafond bancaire et absence de référence EPC haute tension > 5 MWc.',
    report: {
      commercial: {
        marketObject:
          'Ingénierie, approvisionnement, génie civil, construction et mise en service clé en main d’une centrale photovoltaïque de 12 MWc couplée à un système de stockage BESS de 8 MWh.',
        clientName: 'Office National de l’Électricité & Eau',
        clientType: 'Opérateur public national',
        contractType: 'Marché EPC Clé en main (FIDIC Silver Book)',
        scopeSummary:
          'Études géotechniques, terrassement sur 18 hectares, fourniture panneaux/onduleurs/BESS LFP, poste élévateur 33/60 kV, tests de performance et 24 mois d’O&M.',
        geographicScope: 'Zone industrielle Sud — Hors EEE',
        attributionCriteria: [
          {
            criterion: 'Prix global forfaitaire clé en main',
            weightPercent: 55,
            notes: 'Offre financière prépondérante ; élimination des offres > +10 % du budget.',
          },
          {
            criterion: 'Références EPC similaires (> 10 MWc) & capacité financière',
            weightPercent: 30,
            notes: 'Exigence éliminatoire : 2 centrales ≥ 10 MWc raccordées en HTB.',
          },
          {
            criterion: 'Rendement garanti (PR ≥ 82 %) & disponibilité BESS',
            weightPercent: 15,
            notes: 'Garantie de performance assortie de pénalités lourdes.',
          },
        ],
      },
      financial: {
        estimatedBudget: '9 600 000 € HT',
        currency: 'EUR',
        paymentTerms:
          'Paiement par lettre de crédit documentaire à 90 jours après réception provisoire des lots majeurs ; financement de BFR lourd sur 14 mois.',
        guaranteesRequired: [
          'Caution de soumission : 200 000 € (valide 180 jours)',
          'Caution de bonne exécution : 10 % soit 960 000 €',
          'Caution de garantie de performance : 15 % soit 1 440 000 € pendant 24 mois',
        ],
        delayPenalties:
          '0,15 % du montant total (14 400 €/jour) par jour de retard, jusqu’à 15 % du contrat + pénalités de sous-performance kWh.',
        profitabilityAssessment:
          'Risque élevé de marge négative : cumul de cautions de 2,4 M€ immobilisant presque tout le plafond bancaire et forte exposition aux délais douaniers.',
        financialRisks: [
          'Immobilisation de 2,4 M€ d’encours bancaires (96 % du plafond annuel de Nexora).',
          'Contrat FIDIC Silver Book transférant intégralement les aléas géotechniques et douaniers au constructeur.',
        ],
      },
      technical: {
        keyRequirements: [
          'Conception poste élévateur Haute Tension 33/60 kV et raccordement réseau',
          'Stockage BESS LFP 8 MWh conforme UL 9540A et gestion EMS temps réel',
          '2 références obligatoires de centrales solaires EPC ≥ 10 MWc en exploitation',
        ],
        requiredCertifications: [
          { name: 'ISO 9001:2015', required: true, companyHasIt: true },
          { name: 'ISO 14001', required: true, companyHasIt: true },
          { name: 'Qualification Haute Tension HTB / Poste Source', required: true, companyHasIt: false },
          { name: 'ISO 45001 (Santé & Sécurité Chantier)', required: true, companyHasIt: false },
        ],
        humanResources: [
          'Directeur de chantier EPC international ≥ 12 ans d’expérience génie civil/HTB',
          'Équipe locale permanente de 35 monteurs et électriciens HTB',
        ],
        equipmentAndInfrastructure: [
          'Engins de terrassement, batteuses de pieux et grues lourdes sur site',
          'Chaîne logistique maritime pour conteneurs BESS classés matières dangereuses (Classe 9)',
        ],
        deliveryConstraints: [
          'Délai de mise en service ferme sous 11 mois hors saison des pluies',
          'Contenu local obligatoire de 25 % sur les travaux de génie civil',
        ],
      },
      legal: {
        criticalClauses: [
          'Application du FIDIC Silver Book (Turnkey) : responsabilité quasi-totale du constructeur même sur données d’entrée client',
          'Arbitrage international CCI à Genève coûteux et délais de règlement de 90 jours',
        ],
        legalObligations: [
          'Création d’un établissement stable fiscal local obligatoire pour la durée du chantier',
          'Agrément local pour travaux électriques Haute Tension',
        ],
        insuranceRequirements: [
          'Tous Risques Chantier (TRC) à 100 % de la valeur (9,6 M€)',
          'Décennale & RC Maître d’œuvre ≥ 10 000 000 €',
        ],
        subcontractingRules:
          'Sous-traitance du génie civil autorisée mais mandataire seul responsable des retards douaniers et de raccordement.',
        terminationConditions:
          'Saisie immédiate des cautions de 2,4 M€ en cas de dépassement du plafond de pénalités de 15 %.',
        vigilancePoints: [
          'Critère éliminatoire : absence des 2 références EPC ≥ 10 MWc.',
          'Exposition financière et juridique incompatible avec la taille de structure actuelle.',
        ],
      },
      timeline: {
        submissionDeadline: '10 Décembre 2026 à 10h00 GMT',
        mandatorySiteVisit: 'Obligatoire — 24 Novembre 2026 (site isolé à 380 km de la capitale)',
        qaDeadline: '30 Novembre 2026',
        executionDuration: '11 mois construction + 24 mois O&M',
        retroplanning: [
          {
            phase: 'Décision No-Go immédiate recommandée',
            dateOrWindow: '20 Nov 2026',
            owner: 'Comité Exécutif',
            statusNote: 'Éviter d’engager 25 k€ de frais d’études et déplacement visite.',
          },
          {
            phase: 'Alternative : proposer uniquement le lot EMS/SCADA en sous-traitance',
            dateOrWindow: '25 Nov 2026',
            owner: 'Business Development',
            statusNote: 'Approcher les Majors EPC soumissionnaires pour fournir la brique logicielle SCADA.',
          },
        ],
      },
      strategy: {
        competitionIntensity: 'high',
        competitionSummary:
          'Appel d’offres dominé par des conglomérats EPC internationaux (chinois, espagnols, turcs) disposant d’achats directs usine et d’une capacité de bilan > 200 M€.',
        probableCompetitors: [
          'PowerChina / Sinohydro (prix équipement imbattables)',
          'Sterling & Wilson / Elecnor (références EPC > 50 MWc)',
          'Voltalia / Akuo (opérateurs intégrés)',
        ],
        competitiveAdvantages: [
          'Aucun avantage décisif en tant que mandataire EPC (le prix pèse 55 % et la taille critique manque)',
          'Pertinence uniquement sur la sous-traitance logicielle SCADA / EMS / Cybersécurité OT',
        ],
        feasibilityScore: 41,
        subScores: [
          { label: 'Adéquation Technique', score: 38 },
          { label: 'Capacité Financière', score: 30 },
          { label: 'Viabilité Juridique', score: 45 },
          { label: 'Positionnement Concurrentiel', score: 50 },
        ],
        decision: 'no_go',
        recommendationSummary:
          'NO-GO ferme en tant que mandataire. Risque financier disproportionné (cautions de 2,4 M€ + FIDIC Silver Book) et critères éliminatoires manquants (2 centrales ≥ 10 MWc). Se repositionner éventuellement comme sous-traitant SCADA/EMS auprès d’un grand constructeur retenu.',
        immediateActions: [
          'Clôturer la réponse directe en No-Go pour préserver les ressources Bid Management',
          'Contacter 2 majors EPC (Elecnor, Voltalia) pour leur proposer la brique EMS/SCADA en sous-traitance pure sans prise de risque chantier',
        ],
      },
    },
    localized: {
      en: {
        title: 'Turnkey EPC Construction of a 12 MWp Hybrid Solar Plant + 8 MWh BESS',
        sector: 'Renewable Energy & Civil EPC',
        estimatedValue: '€9,600,000 excl. VAT',
        deadline: '2026-12-10 10:00 GMT',
        executiveSummary:
          '€9.6M turnkey EPC contract covering civil works, 12 MWp PV supply, 8 MWh battery storage, and HV grid interconnection. Contract bonding (€2.4M) exhausts nearly 100% of company guarantee capacity and demands heavy civil/HV credentials outside core scope.',
        profileAlignmentNote:
          'Low Fit (41%): Deal size (€9.6M) is >2x target range, bank guarantees exceed comfortable limits, and mandatory 10 MWp+ EPC references are missing.',
        report: {
          commercial: {
            marketObject:
              'Engineering, procurement, civil works, construction, and commissioning of a 12 MWp solar PV plant with 8 MWh LFP BESS.',
            clientName: 'National Electricity & Water Authority',
            clientType: 'National State Utility',
            contractType: 'Turnkey EPC Contract (FIDIC Silver Book)',
            scopeSummary:
              'Geotechnical studies, 18-hectare grading, PV/inverter/BESS supply, 33/60 kV substation, performance testing, and 24-month O&M.',
            geographicScope: 'Southern Industrial Zone — Non-EEA Jurisdiction',
            attributionCriteria: [
              {
                criterion: 'Lump-Sum Turnkey Price',
                weightPercent: 55,
                notes: 'Price-dominant award; automatic disqualification above +10% budget.',
              },
              {
                criterion: 'Prior >10 MWp EPC References & Balance Sheet',
                weightPercent: 30,
                notes: 'Mandatory pass/fail: 2 grid-connected plants ≥ 10 MWp.',
              },
              {
                criterion: 'Guaranteed Performance Ratio (PR ≥ 82%)',
                weightPercent: 15,
                notes: 'Backed by heavy liquidated damages.',
              },
            ],
          },
          financial: {
            estimatedBudget: '€9,600,000 excl. VAT',
            currency: 'EUR',
            paymentTerms:
              '90-day irrevocable documentary L/C after provisional milestone acceptance; heavy 14-month working capital drag.',
            guaranteesRequired: [
              'Bid Bond: €200,000 (180-day validity)',
              'Performance Bond: 10% (€960,000)',
              'Performance Ratio Guarantee Bond: 15% (€1,440,000) for 24 months',
            ],
            delayPenalties:
              '0.15% per day (€14,400/day) capped at 15% + kWh underperformance LDs.',
            profitabilityAssessment:
              'High risk of negative margin: €2.4M cumulative bonding ties up credit lines while customs/soil delays sit entirely on contractor.',
            financialRisks: [
              '€2.4M guarantee lockup consumes 96% of Nexora annual credit capacity.',
              'FIDIC Silver Book shifts geotechnical and port clearance risks onto EPC.',
            ],
          },
          technical: {
            keyRequirements: [
              '33/60 kV HV step-up substation engineering and grid code compliance',
              '8 MWh LFP BESS compliant with UL 9540A + real-time EMS',
              '2 mandatory references of ≥ 10 MWp EPC plants in operation',
            ],
            requiredCertifications: [
              { name: 'ISO 9001:2015', required: true, companyHasIt: true },
              { name: 'ISO 14001', required: true, companyHasIt: true },
              { name: 'HV Grid Substation Accreditation', required: true, companyHasIt: false },
              { name: 'ISO 45001 (Occupational H&S)', required: true, companyHasIt: false },
            ],
            humanResources: [
              'International EPC Site Director (≥ 12 yrs HV/civil track record)',
              '35 local permanent HV electricians and civil crew',
            ],
            equipmentAndInfrastructure: [
              'Heavy earthmoving, pile-driving, and crane fleet on site',
              'Class-9 hazardous maritime freight logistics for BESS containers',
            ],
            deliveryConstraints: [
              'Strict 11-month COD window prior to rainy season',
              '25% mandatory local content on civil works',
            ],
          },
          legal: {
            criticalClauses: [
              'FIDIC Silver Book Turnkey liability: contractor bears near-total site & design risk',
              'ICC Geneva arbitration + 90-day payment cycles',
            ],
            legalObligations: [
              'Mandatory local permanent tax establishment for project duration',
              'Local high-voltage electrical contractor license',
            ],
            insuranceRequirements: [
              'Contractor All-Risk (CAR) at 100% contract value (€9.6M)',
              'Decennial & Professional Liability ≥ €10,000,000',
            ],
            subcontractingRules:
              'Civil subcontracting allowed, but prime remains fully liable for customs & grid delays.',
            terminationConditions:
              'Immediate bond call (€2.4M) if 15% delay LD cap is breached.',
            vigilancePoints: [
              'Disqualifying gap: missing 2 EPC references ≥ 10 MWp.',
              'Contractual and balance-sheet exposure misaligned with company scale.',
            ],
          },
          timeline: {
            submissionDeadline: 'December 10, 2026 at 10:00 GMT',
            mandatorySiteVisit: 'Mandatory — November 24, 2026 (remote site 380 km from capital)',
            qaDeadline: 'November 30, 2026',
            executionDuration: '11 months construction + 24 months O&M',
            retroplanning: [
              {
                phase: 'Immediate No-Go Executive Decision',
                dateOrWindow: 'Nov 20, 2026',
                owner: 'Executive Committee',
                statusNote: 'Avoid spending ~€25k on site travel and engineering studies.',
              },
              {
                phase: 'Pivot: Offer SCADA/EMS software scope as Tier-2 subcontractor',
                dateOrWindow: 'Nov 25, 2026',
                owner: 'Business Development',
                statusNote: 'Approach prime EPC bidders for low-risk OT/SCADA package.',
              },
            ],
          },
          strategy: {
            competitionIntensity: 'high',
            competitionSummary:
              'Dominated by tier-1 international EPC conglomerates with direct Tier-1 module procurement and >€200M balance sheets.',
            probableCompetitors: [
              'PowerChina / Sinohydro (unbeatable equipment pricing)',
              'Elecnor / Sterling & Wilson (deep >50 MWp EPC track record)',
              'Voltalia / Akuo (vertically integrated IPP/EPC)',
            ],
            competitiveAdvantages: [
              'No viable edge as prime EPC (price is 55% of score and scale is lacking)',
              'Strong credibility strictly as a software/SCADA/OT-security sub-supplier',
            ],
            feasibilityScore: 41,
            subScores: [
              { label: 'Technical Fit', score: 38 },
              { label: 'Financial Capacity', score: 30 },
              { label: 'Legal Viability', score: 45 },
              { label: 'Competitive Edge', score: 50 },
            ],
            decision: 'no_go',
            recommendationSummary:
              'Firm NO-GO as prime contractor. Disproportionate balance-sheet exposure (€2.4M bonds + FIDIC Silver Book) and missing pass/fail 10 MWp EPC references. Pivot to pitching the SCADA/EMS software module as a sub-supplier to shortlisted EPC majors.',
            immediateActions: [
              'Formally close direct prime bid as No-Go to protect bid team bandwidth',
              'Reach out to 2 EPC majors (Elecnor, Voltalia) to offer SCADA/EMS subsystem',
            ],
          },
        },
      },
    },
  },
];

export interface SampleTenderInput {
  id: string;
  label: Record<Language, string>;
  meta: Record<Language, string>;
  text: string;
}

export const SAMPLE_TENDERS: SampleTenderInput[] = [
  {
    id: 'sample-hospital-cyber',
    label: {
      fr: 'CHU Européen — SOC 24/7 & Audit Cybersécurité NIS2',
      en: 'University Hospital — 24/7 SOC & NIS2 Cybersecurity Audit',
    },
    meta: {
      fr: '1,35 M€ · Santé · Secteur Public',
      en: '€1.35M · Healthcare · Public Sector',
    },
    text: `AVIS D'APPEL PUBLIC À LA CONCURRENCE — RÉF. CHU-CYB-2026-312
Client : Groupement Hospitalier Territorial (GHT) Île-de-France Sud (12 établissements).
Objet : Externalisation de la détection et réponse aux incidents de sécurité (MDR / SOC 24/7), mise en conformité Directive NIS2 et audits d'intrusion annuels.
Budget estimé : 1 350 000 € HT sur 36 mois (marché à prix mixte : forfait déploiement + redevance mensuelle par poste/serveur).
Critères d'attribution :
- Valeur technique, architecture SIEM/SOAR et délais de remédiation (50 %)
- Prix global sur scénario 4 500 endpoints / 320 serveurs (30 %)
- Références en environnement hospitalier / HDS (12 %)
- Démarche RSE & souveraineté des données (8 %)
Exigences techniques & certifications :
- Certifications exigées : ISO 27001 obligatoire ; qualification PASSI ou hébergement HDS (Hébergeur de Données de Santé) pour les logs ; ISO 9001 appréciée.
- Temps de détection (MTTD) < 15 minutes et confinement automatique sur EDR 24/7/365.
- Équipe dédiée francophone avec astreinte critique < 30 min.
Conditions financières & juridiques :
- Paiement à 30 jours par mandat administratif. Retenue de garantie 5 %.
- Pénalités SLA : 500 € par tranche de 15 min de dépassement sur incident critique P1.
- RC Cyber exigée ≥ 5 000 000 € par sinistre. Hébergement strictement en France / EEE. Sous-traitance limitée à 30 % avec DC4.
Calendrier :
- Date limite des questions : 08/12/2026 à 17h00.
- Visite technique optionnelle : 02/12/2026.
- Date limite de dépôt des offres : 22/12/2026 à 12h00 CET. Durée : 36 mois reconductible 1 fois 12 mois.`,
  },
  {
    id: 'sample-rail-iot',
    label: {
      fr: 'Infrastructures Ferroviaires — Capteurs Prédictifs & Edge AI',
      en: 'Rail Infrastructure — Predictive Maintenance IoT & Edge AI',
    },
    meta: {
      fr: '3,2 M€ · Transport · Industrie',
      en: '€3.2M · Transport · Industrial',
    },
    text: `REQUEST FOR PROPOSAL — REF. EURO-RAIL-2026-774
Contracting Authority: Alpine Freight & Rail Corridor Consortium (France / Switzerland / Italy).
Scope: Design, supply, and 5-year maintenance of 3,800 vibration & thermal IoT sensors on railway switches, ruggedized trackside edge gateways, and predictive analytics dashboard integrated via REST API.
Estimated Value: €3,200,000 excl. VAT (Fixed supply + 5-year SaaS & field spares).
Award Criteria:
1. Technical Reliability & Predictive False-Positive Rate (45%)
2. Total Lifecycle Cost over 60 months (35%)
3. Rail Safety Compliance & Field Deployment Plan (20%)
Technical & Certification Requirements:
- EN 50155 / EN 50121-4 railway electromagnetic compliance mandatory for trackside hardware.
- ISO 9001:2015 and ISO 27001 mandatory.
- Battery autonomy ≥ 7 years at -25°C to +65°C; IP68 enclosure.
Financial & Legal Terms:
- 10% Performance Bank Guarantee (€320,000) valid for 24 months post-commissioning.
- Payment terms: 30% on delivery, 50% on site acceptance test (SAT), 20% post-90-day reliability run.
- Delay liquidated damages: 0.25% per week capped at 10%.
- Liability cap: 100% of contract value; Professional & Product Liability Insurance ≥ €8,000,000.
Schedule:
- Mandatory trackside briefing (Zurich & Chambéry): December 3, 2026.
- Q&A cutoff: December 10, 2026.
- Bid submission deadline: January 14, 2027 at 15:00 CET. Rollout duration: 14 months.`,
  },
];
