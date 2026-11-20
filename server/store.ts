import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_COMPANY_PROFILE, DEMO_ANALYSES } from '../src/data/demoData.ts';
import type {
  BillingCadence,
  CompanyProfile,
  Currency,
  PlanId,
  ProformaRequest,
  TenderAnalysis,
  UserAccount,
} from '../src/types/tender.ts';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: PlanId;
  avatarUrl?: string;
  analysesUsedThisMonth: number;
  passwordHash: string;
  passwordSalt: string;
  companyProfile: CompanyProfile;
  analyses: TenderAnalysis[];
  createdAt: string;
}

interface StoreData {
  users: StoredUser[];
  proformaRequests?: ProformaRequest[];
}

function resolveDataDir(): string {
  const preferred = path.resolve(process.cwd(), 'data');
  try {
    if (!fs.existsSync(preferred)) {
      fs.mkdirSync(preferred, { recursive: true });
    }
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = '/tmp/tenderscope-data';
    if (!fs.existsSync(fallback)) {
      fs.mkdirSync(fallback, { recursive: true });
    }
    return fallback;
  }
}

const DATA_DIR = resolveDataDir();
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || 'tenderscope-dev-session-secret-2026';

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function buildDemoUser(): StoredUser {
  const { hash, salt } = hashPassword('TenderScope2026!');
  return {
    id: 'user-demo-nexora',
    name: 'Marc Delacroix',
    email: 'marc.delacroix@nexora-group.eu',
    role: 'Directeur Bid Management / VP Proposals',
    plan: 'free_trial',
    avatarUrl: '/src/assets/images/avatar_executive_user_1795182415874.jpg',
    analysesUsedThisMonth: 0,
    passwordHash: hash,
    passwordSalt: salt,
    companyProfile: DEFAULT_COMPANY_PROFILE,
    analyses: DEMO_ANALYSES,
    createdAt: '2026-10-01T08:00:00Z',
  };
}

function loadStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial: StoreData = { users: [buildDemoUser()], proformaRequests: [] };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    if (!parsed.users || !Array.isArray(parsed.users) || parsed.users.length === 0) {
      const initial: StoreData = { users: [buildDemoUser()], proformaRequests: [] };
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    if (!Array.isArray(parsed.proformaRequests)) {
      parsed.proformaRequests = [];
    }
    return parsed;
  } catch {
    const initial: StoreData = { users: [buildDemoUser()], proformaRequests: [] };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function sanitizeUser(user: StoredUser): UserAccount {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    plan: user.plan,
    avatarUrl: user.avatarUrl,
    analysesUsedThisMonth: user.analysesUsedThisMonth,
    companyProfile: user.companyProfile,
  };
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid?: string;
    };
    return decoded.uid || null;
  } catch {
    return null;
  }
}

export function getDemoUser(): StoredUser {
  const store = loadStore();
  const demo = store.users.find((u) => u.id === 'user-demo-nexora');
  if (demo) return demo;
  const fresh = buildDemoUser();
  store.users.unshift(fresh);
  saveStore(store);
  return fresh;
}

export function findUserById(userId: string): StoredUser | undefined {
  const store = loadStore();
  return store.users.find((u) => u.id === userId);
}

export function authenticateUser(email: string, password: string): StoredUser | null {
  const store = loadStore();
  const normalized = email.trim().toLowerCase();
  const user = store.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return null;
  }
  return user;
}

export function registerUser(params: {
  name: string;
  email: string;
  password: string;
  companyName: string;
  role: string;
}): { user?: StoredUser; error?: string } {
  const store = loadStore();
  const normalized = params.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
    return { error: 'EMAIL_EXISTS' };
  }
  const { hash, salt } = hashPassword(params.password);
  const newUser: StoredUser = {
    id: `user-${crypto.randomUUID().slice(0, 8)}`,
    name: params.name.trim(),
    email: normalized,
    role: params.role.trim() || 'Bid Manager',
    plan: 'free_trial',
    analysesUsedThisMonth: 0,
    passwordHash: hash,
    passwordSalt: salt,
    companyProfile: {
      ...DEFAULT_COMPANY_PROFILE,
      companyName: params.companyName.trim() || 'My Enterprise',
      certifications: ['ISO 9001:2015'],
      coreDomains: ['Enterprise Services & Consulting'],
    },
    analyses: [],
    createdAt: new Date().toISOString(),
  };
  store.users.push(newUser);
  saveStore(store);
  return { user: newUser };
}

