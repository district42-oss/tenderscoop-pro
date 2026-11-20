export type Language = 'fr' | 'en';
export type Currency = 'EUR' | 'USD';
export type RiskLevel = 'low' | 'moderate' | 'high';
export type GoNoGoDecision = 'go' | 'conditional_go' | 'no_go';
export type AIProviderId = 'gemini' | 'mistral';
export type PlanId = 'free_trial' | 'pro' | 'enterprise';
export type BillingCadence = 'monthly' | 'annual';

export const PLAN_LIMITS: Record<PlanId, number | null> = {
  free_trial: 2,
  pro: 30,
  enterprise: null, // Unlimited
};

export interface AttributionCriterion {
  criterion: string;
  weightPercent: number;
  notes: string;
}

export interface CommercialAxis {
  marketObject: string;
  clientName: string;
  clientType: string;
  contractType: string;
  scopeSummary: string;
  geographicScope: string;
  attributionCriteria: AttributionCriterion[];
}

export interface FinancialAxis {
  estimatedBudget: string;
  currency: string;
  paymentTerms: string;
  guaranteesRequired: string[];
  delayPenalties: string;
  profitabilityAssessment: string;
  financialRisks: string[];
}

export interface CertificationMatch {
  name: string;
  required: boolean;
  companyHasIt: boolean;
}

export interface TechnicalAxis {
  keyRequirements: string[];
  requiredCertifications: CertificationMatch[];
  humanResources: string[];
  equipmentAndInfrastructure: string[];
  deliveryConstraints: string[];
}

export interface LegalAxis {
  criticalClauses: string[];
  legalObligations: string[];
  insuranceRequirements: string[];
  subcontractingRules: string;
  terminationConditions: string;
  vigilancePoints: string[];
}

export interface ScheduleMilestone {
  phase: string;
  dateOrWindow: string;
  owner: string;
  statusNote: string;
}

export interface TimelineAxis {
  submissionDeadline: string;
  mandatorySiteVisit: string;
  qaDeadline: string;
  executionDuration: string;
  retroplanning: ScheduleMilestone[];
}

export interface SubScore {
  label: string;
  score: number;
}

export interface StrategyAxis {
  competitionIntensity: 'low' | 'moderate' | 'high';
  competitionSummary: string;
  probableCompetitors: string[];
  competitiveAdvantages: string[];
  feasibilityScore: number;
  subScores: SubScore[];
  decision: GoNoGoDecision;
  recommendationSummary: string;
  immediateActions: string[];
}

export interface SixAxisReport {
  commercial: CommercialAxis;
  financial: FinancialAxis;
  technical: TechnicalAxis;
  legal: LegalAxis;
  timeline: TimelineAxis;
  strategy: StrategyAxis;
}

export interface TenderAnalysis {
  id: string;
  reference: string;
  title: string;
  client: string;
  sector: string;
  estimatedValue: string;
  deadline: string;
  createdAt: string;
  sourceFileName?: string;
  sourceLanguage: Language;
  aiProvider: AIProviderId;
  overallRisk: RiskLevel;
  feasibilityScore: number;
  decision: GoNoGoDecision;
  executiveSummary: string;
  profileAlignmentNote: string;
  report: SixAxisReport;
  localized?: Partial<Record<Language, {
    title: string;
    sector: string;
    estimatedValue: string;
    deadline: string;
    executiveSummary: string;
    profileAlignmentNote: string;
    report: SixAxisReport;
  }>>;
}

export interface CompanyProfile {
  companyName: string;
  country: string;
  registrationId: string;
  annualRevenue: string;
  maxGuaranteeCapacity: string;
  headcount: number;
  coreDomains: string[];
  certifications: string[];
  preferredContractRange: string;
  geographicCoverage: string;
  competitiveDifferentiators: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: PlanId;
  avatarUrl?: string;
  analysesUsedThisMonth: number;
  companyProfile: CompanyProfile;
}

export interface ProformaRequest {
  id: string;
  reference: string;
  userId: string;
  companyName: string;
  email: string;
  phone: string;
  plan: Exclude<PlanId, 'free_trial'>;
  cadence: BillingCadence;
  currency: Currency;
  notes?: string;
  createdAt: string;
}
