import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gemini AI SDK if key exists
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI();
    console.log('[AI] Google Gemini API initialized with server environment key.');
  } catch (err) {
    console.warn('[AI] Warning initializing GoogleGenAI:', err);
  }
} else {
  console.log('[AI] No GEMINI_API_KEY found in environment. Server fallback engine will be used.');
}

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    brand: 'NEXTREP',
    timestamp: new Date().toISOString(),
    aiConfigured: !!process.env.GEMINI_API_KEY,
  });
});

// Safe Supabase configuration status endpoint (never exposes secrets or keys)
app.get('/api/supabase/status', (_req: Request, res: Response) => {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const urlConfigured = url.length > 0 && url.startsWith('https://');
  const anonKeyConfigured = anonKey.length > 0;

  res.json({
    configured: urlConfigured && anonKeyConfigured,
    connected: false,
    urlConfigured,
    anonKeyConfigured,
  });
});

// AI Program Enhancement / Generation endpoint
app.post('/api/generate-program', async (req: Request, res: Response) => {
  try {
    const { profile } = req.body;
    if (!profile) {
      return res.status(400).json({ error: 'User profile is required.' });
    }

    if (!aiClient || !process.env.GEMINI_API_KEY) {
      return res.json({
        success: false,
        source: 'fallback',
        message: 'Gemini API key not configured on server. Used athletic algorithms.',
      });
    }

    const prompt = `You are an elite NBA/NCAA basketball performance director. Generate custom coaching insights and specialized workout progression for the following basketball player:
Position: ${profile.position}
Experience: ${profile.experience}
Primary Goal: ${profile.primaryGoal}
Secondary Goals: ${(profile.secondaryGoals || []).join(', ')}
Training Environment: ${profile.environment}
Available Equipment: ${(profile.equipment || []).join(', ')}
Available Session Length: ${profile.sessionLengthMinutes} minutes
Days Per Week: ${profile.daysPerWeek} days
Physical stats: Height ${profile.heightCm}cm, Age ${profile.age}
Special Limitations: ${profile.limitations || 'None'}

Return a concise JSON object with:
1. "coachingPhilosophy": A 2-sentence motivating, technical explanation of the player's 4-week developmental pathway.
2. "weeklyFocusAreas": Array of 4 strings for Weeks 1, 2, 3, and 4.
3. "proTips": Array of 3 high-IQ position-specific tactical tips for ${profile.position}.
4. "signatureDrillRecommendation": A unique signature drill name, equipment needed, and 3 bullet coaching keys.

Output strictly valid JSON matching this schema:
{
  "coachingPhilosophy": string,
  "weeklyFocusAreas": [string, string, string, string],
  "proTips": [string, string, string],
  "signatureDrillRecommendation": {
    "drillName": string,
    "equipment": string,
    "coachingKeys": [string, string, string]
  }
}`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);

    return res.json({
      success: true,
      source: 'gemini-3.8-flash',
      data: parsed,
    });
  } catch (error: any) {
    console.error('Error generating AI program insights:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Failed to generate program with AI',
      fallback: true,
    });
  }
});

// Server-side passcode access & verification
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
let claimedPasscodeRecord: { salt: string; hash: string } | null = null;

function isEnvPasscodeConfigured(): boolean {
  return typeof process.env.ACCESS_PASSCODE === 'string' && process.env.ACCESS_PASSCODE.trim().length > 0;
}

function verifyPasscodeInput(input: string): boolean {
  if (isEnvPasscodeConfigured()) {
    const expectedDigest = crypto.createHash('sha256').update(process.env.ACCESS_PASSCODE!).digest();
    const providedDigest = crypto.createHash('sha256').update(input).digest();
    return crypto.timingSafeEqual(expectedDigest, providedDigest);
  }
  if (claimedPasscodeRecord) {
    const derived = crypto.scryptSync(input, claimedPasscodeRecord.salt, 64);
    const stored = Buffer.from(claimedPasscodeRecord.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  }
  return false;
}

function signAccessToken(tier: string): string {
  const payload = Buffer.from(JSON.stringify({ tier, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

app.get('/api/access-status', (_req: Request, res: Response) => {
  const envConfigured = isEnvPasscodeConfigured();
  const claimed = claimedPasscodeRecord !== null;
  res.json({
    configured: envConfigured || claimed,
    source: envConfigured ? 'env' : claimed ? 'claimed' : 'none',
  });
});

app.post('/api/setup-passcode', (req: Request, res: Response) => {
  if (isEnvPasscodeConfigured() || claimedPasscodeRecord !== null) {
    return res.status(409).json({
      success: false,
      error: 'Access passcode is already configured.',
    });
  }

  const passcode = req.body?.passcode;
  if (typeof passcode !== 'string' || passcode.trim().length < 4 || passcode.length > 128) {
    return res.status(400).json({
      success: false,
      error: 'Passcode must be between 4 and 128 characters.',
    });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  claimedPasscodeRecord = { salt, hash };

  return res.json({
    success: true,
    configured: true,
  });
});

app.post('/api/verify-access', (req: Request, res: Response) => {
  const { passcode, tier } = req.body || {};
  const requestedTier = tier === 'core_19' ? 'core_19' : 'pro_24';

  if (!isEnvPasscodeConfigured() && claimedPasscodeRecord === null) {
    return res.status(400).json({
      authorized: false,
      needsSetup: true,
      error: 'Access passcode has not been configured yet.',
    });
  }

  if (typeof passcode !== 'string' || passcode.length === 0 || passcode.length > 128) {
    return res.status(400).json({
      authorized: false,
      error: 'Please enter a valid access passcode.',
    });
  }

  if (!verifyPasscodeInput(passcode)) {
    return res.status(401).json({
      authorized: false,
      error: 'Incorrect access passcode.',
    });
  }

  return res.json({
    authorized: true,
    tier: requestedTier,
    token: signAccessToken(requestedTier),
    orderId: `PASS_${Date.now()}`,
  });
});

async function startServer() {
  // Vite dev middleware
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEXTREP] Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
