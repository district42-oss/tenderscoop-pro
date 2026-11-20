import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'node:crypto';
import type { AIProviderId, CompanyProfile, Language, TenderAnalysis } from '../src/types/tender.ts';

export interface AnalyzeTenderInput {
  text?: string;
  fileName?: string;
  fileMimeType?: string;
  fileBase64?: string;
  language: Language;
  companyProfile: CompanyProfile;
}

export interface TenderAIProvider {
  id: AIProviderId;
  analyze(input: AnalyzeTenderInput): Promise<TenderAnalysis>;
}

function buildSystemPrompt(companyProfile: CompanyProfile, language: Language): string {
  const targetLang = language === 'fr' ? 'French (Français)' : 'English';
  return `You are a senior international Bid Director, Procurement Lawyer, and Bid Financial Analyst.
Your mission is to perform a rigorous, structured 6-axis analysis of the provided tender / RFP / DCE document.

CRITICAL RULES:
1. Write ALL natural-language fields exclusively in ${targetLang}.
2. Calibrate the entire evaluation, certification gaps, financial capacity fit, competitive advantages, and Go/No-Go feasibility score (/100) specifically against the bidding company's profile below:
   - Company Name: ${companyProfile.companyName}
   - Headquarters Country: ${companyProfile.country}
   - Annual Revenue: ${companyProfile.annualRevenue}
   - Max Bank Guarantee Capacity: ${companyProfile.maxGuaranteeCapacity}
   - Headcount: ${companyProfile.headcount}
   - Core Domains: ${companyProfile.coreDomains.join(', ')}
   - Active Certifications: ${companyProfile.certifications.join(', ')}
   - Target Contract Range: ${companyProfile.preferredContractRange}
   - Geographic Coverage: ${companyProfile.geographicCoverage}
   - Competitive Differentiators: ${companyProfile.competitiveDifferentiators}
3. For requiredCertifications.companyHasIt, accurately compare each tender certification requirement against the company's Active Certifications list above.
4. For attributionCriteria, ensure weightPercent values are realistic numbers extracted from the document (summing to 100 when stated).
5. Be candid and analytical: if guarantees exceed company capacity or mandatory credentials are missing, reflect it honestly in risks, overallRisk ('low' | 'moderate' | 'high'), decision ('go' | 'conditional_go' | 'no_go'), and feasibilityScore (0-100).
6. Never invent fake document references if one is explicitly stated; if absent, synthesize a clean reference code.`;
}

