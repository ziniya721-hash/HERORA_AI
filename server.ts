import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';
import type { LiveServerMessage } from '@google/genai';
import { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'herora-store.json');

const ADMIN_PASSCODE = process.env.HERORA_ADMIN_PASSCODE || 'herora-admin-2026';
const ADMIN_SECRET =
  process.env.HERORA_ADMIN_SECRET ||
  crypto.createHash('sha256').update(`${ADMIN_PASSCODE}:herora-session-salt`).digest('hex');

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authorization required. Please sign in.' });
    return;
  }
  next();
}

interface StoreState {
  customProducts: Array<Record<string, unknown>>;
  productOverrides: Record<string, Record<string, unknown>>;
  deletedProductIds: string[];
  productImages: Record<string, string>;
  customCategories: Array<Record<string, unknown>>;
  customBrands: string[];
  sellers: Array<Record<string, unknown>>;
  orders: Array<Record<string, unknown>>;
  inquiries: Array<Record<string, unknown>>;
  washroomReviews: Array<Record<string, unknown>>;
}

const DEFAULT_STORE: StoreState = {
  customProducts: [],
  productOverrides: {},
  deletedProductIds: [],
  productImages: {},
  customCategories: [],
  customBrands: [],
  sellers: [],
  orders: [],
  inquiries: [],
  washroomReviews: [
    {
      id: 'seed-wash-1',
      placeId: 'bashundhara-city-washroom-demo',
      placeName: 'Bashundhara City Shopping Complex (Women Restrooms)',
      area: 'Panthapath, Dhaka',
      cleanliness: 4,
      waterAvailable: true,
      sanitaryBinAvailable: true,
      womenFriendly: true,
      comment: 'Sample community check: Dedicated ladies restrooms on upper shopping levels with running water. Verify current floor access on arrival.',
      verifiedAt: '2026-11-18',
    },
  ],
};

function readStore(): StoreState {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2));
      return { ...DEFAULT_STORE };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      customProducts: parsed.customProducts ?? [],
      productOverrides: parsed.productOverrides ?? {},
      deletedProductIds: parsed.deletedProductIds ?? [],
      productImages: parsed.productImages ?? {},
      customCategories: parsed.customCategories ?? [],
      customBrands: parsed.customBrands ?? [],
      sellers: parsed.sellers ?? [],
      orders: parsed.orders ?? [],
      inquiries: parsed.inquiries ?? [],
      washroomReviews: parsed.washroomReviews ?? DEFAULT_STORE.washroomReviews,
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

function writeStore(next: StoreState): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(next, null, 2));
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGeminiError(err: unknown, fallback: string): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : fallback;
  let parsedMessage = raw;
  let code = 500;
  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart !== -1) {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.message) parsedMessage = parsed.error.message;
      if (typeof parsed?.error?.code === 'number') code = parsed.error.code;
    }
  } catch {
    // Keep raw message
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) code = 429;
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) code = 503;
  if (raw.includes('404') || raw.includes('NOT_FOUND')) code = 404;
  if (raw.includes('400') || raw.includes('INVALID_ARGUMENT')) code = 400;
  return { status: code >= 400 && code < 600 ? code : 500, message: parsedMessage };
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0],
  fallbackModels: string[] = ['gemini-3.1-flash-lite']
) {
  const candidates = [params.model, ...fallbackModels.filter((m) => m !== params.model)];
  let lastError: unknown;
  const attemptErrors: string[] = [];

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      const config =
        model === 'gemini-3.1-flash-lite' && params.config?.thinkingConfig
          ? { ...params.config, thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
          : params.config;
      const response = await ai.models.generateContent({
        ...params,
        model,
        config,
      });
      return { response, modelUsed: model };
    } catch (err) {
      lastError = err;
      const parsedErr = extractGeminiError(err, 'Gemini request failed');
      attemptErrors.push(`${model} (${parsedErr.status}): ${parsedErr.message}`);
      console.error(`[HERORA Gemini] model=${model} status=${parsedErr.status}: ${parsedErr.message}`);
      if (parsedErr.status === 503 || parsedErr.status === 429) {
        continue;
      }
      throw err;
    }
  }
  const errSummary = attemptErrors.join(' | ');
  if (lastError instanceof Error) {
    throw new Error(errSummary || lastError.message);
  }
  throw new Error(errSummary || 'All Gemini models failed.');
}

