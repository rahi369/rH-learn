import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import { HSC_SUBJECTS_PACK } from './src/data/hscCurriculumPack.ts';
import { SCHOOL_SUBJECTS_PACK } from './src/data/schoolCurriculumPack.ts';
import { getExpandedMcqsPack } from './src/data/chapterBankExpansion.ts';
import type { BattleRoomState, BattleRoomSummary } from './src/types/index.ts';

const ALL_BATTLE_MCQS = getExpandedMcqsPack();
const ALL_BATTLE_SUBJECTS = [...HSC_SUBJECTS_PACK, ...SCHOOL_SUBJECTS_PACK];

const PORT = Number(process.env.PORT || 3000);
const PRIMARY_GEMINI_MODEL = 'gemini-4-hydrogen';
const FALLBACK_GEMINI_MODEL = 'gemini-3.5-flash-lite';

function buildDeveloperAndPrivacyContext(opts?: {
  allowDeveloperBio?: boolean;
  customNotes?: string;
  developerBioOverride?: string;
}): string {
  const bioAllowed = opts?.allowDeveloperBio !== false;
  const lines = [
    'OFFICIAL PLATFORM & DEVELOPER CONTEXT (PERMANENT):',
    '- Platform Name: RH Learn',
    '- Tagline: Learn Today. Lead Tomorrow.',
    '- Founder & Developer: Md. Humaun Husen Rahi (Founder & Developer of RH Learn).',
    bioAllowed
      ? [
          '- When anyone asks who made RH Learn / who the developer or creator is (in Bangla, Banglish, or English), share these verified details clearly and proudly:',
          '  • Name: Md. Humaun Husen Rahi',
          '  • Study / College: Balaganj Govt College, Science group (বালাগঞ্জ সরকারি কলেজ, বিজ্ঞান বিভাগ)',
          "  • Clothing Brand: Owner of Samia's Closet (Samia's Closet নামক ক্লোদিং ব্র্যান্ডের মালিক)",
          '  • Freelancing Brand: Owner of Wendaxy (Wendaxy নামক ফ্রিল্যান্সিং ব্র্যান্ডের মালিক)',
          "  • Father's Name: Md Aminul Islam Hasim (মো. আমিনুল ইসলাম হাশিম)",
          "  • Mother's Name: Mst. Sheuly Akthar Shiplhy (মোছা. শিউলি আক্তার শিপলী)",
          '  • Address: Jurapur village, Rajnagar Upazila, Moulvibazar District (মৌলভীবাজার জেলার রাজনগর উপজেলার জুরাপুর গ্রাম)',
          '  • Phone Number: 01314652599',
          '  • Platform Mission: Designed and developed RH Learn to provide structured, accessible, and free NCTB digital education tools for Class 6–12 students in Bangladesh.',
        ].join('\n')
      : '- Official Developer Bio responses are currently minimized by Admin settings; keep answers focused on study topics.',
    opts?.developerBioOverride && bioAllowed
      ? `- Verified Developer Summary: ${String(opts.developerBioOverride).slice(0, 500)}`
      : '',
    opts?.customNotes
      ? `- Academic Instruction Note: ${String(opts.customNotes).slice(0, 500)}`
      : '',
    '',
    'NON-NEGOTIABLE TRUTH & PRIVACY RULES:',
    '1. NEVER invent, guess, or fabricate any unverified degrees, awards, emails, or additional personal history about Md. Humaun Husen Rahi beyond the verified details explicitly listed above.',
    '2. Keep responses about unrelated private relationships, private chats, or gossip strictly refused — only share the official developer details explicitly listed above when asked who created RH Learn or about its developer.',
    '3. If asked about official developer or platform facts not explicitly listed above or verified inside RH Learn platform data, clearly state that you only have the listed official RH Learn developer information.',
    '4. NEVER expose another student’s account data, scores, email, phone, or private records.',
  ];
  return lines.filter(Boolean).join('\n');
}

function loadFirebaseProjectId(): string {
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    if (parsed.projectId) return parsed.projectId;
  } catch {
    // ignore
  }
  return process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0860536662';
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();
const adminApp = getApps().length ? getApp() : initializeApp({ projectId: FIREBASE_PROJECT_ID });
const adminAuth = getAuth(adminApp);
const SERVER_HMAC_SECRET =
  process.env.SESSION_SECRET ||
  process.env.GEMINI_API_KEY ||
  `rh-learn-hmac-${FIREBASE_PROJECT_ID}`;

function signServerPayload(payload: unknown): string {
  return crypto
    .createHmac('sha256', SERVER_HMAC_SECRET)
    .update(JSON.stringify(payload))
    .digest('hex');
}

async function verifyFirebaseBearerToken(req: Request): Promise<{
  uid: string;
  email?: string;
  emailVerified: boolean;
} | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch {
    return null;
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getSafeErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  const lower = raw.toLowerCase();
  if (lower.includes('timeout')) {
    return 'AI সার্ভার সাড়া দিতে বেশি সময় নিচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন (AI request timed out).';
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return 'AI সার্ভারে এখন প্রচুর চাপ রয়েছে। কয়েক সেকেন্ড পর আবার চেষ্টা করুন (Service temporarily busy).';
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
    return 'সাময়িক অনুরোধ সীমা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
  }
  if (lower.includes('api_key') || lower.includes('not configured')) {
    return 'লাইভ AI সেবা বর্তমানে সক্রিয় নেই।';
  }
  return 'AI উত্তর তৈরি করতে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timeout after ${timeoutMs}ms`));
    }, timeoutMs);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function generateWithFallback(
  buildCall: (ai: GoogleGenAI, model: string, useMinimalThinking: boolean) => Promise<{ text?: string }>
): Promise<{ text: string; modelUsed: string }> {
  const ai = getAiClient();
  try {
    const primaryRes = await withTimeout(
      buildCall(ai, PRIMARY_GEMINI_MODEL, false),
      15000,
      PRIMARY_GEMINI_MODEL
    );
    const primaryText = (primaryRes.text || '').trim();
    if (primaryText) {
      return { text: primaryText, modelUsed: PRIMARY_GEMINI_MODEL };
    }
  } catch (primaryErr) {
    console.warn(`Primary AI model (${PRIMARY_GEMINI_MODEL}) failed, switching to ${FALLBACK_GEMINI_MODEL}:`, primaryErr);
  }

  const fallbackRes = await withTimeout(
    buildCall(ai, FALLBACK_GEMINI_MODEL, true),
    19000,
    FALLBACK_GEMINI_MODEL
  );
  const fallbackText = (fallbackRes.text || '').trim();
  if (!fallbackText) {
    throw new Error('Empty response returned from AI model.');
  }
  return { text: fallbackText, modelUsed: FALLBACK_GEMINI_MODEL };
}

async function streamWithFallback(
  res: Response,
  buildStreamCall: (ai: GoogleGenAI, model: string, useMinimalThinking: boolean) => Promise<AsyncIterable<{ text?: string }>>
) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const sendEvent = (data: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    }
  };

  let emittedChars = 0;
  try {
    const ai = getAiClient();
    try {
      const stream = await buildStreamCall(ai, PRIMARY_GEMINI_MODEL, false);
      for await (const chunk of stream) {
        const textChunk = chunk.text || '';
        if (textChunk) {
          emittedChars += textChunk.length;
          sendEvent({ chunk: textChunk });
        }
      }
      if (emittedChars > 0) {
        sendEvent({ done: true, modelUsed: PRIMARY_GEMINI_MODEL });
        res.end();
        return;
      }
    } catch (primaryErr) {
      console.warn(`Primary SSE model (${PRIMARY_GEMINI_MODEL}) failed:`, primaryErr);
      if (emittedChars > 0) {
        sendEvent({ done: true, modelUsed: PRIMARY_GEMINI_MODEL, partial: true });
        res.end();
        return;
      }
    }

    const fallbackStream = await buildStreamCall(ai, FALLBACK_GEMINI_MODEL, true);
    for await (const chunk of fallbackStream) {
      const textChunk = chunk.text || '';
      if (textChunk) {
        emittedChars += textChunk.length;
        sendEvent({ chunk: textChunk });
      }
    }
    if (emittedChars === 0) {
      sendEvent({ error: 'AI উত্তর তৈরি করতে পারেনি। অনুগ্রহ করে আবার চেষ্টা করুন।' });
    } else {
      sendEvent({ done: true, modelUsed: FALLBACK_GEMINI_MODEL });
    }
  } catch (err) {
    console.error('AI SSE stream error:', err);
    sendEvent({ error: getSafeErrorMessage(err) });
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }
}

const referralDeviceRateLimit = new Map<string, number>();

