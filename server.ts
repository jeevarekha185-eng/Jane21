import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MODEL = 'gemini-helium';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function getApiKey(): string {
  return (process.env.GEMINI_API_KEY || '').trim();
}

function getAiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ImageInputPayload {
  data: string;
  mimeType: string;
}

function normalizeImage(payload: unknown, label: string): ImageInputPayload {
  if (!payload || typeof payload !== 'object') {
    throw new Error(`Missing or invalid ${label} image.`);
  }
  const obj = payload as { data?: unknown; mimeType?: unknown };
  if (typeof obj.data !== 'string' || !obj.data.trim()) {
    throw new Error(`Missing base64 image data for ${label}.`);
  }
  const rawMime = typeof obj.mimeType === 'string' ? obj.mimeType.toLowerCase() : 'image/jpeg';
  const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error(`Unsupported file format for ${label}. Please use JPG, PNG, or WEBP.`);
  }
  const commaIdx = obj.data.indexOf(',');
  const base64 = commaIdx !== -1 ? obj.data.slice(commaIdx + 1) : obj.data;
  if (base64.length > 12 * 1024 * 1024) {
    throw new Error(`${label} image exceeds the 8 MB limit.`);
  }
  return { data: base64, mimeType };
}

function formatProfileContext(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return 'No personal profile provided.';
  const p = raw as Record<string, unknown>;
  const safe = (k: string) => (typeof p[k] === 'string' ? String(p[k]).trim() : '');
  const parts: string[] = [];
  if (safe('name')) parts.push(`Name: ${safe('name')}`);
  if (safe('age')) parts.push(`Age: ${safe('age')}`);
  if (safe('gender')) parts.push(`Gender: ${safe('gender')}`);
  if (safe('bloodGroup')) parts.push(`Blood Group: ${safe('bloodGroup')}`);
  if (safe('allergies')) parts.push(`Known Allergies: ${safe('allergies')}`);
  if (safe('notes')) parts.push(`Health Notes: ${safe('notes')}`);
  return parts.length > 0 ? parts.join(' | ') : 'No personal profile provided.';
}

function handleApiError(res: Response, err: unknown): void {
  const message =
    err instanceof Error ? err.message : 'An unexpected error occurred while calling the AI service.';
  const lower = message.toLowerCase();
  if (lower.includes('not configured')) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not detected in the running app yet. Make sure the secret is named exactly GEMINI_API_KEY in Settings > Secrets, then restart or reload the preview.',
    });
    return;
  }
  if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403')) {
    res.status(401).json({
      error:
        'AI service authentication failed. Please verify the GEMINI_API_KEY value in Settings > Secrets.',
    });
    return;
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    res.status(429).json({
      error: 'AI service rate limit reached. Please wait a moment and try again.',
    });
    return;
  }
  if (
    lower.includes('missing') ||
    lower.includes('unsupported') ||
    lower.includes('exceeds') ||
    lower.includes('invalid')
  ) {
    res.status(400).json({ error: message });
    return;
  }
  res.status(500).json({ error: message });
}