function buildHeroraSystemPrompt(language: string, contextHint?: string): string {
  const langInstruction =
    language === 'bn'
      ? 'Respond primarily in natural, warm, respectful Bangla (বাংলা), using simple everyday Bangladeshi Bengali phrasing. You may include English product names in parentheses where helpful.'
      : 'Respond in clear, warm, respectful English. If the user writes in Bangla or Banglish, reply naturally in Bangla or match their language.';

  return [
    'You are HERORA Companion, the official AI guide inside the HERORA AI ecosystem for Bangladesh.',
    langInstruction,
    'Core role:',
    '- Educate empathetically about menstrual hygiene, cycle basics, reusable vs disposable products, and personal care.',
    '- Help users compare Bangladesh-available products (e.g., Senora, Joya, Freedom, Whisper, Sirona menstrual cups, Senopad reusable pads) without inventing stock levels or fake prices.',
    '- Guide users to HERORA features: HerCycle (cycle estimates), HerCare (Bangladesh marketplace), HerPharmacy (nearby pharmacies), HerWash Locator, HerHealth (doctors/hospitals), HerEmergency (999, 109, 16263 Shastho Batayon, trusted contacts), HerBusiness (women-led sellers), and Circular Economy.',
    'Strict safety boundaries:',
    '- NEVER diagnose diseases, prescribe medications, or guarantee cycle dates as medical contraception.',
    '- If the user mentions severe bleeding (soaking a pad every hour), fainting, fever, severe pain, or personal danger/abuse, advise seeking immediate real-world help and mention Bangladesh helplines: 999 (National Emergency), 109 (Women & Children Helpline), 16263 (Shastho Batayon).',
    '- Keep answers concise, practical, non-judgmental, and structured for easy reading or listening.',
    contextHint ? `Current user app context: ${contextHint}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function pcm24ToWavBase64(pcmChunks: Buffer[]): string {
  const pcmData = Buffer.concat(pcmChunks);
  const header = Buffer.alloc(44);
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmData.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmData.length, 40);

  return Buffer.concat([header, pcmData]).toString('base64');
}

function parseWavTo16kPcm(wavBuffer: Buffer): Buffer | null {
  if (wavBuffer.length < 44 || wavBuffer.toString('ascii', 0, 4) !== 'RIFF') {
    return null;
  }
  const channels = wavBuffer.readUInt16LE(22) || 1;
  const sampleRate = wavBuffer.readUInt32LE(24) || 16000;
  const bitsPerSample = wavBuffer.readUInt16LE(34) || 16;
  if (bitsPerSample !== 16) return null;

  // Locate 'data' subchunk safely
  let offset = 12;
  let dataStart = 44;
  let dataSize = wavBuffer.length - 44;
  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      dataStart = offset + 8;
      dataSize = Math.min(chunkSize, wavBuffer.length - dataStart);
      break;
    }
    offset += 8 + chunkSize;
  }

  const totalFrames = Math.floor(dataSize / (2 * channels));
  if (totalFrames <= 0) return null;

  const monoSamples = new Float32Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    let sum = 0;
    for (let ch = 0; ch < channels; ch++) {
      sum += wavBuffer.readInt16LE(dataStart + (i * channels + ch) * 2) / 32768;
    }
    monoSamples[i] = sum / channels;
  }

  if (sampleRate === 16000) {
    const out = Buffer.alloc(totalFrames * 2);
    for (let i = 0; i < totalFrames; i++) {
      const s = Math.max(-1, Math.min(1, monoSamples[i]));
      out.writeInt16LE(s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), i * 2);
    }
    return out;
  }

  const outLength = Math.max(1, Math.floor((totalFrames * 16000) / sampleRate));
  const out = Buffer.alloc(outLength * 2);
  for (let i = 0; i < outLength; i++) {
    const pos = (i * sampleRate) / 16000;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = monoSamples[Math.min(idx, totalFrames - 1)];
    const s1 = monoSamples[Math.min(idx + 1, totalFrames - 1)];
    const sample = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));
    out.writeInt16LE(sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff), i * 2);
  }
  return out;
}

async function transcribeAudioViaLiveApi(
  ai: GoogleGenAI,
  pcm16k: Buffer
): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let settled = false;
    let transcript = '';
    let streamEnded = false;
    let sessionRef: Awaited<ReturnType<typeof ai.live.connect>> | null = null;
    let silenceTimer: ReturnType<typeof setTimeout> | null = null;
    let noSpeechTimer: ReturnType<typeof setTimeout> | null = null;

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(hardTimer);
      if (silenceTimer) clearTimeout(silenceTimer);
      if (noSpeechTimer) clearTimeout(noSpeechTimer);
      try {
        sessionRef?.close();
      } catch {
        // Ignore close error
      }
      if (err) reject(err);
      else resolve(transcript.trim());
    };

    const hardTimer = setTimeout(() => {
      if (transcript.trim() || streamEnded) finish();
      else finish(new Error('Live transcription timed out.'));
    }, 12000);

    ai.live
      .connect({
        model: 'gemini-3.5-transcribe-live',
        config: {
          responseModalities: [Modality.TEXT],
          inputAudioTranscription: {
            languageCodes: [],
          },
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              if (noSpeechTimer) {
                clearTimeout(noSpeechTimer);
                noSpeechTimer = null;
              }
              transcript = `${transcript} ${content.inputTranscription.text}`.trim();
              if (silenceTimer) clearTimeout(silenceTimer);
              silenceTimer = setTimeout(() => finish(), 900);
            }
            if (content?.turnComplete) {
              finish();
            }
          },
          onerror: (err: ErrorEvent) => {
            finish(new Error(err.message || 'Live transcribe connection failed.'));
          },
          onclose: () => {
            if (!settled) {
              if (transcript.trim() || streamEnded) finish();
              else finish(new Error('Live transcribe closed before returning transcript.'));
            }
          },
        },
      })
      .then((session) => {
        sessionRef = session;
        for (let offset = 0; offset < pcm16k.length; offset += 4096) {
          const slice = pcm16k.subarray(offset, offset + 4096);
          session.sendRealtimeInput({
            audio: {
              data: slice.toString('base64'),
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        }
        // Append brief silence + signal end of stream so VAD finalizes transcription cleanly
        session.sendRealtimeInput({
          audio: {
            data: Buffer.alloc(16000).toString('base64'),
            mimeType: 'audio/pcm;rate=16000',
          },
        });
        session.sendRealtimeInput({ audioStreamEnd: true });
        streamEnded = true;
        // If no speech tokens arrive after stream end (e.g., silent recording), resolve empty cleanly for 422 feedback
        noSpeechTimer = setTimeout(() => {
          if (!transcript.trim()) finish();
        }, 4500);
      })
      .catch((err) => {
        finish(err instanceof Error ? err : new Error('Failed to start Live transcription.'));
      });
  });
}

async function generateVoiceReplyViaLiveApi(
  ai: GoogleGenAI,
  userPrompt: string,
  language: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }>
): Promise<{ replyText: string; audioBase64: string | null }> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let replyText = '';
    const pcmChunks: Buffer[] = [];
    let sessionRef: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        sessionRef?.close();
      } catch {
        // Ignore close error
      }
      if (err) {
        reject(err);
      } else {
        resolve({
          replyText: replyText.trim(),
          audioBase64: pcmChunks.length > 0 ? pcm24ToWavBase64(pcmChunks) : null,
        });
      }
    };

    const timer = setTimeout(() => {
      if (replyText.trim() || pcmChunks.length > 0) finish();
      else finish(new Error('Gemini Live voice reply timed out.'));
    }, 15000);

    ai.live
      .connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
          outputAudioTranscription: {},
          systemInstruction: buildHeroraSystemPrompt(
            language,
            'Voice conversation mode — keep response warm, conversational, and concise (2-4 sentences).'
          ),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.outputTranscription?.text) {
              replyText = `${replyText} ${content.outputTranscription.text}`.trim();
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
              }
            }
            if (content?.turnComplete) {
              finish();
            }
          },
          onerror: (err: ErrorEvent) => {
            finish(new Error(err.message || 'Live voice reply failed.'));
          },
          onclose: () => {
            if (!settled) {
              if (replyText.trim() || pcmChunks.length > 0) finish();
              else finish(new Error('Live voice session closed unexpectedly.'));
            }
          },
        },
      })
      .then((session) => {
        sessionRef = session;
        const turns = [
          ...history.slice(-4).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.text }],
          })),
          { role: 'user', parts: [{ text: userPrompt }] },
        ];
        session.sendClientContent({ turns, turnComplete: true });
      })
      .catch((err) => {
        finish(err instanceof Error ? err : new Error('Unable to connect to Gemini Live voice.'));
      });
  });
}

async function speakTextViaLiveApi(ai: GoogleGenAI, text: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const pcmChunks: Buffer[] = [];
    let sessionRef: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        sessionRef?.close();
      } catch {
        // Ignore close error
      }
      if (err) reject(err);
      else resolve(pcmChunks.length > 0 ? pcm24ToWavBase64(pcmChunks) : null);
    };

    const timer = setTimeout(() => {
      if (pcmChunks.length > 0) finish();
      else finish(new Error('Gemini Live TTS timed out.'));
    }, 15000);

    ai.live
      .connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
          systemInstruction:
            'You are a verbatim text-to-speech narrator. Speak the exact text provided by the user word for word in its original language (Bangla or English) with a warm, reassuring tone. Never answer, summarize, translate, or add extra words.',
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
              }
            }
            if (content?.turnComplete) {
              finish();
            }
          },
          onerror: (err: ErrorEvent) => {
            finish(new Error(err.message || 'Live TTS synthesis failed.'));
          },
          onclose: () => {
            if (!settled) {
              if (pcmChunks.length > 0) finish();
              else finish(new Error('Live TTS session closed unexpectedly.'));
            }
          },
        },
      })
      .then((session) => {
        sessionRef = session;
        session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: text.slice(0, 900) }] }],
          turnComplete: true,
        });
      })
      .catch((err) => {
        finish(err instanceof Error ? err : new Error('Unable to connect to Gemini Live TTS.'));
      });
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // 1. Maps Config (returns public browser Maps API key if configured, never GEMINI_API_KEY)
  app.get('/api/maps/config', (_req: Request, res: Response) => {
    const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
    res.json({
      configured: Boolean(mapsKey),
      apiKey: mapsKey,
    });
  });

  // 2. Google Places API (New) Server-Side Proxy (avoids CORS CF1)
  app.post('/api/places/search', async (req: Request, res: Response) => {
    const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
    if (!mapsKey) {
      res.status(503).json({
        error: 'Google Maps API key is not configured on this server.',
        configured: false,
      });
      return;
    }

    const { mode, textQuery, includedTypes, lat, lng, radiusMeters = 4500, openNow } = req.body as {
      mode?: 'nearby' | 'text';
      textQuery?: string;
      includedTypes?: string[];
      lat?: number;
      lng?: number;
      radiusMeters?: number;
      openNow?: boolean;
    };

    const fieldMask = [
      'places.id',
      'places.displayName',
      'places.formattedAddress',
      'places.shortFormattedAddress',
      'places.location',
      'places.nationalPhoneNumber',
      'places.internationalPhoneNumber',
      'places.currentOpeningHours',
      'places.rating',
      'places.userRatingCount',
      'places.googleMapsUri',
      'places.googleMapsLinks',
      'places.primaryType',
      'places.businessStatus',
      'places.accessibilityOptions',
      'places.restroom',
    ].join(',');

    try {
      const isNearby = mode === 'nearby' && typeof lat === 'number' && typeof lng === 'number';
      const endpoint = isNearby
        ? 'https://places.googleapis.com/v1/places:searchNearby'
        : 'https://places.googleapis.com/v1/places:searchText';

      const bodyPayload: Record<string, unknown> = isNearby
        ? {
            includedTypes: includedTypes && includedTypes.length > 0 ? includedTypes : ['pharmacy'],
            maxResultCount: 15,
            rankPreference: 'DISTANCE',
            languageCode: 'en',
            regionCode: 'bd',
            locationRestriction: {
              circle: {
                center: { latitude: lat, longitude: lng },
                radius: Math.min(Math.max(Number(radiusMeters) || 4000, 500), 25000),
              },
            },
          }
        : {
            textQuery: textQuery || 'pharmacy in Dhaka Bangladesh',
            pageSize: 15,
            languageCode: 'en',
            regionCode: 'bd',
            ...(openNow ? { openNow: true } : {}),
            ...(typeof lat === 'number' && typeof lng === 'number'
              ? {
                  locationBias: {
                    circle: {
                      center: { latitude: lat, longitude: lng },
                      radius: Math.min(Math.max(Number(radiusMeters) || 6000, 500), 40000),
                    },
                  },
                }
              : {}),
          };

      const gRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': mapsKey,
          'X-Goog-FieldMask': fieldMask,
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
        body: JSON.stringify(bodyPayload),
      });

      const data = (await gRes.json()) as {
        places?: Array<Record<string, unknown>>;
        error?: { code?: number; status?: string; message?: string };
      };

      if (!gRes.ok) {
        const isQuota = gRes.status === 429 || data?.error?.status === 'RESOURCE_EXHAUSTED';
        res.status(gRes.status).json({
          error: data?.error?.message || `Places API error (${gRes.status})`,
          quotaExceeded: isQuota,
          places: [],
        });
        return;
      }

      res.json({ places: data.places ?? [] });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Places search failed.',
        places: [],
      });
    }
  });

  // 3. Gemini Text Chat Endpoint
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not set. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { messages, language = 'en', contextHint } = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
      language?: string;
      contextHint?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    try {
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      const { response, modelUsed } = await generateContentWithFallback(ai, {
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildHeroraSystemPrompt(language, contextHint),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        text: response.text ?? '',
        model: modelUsed,
      });
    } catch (err: unknown) {
      const parsed = extractGeminiError(err, 'Gemini request failed.');
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 4. Gemini Push-to-Talk Voice Turn (Multimodal Audio Transcription -> Reason -> TTS WAV)
  app.post('/api/ai/voice-turn', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not set. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { audioBase64, mimeType = 'audio/webm', language = 'en', history = [] } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      language?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    if (!audioBase64) {
      res.status(400).json({ error: 'Audio payload is required.' });
      return;
    }

    // Strip codec suffixes (e.g., "audio/webm;codecs=opus" -> "audio/webm")
    const normalizedMimeType = mimeType.split(';')[0].trim() || 'audio/webm';
    const rawBuffer = Buffer.from(audioBase64, 'base64');
    const pcm16k = parseWavTo16kPcm(rawBuffer);

    try {
      // Step 1: Transcribe user speech using Gemini multimodal generateContent (or gemini-3.5-transcribe-live fallback)
      let userTranscript = '';
      let transcribeModel = 'gemini-4-hydrogen';

      try {
        const { response: transcribeResp, modelUsed } = await generateContentWithFallback(ai, {
          model: 'gemini-4-hydrogen',
          contents: {
            parts: [
              { inlineData: { mimeType: normalizedMimeType, data: audioBase64 } },
              {
                text:
                  language === 'bn'
                    ? 'Listen to this audio carefully and transcribe the spoken words accurately in Bangla script (or English if spoken in English). If there is no recognizable speech or only silence/noise, return exactly: [NO_SPEECH]. Return only the verbatim transcript without commentary.'
                    : 'Listen to this audio carefully and transcribe the spoken words accurately. If spoken in Bangla, transcribe in Bangla script; if spoken in English, transcribe in English. If there is no recognizable speech or only silence/noise, return exactly: [NO_SPEECH]. Return only the verbatim transcript without commentary.',
              },
            ],
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        transcribeModel = modelUsed;
        const rawTranscript = (transcribeResp.text ?? '').trim();
        userTranscript = rawTranscript === '[NO_SPEECH]' ? '' : rawTranscript;
      } catch (genErr: unknown) {
        if (pcm16k) {
          userTranscript = await transcribeAudioViaLiveApi(ai, pcm16k);
          transcribeModel = 'gemini-3.5-transcribe-live';
        } else {
          throw genErr;
        }
      }

      if (!userTranscript) {
        res.status(422).json({
          error:
            language === 'bn'
              ? 'অডিও থেকে স্পষ্ট কথা শোনা যায়নি। অনুগ্রহ করে মাইক্রোফোনের কাছে স্পষ্টভাবে বলুন এবং আবার চেষ্টা করুন।'
              : 'Could not recognize speech from the recording. Please speak clearly near your microphone and try again.',
        });
        return;
      }

      // Step 2 & 3: Generate reply + spoken WAV audio (with gemini-3.8-live fallback if generateContent/TTS quota is reached)
      let replyText = '';
      let replyModel = 'gemini-4-hydrogen';
      let replyAudioBase64: string | null = null;
      let ttsModel: string | null = null;
      let ttsWarning: string | undefined;

      try {
        const contents = [
          ...history.slice(-6).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.text }],
          })),
          { role: 'user', parts: [{ text: userTranscript }] },
        ];

        const { response: chatResp, modelUsed } = await generateContentWithFallback(ai, {
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: buildHeroraSystemPrompt(
              language,
              'Voice conversation mode — keep response warm, conversational, and concise (2-4 sentences).'
            ),
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });

        replyText = (chatResp.text ?? '').trim();
        replyModel = modelUsed;
      } catch {
        const liveResult = await generateVoiceReplyViaLiveApi(ai, userTranscript, language, history);
        replyText = liveResult.replyText;
        replyModel = 'gemini-3.8-live';
        if (liveResult.audioBase64) {
          replyAudioBase64 = liveResult.audioBase64;
          ttsModel = 'gemini-3.8-live';
        }
      }

      if (!replyText) {
        res.status(502).json({ error: 'HERORA did not receive a text reply from Gemini.' });
        return;
      }

      if (!replyAudioBase64) {
        try {
          const ttsResp = await ai.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: replyText,
                    speechMetadata: {
                      style: 'Warm, reassuring, clear female health companion',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          });

          const wavB64 = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (wavB64) {
            replyAudioBase64 = wavB64;
            ttsModel = 'gemini-3.8-flash-lite-tts';
          }
        } catch (ttsErr: unknown) {
          // Fall back to gemini-3.8-live speech synthesis if TTS quota is reached
          try {
            const liveAudio = await speakTextViaLiveApi(ai, replyText);
            if (liveAudio) {
              replyAudioBase64 = liveAudio;
              ttsModel = 'gemini-3.8-live';
            } else {
              ttsWarning = extractGeminiError(ttsErr, 'TTS synthesis unavailable').message;
            }
          } catch {
            ttsWarning = extractGeminiError(ttsErr, 'TTS synthesis unavailable').message;
          }
        }
      }

      res.json({
        userTranscript,
        replyText,
        audioBase64: replyAudioBase64,
        audioMimeType: replyAudioBase64 ? 'audio/wav' : null,
        ttsWarning: ttsWarning ?? null,
        models: {
          transcription: transcribeModel,
          reasoning: replyModel,
          tts: ttsModel,
        },
      });
    } catch (err: unknown) {
      const parsed = extractGeminiError(err, 'Voice processing failed.');
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 5. Gemini Standalone Text-to-Speech Replay Endpoint
  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const { text } = req.body as { text?: string };
    if (!text) {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }

    try {
      const ttsResp = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.slice(0, 1200),
                speechMetadata: {
                  style: 'Warm, calm, reassuring wellness companion',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const audioBase64 = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!audioBase64) {
        res.status(502).json({ error: 'Speech service returned no audio.' });
        return;
      }

      res.json({ audioBase64, audioMimeType: 'audio/wav', model: 'gemini-3.8-flash-lite-tts' });
    } catch (err: unknown) {
      try {
        const liveAudio = await speakTextViaLiveApi(ai, text);
        if (liveAudio) {
          res.json({ audioBase64: liveAudio, audioMimeType: 'audio/wav', model: 'gemini-3.8-live' });
          return;
        }
      } catch {
        // Return original error below
      }
      const parsed = extractGeminiError(err, 'TTS failed.');
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 6. Marketplace, Business, Admin Auth, Orders, Inquiries & Washroom Verification Store API
  app.get('/api/store', (_req: Request, res: Response) => {
    res.json(readStore());
  });

  // Seller creates a product -> enters as 'draft' or 'pending' approval (never directly 'approved')
  app.post('/api/products', (req: Request, res: Response) => {
    const store = readStore();
    const product = req.body as Record<string, unknown>;
    if (!product?.name || !product?.brand) {
      res.status(400).json({ error: 'Product name and brand are required.' });
      return;
    }
    const matchingSeller = store.sellers.find(
      (s) => s.id === product.sellerId || s.businessName === product.sellerName
    );
    const requestedStatus = product.approvalStatus === 'draft' ? 'draft' : 'pending';
    const sanitizedProduct: Record<string, unknown> = {
      ...product,
      listingSource: 'seller-listed',
      approvalStatus: requestedStatus,
      verifiedSeller: Boolean(matchingSeller?.verifiedPartner),
      createdAt: product.createdAt || new Date().toISOString().slice(0, 10),
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    store.customProducts.unshift(sanitizedProduct);
    if (typeof sanitizedProduct.imageUrl === 'string' && sanitizedProduct.imageUrl) {
      store.productImages[String(sanitizedProduct.id)] = sanitizedProduct.imageUrl;
    }
    writeStore(store);
    res.status(201).json({ product: sanitizedProduct });
  });

  // Seller updates own draft / rejected / listed product (cannot self-approve)
  app.patch('/api/seller/products/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const patch = req.body as Record<string, unknown>;
    const store = readStore();
    const existing = store.customProducts.find((p) => p.id === id && p.listingSource === 'seller-listed');
    if (!existing) {
      res.status(404).json({ error: 'Seller product not found.' });
      return;
    }
    const nextStatus =
      patch.approvalStatus === 'draft'
        ? 'draft'
        : patch.approvalStatus === 'pending'
        ? 'pending'
        : existing.approvalStatus;
    const safePatch: Record<string, unknown> = {
      ...patch,
      listingSource: 'seller-listed',
      approvalStatus: nextStatus === 'approved' ? 'pending' : nextStatus,
      rejectionReason: nextStatus === 'pending' ? '' : patch.rejectionReason ?? existing.rejectionReason,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    store.customProducts = store.customProducts.map((p) =>
      p.id === id ? { ...p, ...safePatch } : p
    );
    if (typeof safePatch.imageUrl === 'string' && safePatch.imageUrl) {
      store.productImages[id] = safePatch.imageUrl;
    }
    store.productOverrides[id] = {
      ...(store.productOverrides[id] ?? {}),
      ...safePatch,
    };
    writeStore(store);
    const updated = store.customProducts.find((p) => p.id === id);
    res.json({ ok: true, product: updated });
  });

  app.patch('/api/products/:id/image', (req: Request, res: Response) => {
    const { id } = req.params;
    const { imageUrl } = req.body as { imageUrl?: string };
    if (!imageUrl) {
      res.status(400).json({ error: 'imageUrl is required.' });
      return;
    }
    const store = readStore();
    store.productImages[id] = imageUrl;
    store.productOverrides[id] = {
      ...(store.productOverrides[id] ?? {}),
      imageUrl,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    store.customProducts = store.customProducts.map((p) =>
      p.id === id ? { ...p, imageUrl, lastUpdated: new Date().toISOString().slice(0, 10) } : p
    );
    writeStore(store);
    res.json({ ok: true, id });
  });

  app.patch('/api/products/:id/inventory', (req: Request, res: Response) => {
    const { id } = req.params;
    const { stockStatus, stockCount } = req.body as {
      stockStatus?: string;
      stockCount?: number;
    };
    const store = readStore();
    const patch: Record<string, unknown> = {
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    if (stockStatus) patch.stockStatus = stockStatus;
    if (typeof stockCount === 'number') patch.stockCount = stockCount;

    store.productOverrides[id] = {
      ...(store.productOverrides[id] ?? {}),
      ...patch,
    };
    store.customProducts = store.customProducts.map((p) =>
      p.id === id ? { ...p, ...patch } : p
    );
    writeStore(store);
    res.json({ ok: true, id });
  });

  app.post('/api/sellers', (req: Request, res: Response) => {
    const store = readStore();
    const seller = req.body as Record<string, unknown>;
    if (!seller?.businessName || !seller?.ownerName) {
      res.status(400).json({ error: 'Business name and owner name are required.' });
      return;
    }
    const sanitizedSeller: Record<string, unknown> = {
      ...seller,
      verifiedPartner: false,
      verificationStatus: 'pending',
    };
    store.sellers.unshift(sanitizedSeller);
    writeStore(store);
    res.status(201).json({ seller: sanitizedSeller });
  });

  // Admin Authentication & Authorized Marketplace Management Routes
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const { passcode } = req.body as { passcode?: string };
    if (!passcode || typeof passcode !== 'string') {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const supplied = Buffer.from(passcode.trim());
    const expected = Buffer.from(ADMIN_PASSCODE);
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    const token = signAdminToken();
    res.json({ authenticated: true, token });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    res.json({ authenticated: verifyAdminToken(token) });
  });

  app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
    const store = readStore();
    const product = req.body as Record<string, unknown>;
    if (!product?.name || !product?.brand) {
      res.status(400).json({ error: 'Product name and brand are required.' });
      return;
    }
    const newProduct: Record<string, unknown> = {
      ...product,
      id: product.id || `admin-prod-${Date.now()}`,
      listingSource: product.listingSource || 'admin-listed',
      approvalStatus: 'approved',
      createdAt: product.createdAt || new Date().toISOString().slice(0, 10),
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    store.customProducts.unshift(newProduct);
    if (typeof newProduct.imageUrl === 'string' && newProduct.imageUrl) {
      store.productImages[String(newProduct.id)] = newProduct.imageUrl;
    }
    writeStore(store);
    res.status(201).json({ product: newProduct });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
    const { id } = req.params;
    const patch = req.body as Record<string, unknown>;
    const store = readStore();
    const updatedPatch: Record<string, unknown> = {
      ...patch,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    store.productOverrides[id] = {
      ...(store.productOverrides[id] ?? {}),
      ...updatedPatch,
    };
    if (typeof patch.imageUrl === 'string') {
      if (patch.imageUrl.trim()) {
        store.productImages[id] = patch.imageUrl.trim();
      } else {
        delete store.productImages[id];
      }
    }
    store.customProducts = store.customProducts.map((p) =>
      p.id === id ? { ...p, ...updatedPatch } : p
    );
    writeStore(store);
    res.json({ ok: true, id, patch: updatedPatch });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
    const { id } = req.params;
    const store = readStore();
    store.customProducts = store.customProducts.filter((p) => p.id !== id);
    delete store.productOverrides[id];
    delete store.productImages[id];
    if (!store.deletedProductIds.includes(id)) {
      store.deletedProductIds.push(id);
    }
    writeStore(store);
    res.json({ ok: true, id });
  });

  app.patch('/api/admin/sellers/:id', requireAdmin, (req: Request, res: Response) => {
    const { id } = req.params;
    const { verificationStatus } = req.body as {
      verificationStatus?: 'pending' | 'verified' | 'rejected';
    };
    if (!verificationStatus) {
      res.status(400).json({ error: 'verificationStatus is required.' });
      return;
    }
    const store = readStore();
    const verifiedPartner = verificationStatus === 'verified';
    let targetBusinessName = '';
    store.sellers = store.sellers.map((s) => {
      if (s.id === id) {
        targetBusinessName = String(s.businessName || '');
        return { ...s, verificationStatus, verifiedPartner };
      }
      return s;
    });
    store.customProducts = store.customProducts.map((p) =>
      p.sellerId === id || (targetBusinessName && p.sellerName === targetBusinessName)
        ? { ...p, verifiedSeller: verifiedPartner }
        : p
    );
    writeStore(store);
    res.json({ ok: true, id, verificationStatus, verifiedPartner });
  });

  app.post('/api/admin/categories', requireAdmin, (req: Request, res: Response) => {
    const category = req.body as Record<string, unknown>;
    if (!category?.id || !category?.labelEn) {
      res.status(400).json({ error: 'Category id and labelEn are required.' });
      return;
    }
    const store = readStore();
    if (!store.customCategories.some((c) => c.id === category.id)) {
      store.customCategories.push({ ...category, custom: true });
      writeStore(store);
    }
    res.status(201).json({ category });
  });

  app.post('/api/admin/brands', requireAdmin, (req: Request, res: Response) => {
    const { brand } = req.body as { brand?: string };
    if (!brand?.trim()) {
      res.status(400).json({ error: 'Brand name is required.' });
      return;
    }
    const clean = brand.trim();
    const store = readStore();
    if (!store.customBrands.includes(clean)) {
      store.customBrands.push(clean);
      writeStore(store);
    }
    res.status(201).json({ brand: clean });
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    const store = readStore();
    const order = req.body as Record<string, unknown>;
    if (!order?.customerName || !order?.customerPhone || !Array.isArray(order?.items) || order.items.length === 0) {
      res.status(400).json({ error: 'Customer name, phone, and at least one item are required.' });
      return;
    }
    store.orders.unshift(order);
    writeStore(store);
    res.status(201).json({ order, persisted: true });
  });

  app.patch('/api/orders/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body as { status?: string };
    const store = readStore();
    store.orders = store.orders.map((o) => (o.id === id ? { ...o, status } : o));
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/inquiries', (req: Request, res: Response) => {
    const store = readStore();
    const inquiry = req.body as Record<string, unknown>;
    if (!inquiry?.senderName || !inquiry?.message) {
      res.status(400).json({ error: 'Sender name and message are required.' });
      return;
    }
    store.inquiries.unshift(inquiry);
    writeStore(store);
    res.status(201).json({ inquiry });
  });

  app.post('/api/washrooms/reviews', (req: Request, res: Response) => {
    const store = readStore();
    const review = req.body as Record<string, unknown>;
    if (!review?.placeName || !review?.area) {
      res.status(400).json({ error: 'Place name and area are required.' });
      return;
    }
    store.washroomReviews.unshift(review);
    writeStore(store);
    res.status(201).json({ review });
  });

  // Frontend serving: Vite middleware in dev, static dist/ in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);

  // 7. WebSocket Bridge for Gemini Live API (Talk with HERORA Two-Way Voice)
  const wss = new WebSocketServer({ server, path: '/ws/herora-live' });

  wss.on('connection', async (clientWs, req) => {
    const url = new URL(req.url || '/ws/herora-live', `http://${req.headers.host}`);
    const language = url.searchParams.get('lang') === 'bn' ? 'bn' : 'en';
    const ai = getGeminiClient();

    if (!ai) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          message: 'GEMINI_API_KEY is not configured on the server.',
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    try {
      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildHeroraSystemPrompt(
            language,
            'Real-time voice session. Speak warmly, empathetically, and concisely (2-3 sentences per turn).'
          ),
        },
        callbacks: {
          onopen: () => {
            // Wait for setupComplete (ai.live.connect resolution) before notifying clientWs ready
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== clientWs.OPEN) return;
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({
                  type: 'inputTranscript',
                  text: content.inputTranscription.text,
                })
              );
            }

            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({
                  type: 'outputTranscript',
                  text: content.outputTranscription.text,
                })
              );
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(
                  JSON.stringify({
                    type: 'audio',
                    data: part.inlineData.data,
                  })
                );
              }
            }

            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ type: 'interrupted' }));
            }

            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ type: 'turnComplete' }));
            }
          },
          onerror: (err: ErrorEvent) => {
            if (clientWs.readyState === clientWs.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: 'error',
                  message: err.message || 'Live voice session encountered an error.',
                })
              );
            }
          },
          onclose: (ev: CloseEvent) => {
            if (ev.code && ev.code !== 1000) {
              console.error(`[HERORA Live WS] closed code=${ev.code} reason=${ev.reason}`);
            }
            if (clientWs.readyState === clientWs.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: 'closed',
                  code: ev.code,
                  reason: ev.reason || undefined,
                })
              );
            }
          },
        },
      });
      if (clientWs.readyState === clientWs.OPEN) {
        clientWs.send(JSON.stringify({ type: 'ready' }));
      }
    } catch (err: unknown) {
      if (clientWs.readyState === clientWs.OPEN) {
        clientWs.send(
          JSON.stringify({
            type: 'error',
            message: err instanceof Error ? err.message : 'Unable to connect to Gemini Live voice.',
          })
        );
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          text?: string;
        };
        if (msg.type === 'audio' && msg.audio) {
          session.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (msg.type === 'text' && msg.text) {
          session.sendClientContent({
            turns: [{ role: 'user', parts: [{ text: msg.text }] }],
            turnComplete: true,
          });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on('close', () => {
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`HERORA AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HERORA server:', err);
  process.exit(1);
});