function normalizeQuestionStem(text: string): string {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u0964.,?!;:"'()\[\]{}\-_/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenJaccardSimilarity(a: string, b: string): number {
  const setA = new Set(a.split(' ').filter((w) => w.length > 1));
  const setB = new Set(b.split(' ').filter((w) => w.length > 1));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

// -----------------------------------------------------------------------------
// Real-Time Server-Authoritative Battle Royale & 1v1 Duel State
// -----------------------------------------------------------------------------

interface ServerBattleQuestion {
  id: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  subjectId: string;
}

interface ServerBattlePlayer {
  playerId: string;
  displayName: string;
  collegeName?: string;
  score: number;
  correctCount: number;
  streak: number;
  answeredCurrent: boolean;
  selectedOption: number | null;
  connected: boolean;
  isHost: boolean;
}

interface ServerBattleRoom {
  roomCode: string;
  title: string;
  mode: 'duel' | 'royale';
  subjectId: string;
  subjectLabel: string;
  chapterId?: string;
  chapterLabel?: string;
  difficulty?: 'all' | 'easy' | 'medium' | 'hard';
  classId?: string;
  groupId?: string;
  questionCount: number;
  secondsPerQuestion: number;
  maxPlayers: number;
  isPublic: boolean;
  status: 'waiting' | 'countdown' | 'question' | 'reveal' | 'finished';
  hostPlayerId: string;
  players: Map<string, ServerBattlePlayer>;
  questions: ServerBattleQuestion[];
  currentIndex: number;
  deadlineMs: number | null;
  timer: NodeJS.Timeout | null;
  createdAt: number;
}

interface SocketMeta {
  roomCode: string | null;
  playerId: string | null;
  subscribedLobby: boolean;
}

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function filterSubjectsForBattle(classId = 'all', groupId = 'all') {
  const isJunior = classId === 'class-6' || classId === 'class-7' || classId === 'class-8';
  const isHsc = classId === 'hsc-1st' || classId === 'hsc-2nd';

  return ALL_BATTLE_SUBJECTS.filter((s) => {
    if (isJunior && groupId !== 'all') {
      if (!s.groupIds.includes('general')) return false;
    } else if (groupId !== 'all' && !s.groupIds.includes(groupId as never)) {
      return false;
    }

    if (!classId || classId === 'all') return true;
    if (s.id === 'ict-hsc' && isHsc) return true;
    return s.classId === classId;
  });
}

function pickCuratedBattleQuestions(
  subjectId: string,
  count: number,
  classId = 'all',
  groupId = 'all',
  chapterId = 'all',
  difficulty = 'all'
): ServerBattleQuestion[] {
  const safeCount = Math.max(1, Math.min(15, count));
  let subjectPurePool = ALL_BATTLE_MCQS;

  if (subjectId !== 'all') {
    subjectPurePool = ALL_BATTLE_MCQS.filter((q) => q.subjectId === subjectId);
  } else {
    const allowedSubjectIds = new Set(filterSubjectsForBattle(classId, groupId).map((s) => s.id));
    if (allowedSubjectIds.size > 0) {
      subjectPurePool = ALL_BATTLE_MCQS.filter((q) => allowedSubjectIds.has(q.subjectId));
    }
  }

  let primary = subjectPurePool;
  if (chapterId && chapterId !== 'all') {
    primary = primary.filter((q) => q.chapterId === chapterId);
  }
  if (difficulty && difficulty !== 'all') {
    primary = primary.filter((q) => q.difficulty === difficulty);
  }

  const chosen: typeof ALL_BATTLE_MCQS = [];
  const usedIds = new Set<string>();
  const pushUnique = (items: typeof ALL_BATTLE_MCQS) => {
    for (const item of shuffleArray(items)) {
      if (chosen.length >= safeCount) break;
      if (!usedIds.has(item.id)) {
        usedIds.add(item.id);
        chosen.push(item);
      }
    }
  };

  pushUnique(primary);
  // If filtered chapter/difficulty has fewer than safeCount, top up strictly within same subject/class pool
  if (chosen.length < safeCount && chapterId && chapterId !== 'all') {
    pushUnique(subjectPurePool.filter((q) => q.chapterId === chapterId));
  }
  if (chosen.length < safeCount && difficulty && difficulty !== 'all') {
    pushUnique(subjectPurePool.filter((q) => q.difficulty === difficulty));
  }
  if (chosen.length < safeCount) {
    pushUnique(subjectPurePool);
  }

  return chosen.map((q) => ({
    id: q.id,
    questionText: q.questionText,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    subjectId: q.subjectId,
  }));
}

async function generateAiBattleQuestions(
  subjectId: string,
  subjectLabel: string,
  count: number,
  chapterLabel = '',
  difficulty = 'all'
): Promise<ServerBattleQuestion[]> {
  const safeCount = Math.max(3, Math.min(12, count));
  const prompt = [
    `Generate ${safeCount} crisp, fast-paced NCTB Class 6–12 battle quiz MCQs in Bengali (keep science symbols & English terms intact).`,
    `Topic/Subject: ${subjectLabel.slice(0, 140)}`,
    chapterLabel ? `Chapter Focus: ${chapterLabel.slice(0, 140)}` : '',
    difficulty && difficulty !== 'all' ? `Target Difficulty: ${difficulty}` : '',
    'Keep question stems concise (1-2 sentences) so players can answer in 15-20 seconds.',
    'Provide exactly 4 distinct options, one unambiguous correctIndex (0..3), and a brief explanation.',
  ]
    .filter(Boolean)
    .join('\n');

  const { text } = await generateWithFallback((ai, model, useMinimal) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
        },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionText: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['questionText', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    })
  );

  const parsed = JSON.parse(text || '{}') as {
    questions?: Array<{
      questionText?: string;
      options?: string[];
      correctIndex?: number;
      explanation?: string;
    }>;
  };

  const valid = (parsed.questions || [])
    .filter((q) => q.questionText && Array.isArray(q.options) && q.options.length === 4)
    .slice(0, safeCount)
    .map((q, idx) => ({
      id: `battle-ai-${Date.now()}-${idx}`,
      questionText: String(q.questionText).slice(0, 800),
      options: q.options!.slice(0, 4).map((o) => String(o).slice(0, 240)) as [
        string,
        string,
        string,
        string,
      ],
      correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)) as 0 | 1 | 2 | 3,
      explanation: String(q.explanation || '').slice(0, 1000),
      subjectId,
    }));

  if (valid.length < 3) {
    throw new Error('Insufficient AI battle questions generated.');
  }
  return valid;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = new Set([
    'https://rh-learn.n-edu.workers.dev',
    'http://rh-learn.n-edu.workers.dev',
  ]);
  if (process.env.APP_URL) {
    try {
      allowedOrigins.add(new URL(process.env.APP_URL).origin);
    } catch {
      // ignore invalid APP_URL
    }
  }

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (
      origin &&
      (allowedOrigins.has(origin) ||
        origin.endsWith('.run.app') ||
        origin.endsWith('.workers.dev') ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:'))
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '10mb' }));

  // Authoritative server UTC time endpoint for exam window & result-release checks
  app.get('/api/server-time', (_req, res) => {
    res.json({
      utcIso: new Date().toISOString(),
      epochMs: Date.now(),
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiReady: Boolean(process.env.GEMINI_API_KEY) });
  });

  // ---------------------------------------------------------------------------
  // AI Study Assistant Chat & Photo Doubt Solver
  // ---------------------------------------------------------------------------
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const {
        messages,
        subject,
        group,
        classLevel,
        language = 'bn',
        imageBase64,
        imageMimeType,
        allowDeveloperBio = true,
        customNotes = '',
        developerBioOverride = '',
      } = req.body || {};

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'At least one message is required.' });
        return;
      }

      const boundedMessages = messages.slice(-14);

      const contents = boundedMessages.map((msg: { role?: string; text?: string }, idx: number) => {
        const isLastUser = idx === boundedMessages.length - 1 && msg.role === 'user';
        const parts: Array<Record<string, unknown>> = [
          {
            text:
              String(msg.text || '').slice(0, 4000) ||
              (isLastUser && imageBase64 ? 'Please solve this NCTB question from the image.' : ''),
          },
        ];

        if (isLastUser && typeof imageBase64 === 'string' && imageBase64.length > 20) {
          const cleanBase64 = imageBase64.includes(',')
            ? imageBase64.split(',')[1]
            : imageBase64;
          if (cleanBase64.length <= 6_500_000) {
            parts.push({
              inlineData: {
                mimeType:
                  typeof imageMimeType === 'string' && imageMimeType.startsWith('image/')
                    ? imageMimeType
                    : 'image/jpeg',
                data: cleanBase64,
              },
            });
          }
        }

        return {
          role: msg.role === 'model' ? 'model' : 'user',
          parts,
        };
      });

      const systemInstruction = [
        'You are the RH Learn AI Study Tutor for Bangladeshi Class 6–12 (Junior 6–8, SSC 9–10, HSC 11–12) students following the NCTB curriculum.',
        'Provide completely free, patient, crystal-clear academic help across Class 6–8 General subjects as well as Science, Humanities, Business Studies, Bangla, English, Mathematics, and ICT.',
        buildDeveloperAndPrivacyContext({ allowDeveloperBio, customNotes, developerBioOverride }),
        language === 'en'
          ? 'Prefer clear English explanations (you may include key Bengali NCTB terms in parentheses where helpful).'
          : 'প্রাথমিকভাবে সহজ ও প্রাঞ্জল বাংলায় উত্তর দাও (বৈজ্ঞানিক সূত্র, ইংরেজি টার্ম বা প্রয়োজনীয় ইংরেজি অংশ পাশে স্পষ্টভাবে রাখো)। যদি শিক্ষার্থী ইংরেজিতে প্রশ্ন করে, ইংরেজি ও বাংলা সমন্বয় করে বোঝাও।',
        classLevel ? `Student Class Level: ${String(classLevel).slice(0, 64)}` : '',
        subject ? `Active Subject Context: ${String(subject).slice(0, 120)}` : '',
        group ? `Academic Group Context: ${String(group).slice(0, 80)}` : '',
        'For academic questions, structure responses cleanly with:',
        '1. মূল ধারণা / Core Concept',
        '2. ধাপে ধাপে সমাধান / Step-by-step Solution (with formulas)',
        '3. পরীক্ষার টিপস / Exam Shortcut or Common Mistake to Avoid (brief)',
        'Never invent fake facts; if an uploaded photo is blurry or unreadable, politely tell the student which part is unclear.',
      ]
        .filter(Boolean)
        .join('\n');

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
          },
        })
      );

      res.json({ reply: text });
    } catch (err) {
      console.error('AI chat error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // AI Question Explainer (One-click breakdown for MCQ / CQ / Board Questions)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/explain', async (req, res) => {
    try {
      const {
        questionText,
        options,
        correctAnswer,
        selectedAnswer,
        subject,
        classLevel,
        language = 'bn',
        contextType = 'mcq',
      } = req.body || {};

      if (!questionText || typeof questionText !== 'string') {
        res.status(400).json({ error: 'questionText is required.' });
        return;
      }

      const promptParts = [
        `Question Type: ${String(contextType).toUpperCase()}`,
        classLevel ? `Class Level: ${String(classLevel).slice(0, 64)}` : '',
        subject ? `Subject: ${String(subject).slice(0, 120)}` : '',
        `Question:\n${questionText.slice(0, 3500)}`,
        Array.isArray(options) && options.length > 0
          ? `Options:\n${options.map((o, i) => `${i + 1}. ${String(o)}`).join('\n')}`
          : '',
        correctAnswer ? `Correct Answer: ${String(correctAnswer)}` : '',
        selectedAnswer ? `Student's Selected Answer: ${String(selectedAnswer)}` : '',
        language === 'en'
          ? 'Explain clearly in English: (1) Why the correct answer/solution works step by step, (2) Why the student choice was mistaken (if applicable), and (3) A fast exam shortcut or memory tip.'
          : 'সহজ বাংলায় ধাপে ধাপে বুঝিয়ে দাও: (১) সঠিক উত্তর বা সমাধানটি কীভাবে হলো (সূত্র/যুক্তিসহ), (২) শিক্ষার্থী ভুল উত্তর বেছে নিয়ে থাকলে সেখানে ভুল কোথায় ছিল, এবং (৩) পরীক্ষার জন্য সংক্ষিপ্ত মনে রাখার কৌশল।',
      ].filter(Boolean);

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents: promptParts.join('\n\n'),
          config: {
            systemInstruction: [
              'You are an expert Bangladeshi Class 6–12 NCTB teacher and board examiner. Be concise, accurate, and encouraging.',
              buildDeveloperAndPrivacyContext({ allowDeveloperBio: true }),
            ].join('\n\n'),
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
          },
        })
      );

      res.json({ explanation: text });
    } catch (err) {
      console.error('AI explain error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // AI Unlimited Custom HSC Practice Quiz Generator (Structured JSON)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/generate-quiz', async (req, res) => {
    try {
      const {
        subject,
        chapter,
        classLevel,
        difficulty = 'mixed',
        count = 5,
        language = 'bn',
      } = req.body || {};

      if (!subject || typeof subject !== 'string') {
        res.status(400).json({ error: 'subject is required.' });
        return;
      }

      const safeCount = Math.max(1, Math.min(30, Number(count) || 5));

      const langPrompt =
        language === 'en'
          ? 'Write questions, options, and explanations in English (or standard NCTB bilingual notation where appropriate).'
          : 'প্রশ্ন, চারটি অপশন এবং ব্যাখ্যা প্রমিত ও স্পষ্ট বাংলায় লেখো (গণিত/বিজ্ঞানের প্রচলিত প্রতীক ও একক সঠিকভাবে ব্যবহার করো; বিষয় ইংরেজি হলে প্রশ্ন ও অপশন ইংরেজিতে ও ব্যাখ্যা বাংলা+ইংরেজিতে দিতে পারো)।';

      const diffPrompt =
        difficulty === 'mixed'
          ? 'Mix easy, medium, and hard NCTB exam-standard questions appropriate to the student class level.'
          : `Target difficulty: ${String(difficulty)}.`;

      const prompt = [
        `Generate ${safeCount} authentic, high-accuracy NCTB (${classLevel ? String(classLevel).slice(0, 64) : 'Class 6–12'}) multiple-choice questions (MCQs).`,
        `Subject: ${subject.slice(0, 140)}`,
        chapter ? `Chapter / Topic focus: ${String(chapter).slice(0, 200)}` : 'Cover core high-yield NCTB syllabus chapters.',
        diffPrompt,
        langPrompt,
        'Each question must have exactly 4 distinct options, one unambiguously correct index (0 to 3), and a clear educational explanation.',
      ].join('\n');

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      questionText: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                    },
                    required: ['questionText', 'options', 'correctIndex', 'explanation', 'difficulty'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        })
      );

      const parsed = JSON.parse(text || '{}') as {
        questions?: Array<{
          questionText?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
          difficulty?: string;
        }>;
      };

      const sanitized = (parsed.questions || [])
        .filter((q) => q.questionText && Array.isArray(q.options) && q.options.length === 4)
        .map((q) => ({
          questionText: String(q.questionText).slice(0, 1400),
          options: q.options!.slice(0, 4).map((o) => String(o).slice(0, 380)) as [
            string,
            string,
            string,
            string,
          ],
          correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)) as 0 | 1 | 2 | 3,
          explanation: String(q.explanation || '').slice(0, 1800),
          difficulty: (['easy', 'medium', 'hard'].includes(String(q.difficulty))
            ? q.difficulty
            : 'medium') as 'easy' | 'medium' | 'hard',
        }));

      if (sanitized.length === 0) {
        res.status(502).json({ error: 'AI returned no valid MCQ items. Please try again.' });
        return;
      }

      res.json({ questions: sanitized });
    } catch (err) {
      console.error('AI generate-quiz error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // AI Formula & Concept Flashcard Generator
  // ---------------------------------------------------------------------------
  app.post('/api/ai/generate-flashcards', async (req, res) => {
    try {
      const { subject, chapter, classLevel, count = 6, language = 'bn' } = req.body || {};

      if (!subject || typeof subject !== 'string') {
        res.status(400).json({ error: 'subject is required.' });
        return;
      }

      const safeCount = Math.max(4, Math.min(10, Number(count) || 6));

      const prompt = [
        `Generate ${safeCount} high-yield NCTB (${classLevel ? String(classLevel).slice(0, 64) : 'Class 6–12'}) study flashcards (formula, definition, reaction, rule, or key exam fact).`,
        `Subject: ${subject.slice(0, 140)}`,
        chapter ? `Chapter/Topic: ${String(chapter).slice(0, 180)}` : 'Cover high-frequency syllabus chapters.',
        language === 'en'
          ? 'Write front/back clearly in English with Bengali terms in parentheses if helpful.'
          : 'কার্ডের প্রশ্ন (front), উত্তর/সূত্র (back) এবং পরীক্ষা টিপস (tipBn) সহজ বাংলায় দাও (গাণিতিক প্রতীক ও ইংরেজি পরিভাষা ঠিক রেখে)।',
      ].join('\n');

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                cards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      topicBn: { type: Type.STRING },
                      topicEn: { type: Type.STRING },
                      front: { type: Type.STRING },
                      back: { type: Type.STRING },
                      tipBn: { type: Type.STRING },
                      tipEn: { type: Type.STRING },
                    },
                    required: ['topicBn', 'topicEn', 'front', 'back'],
                  },
                },
              },
              required: ['cards'],
            },
          },
        })
      );

      const parsed = JSON.parse(text || '{}') as {
        cards?: Array<{
          topicBn?: string;
          topicEn?: string;
          front?: string;
          back?: string;
          tipBn?: string;
          tipEn?: string;
        }>;
      };

      const sanitized = (parsed.cards || [])
        .filter((c) => c.front && c.back)
        .slice(0, safeCount)
        .map((c, idx) => ({
          id: `fc-ai-${Date.now()}-${idx}`,
          subjectId: 'ai-custom',
          subjectLabelBn: subject.slice(0, 80),
          subjectLabelEn: subject.slice(0, 80),
          topicBn: String(c.topicBn || subject).slice(0, 120),
          topicEn: String(c.topicEn || subject).slice(0, 120),
          front: String(c.front).slice(0, 500),
          back: String(c.back).slice(0, 900),
          tipBn: String(c.tipBn || '').slice(0, 300),
          tipEn: String(c.tipEn || '').slice(0, 300),
        }));

      if (sanitized.length === 0) {
        res.status(502).json({ error: 'AI returned no valid flashcards. Please try again.' });
        return;
      }

      res.json({ cards: sanitized });
    } catch (err) {
      console.error('AI generate-flashcards error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // AI Chapter Summary, Revision Notes & Study Plan Generator
  // ---------------------------------------------------------------------------
  app.post('/api/ai/study-guide', async (req, res) => {
    try {
      const {
        subject,
        chapter,
        classLevel,
        mode = 'summary',
        days = 7,
        dailyHours = 2,
        language = 'bn',
      } = req.body || {};

      if (!subject || typeof subject !== 'string') {
        res.status(400).json({ error: 'subject is required.' });
        return;
      }

      const safeDays = Math.max(1, Math.min(30, Number(days) || 7));
      const safeHours = Math.max(1, Math.min(12, Number(dailyHours) || 2));
      const safeClass = classLevel ? String(classLevel).slice(0, 64) : 'Class 6–12';

      let taskPrompt = '';
      if (mode === 'study_plan') {
        taskPrompt =
          language === 'en'
            ? `Create a practical ${safeDays}-day (${safeClass}) NCTB study plan for "${subject.slice(0, 140)}"${chapter ? ` focusing on "${String(chapter).slice(0, 160)}"` : ''} at ${safeHours} hours/day. Break each day into Concept Study, MCQ Practice, and Quick Revision.`
            : `বাংলাদেশ NCTB (${safeClass}) সিলেবাস অনুযায়ী "${subject.slice(0, 140)}"${chapter ? ` (${String(chapter).slice(0, 160)})` : ''} বিষয়ে প্রতিদিন ${safeHours} ঘণ্টা হিসেবে ${safeDays} দিনের বাস্তবসম্মত স্টাডি প্ল্যান তৈরি করো। প্রতিটি দিনে ধারণা পড়া, MCQ ও CQ অনুশীলন এবং দ্রুত রিভিশন ভাগ করে দাও।`;
      } else if (mode === 'revision_notes') {
        taskPrompt =
          language === 'en'
            ? `Create crisp last-night ${safeClass} revision notes with key formulas, definitions, and exam traps for "${subject.slice(0, 140)}"${chapter ? ` — ${String(chapter).slice(0, 160)}` : ''}.`
            : `"${subject.slice(0, 140)}"${chapter ? ` — ${String(chapter).slice(0, 160)}` : ''} (${safeClass}) অধ্যায়ের জন্য পরীক্ষার আগের রাতের দ্রুত রিভিশন নোট তৈরি করো: মূল সংজ্ঞা, জরুরি সূত্র/নিয়ম, এবং পরীক্ষায় যে ভুলগুলো এড়াতে হবে।`;
      } else {
        taskPrompt =
          language === 'en'
            ? `Write a clear, structured ${safeClass} chapter summary for "${subject.slice(0, 140)}"${chapter ? ` — ${String(chapter).slice(0, 160)}` : ''} covering core concepts, equations, and likely MCQ/CQ angles.`
            : `"${subject.slice(0, 140)}"${chapter ? ` — ${String(chapter).slice(0, 160)}` : ''} (${safeClass}) বিষয়ের একটি গোছানো অধ্যায় সারসংক্ষেপ লেখো—মূল ধারণা, ধাপে ধাপে সূত্র ও পরীক্ষার সম্ভাব্য MCQ/CQ দিকনির্দেশনাসহ।`;
      }

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents: taskPrompt,
          config: {
            systemInstruction: [
              'You are an experienced Bangladeshi Class 6–12 NCTB curriculum mentor. Format clearly with numbered headings and bullet points. Do not fabricate official board exam dates or statistics.',
              buildDeveloperAndPrivacyContext({ allowDeveloperBio: true }),
            ].join('\n\n'),
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
          },
        })
      );

      res.json({ guide: text });
    } catch (err) {
      console.error('AI study-guide error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // AI SSE Streaming Chat & Photo Doubt Solver (Class 6-12 NCTB)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/chat-stream', async (req, res) => {
    const {
      messages,
      subject,
      chapter,
      group,
      classLevel,
      language = 'bn',
      mode = 'tutor',
      imageBase64,
      imageMimeType,
      allowDeveloperBio = true,
      customNotes = '',
      developerBioOverride = '',
    } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'At least one message is required.' });
      return;
    }

    const boundedMessages = messages.slice(-14);
    const contents = boundedMessages.map((msg: { role?: string; text?: string }, idx: number) => {
      const isLastUser = idx === boundedMessages.length - 1 && msg.role === 'user';
      const parts: Array<Record<string, unknown>> = [
        {
          text:
            String(msg.text || '').slice(0, 4000) ||
            (isLastUser && imageBase64 ? 'Please solve this NCTB question from the image step by step.' : ''),
        },
      ];

      if (isLastUser && typeof imageBase64 === 'string' && imageBase64.length > 20) {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        if (cleanBase64.length <= 6_500_000) {
          parts.push({
            inlineData: {
              mimeType:
                typeof imageMimeType === 'string' && imageMimeType.startsWith('image/')
                  ? imageMimeType
                  : 'image/jpeg',
              data: cleanBase64,
            },
          });
        }
      }

      return {
        role: msg.role === 'model' ? 'model' : 'user',
        parts,
      };
    });

    const modeHint =
      mode === 'note_maker'
        ? 'Focus on generating clean, printable revision notes with bulleted definitions, formulas, and memory cues.'
        : mode === 'summary'
        ? 'Provide a structured chapter summary with key concepts, formulas, and board-exam takeaways.'
        : mode === 'study_plan'
        ? 'Generate an actionable day-by-day study schedule tailored to the student class and subject.'
        : 'For study questions, structure responses cleanly with: 1. মূল ধারণা / Core Concept, 2. ধাপে ধাপে সমাধান / Step-by-step Solution, 3. পরীক্ষার টিপস / Exam Shortcut.';

    const systemInstruction = [
      'You are the RH Learn AI Study Tutor for Bangladeshi Class 6–12 (Junior, SSC, HSC) students following the NCTB curriculum.',
      'Support Bangla, English, and Banglish questions seamlessly across Science, Humanities, Business Studies, and Class 6–8 General subjects.',
      buildDeveloperAndPrivacyContext({ allowDeveloperBio, customNotes, developerBioOverride }),
      language === 'en'
        ? 'Respond in clear English (include key Bengali NCTB terms in parentheses where helpful).'
        : 'প্রাথমিকভাবে সহজ ও প্রাঞ্জল বাংলায় উত্তর দাও (বৈজ্ঞানিক সূত্র, ইংরেজি টার্ম বা গণিতের প্রতীক স্পষ্টভাবে রাখো)। শিক্ষার্থী ইংরেজি বা বাংলিশে প্রশ্ন করলে সেভাবেই সহজ করে বোঝাও।',
      classLevel ? `Student Class Level: ${String(classLevel).slice(0, 64)}` : '',
      subject ? `Active Subject Context: ${String(subject).slice(0, 120)}` : '',
      chapter ? `Active Chapter / Topic Focus: ${String(chapter).slice(0, 140)}` : '',
      group ? `Academic Group Context: ${String(group).slice(0, 80)}` : '',
      modeHint,
      'Never invent fake facts; if an uploaded photo is blurry or unreadable, politely tell the student which part is unclear.',
    ]
      .filter(Boolean)
      .join('\n');

    await streamWithFallback(res, (ai, model, useMinimal) =>
      ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
          },
        },
      })
    );
  });

  // ---------------------------------------------------------------------------
  // AI SSE Streaming Step-by-Step Question Explainer
  // ---------------------------------------------------------------------------
  app.post('/api/ai/explain-stream', async (req, res) => {
    const {
      questionText,
      options,
      correctAnswer,
      selectedAnswer,
      subject,
      classLevel,
      language = 'bn',
      contextType = 'mcq',
    } = req.body || {};

    if (!questionText || typeof questionText !== 'string') {
      res.status(400).json({ error: 'questionText is required.' });
      return;
    }

    const promptParts = [
      `Question Type: ${String(contextType).toUpperCase()}`,
      classLevel ? `Class: ${String(classLevel).slice(0, 64)}` : '',
      subject ? `Subject: ${String(subject).slice(0, 120)}` : '',
      `Question:\n${questionText.slice(0, 3500)}`,
      Array.isArray(options) && options.length > 0
        ? `Options:\n${options.map((o, i) => `${i + 1}. ${String(o)}`).join('\n')}`
        : '',
      correctAnswer ? `Correct Answer: ${String(correctAnswer)}` : '',
      selectedAnswer ? `Student's Selected Answer: ${String(selectedAnswer)}` : '',
      language === 'en'
        ? 'Explain clearly in English: (1) Step-by-step reasoning, (2) Why wrong choices fail, (3) Board exam shortcut.'
        : 'সহজ বাংলায় ধাপে ধাপে বুঝিয়ে দাও: (১) সঠিক উত্তর/সমাধানটি কীভাবে হলো, (২) ভুল অপশন কেন ভুল, এবং (৩) পরীক্ষার দ্রুত কৌশল।',
    ].filter(Boolean);

    await streamWithFallback(res, (ai, model, useMinimal) =>
      ai.models.generateContentStream({
        model,
        contents: promptParts.join('\n\n'),
        config: {
          systemInstruction: [
            'You are an experienced Bangladeshi Class 6–12 NCTB teacher and board examiner. Be clear, concise, and encouraging.',
            buildDeveloperAndPrivacyContext({ allowDeveloperBio: true }),
          ].join('\n\n'),
          thinkingConfig: {
            thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
          },
        },
      })
    );
  });

  // ---------------------------------------------------------------------------
  // AI Weakness Analysis & Study Recommendation Engine (Structured JSON)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/weakness-analysis', async (req, res) => {
    try {
      const { classLevel = 'HSC', group = 'science', subjectStats = [], recentMistakes = [], language = 'bn' } =
        req.body || {};

      const prompt = [
        `Analyze a Bangladeshi ${String(classLevel).slice(0, 60)} (${String(group).slice(0, 40)}) student's performance and produce practical improvement actions.`,
        `Subject Accuracy Data: ${JSON.stringify(Array.isArray(subjectStats) ? subjectStats.slice(0, 15) : [])}`,
        `Recent Mistakes/Topics: ${JSON.stringify(Array.isArray(recentMistakes) ? recentMistakes.slice(0, 12) : [])}`,
        language === 'en'
          ? 'Return concise JSON coaching advice in English.'
          : 'পরামর্শ, দুর্বল টপিক ও অ্যাকশন প্ল্যান সহজ বাংলায় দাও।',
      ].join('\n');

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                weakTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                strongAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
                actionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendedDailyMinutes: { type: Type.INTEGER },
              },
              required: ['summary', 'weakTopics', 'strongAreas', 'actionPlan', 'recommendedDailyMinutes'],
            },
          },
        })
      );

      const parsed = JSON.parse(text || '{}') as Record<string, unknown>;
      res.json({
        summary: String(parsed.summary || ''),
        weakTopics: Array.isArray(parsed.weakTopics) ? parsed.weakTopics.slice(0, 6) : [],
        strongAreas: Array.isArray(parsed.strongAreas) ? parsed.strongAreas.slice(0, 6) : [],
        actionPlan: Array.isArray(parsed.actionPlan) ? parsed.actionPlan.slice(0, 6) : [],
        recommendedDailyMinutes: Math.max(15, Math.min(240, Number(parsed.recommendedDailyMinutes) || 45)),
      });
    } catch (err) {
      console.error('AI weakness-analysis error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // AI Creative Question (CQ) Practice Rubric Evaluator (Non-official guidance)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/cq-evaluate', async (req, res) => {
    try {
      const {
        stem,
        partKa,
        partKha,
        partGa,
        partGha,
        answerKa,
        answerKha,
        answerGa,
        answerGha,
        subject,
        language = 'bn',
      } = req.body || {};

      if (!stem || typeof stem !== 'string') {
        res.status(400).json({ error: 'CQ stem is required.' });
        return;
      }

      const prompt = [
        `Evaluate a Bangladeshi NCTB Creative Question (CQ) practice attempt for Subject: ${String(subject || 'General').slice(0, 100)}.`,
        `Stem: ${stem.slice(0, 2000)}`,
        `Part Ka (1 mark): ${String(partKa || '').slice(0, 400)}\nStudent Answer Ka: ${String(answerKa || '(blank)').slice(0, 1200)}`,
        `Part Kha (2 marks): ${String(partKha || '').slice(0, 400)}\nStudent Answer Kha: ${String(answerKha || '(blank)').slice(0, 1800)}`,
        `Part Ga (3 marks): ${String(partGa || '').slice(0, 500)}\nStudent Answer Ga: ${String(answerGa || '(blank)').slice(0, 2500)}`,
        `Part Gha (4 marks): ${String(partGha || '').slice(0, 500)}\nStudent Answer Gha: ${String(answerGha || '(blank)').slice(0, 3000)}`,
        language === 'en'
          ? 'Score each part fairly against standard NCTB rubric (Ka 0-1, Kha 0-2, Ga 0-3, Gha 0-4) and give constructive feedback in English.'
          : 'NCTB সৃজনশীল মানবণ্টন অনুযায়ী ক (০-১), খ (০-২), গ (০-৩), ঘ (০-৪) নম্বর অনুমান এবং কীভাবে আরও ভালো লেখা যায় তার গঠনমূলক পরামর্শ বাংলায় দাও।',
      ].join('\n\n');

      const { text } = await generateWithFallback((ai, model, useMinimal) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: useMinimal ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                estimatedKa: { type: Type.NUMBER },
                estimatedKha: { type: Type.NUMBER },
                estimatedGa: { type: Type.NUMBER },
                estimatedGha: { type: Type.NUMBER },
                feedbackKa: { type: Type.STRING },
                feedbackKha: { type: Type.STRING },
                feedbackGa: { type: Type.STRING },
                feedbackGha: { type: Type.STRING },
                overallTip: { type: Type.STRING },
              },
              required: [
                'estimatedKa',
                'estimatedKha',
                'estimatedGa',
                'estimatedGha',
                'feedbackKa',
                'feedbackKha',
                'feedbackGa',
                'feedbackGha',
                'overallTip',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse(text || '{}') as Record<string, unknown>;
      const clamp = (val: unknown, max: number) =>
        Math.max(0, Math.min(max, Math.round((Number(val) || 0) * 2) / 2));

      const estimatedKa = clamp(parsed.estimatedKa, 1);
      const estimatedKha = clamp(parsed.estimatedKha, 2);
      const estimatedGa = clamp(parsed.estimatedGa, 3);
      const estimatedGha = clamp(parsed.estimatedGha, 4);

      res.json({
        isPracticeGuidanceOnly: true,
        disclaimerBn:
          'এটি অনুশীলনের জন্য AI-ভিত্তিক সম্ভাব্য মূল্যায়ন নির্দেশিকা; চূড়ান্ত বোর্ড পরীক্ষকের নম্বর নয়।',
        disclaimerEn:
          'Practice guidance only — not an official NCTB board examiner grade.',
        estimatedKa,
        estimatedKha,
        estimatedGa,
        estimatedGha,
        totalEstimated: Number((estimatedKa + estimatedKha + estimatedGa + estimatedGha).toFixed(1)),
        feedbackKa: String(parsed.feedbackKa || ''),
        feedbackKha: String(parsed.feedbackKha || ''),
        feedbackGa: String(parsed.feedbackGa || ''),
        feedbackGha: String(parsed.feedbackGha || ''),
        overallTip: String(parsed.overallTip || ''),
      });
    } catch (err) {
      console.error('AI cq-evaluate error:', err);
      res.status(503).json({ error: getSafeErrorMessage(err) });
    }
  });

  // ---------------------------------------------------------------------------
  // Authoritative Score Calculation & Anti-Cheat Plausibility Validation
  // ---------------------------------------------------------------------------
  app.post('/api/score/calculate', (req, res) => {
    const {
      totalQuestions,
      correctCount,
      wrongCount,
      unansweredCount = 0,
      negativeMarkingPerWrong = 0,
      durationSeconds = 0,
      mode = 'bank',
    } = req.body || {};

    const safeTotal = Math.max(1, Math.min(200, Math.floor(Number(totalQuestions) || 1)));
    const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(Number(correctCount) || 0)));
    const safeWrong = Math.max(0, Math.min(safeTotal - safeCorrect, Math.floor(Number(wrongCount) || 0)));
    const safeUnanswered = Math.max(
      0,
      Math.min(safeTotal - safeCorrect - safeWrong, Math.floor(Number(unansweredCount) || 0))
    );
    const safeNeg = Math.max(0, Math.min(2, Number(negativeMarkingPerWrong) || 0));
    const safeDuration = Math.max(1, Math.min(18000, Math.floor(Number(durationSeconds) || 1)));

    const rawScore = Number((safeCorrect - safeWrong * safeNeg).toFixed(2));
    const accuracyPercent = Math.round((safeCorrect / safeTotal) * 100);
    const minPlausibleSeconds = Math.max(2, Math.floor(safeTotal * 1.2));
    const flagged = safeCorrect > 0 && safeDuration < minPlausibleSeconds;

    const baseXp = safeCorrect * 12 + Math.max(0, safeTotal - safeUnanswered) * 2;
    const accuracyBonus = !flagged && accuracyPercent >= 80 ? 25 : !flagged && accuracyPercent >= 60 ? 10 : 0;
    const speedBonus = !flagged && safeDuration <= safeTotal * 35 ? 15 : 0;
    const xpEarned = Math.min(5000, flagged ? Math.min(baseXp, safeCorrect * 4) : baseXp + accuracyBonus + speedBonus);
    const coinsEarned = flagged ? 0 : Math.max(1, Math.floor(xpEarned / 10));
    const skillPoints = flagged ? 0 : safeCorrect * 5 + (accuracyPercent >= 75 ? 15 : 0);

    const payload = {
      totalQuestions: safeTotal,
      correctCount: safeCorrect,
      wrongCount: safeWrong,
      unansweredCount: safeUnanswered,
      score: rawScore,
      accuracyPercent,
      xpEarned,
      coinsEarned,
      skillPoints,
      mode: String(mode).slice(0, 24),
      flagged,
      flagReason: flagged ? 'implausibly_fast_completion' : null,
      evaluatedAtMs: Date.now(),
    };

    res.json({
      ...payload,
      receiptSignature: signServerPayload(payload),
    });
  });

  // ---------------------------------------------------------------------------
  // Authoritative Cohort Rankings & Percentile Calculation
  // ---------------------------------------------------------------------------
  app.post('/api/rankings', (req, res) => {
    const { entries = [], currentUid = '', scope = 'global' } = req.body || {};
    if (!Array.isArray(entries)) {
      res.status(400).json({ error: 'entries array is required.' });
      return;
    }

    const sorted = entries
      .slice(0, 500)
      .map((item: Record<string, unknown>) => ({
        uid: String(item.uid || ''),
        displayName: String(item.displayName || 'Student').slice(0, 120),
        xp: Math.max(0, Number(item.xp) || 0),
        weeklyXp: Math.max(0, Number(item.weeklyXp) || 0),
        monthlyXp: Math.max(0, Number(item.monthlyXp) || 0),
        totalSolved: Math.max(0, Number(item.totalSolved) || 0),
        totalCorrect: Math.max(0, Number(item.totalCorrect) || 0),
        collegeName: String(item.collegeName || ''),
      }))
      .sort((a, b) => {
        if (scope === 'weekly') return b.weeklyXp - a.weeklyXp || b.xp - a.xp;
        if (scope === 'monthly') return b.monthlyXp - a.monthlyXp || b.xp - a.xp;
        return b.xp - a.xp || b.totalCorrect - a.totalCorrect;
      });

    const totalParticipants = sorted.length;
    const rankIndex = currentUid ? sorted.findIndex((e) => e.uid === currentUid) : -1;
    const userRank = rankIndex >= 0 ? rankIndex + 1 : null;
    const percentile =
      userRank && totalParticipants > 0
        ? Math.max(1, Math.round(((totalParticipants - userRank + 1) / totalParticipants) * 100))
        : null;

    const currentEntry = rankIndex >= 0 ? sorted[rankIndex] : null;
    const xpVal = currentEntry?.xp || 0;
    const tier =
      xpVal >= 5000
        ? 'Grandmaster'
        : xpVal >= 2500
        ? 'Diamond'
        : xpVal >= 1000
        ? 'Gold'
        : xpVal >= 300
        ? 'Silver'
        : 'Scholar';

    res.json({
      scope,
      totalParticipants,
      userRank,
      percentile,
      tier,
      topEntries: sorted.slice(0, 50),
    });
  });

  // ---------------------------------------------------------------------------
  // Verified Referral Claim Guard (Requires Firebase Auth Bearer ID Token)
  // ---------------------------------------------------------------------------
  app.post('/api/referral/claim', async (req, res) => {
    const authUser = await verifyFirebaseBearerToken(req);
    if (!authUser) {
      res.status(401).json({ error: 'Authentication required to claim a referral.' });
      return;
    }

    const { referrerCode, deviceHash } = req.body || {};
    const cleanCode = String(referrerCode || '').trim().toUpperCase().slice(0, 24);
    const cleanDevice = String(deviceHash || '').trim().slice(0, 128);

    if (cleanCode.length < 4) {
      res.status(400).json({ error: 'সঠিক রেফারেল কোড লিখুন।' });
      return;
    }
    if (cleanDevice.length < 6) {
      res.status(400).json({ error: 'Invalid device verification token.' });
      return;
    }

    const ownCode = `RH${authUser.uid.slice(0, 6).toUpperCase()}`;
    if (cleanCode === ownCode) {
      res.status(403).json({
        error: 'নিজের রেফারেল কোড নিজে ব্যবহার করা যাবে না।',
        securityEvent: {
          eventType: 'self_referral_attempt',
          severity: 'high',
          details: `User ${authUser.uid} attempted to claim own referral code ${ownCode}`,
        },
      });
      return;
    }

    const lastClaimAt = referralDeviceRateLimit.get(cleanDevice) || 0;
    if (Date.now() - lastClaimAt < 60_000) {
      res.status(429).json({
        error: 'একই ডিভাইস থেকে দ্রুত একাধিক রেফারেল অনুরোধ অনুমোদিত নয়।',
        securityEvent: {
          eventType: 'referral_device_rate_limit',
          severity: 'medium',
          details: `Rapid referral claim blocked for device ${cleanDevice.slice(0, 16)}`,
        },
      });
      return;
    }
    referralDeviceRateLimit.set(cleanDevice, Date.now());

    const claimPayload = {
      referrerCode: cleanCode,
      referredUid: authUser.uid,
      deviceHash: cleanDevice,
      status: 'verified',
      verifiedAtMs: Date.now(),
    };

    res.json({
      ...claimPayload,
      claimSignature: signServerPayload(claimPayload),
    });
  });

  // ---------------------------------------------------------------------------
  // Admin Duplicate Question Detector (for Bulk CSV/JSON & Editor Pre-check)
  // ---------------------------------------------------------------------------
  app.post('/api/admin/check-duplicates', (req, res) => {
    const { candidates = [], existingStems = [] } = req.body || {};
    if (!Array.isArray(candidates)) {
      res.status(400).json({ error: 'candidates array is required.' });
      return;
    }

    const normalizedExisting = (Array.isArray(existingStems) ? existingStems : [])
      .slice(0, 2000)
      .map((item: { id?: string; text?: string }) => ({
        id: String(item.id || ''),
        norm: normalizeQuestionStem(String(item.text || '')),
      }))
      .filter((x) => x.norm.length >= 4);

    const duplicates: Array<{
      index: number;
      matchedId: string;
      similarity: number;
      reason: 'exact_match' | 'high_similarity';
    }> = [];

    const seenInBatch: Array<{ index: number; norm: string }> = [];

    candidates.slice(0, 200).forEach((rawText: unknown, idx: number) => {
      const norm = normalizeQuestionStem(String(rawText || ''));
      if (norm.length < 4) return;

      for (const prev of seenInBatch) {
        const sim = norm === prev.norm ? 1 : tokenJaccardSimilarity(norm, prev.norm);
        if (sim >= 0.85) {
          duplicates.push({
            index: idx,
            matchedId: `batch-row-${prev.index + 1}`,
            similarity: Number(sim.toFixed(2)),
            reason: sim === 1 ? 'exact_match' : 'high_similarity',
          });
          return;
        }
      }

      for (const existing of normalizedExisting) {
        const sim = norm === existing.norm ? 1 : tokenJaccardSimilarity(norm, existing.norm);
        if (sim >= 0.82) {
          duplicates.push({
            index: idx,
            matchedId: existing.id || 'existing-bank',
            similarity: Number(sim.toFixed(2)),
            reason: sim === 1 ? 'exact_match' : 'high_similarity',
          });
          return;
        }
      }

      seenInBatch.push({ index: idx, norm });
    });

    res.json({ duplicates, checkedCount: Math.min(200, candidates.length) });
  });

  // ---------------------------------------------------------------------------
  // HTTP + Vite Dev Middleware + Real-Time WebSocket Server (/ws/battle) on Port 3000
  // ---------------------------------------------------------------------------
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const allowedHosts = [
      '.run.app',
      '.workers.dev',
      'rh-learn.n-edu.workers.dev',
      'localhost',
      '127.0.0.1',
    ];
    if (process.env.APP_URL) {
      try {
        allowedHosts.push(new URL(process.env.APP_URL).hostname);
      } catch {
        // ignore invalid APP_URL
      }
    }
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts,
        ws: {
          server: httpServer,
          path: '/__vite_ws',
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const wss = new WebSocketServer({ noServer: true });
  httpServer.on('upgrade', (req, socket, head) => {
    try {
      const pathname = new URL(req.url || '/', 'http://localhost').pathname;
      if (pathname === '/ws/battle') {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  const rooms = new Map<string, ServerBattleRoom>();
  const socketMetaMap = new Map<WebSocket, SocketMeta>();

  function generateRoomCode(): string {
    for (let attempt = 0; attempt < 25; attempt += 1) {
      let code = '';
      for (let i = 0; i < 6; i += 1) {
        code += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
      }
      if (!rooms.has(code)) return code;
    }
    return `RH${Date.now().toString(36).slice(-4).toUpperCase()}`;
  }

  function serializeRoomState(room: ServerBattleRoom, lastError?: string | null): BattleRoomState {
    const currentQ = room.questions[room.currentIndex] || null;
    const isRevealOrEnd = room.status === 'reveal' || room.status === 'finished';

    let distribution: [number, number, number, number] | null = null;
    if (isRevealOrEnd && currentQ) {
      const counts: [number, number, number, number] = [0, 0, 0, 0];
      for (const p of room.players.values()) {
        if (p.selectedOption !== null && p.selectedOption >= 0 && p.selectedOption <= 3) {
          counts[p.selectedOption] += 1;
        }
      }
      distribution = counts;
    }

    const sortedPlayers = Array.from(room.players.values())
      .map((p) => ({
        playerId: p.playerId,
        displayName: p.displayName,
        collegeName: p.collegeName,
        score: p.score,
        correctCount: p.correctCount,
        streak: p.streak,
        answeredCurrent: p.answeredCurrent,
        connected: p.connected,
        isHost: p.isHost,
      }))
      .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);

    return {
      roomCode: room.roomCode,
      title: room.title,
      mode: room.mode,
      subjectId: room.subjectId,
      subjectLabel: room.subjectLabel,
      chapterId: room.chapterId,
      chapterLabel: room.chapterLabel,
      difficulty: room.difficulty,
      isPublic: room.isPublic,
      classId: room.classId,
      groupId: room.groupId,
      questionCount: room.questions.length,
      secondsPerQuestion: room.secondsPerQuestion,
      maxPlayers: room.maxPlayers,
      status: room.status,
      hostPlayerId: room.hostPlayerId,
      players: sortedPlayers,
      currentIndex: room.currentIndex,
      question:
        currentQ && (room.status === 'question' || room.status === 'reveal')
          ? {
              id: currentQ.id,
              questionText: currentQ.questionText,
              options: currentQ.options,
              subjectId: currentQ.subjectId,
            }
          : null,
      deadlineMs: room.deadlineMs,
      revealCorrectIndex: isRevealOrEnd && currentQ ? currentQ.correctIndex : null,
      revealExplanation: isRevealOrEnd && currentQ ? currentQ.explanation : null,
      answersDistribution: distribution,
      lastError: lastError ?? null,
    };
  }

  function serializeLobbyList(): BattleRoomSummary[] {
    const list: BattleRoomSummary[] = [];
    for (const room of rooms.values()) {
      if (!room.isPublic || room.status === 'finished') continue;
      const connectedCount = Array.from(room.players.values()).filter((p) => p.connected).length;
      if (connectedCount === 0) continue;
      const host = room.players.get(room.hostPlayerId);
      list.push({
        roomCode: room.roomCode,
        title: room.title,
        mode: room.mode,
        subjectId: room.subjectId,
        subjectLabel: room.subjectLabel,
        chapterId: room.chapterId,
        chapterLabel: room.chapterLabel,
        difficulty: room.difficulty,
        classId: room.classId,
        groupId: room.groupId,
        questionCount: room.questions.length,
        secondsPerQuestion: room.secondsPerQuestion,
        maxPlayers: room.maxPlayers,
        playerCount: room.players.size,
        status: room.status,
        hostName: host?.displayName || 'Host',
      });
    }
    return list.sort((a, b) => (a.status === 'waiting' ? -1 : 1) - (b.status === 'waiting' ? -1 : 1));
  }

  function sendJson(ws: WebSocket, payload: unknown) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }

  function broadcastLobby() {
    const summary = serializeLobbyList();
    for (const [client, meta] of socketMetaMap.entries()) {
      if (meta.subscribedLobby && client.readyState === WebSocket.OPEN) {
        sendJson(client, { type: 'lobby:list', rooms: summary });
      }
    }
  }

  function broadcastRoom(room: ServerBattleRoom) {
    const state = serializeRoomState(room);
    for (const [client, meta] of socketMetaMap.entries()) {
      if (meta.roomCode === room.roomCode && client.readyState === WebSocket.OPEN) {
        sendJson(client, { type: 'room:state', state });
      }
    }
  }

  function clearRoomTimer(room: ServerBattleRoom) {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
  }

  function startQuestionPhase(room: ServerBattleRoom, questionIdx: number) {
    clearRoomTimer(room);
    room.status = 'question';
    room.currentIndex = questionIdx;
    for (const p of room.players.values()) {
      p.answeredCurrent = false;
      p.selectedOption = null;
    }
    const durationMs = room.secondsPerQuestion * 1000;
    room.deadlineMs = Date.now() + durationMs;
    broadcastRoom(room);

    room.timer = setTimeout(() => {
      startRevealPhase(room);
    }, durationMs);
  }

  function startRevealPhase(room: ServerBattleRoom) {
    if (room.status !== 'question') return;
    clearRoomTimer(room);
    room.status = 'reveal';
    const revealMs = 3800;
    room.deadlineMs = Date.now() + revealMs;

    // Reset streak for connected players who missed answering in time
    for (const p of room.players.values()) {
      if (!p.answeredCurrent) {
        p.streak = 0;
      }
    }
    broadcastRoom(room);

    room.timer = setTimeout(() => {
      const nextIdx = room.currentIndex + 1;
      if (nextIdx >= room.questions.length) {
        clearRoomTimer(room);
        room.status = 'finished';
        room.deadlineMs = null;
        broadcastRoom(room);
        broadcastLobby();
      } else {
        startQuestionPhase(room, nextIdx);
      }
    }, revealMs);
  }

  // Periodic cleanup of finished or abandoned rooms older than 15 minutes
  setInterval(() => {
    const now = Date.now();
    let changed = false;
    for (const [code, room] of rooms.entries()) {
      const hasConnected = Array.from(room.players.values()).some((p) => p.connected);
      const ageMs = now - room.createdAt;
      if ((!hasConnected && ageMs > 120000) || (room.status === 'finished' && ageMs > 900000)) {
        clearRoomTimer(room);
        rooms.delete(code);
        changed = true;
      }
    }
    if (changed) broadcastLobby();
  }, 60000);

  wss.on('connection', (ws) => {
    socketMetaMap.set(ws, { roomCode: null, playerId: null, subscribedLobby: true });
    sendJson(ws, { type: 'lobby:list', rooms: serializeLobbyList() });

    ws.on('message', async (raw) => {
      let msg: { type?: string; payload?: Record<string, unknown> } = {};
      try {
        msg = JSON.parse(String(raw));
      } catch {
        sendJson(ws, { type: 'room:error', message: 'Invalid WebSocket message format.' });
        return;
      }

      const meta = socketMetaMap.get(ws);
      if (!meta) return;
      const p = msg.payload || {};

      if (msg.type === 'lobby:subscribe') {
        meta.subscribedLobby = true;
        sendJson(ws, { type: 'lobby:list', rooms: serializeLobbyList() });
        return;
      }

      if (msg.type === 'room:create') {
        const playerId = String(p.playerId || '').trim().slice(0, 80);
        const displayName = String(p.displayName || 'HSC Competitor').trim().slice(0, 60) || 'HSC Competitor';
        const collegeName = String(p.collegeName || '').trim().slice(0, 90);
        if (!playerId) {
          sendJson(ws, { type: 'room:error', message: 'Player identity missing.' });
          return;
        }

        const mode = p.mode === 'duel' ? 'duel' : 'royale';
        const subjectId = String(p.subjectId || 'all').slice(0, 64);
        const chapterId = String(p.chapterId || 'all').slice(0, 64);
        const chapterLabel = String(p.chapterLabel || '').trim().slice(0, 90);
        const rawDiff = String(p.difficulty || 'all');
        const difficulty = (
          ['easy', 'medium', 'hard'].includes(rawDiff) ? rawDiff : 'all'
        ) as 'all' | 'easy' | 'medium' | 'hard';
        const classId = String(p.classId || 'all').slice(0, 32);
        const groupId = String(p.groupId || 'all').slice(0, 32);
        const classLabel = String(p.classLabel || '').trim().slice(0, 48);
        const foundSub = ALL_BATTLE_SUBJECTS.find((s) => s.id === subjectId);
        const subjectLabel =
          subjectId === 'all'
            ? classLabel
              ? `${classLabel} — সব বিষয় সমন্বিত (Mixed)`
              : 'সমন্বিত স্পেশাল (All Subjects)'
            : foundSub
            ? foundSub.nameBn
            : subjectId;

        const questionCount = Math.max(3, Math.min(12, Number(p.questionCount) || 5));
        const secondsPerQuestion = Math.max(10, Math.min(30, Number(p.secondsPerQuestion) || 15));
        const useAi = Boolean(p.useAi);
        const isPublic = p.isPublic !== false;
        const customTitle = String(p.title || '').trim().slice(0, 80);

        let questions: ServerBattleQuestion[] = [];
        if (useAi && process.env.GEMINI_API_KEY) {
          try {
            questions = await generateAiBattleQuestions(
              subjectId,
              classLabel ? `${subjectLabel} (${classLabel})` : subjectLabel,
              questionCount,
              chapterLabel,
              difficulty
            );
          } catch (err) {
            console.warn('AI battle fallback to curated pack:', err);
            questions = pickCuratedBattleQuestions(subjectId, questionCount, classId, groupId, chapterId, difficulty);
          }
        } else {
          questions = pickCuratedBattleQuestions(subjectId, questionCount, classId, groupId, chapterId, difficulty);
          if (questions.length === 0 && process.env.GEMINI_API_KEY) {
            try {
              questions = await generateAiBattleQuestions(
                subjectId,
                classLabel ? `${subjectLabel} (${classLabel})` : subjectLabel,
                questionCount,
                chapterLabel,
                difficulty
              );
            } catch (err) {
              console.warn('Auto AI battle generation failed:', err);
            }
          }
        }

        if (questions.length === 0) {
          sendJson(ws, {
            type: 'room:error',
            message:
              'এই বিষয়ে পর্যাপ্ত প্রশ্নব্যাংক MCQ পাওয়া যায়নি। অনুগ্রহ করে "তাজা AI প্রশ্ন" চালু করুন অথবা অন্য বিষয় নির্বাচন করুন।',
          });
          return;
        }

        const roomCode = generateRoomCode();
        const title =
          customTitle ||
          (mode === 'duel' ? `১ বনাম ১ ডুয়েল · ${subjectLabel}` : `ব্যাটল রয়্যাল · ${subjectLabel}`);

        const newRoom: ServerBattleRoom = {
          roomCode,
          title,
          mode,
          subjectId,
          subjectLabel,
          chapterId: chapterId !== 'all' ? chapterId : undefined,
          chapterLabel: chapterLabel || undefined,
          difficulty,
          classId,
          groupId,
          questionCount: questions.length,
          secondsPerQuestion,
          maxPlayers: mode === 'duel' ? 2 : 10,
          isPublic,
          status: 'waiting',
          hostPlayerId: playerId,
          players: new Map([
            [
              playerId,
              {
                playerId,
                displayName,
                collegeName: collegeName || undefined,
                score: 0,
                correctCount: 0,
                streak: 0,
                answeredCurrent: false,
                selectedOption: null,
                connected: true,
                isHost: true,
              },
            ],
          ]),
          questions,
          currentIndex: 0,
          deadlineMs: null,
          timer: null,
          createdAt: Date.now(),
        };

        rooms.set(roomCode, newRoom);
        meta.roomCode = roomCode;
        meta.playerId = playerId;

        sendJson(ws, { type: 'room:state', state: serializeRoomState(newRoom) });
        broadcastLobby();
        return;
      }

      if (msg.type === 'room:join') {
        const roomCode = String(p.roomCode || '').trim().toUpperCase().slice(0, 12);
        const playerId = String(p.playerId || '').trim().slice(0, 80);
        const displayName = String(p.displayName || 'HSC Competitor').trim().slice(0, 60) || 'HSC Competitor';
        const collegeName = String(p.collegeName || '').trim().slice(0, 90);

        const room = rooms.get(roomCode);
        if (!room) {
          sendJson(ws, {
            type: 'room:error',
            message: 'রুম কোডটি পাওয়া যায়নি। নতুন রুম তৈরি করুন অথবা সঠিক কোড লিখুন।',
          });
          return;
        }
        if (!playerId) {
          sendJson(ws, { type: 'room:error', message: 'Player identity missing.' });
          return;
        }

        const existingPlayer = room.players.get(playerId);
        if (existingPlayer) {
          existingPlayer.connected = true;
          existingPlayer.displayName = displayName;
          if (collegeName) existingPlayer.collegeName = collegeName;
        } else {
          if (room.status !== 'waiting') {
            sendJson(ws, {
              type: 'room:error',
              message: 'এই ম্যাচটি ইতিমধ্যে শুরু হয়ে গেছে। অন্য ওপেন রুমে যোগ দিন।',
            });
            return;
          }
          if (room.players.size >= room.maxPlayers) {
            sendJson(ws, {
              type: 'room:error',
              message: 'রুমটি পূর্ণ হয়ে গেছে। অন্য রুমে যোগ দিন বা নতুন রুম তৈরি করুন।',
            });
            return;
          }
          room.players.set(playerId, {
            playerId,
            displayName,
            collegeName: collegeName || undefined,
            score: 0,
            correctCount: 0,
            streak: 0,
            answeredCurrent: false,
            selectedOption: null,
            connected: true,
            isHost: false,
          });
        }

        meta.roomCode = roomCode;
        meta.playerId = playerId;
        broadcastRoom(room);
        broadcastLobby();
        return;
      }

      if (msg.type === 'room:start') {
        const roomCode = String(p.roomCode || meta.roomCode || '').toUpperCase();
        const playerId = String(p.playerId || meta.playerId || '');
        const room = rooms.get(roomCode);
        if (!room || room.status !== 'waiting') return;
        if (room.hostPlayerId !== playerId) {
          sendJson(ws, { type: 'room:error', message: 'শুধুমাত্র রুম হোস্ট খেলা শুরু করতে পারবেন।' });
          return;
        }
        const connectedPlayers = Array.from(room.players.values()).filter((pl) => pl.connected);
        if (connectedPlayers.length < 2) {
          sendJson(ws, {
            type: 'room:error',
            message:
              'মাল্টিপ্লেয়ার শুরু করতে কমপক্ষে ২ জন শিক্ষার্থী প্রয়োজন। রুম কোড বা লিংক শেয়ার করুন অথবা টেস্ট করতে অন্য ব্রাউজার ট্যাব থেকে যোগ দিন।',
          });
          return;
        }

        clearRoomTimer(room);
        room.status = 'countdown';
        room.deadlineMs = Date.now() + 3000;
        broadcastRoom(room);
        broadcastLobby();

        room.timer = setTimeout(() => {
          startQuestionPhase(room, 0);
        }, 3000);
        return;
      }

      if (msg.type === 'room:answer') {
        const roomCode = String(p.roomCode || meta.roomCode || '').toUpperCase();
        const playerId = String(p.playerId || meta.playerId || '');
        const questionIndex = Number(p.questionIndex);
        const optionIndex = Number(p.optionIndex);

        const room = rooms.get(roomCode);
        if (!room || room.status !== 'question' || questionIndex !== room.currentIndex) return;
        if (![0, 1, 2, 3].includes(optionIndex)) return;

        const player = room.players.get(playerId);
        if (!player || player.answeredCurrent) return;

        const currentQ = room.questions[room.currentIndex];
        if (!currentQ) return;

        player.answeredCurrent = true;
        player.selectedOption = optionIndex;

        if (optionIndex === currentQ.correctIndex) {
          player.correctCount += 1;
          player.streak += 1;
          const remainingMs = Math.max(0, (room.deadlineMs || Date.now()) - Date.now());
          const speedBonus = Math.round(
            (remainingMs / Math.max(1000, room.secondsPerQuestion * 1000)) * 50
          );
          const streakBonus = Math.min(40, Math.max(0, player.streak - 1) * 10);
          player.score += 100 + speedBonus + streakBonus;
        } else {
          player.streak = 0;
        }

        const connectedPlayers = Array.from(room.players.values()).filter((pl) => pl.connected);
        const everyoneAnswered =
          connectedPlayers.length > 0 && connectedPlayers.every((pl) => pl.answeredCurrent);

        if (everyoneAnswered) {
          startRevealPhase(room);
        } else {
          broadcastRoom(room);
        }
        return;
      }

      if (msg.type === 'room:leave') {
        const roomCode = String(p.roomCode || meta.roomCode || '').toUpperCase();
        const playerId = String(p.playerId || meta.playerId || '');
        const room = rooms.get(roomCode);
        meta.roomCode = null;
        if (!room || !playerId) return;

        if (room.status === 'waiting') {
          room.players.delete(playerId);
          if (room.players.size === 0) {
            clearRoomTimer(room);
            rooms.delete(roomCode);
          } else if (room.hostPlayerId === playerId) {
            const nextHost = room.players.values().next().value;
            if (nextHost) {
              nextHost.isHost = true;
              room.hostPlayerId = nextHost.playerId;
            }
          }
        } else {
          const pl = room.players.get(playerId);
          if (pl) pl.connected = false;
        }

        if (rooms.has(roomCode)) {
          broadcastRoom(room);
        }
        broadcastLobby();
      }
    });

    ws.on('close', () => {
      const meta = socketMetaMap.get(ws);
      socketMetaMap.delete(ws);
      if (meta?.roomCode && meta.playerId) {
        const room = rooms.get(meta.roomCode);
        if (room) {
          const pl = room.players.get(meta.playerId);
          if (room.status === 'waiting') {
            room.players.delete(meta.playerId);
            if (room.players.size === 0) {
              clearRoomTimer(room);
              rooms.delete(meta.roomCode);
            } else if (room.hostPlayerId === meta.playerId) {
              const nextHost = room.players.values().next().value;
              if (nextHost) {
                nextHost.isHost = true;
                room.hostPlayerId = nextHost.playerId;
              }
            }
          } else if (pl) {
            pl.connected = false;
          }
          if (rooms.has(meta.roomCode)) {
            broadcastRoom(room);
          }
          broadcastLobby();
        }
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`RH Learn server & Battle WS listening on port ${PORT}`);
  });
}

void startServer();