export function updateUserCompanyProfile(userId: string, profile: CompanyProfile): StoredUser | null {
  const store = loadStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  store.users[idx].companyProfile = profile;
  saveStore(store);
  return store.users[idx];
}

export function updateUserPlan(userId: string, plan: PlanId): StoredUser | null {
  const store = loadStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  store.users[idx].plan = plan;
  saveStore(store);
  return store.users[idx];
}

export function addUserAnalysis(userId: string, analysis: TenderAnalysis): StoredUser | null {
  const store = loadStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  store.users[idx].analyses.unshift(analysis);
  store.users[idx].analysesUsedThisMonth += 1;
  saveStore(store);
  return store.users[idx];
}

export function deleteUserAnalysis(userId: string, analysisId: string): boolean {
  const store = loadStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return false;
  const before = store.users[idx].analyses.length;
  store.users[idx].analyses = store.users[idx].analyses.filter((a) => a.id !== analysisId);
  if (store.users[idx].analyses.length === before) return false;
  saveStore(store);
  return true;
}

export function getUserQuotaStatus(user: StoredUser): {
  limit: number | null;
  used: number;
  remaining: number | null;
  exhausted: boolean;
} {
  const limit = user.plan === 'free_trial' ? 2 : user.plan === 'pro' ? 30 : null;
  const used = user.analysesUsedThisMonth;
  if (limit === null) {
    return { limit: null, used, remaining: null, exhausted: false };
  }
  const remaining = Math.max(0, limit - used);
  return { limit, used, remaining, exhausted: remaining <= 0 };
}

export function createProformaRequest(params: {
  userId: string;
  companyName: string;
  email: string;
  phone: string;
  plan: Exclude<PlanId, 'free_trial'>;
  cadence: BillingCadence;
  currency: Currency;
  notes?: string;
}): ProformaRequest {
  const store = loadStore();
  const reqItem: ProformaRequest = {
    id: `prf-${crypto.randomUUID().slice(0, 8)}`,
    reference: `PF-${new Date().getFullYear()}-${String((store.proformaRequests?.length || 0) + 101)}`,
    userId: params.userId,
    companyName: params.companyName.trim(),
    email: params.email.trim(),
    phone: params.phone.trim(),
    plan: params.plan,
    cadence: params.cadence,
    currency: params.currency,
    notes: params.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  if (!store.proformaRequests) {
    store.proformaRequests = [];
  }
  store.proformaRequests.unshift(reqItem);
  saveStore(store);
  return reqItem;
}

export function redeemPromoCode(
  userId: string,
  code: string
): { user?: StoredUser; activatedPlan?: PlanId; error?: string } {
  const normalized = code.trim().toUpperCase();
  const configuredCode = (process.env.ADMIN_PROMO_CODE || 'ADMIN2026').trim().toUpperCase();
  const enterpriseCode = (process.env.ADMIN_ENTERPRISE_CODE || 'ENT2026').trim().toUpperCase();

  let targetPlan: PlanId | null = null;
  if (normalized === configuredCode || normalized === 'PRO2026') {
    targetPlan = 'pro';
  } else if (normalized === enterpriseCode) {
    targetPlan = 'enterprise';
  }

  if (!targetPlan) {
    return { error: 'INVALID_CODE' };
  }

  const store = loadStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: 'USER_NOT_FOUND' };
  store.users[idx].plan = targetPlan;
  saveStore(store);
  return { user: store.users[idx], activatedPlan: targetPlan };
}