const REPORT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reference: { type: Type.STRING },
    title: { type: Type.STRING },
    client: { type: Type.STRING },
    sector: { type: Type.STRING },
    estimatedValue: { type: Type.STRING },
    deadline: { type: Type.STRING },
    overallRisk: { type: Type.STRING, enum: ['low', 'moderate', 'high'] },
    feasibilityScore: { type: Type.INTEGER },
    decision: { type: Type.STRING, enum: ['go', 'conditional_go', 'no_go'] },
    executiveSummary: { type: Type.STRING },
    profileAlignmentNote: { type: Type.STRING },
    report: {
      type: Type.OBJECT,
      properties: {
        commercial: {
          type: Type.OBJECT,
          properties: {
            marketObject: { type: Type.STRING },
            clientName: { type: Type.STRING },
            clientType: { type: Type.STRING },
            contractType: { type: Type.STRING },
            scopeSummary: { type: Type.STRING },
            geographicScope: { type: Type.STRING },
            attributionCriteria: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  criterion: { type: Type.STRING },
                  weightPercent: { type: Type.NUMBER },
                  notes: { type: Type.STRING },
                },
                required: ['criterion', 'weightPercent', 'notes'],
              },
            },
          },
          required: [
            'marketObject',
            'clientName',
            'clientType',
            'contractType',
            'scopeSummary',
            'geographicScope',
            'attributionCriteria',
          ],
        },
        financial: {
          type: Type.OBJECT,
          properties: {
            estimatedBudget: { type: Type.STRING },
            currency: { type: Type.STRING },
            paymentTerms: { type: Type.STRING },
            guaranteesRequired: { type: Type.ARRAY, items: { type: Type.STRING } },
            delayPenalties: { type: Type.STRING },
            profitabilityAssessment: { type: Type.STRING },
            financialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'estimatedBudget',
            'currency',
            'paymentTerms',
            'guaranteesRequired',
            'delayPenalties',
            'profitabilityAssessment',
            'financialRisks',
          ],
        },
        technical: {
          type: Type.OBJECT,
          properties: {
            keyRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            requiredCertifications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  required: { type: Type.BOOLEAN },
                  companyHasIt: { type: Type.BOOLEAN },
                },
                required: ['name', 'required', 'companyHasIt'],
              },
            },
            humanResources: { type: Type.ARRAY, items: { type: Type.STRING } },
            equipmentAndInfrastructure: { type: Type.ARRAY, items: { type: Type.STRING } },
            deliveryConstraints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'keyRequirements',
            'requiredCertifications',
            'humanResources',
            'equipmentAndInfrastructure',
            'deliveryConstraints',
          ],
        },
        legal: {
          type: Type.OBJECT,
          properties: {
            criticalClauses: { type: Type.ARRAY, items: { type: Type.STRING } },
            legalObligations: { type: Type.ARRAY, items: { type: Type.STRING } },
            insuranceRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            subcontractingRules: { type: Type.STRING },
            terminationConditions: { type: Type.STRING },
            vigilancePoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'criticalClauses',
            'legalObligations',
            'insuranceRequirements',
            'subcontractingRules',
            'terminationConditions',
            'vigilancePoints',
          ],
        },
        timeline: {
          type: Type.OBJECT,
          properties: {
            submissionDeadline: { type: Type.STRING },
            mandatorySiteVisit: { type: Type.STRING },
            qaDeadline: { type: Type.STRING },
            executionDuration: { type: Type.STRING },
            retroplanning: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  dateOrWindow: { type: Type.STRING },
                  owner: { type: Type.STRING },
                  statusNote: { type: Type.STRING },
                },
                required: ['phase', 'dateOrWindow', 'owner', 'statusNote'],
              },
            },
          },
          required: [
            'submissionDeadline',
            'mandatorySiteVisit',
            'qaDeadline',
            'executionDuration',
            'retroplanning',
          ],
        },
        strategy: {
          type: Type.OBJECT,
          properties: {
            competitionIntensity: { type: Type.STRING, enum: ['low', 'moderate', 'high'] },
            competitionSummary: { type: Type.STRING },
            probableCompetitors: { type: Type.ARRAY, items: { type: Type.STRING } },
            competitiveAdvantages: { type: Type.ARRAY, items: { type: Type.STRING } },
            feasibilityScore: { type: Type.INTEGER },
            subScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                },
                required: ['label', 'score'],
              },
            },
            decision: { type: Type.STRING, enum: ['go', 'conditional_go', 'no_go'] },
            recommendationSummary: { type: Type.STRING },
            immediateActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'competitionIntensity',
            'competitionSummary',
            'probableCompetitors',
            'competitiveAdvantages',
            'feasibilityScore',
            'subScores',
            'decision',
            'recommendationSummary',
            'immediateActions',
          ],
        },
      },
      required: ['commercial', 'financial', 'technical', 'legal', 'timeline', 'strategy'],
    },
  },
  required: [
    'reference',
    'title',
    'client',
    'sector',
    'estimatedValue',
    'deadline',
    'overallRisk',
    'feasibilityScore',
    'decision',
    'executiveSummary',
    'profileAlignmentNote',
    'report',
  ],
};

export class GeminiTenderProvider implements TenderAIProvider {
  id: AIProviderId = 'gemini';

  async analyze(input: AnalyzeTenderInput): Promise<TenderAnalysis> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error(
        'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live AI document analysis.'
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (input.fileBase64 && input.fileMimeType === 'application/pdf') {
      parts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: input.fileBase64,
        },
      });
    }

    const combinedText = [
      input.fileName ? `Source filename: ${input.fileName}` : '',
      input.text?.trim() ? `Tender / RFP Document Content:\n${input.text.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    parts.push({
      text:
        combinedText ||
        'Analyze the attached PDF tender document and produce the complete 6-axis structured JSON report.',
    });

    const response = await (async () => {
      const candidateModels = ['gemini-2.5-flash', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let lastError: unknown;

      for (const modelName of candidateModels) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            return await ai.models.generateContent({
              model: modelName,
              contents: { parts },
              config: {
                systemInstruction: buildSystemPrompt(input.companyProfile, input.language),
                responseMimeType: 'application/json',
                responseSchema: REPORT_RESPONSE_SCHEMA,
              },
            });
          } catch (err) {
            lastError = err;
            const msg = err instanceof Error ? err.message : String(err);
            const isNotFound = msg.includes('404') || msg.includes('NOT_FOUND');
            const isTransient =
              msg.includes('503') ||
              msg.includes('429') ||
              msg.includes('UNAVAILABLE') ||
              msg.includes('RESOURCE_EXHAUSTED');

            if (isNotFound) {
              // Model unavailable for this key/project — try next active model immediately
              break;
            }
            if (!isTransient) {
              // Auth / invalid key / bad request — surface immediately
              throw err;
            }
            if (attempt < 2) {
              await new Promise((resolve) => setTimeout(resolve, 1000));
            }
          }
        }
      }

      const rawMessage = lastError instanceof Error ? lastError.message : String(lastError);
      let friendlyMessage = rawMessage || 'Gemini API request failed.';
      try {
        const parsedErr = JSON.parse(rawMessage) as { error?: { message?: string } };
        if (parsedErr.error?.message) {
          friendlyMessage = parsedErr.error.message;
        }
      } catch {
        // Keep rawMessage when not JSON
      }
      throw new Error(friendlyMessage);
    })();

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Gemini returned an empty analysis response.');
    }

    const parsed = JSON.parse(rawText) as Omit<
      TenderAnalysis,
      'id' | 'createdAt' | 'sourceFileName' | 'sourceLanguage' | 'aiProvider'
    >;

    const clampedScore = Math.max(0, Math.min(100, Math.round(parsed.feasibilityScore || 50)));
    parsed.feasibilityScore = clampedScore;
    if (parsed.report?.strategy) {
      parsed.report.strategy.feasibilityScore = clampedScore;
    }

    return {
      ...parsed,
      id: `ao-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      sourceFileName: input.fileName,
      sourceLanguage: input.language,
      aiProvider: 'gemini',
    };
  }
}