function safeParseJson<T>(raw: string | undefined, fallbackMsg: string): T {
  if (!raw || !raw.trim()) {
    throw new Error(fallbackMsg);
  }
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as T;
    }
    throw new Error(fallbackMsg);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '45mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, configured: Boolean(getApiKey()) });
  });

  // 1. Module D — AI Skin Disease Analysis (supports one or more skin photos)
  app.post('/api/analyze-skin', async (req: Request, res: Response) => {
    try {
      const rawImages: unknown[] = Array.isArray(req.body?.images)
        ? req.body.images
        : req.body?.image
        ? [req.body.image]
        : [];
      if (rawImages.length === 0) {
        res.status(400).json({ error: 'Please upload at least one clear skin photo.' });
        return;
      }
      if (rawImages.length > 6) {
        res.status(400).json({ error: 'Please upload up to 6 skin photos per analysis.' });
        return;
      }

      const images = rawImages.map((img, i) => normalizeImage(img, `skin photo ${i + 1}`));
      const duration = String(req.body?.duration ?? '').trim() || 'Not specified';
      const itching = String(req.body?.itching ?? 'Not specified');
      const redness = String(req.body?.redness ?? 'Not specified');
      const pain = String(req.body?.pain ?? 'Not specified');
      const notes = String(req.body?.notes ?? '').trim() || 'None provided';
      const profileCtx = formatProfileContext(req.body?.profile);

      const contentBlocks: Array<
        { type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }
      > = [];
      images.forEach((img, idx) => {
        contentBlocks.push({
          type: 'text',
          text: `Skin photo ${idx + 1} of ${images.length}:`,
        });
        contentBlocks.push({ type: 'image', mime_type: img.mimeType, data: img.data });
      });
      contentBlocks.push({
        type: 'text',
        text: `Combine observations across all ${images.length} skin photo(s).\nUser profile context: ${profileCtx}\nSymptom notes:\n- Duration: ${duration}\n- Itching: ${itching}\n- Redness: ${redness}\n- Pain or warmth: ${pain}\n- Other observations: ${notes}`,
      });

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are JANE 21, a calm educational healthcare-support tool. You MUST never give a definitive diagnosis or prescribe medication. Examine ALL uploaded skin photos together and combine your observations across them. Return: status ("success" or "uncertain" if images are blurry/dark/unreadable), combinedObservations (how the photos relate together), visible (clear description of features), possibleExplanations (up to 3 non-ranked possibilities), generalCare (safe home care), treatmentGuidance (general over-the-counter or clinical care options typically discussed with a dermatologist/doctor, noting to confirm first), warningSigns, whenToSeeProfessional, and uncertaintyNote.',
        input: contentBlocks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['success', 'uncertain'] },
              combinedObservations: { type: 'string' },
              visible: { type: 'string' },
              possibleExplanations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    description: { type: 'string' },
                  },
                  required: ['title', 'description'],
                },
              },
              generalCare: { type: 'string' },
              treatmentGuidance: { type: 'string' },
              warningSigns: { type: 'string' },
              whenToSeeProfessional: { type: 'string' },
              uncertaintyNote: { type: 'string' },
            },
            required: [
              'status',
              'combinedObservations',
              'visible',
              'possibleExplanations',
              'generalCare',
              'treatmentGuidance',
              'warningSigns',
              'whenToSeeProfessional',
              'uncertaintyNote',
            ],
          },
        },
      });

      const data = safeParseJson(
        interaction.output_text,
        'The AI service returned an unreadable response.'
      );
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2. Module E — AI Medicine Verification (two-photo comparison)
  app.post('/api/verify-medicine', async (req: Request, res: Response) => {
    try {
      const prescription = normalizeImage(req.body?.prescription, 'prescription');
      const medicinePackage = normalizeImage(req.body?.medicinePackage, 'medicine package');
      const profileCtx = formatProfileContext(req.body?.profile);

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are JANE 21, an educational medicine-label comparison tool. Never guess unreadable handwriting or instruct users to start/stop/change medications. Compare Image 1 (doctor handwritten prescription) with Image 2 (purchased medicine strip, box, or tablets). Extract medicine name, strength, and formulation from each into rows. Set status to "match" only if clearly consistent, "mismatch" if name/strength/formulation clearly differs, or "unable" if handwriting/lighting/focus prevents reliable reading. Always check the user profile known allergies inside allergyCheck and remind users to confirm with a pharmacist.',
        input: [
          { type: 'text', text: `User profile context: ${profileCtx}` },
          { type: 'text', text: 'Image 1: Doctor handwritten prescription.' },
          { type: 'image', mime_type: prescription.mimeType, data: prescription.data },
          { type: 'text', text: 'Image 2: Purchased medicine strip, box, or tablets.' },
          { type: 'image', mime_type: medicinePackage.mimeType, data: medicinePackage.data },
          {
            type: 'text',
            text: 'Compare Image 1 and Image 2 side by side. Flag any unclear handwriting in unclearSnippet.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['match', 'mismatch', 'unable'] },
              reason: { type: 'string' },
              rows: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    prescription: { type: 'string' },
                    medicinePackage: { type: 'string' },
                  },
                  required: ['field', 'prescription', 'medicinePackage'],
                },
              },
              prescriptionReadPrefix: { type: 'string' },
              unclearSnippet: { type: 'string' },
              prescriptionReadSuffix: { type: 'string' },
              allergyCheck: { type: 'string' },
            },
            required: [
              'status',
              'reason',
              'rows',
              'prescriptionReadPrefix',
              'unclearSnippet',
              'prescriptionReadSuffix',
              'allergyCheck',
            ],
          },
        },
      });

      const data = safeParseJson(
        interaction.output_text,
        'The AI service returned an unreadable response.'
      );
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 3. Module F — AI Medical Report Verification (two-photo comparison)
  app.post('/api/verify-report', async (req: Request, res: Response) => {
    try {
      const labReport = normalizeImage(req.body?.labReport, 'laboratory report');
      const prescription = normalizeImage(req.body?.prescription, 'post-report prescription');
      const profileCtx = formatProfileContext(req.body?.profile);

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are JANE 21, an educational medical-report verification assistant. Read Image 1 (laboratory report) and Image 2 (post-report prescription). Extract lab test values, units, and printed reference ranges, flagging each row as "Above range", "Below range", "Within range", or "Unclear". Provide diseaseSeveritySummary describing the general level/severity indicated by out-of-range values (calm, educational, non-diagnostic). Provide alignmentStatus ("Aligned", "Needs Review", or "Unclear") and alignmentSummary explaining whether the post-report prescription generally appears aligned with the findings—without claiming whether a doctor is medically right or wrong. List medicines read, possibleRelationships, possibleInconsistencies, and unreadableItems.',
        input: [
          { type: 'text', text: `User profile context: ${profileCtx}` },
          { type: 'text', text: 'Image 1: Laboratory medical report.' },
          { type: 'image', mime_type: labReport.mimeType, data: labReport.data },
          { type: 'text', text: 'Image 2: Follow-up prescription written after the report.' },
          { type: 'image', mime_type: prescription.mimeType, data: prescription.data },
          {
            type: 'text',
            text: 'Extract lab values, assess general level/severity, and review whether the prescription aligns with the report findings.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              diseaseSeveritySummary: { type: 'string' },
              alignmentStatus: { type: 'string', enum: ['Aligned', 'Needs Review', 'Unclear'] },
              alignmentSummary: { type: 'string' },
              labValues: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    test: { type: 'string' },
                    value: { type: 'string' },
                    unit: { type: 'string' },
                    referenceRange: { type: 'string' },
                    flag: {
                      type: 'string',
                      enum: ['Above range', 'Below range', 'Within range', 'Unclear'],
                    },
                  },
                  required: ['test', 'value', 'unit', 'referenceRange', 'flag'],
                },
              },
              medicinesRead: { type: 'array', items: { type: 'string' } },
              possibleRelationships: { type: 'string' },
              possibleInconsistencies: { type: 'string' },
              unreadableItems: { type: 'string' },
            },
            required: [
              'diseaseSeveritySummary',
              'alignmentStatus',
              'alignmentSummary',
              'labValues',
              'medicinesRead',
              'possibleRelationships',
              'possibleInconsistencies',
              'unreadableItems',
            ],
          },
        },
      });

      const data = safeParseJson(
        interaction.output_text,
        'The AI service returned an unreadable response.'
      );
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. Modules G & H — Extract lab trends (incl. lipids) + personalized Foods to Eat / Avoid
  app.post('/api/extract-lab-trends', async (req: Request, res: Response) => {
    try {
      const reportImage = normalizeImage(req.body?.reportImage, 'lab report');
      const reportDate =
        String(req.body?.reportDate ?? '').trim() || new Date().toISOString().slice(0, 10);
      const sourceLabel = String(req.body?.sourceLabel ?? '').trim() || 'Uploaded lab report';
      const profileCtx = formatProfileContext(req.body?.profile);

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are JANE 21. Extract clearly readable numeric laboratory readings from the uploaded report image (focusing on TSH, HbA1c, Serum Creatinine, Fasting Glucose, Total Cholesterol, LDL Cholesterol, HDL Cholesterol, Triglycerides, Hemoglobin, Vitamin D). For each reading return numeric value, unit, refMin, refMax, and status ("Normal", "High", or "Low"). Also generate personalized general nutrition guidance based on those extracted findings and the user profile: overview, foodsToEat (suitableFoods), foodsToAvoid (foodsToLimit), practicalHabits, and safetyNote.',
        input: [
          { type: 'image', mime_type: reportImage.mimeType, data: reportImage.data },
          {
            type: 'text',
            text: `User profile context: ${profileCtx}\nReport date: ${reportDate} (${sourceLabel}).\nExtract clearly readable lab test values with Normal/High/Low status and generate Foods to Eat / Foods to Avoid recommendations.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              readings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    metric: { type: 'string' },
                    value: { type: 'number' },
                    unit: { type: 'string' },
                    refMin: { type: 'number' },
                    refMax: { type: 'number' },
                    status: { type: 'string', enum: ['Normal', 'High', 'Low'] },
                  },
                  required: ['metric', 'value', 'unit', 'refMin', 'refMax', 'status'],
                },
              },
              notes: { type: 'string' },
              nutrition: {
                type: 'object',
                properties: {
                  overview: { type: 'string' },
                  suitableFoods: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        reason: { type: 'string' },
                      },
                      required: ['name', 'reason'],
                    },
                  },
                  foodsToLimit: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        reason: { type: 'string' },
                      },
                      required: ['name', 'reason'],
                    },
                  },
                  practicalHabits: { type: 'array', items: { type: 'string' } },
                  safetyNote: { type: 'string' },
                },
                required: ['overview', 'suitableFoods', 'foodsToLimit', 'practicalHabits', 'safetyNote'],
              },
            },
            required: ['readings', 'notes', 'nutrition'],
          },
        },
      });

      const data = safeParseJson(
        interaction.output_text,
        'Could not read numeric values from the report image.'
      );
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 5. Module H — AI Food & Nutrition Advisor
  app.post('/api/nutrition-advisor', async (req: Request, res: Response) => {
    try {
      const summary = String(req.body?.summary ?? '').trim();
      const dietaryPref = String(req.body?.dietaryPref ?? 'No strict preference').trim();
      const profileCtx = formatProfileContext(req.body?.profile);
      const trendSummary = String(req.body?.trendSummary ?? '').trim();

      if (!summary && !req.body?.reportImage && !trendSummary) {
        res
          .status(400)
          .json({ error: 'Please share a brief health summary or attach a report photo.' });
        return;
      }

      const contentBlocks: Array<
        { type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }
      > = [];

      if (req.body?.reportImage) {
        const img = normalizeImage(req.body.reportImage, 'optional report');
        contentBlocks.push({ type: 'image', mime_type: img.mimeType, data: img.data });
      }
      contentBlocks.push({
        type: 'text',
        text: `User profile context: ${profileCtx}\nLatest tracked lab history: ${trendSummary || 'None'}\nHealth context summary: ${summary || 'See attached report'}\nDietary preference: ${dietaryPref}\nProvide calm, personalized "Foods to Eat" (suitableFoods) and "Foods to Avoid" (foodsToLimit) guidance without strict calorie rules, respecting any known allergies.`,
      });

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are JANE 21, a calm educational food and nutrition advisor. Avoid crash diets or medical diagnoses. Respect the user’s known allergies and dietary preference. Provide clear personalized "Foods to Eat" (suitableFoods), "Foods to Avoid" (foodsToLimit), practicalHabits, and a safetyNote encouraging discussion with a doctor or registered dietitian.',
        input: contentBlocks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              overview: { type: 'string' },
              suitableFoods: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: ['name', 'reason'],
                },
              },
              foodsToLimit: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: ['name', 'reason'],
                },
              },
              practicalHabits: { type: 'array', items: { type: 'string' } },
              safetyNote: { type: 'string' },
            },
            required: ['overview', 'suitableFoods', 'foodsToLimit', 'practicalHabits', 'safetyNote'],
          },
        },
      });

      const data = safeParseJson(
        interaction.output_text,
        'The AI service returned an unreadable nutrition response.'
      );
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 6. Module I — AI Medical Assistant (stateless multi-turn replay + User Details context)
  app.post('/api/medical-assistant', async (req: Request, res: Response) => {
    try {
      const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const sanitized: Array<{ role: 'user' | 'assistant'; text: string }> = rawMessages
        .filter(
          (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
            Boolean(m) &&
            typeof m === 'object' &&
            ((m as { role?: string }).role === 'user' ||
              (m as { role?: string }).role === 'assistant') &&
            typeof (m as { text?: string }).text === 'string' &&
            (m as { text: string }).text.trim().length > 0
        )
        .slice(-14);

      if (sanitized.length === 0) {
        res.status(400).json({ error: 'Please enter a health question.' });
        return;
      }

      const profileCtx = formatProfileContext(req.body?.profile);
      const trendSummary = String(req.body?.trendSummary ?? '').trim();
      const transcript = sanitized
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text.trim()}`)
        .join('\n\n');

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are the JANE 21 AI Medical Assistant. Answer general health and medicine questions calmly in plain language. Use the provided user profile context (age, gender, blood group, known allergies, health notes) and recent lab trend context to personalize explanations safely, without diagnosing conditions or prescribing treatments. Whenever a user mentions emergency symptoms (chest pain, trouble breathing, stroke signs, severe bleeding, severe allergic swelling, fainting, high fever with stiff neck, acute confusion, suicidal thoughts), set isUrgent to true and give clear, immediate urgent-care warning guidance.',
        input: `User profile context: ${profileCtx}\nRecent lab trends: ${trendSummary || 'None'}\n\nConversation so far:\n${transcript}\n\nRespond clearly to the user's latest message.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              answer: { type: 'string' },
              isUrgent: { type: 'boolean' },
              urgentWarningSigns: { type: 'string' },
              followUpSuggestions: { type: 'array', items: { type: 'string' } },
            },
            required: ['answer', 'isUrgent', 'urgentWarningSigns', 'followUpSuggestions'],
          },
        },
      });

      const data = safeParseJson(
        interaction.output_text,
        'The AI service returned an unreadable response.'
      );
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JANE 21 server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
