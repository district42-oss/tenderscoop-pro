import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import mammoth from 'mammoth';
import path from 'node:path';
import { getAIProvider } from './server/aiProviders.ts';
import {
  addUserAnalysis,
  authenticateUser,
  createProformaRequest,
  createSessionToken,
  deleteUserAnalysis,
  findUserById,
  getDemoUser,
  getUserQuotaStatus,
  redeemPromoCode,
  registerUser,
  sanitizeUser,
  updateUserCompanyProfile,
  updateUserPlan,
  verifySessionToken,
} from './server/store.ts';
import type {
  AIProviderId,
  BillingCadence,
  CompanyProfile,
  Currency,
  Language,
  PlanId,
} from './src/types/tender.ts';

async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
  });
  const doc = await loadingTask.promise;
  const pages: string[] = [];
  const maxPages = Math.min(doc.numPages, 40);
  for (let i = 1; i <= maxPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pages.push(strings.join(' '));
  }
  return pages.join('\n\n').trim();
}

function getRequestUser(req: Request) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const uid = verifySessionToken(token);
    if (uid) {
      const user = findUserById(uid);
      if (user) return user;
    }
  }
  return null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
      mistralConfigured: Boolean(
        process.env.MISTRAL_API_KEY && process.env.MISTRAL_API_KEY !== 'MY_MISTRAL_API_KEY'
      ),
    });
  });

  app.post('/api/auth/demo', (_req: Request, res: Response) => {
    const demo = getDemoUser();
    const token = createSessionToken(demo.id);
    res.json({
      token,
      user: sanitizeUser(demo),
      analyses: demo.analyses,
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const user = authenticateUser(email, password);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = createSessionToken(user.id);
    res.json({
      token,
      user: sanitizeUser(user),
      analyses: user.analyses,
    });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, companyName, role } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      companyName?: string;
      role?: string;
    };
    if (!name || !email || !password || password.length < 6) {
      res
        .status(400)
        .json({ error: 'Name, email, and a password of at least 6 characters are required.' });
      return;
    }
    const result = registerUser({
      name,
      email,
      password,
      companyName: companyName || 'My Company',
      role: role || 'Bid Manager',
    });
    if (result.error === 'EMAIL_EXISTS' || !result.user) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const token = createSessionToken(result.user.id);
    res.status(201).json({
      token,
      user: sanitizeUser(result.user),
      analyses: result.user.analyses,
    });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({
      user: sanitizeUser(user),
      analyses: user.analyses,
    });
  });

  app.put('/api/profile', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const profile = req.body as CompanyProfile;
    if (!profile || !profile.companyName) {
      res.status(400).json({ error: 'Valid company profile is required.' });
      return;
    }
    const updated = updateUserCompanyProfile(user.id, profile);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  });

  app.put('/api/plan', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { plan } = req.body as { plan?: PlanId };
    if (!plan || !['free_trial', 'pro', 'enterprise'].includes(plan)) {
      res.status(400).json({ error: 'Invalid plan selected.' });
      return;
    }
    const updated = updateUserPlan(user.id, plan);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  });

  app.post('/api/billing/redeem-code', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { code } = req.body as { code?: string };
    if (!code || !code.trim()) {
      res.status(400).json({ error: 'Activation code is required.' });
      return;
    }
    const result = redeemPromoCode(user.id, code);
    if (result.error || !result.user) {
      res.status(400).json({ error: 'Invalid activation code.' });
      return;
    }
    res.json({
      user: sanitizeUser(result.user),
      activatedPlan: result.activatedPlan,
    });
  });

  app.post('/api/billing/proforma-request', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { companyName, email, phone, plan, cadence, currency, notes } = req.body as {
      companyName?: string;
      email?: string;
      phone?: string;
      plan?: Exclude<PlanId, 'free_trial'>;
      cadence?: BillingCadence;
      currency?: Currency;
      notes?: string;
    };
    if (!companyName?.trim() || !email?.trim() || !phone?.trim()) {
      res.status(400).json({ error: 'Company name, email, and phone are required.' });
      return;
    }
    const resolvedPlan: Exclude<PlanId, 'free_trial'> =
      plan === 'enterprise' ? 'enterprise' : 'pro';
    const proforma = createProformaRequest({
      userId: user.id,
      companyName,
      email,
      phone,
      plan: resolvedPlan,
      cadence: cadence === 'monthly' ? 'monthly' : 'annual',
      currency: currency === 'USD' ? 'USD' : 'EUR',
      notes,
    });
    res.status(201).json({ proforma });
  });

  app.get('/api/analyses', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({ analyses: user.analyses });
  });

  app.delete('/api/analyses/:id', (req: Request, res: Response) => {
    const user = getRequestUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const deleted = deleteUserAnalysis(user.id, req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Analysis not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/parse-document', async (req: Request, res: Response) => {
    try {
      const { fileName, mimeType, fileBase64 } = req.body as {
        fileName?: string;
        mimeType?: string;
        fileBase64?: string;
      };
      if (!fileBase64 || !fileName) {
        res.status(400).json({ error: 'Missing file payload.' });
        return;
      }

      const buffer = Buffer.from(fileBase64, 'base64');
      const lower = fileName.toLowerCase();

      let extractedText = '';
      if (lower.endsWith('.docx') || mimeType?.includes('wordprocessingml')) {
        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value.trim();
      } else if (lower.endsWith('.pdf') || mimeType === 'application/pdf') {
        try {
          extractedText = await extractTextFromPdfBuffer(buffer);
        } catch {
          // If PDF text extraction encounters an image-only PDF, Gemini still processes raw PDF inlineData directly.
          extractedText = '';
        }
      } else {
        extractedText = buffer.toString('utf-8').trim();
      }

      res.json({
        fileName,
        extractedText,
        characterCount: extractedText.length,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to extract document text.',
      });
    }
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const user = getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Authentication required to run an analysis.' });
        return;
      }

      const quota = getUserQuotaStatus(user);
      if (quota.exhausted) {
        res.status(403).json({
          code: 'QUOTA_EXCEEDED',
          error:
            user.plan === 'free_trial'
              ? 'Free trial limit reached (2 analyses). Upgrade to Pro or Enterprise to continue.'
              : 'Monthly analysis limit reached (30 analyses). Upgrade to Enterprise for unlimited analyses.',
        });
        return;
      }

      const {
        text,
        fileName,
        fileMimeType,
        fileBase64,
        language = 'fr',
        provider = 'gemini',
      } = req.body as {
        text?: string;
        fileName?: string;
        fileMimeType?: string;
        fileBase64?: string;
        language?: Language;
        provider?: AIProviderId;
      };

      let resolvedText = text?.trim() || '';

      if (fileBase64 && fileName) {
        const lower = fileName.toLowerCase();
        const buffer = Buffer.from(fileBase64, 'base64');
        if (!resolvedText && (lower.endsWith('.docx') || fileMimeType?.includes('wordprocessingml'))) {
          const docx = await mammoth.extractRawText({ buffer });
          resolvedText = docx.value.trim();
        } else if (!resolvedText && (lower.endsWith('.txt') || fileMimeType?.startsWith('text/'))) {
          resolvedText = buffer.toString('utf-8').trim();
        } else if (
          !resolvedText &&
          provider === 'mistral' &&
          (lower.endsWith('.pdf') || fileMimeType === 'application/pdf')
        ) {
          resolvedText = await extractTextFromPdfBuffer(buffer);
        }
      }

      if (!resolvedText && !(fileBase64 && fileMimeType === 'application/pdf')) {
        res.status(400).json({ error: 'Please provide tender text or upload a PDF/DOCX file.' });
        return;
      }

      const aiProvider = getAIProvider(provider);
      const analysis = await aiProvider.analyze({
        text: resolvedText,
        fileName,
        fileMimeType,
        fileBase64,
        language,
        companyProfile: user.companyProfile,
      });

      const updatedUser = addUserAnalysis(user.id, analysis);
      res.json({
        analysis,
        user: updatedUser ? sanitizeUser(updatedUser) : undefined,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI analysis failed.';
      const status = message.includes('not configured') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TenderScope server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