export class MistralTenderProvider implements TenderAIProvider {
  id: AIProviderId = 'mistral';

  async analyze(input: AnalyzeTenderInput): Promise<TenderAnalysis> {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey || apiKey === 'MY_MISTRAL_API_KEY') {
      throw new Error(
        'MISTRAL_API_KEY is not configured on the server. Set MISTRAL_API_KEY in environment secrets or switch to the Gemini engine.'
      );
    }

    if (!input.text?.trim()) {
      throw new Error(
        'Mistral adapter requires extracted text content. Upload a DOCX/TXT or paste the tender text.'
      );
    }

    const systemPrompt = `${buildSystemPrompt(input.companyProfile, input.language)}

Return ONLY a valid JSON object matching this exact top-level structure:
{
  "reference": string,
  "title": string,
  "client": string,
  "sector": string,
  "estimatedValue": string,
  "deadline": string,
  "overallRisk": "low" | "moderate" | "high",
  "feasibilityScore": number (0-100),
  "decision": "go" | "conditional_go" | "no_go",
  "executiveSummary": string,
  "profileAlignmentNote": string,
  "report": {
    "commercial": { "marketObject", "clientName", "clientType", "contractType", "scopeSummary", "geographicScope", "attributionCriteria": [{ "criterion", "weightPercent", "notes" }] },
    "financial": { "estimatedBudget", "currency", "paymentTerms", "guaranteesRequired": string[], "delayPenalties", "profitabilityAssessment", "financialRisks": string[] },
    "technical": { "keyRequirements": string[], "requiredCertifications": [{ "name", "required": boolean, "companyHasIt": boolean }], "humanResources": string[], "equipmentAndInfrastructure": string[], "deliveryConstraints": string[] },
    "legal": { "criticalClauses": string[], "legalObligations": string[], "insuranceRequirements": string[], "subcontractingRules", "terminationConditions", "vigilancePoints": string[] },
    "timeline": { "submissionDeadline", "mandatorySiteVisit", "qaDeadline", "executionDuration", "retroplanning": [{ "phase", "dateOrWindow", "owner", "statusNote" }] },
    "strategy": { "competitionIntensity": "low" | "moderate" | "high", "competitionSummary", "probableCompetitors": string[], "competitiveAdvantages": string[], "feasibilityScore": number, "subScores": [{ "label", "score" }], "decision": "go" | "conditional_go" | "no_go", "recommendationSummary", "immediateActions": string[] }
  }
}`;

    const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'mistral-large-latest',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: input.text.trim() },
        ],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Mistral API error (${res.status}): ${errBody}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Mistral returned an empty response.');
    }

    const parsed = JSON.parse(content) as Omit<
      TenderAnalysis,
      'id' | 'createdAt' | 'sourceFileName' | 'sourceLanguage' | 'aiProvider'
    >;

    return {
      ...parsed,
      id: `ao-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      sourceFileName: input.fileName,
      sourceLanguage: input.language,
      aiProvider: 'mistral',
    };
  }
}

export function getAIProvider(providerId: AIProviderId): TenderAIProvider {
  if (providerId === 'mistral') {
    return new MistralTenderProvider();
  }
  return new GeminiTenderProvider();
}
