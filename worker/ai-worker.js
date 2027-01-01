// RH Learn AI API — Cloudflare Worker (rh-learn-ai.n-edu.workers.dev).
//
// Why a separate worker: the live site worker (rh-learn) is assets-only
// static hosting, so /api/* there returns the SPA HTML and the AI assistant
// never worked ("Failed to fetch" / HTML instead of JSON).
//
// AI provider: Cloudflare Workers AI free tier via the `AI` binding —
// no API key needed. If a GEMINI_API_KEY secret is added later, Gemini is
// preferred automatically (better Bangla + vision).
//
// Deploy:
//   PUT /accounts/:id/workers/scripts/rh-learn-ai  (multipart, bindings: ai)
//   then enable its workers.dev subdomain.
// The client points here from src/services/aiClient.ts (API_ORIGIN).

const TEXT_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const VISION_MODEL = '@cf/meta/llama-3.2-11b-vision-instruct';
const GEMINI_MODEL = 'gemini-2.5-flash-lite';
const ALLOWED_ORIGINS = new Set([
  'https://rh-learn.n-edu.workers.dev',
  'https://localhost', // Capacitor Android WebView origin
  'capacitor://localhost',
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin)
      ? origin
      : 'https://rh-learn.n-edu.workers.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

function json(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request) },
  });
}

function tutorSystem(body) {
  return [
    'You are the RH Learn AI Study Tutor for Bangladeshi Class 6-12 (Junior, SSC, HSC) students following the NCTB curriculum.',
    'RH Learn was founded and developed by Md. Humaun Husen Rahi.',
    'Support Bangla, English, and Banglish questions seamlessly.',
    body.language === 'en'
      ? 'Respond in clear English (include key Bengali NCTB terms in parentheses where helpful).'
      : 'প্রাথমিকভাবে সহজ ও প্রাঞ্জল বাংলায় উত্তর দাও। শিক্ষার্থী ইংরেজি বা বাংলিশে প্রশ্ন করলে সেভাবেই সহজ করে বোঝাও।',
    body.classLevel ? `Student Class Level: ${String(body.classLevel).slice(0, 64)}` : '',
    body.subject ? `Active Subject Context: ${String(body.subject).slice(0, 120)}` : '',
    body.chapter ? `Active Chapter / Topic Focus: ${String(body.chapter).slice(0, 140)}` : '',
    body.group ? `Academic Group Context: ${String(body.group).slice(0, 80)}` : '',
    'Explain step by step, keep answers focused, never invent fake facts.',
    'If an uploaded photo is blurry or unreadable, politely say which part is unclear.',
  ]
    .filter(Boolean)
    .join('\n');
}

// messages: [{role:'user'|'model', text}] ; image: {base64, mimeType} | null
async function runAi(env, system, messages, image) {
  if (env.GEMINI_API_KEY) {
    const contents = messages.map((msg, idx) => {
      const parts = [{ text: msg.text }];
      if (image && idx === messages.length - 1) {
        parts.push({ inlineData: { mimeType: image.mimeType, data: image.base64 } });
      }
      return { role: msg.role === 'model' ? 'model' : 'user', parts };
    });
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL || GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Gemini request failed (${res.status})`);
    const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    if (!text.trim()) throw new Error('AI কোনো উত্তর তৈরি করতে পারেনি।');
    return { text, model: env.GEMINI_MODEL || GEMINI_MODEL };
  }

  if (!env.AI) throw new Error('AI সার্ভার সেটআপ হয়নি (Workers AI binding নেই)।');

  if (image) {
    const binary = atob(image.base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const lastUser = [...messages].reverse().find((m) => m.role !== 'model');
    const out = await env.AI.run(VISION_MODEL, {
      prompt: `${system}\n\nStudent question: ${lastUser ? lastUser.text : 'ছবির প্রশ্নটি সমাধান করো।'}`,
      image: [...bytes],
      max_tokens: 1200,
    });
    const text = out?.response || '';
    if (!text.trim()) throw new Error('AI কোনো উত্তর তৈরি করতে পারেনি।');
    return { text, model: VISION_MODEL };
  }

  const out = await env.AI.run(TEXT_MODEL, {
    messages: [
      { role: 'system', content: system },
      ...messages.map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.text,
      })),
    ],
    max_tokens: 1200,
  });
  const text = out?.response || '';
  if (!text.trim()) throw new Error('AI কোনো উত্তর তৈরি করতে পারেনি।');
  return { text, model: TEXT_MODEL };
}

function chatMessages(body) {
  const messages = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
  return messages
    .map((msg) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      text: String(msg.text || '').slice(0, 4000),
    }))
    .filter((m) => m.text.trim());
}

function extractImage(body) {
  if (typeof body.imageBase64 !== 'string' || body.imageBase64.length <= 20) return null;
  const clean = body.imageBase64.includes(',')
    ? body.imageBase64.split(',')[1]
    : body.imageBase64;
  if (clean.length > 6_500_000) return null;
  return {
    base64: clean,
    mimeType:
      typeof body.imageMimeType === 'string' && body.imageMimeType.startsWith('image/')
        ? body.imageMimeType
        : 'image/jpeg',
  };
}

function sse(request, text, model) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: text })}\n\n`));
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ done: true, modelUsed: model })}\n\n`)
      );
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      ...corsHeaders(request),
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }
    if (url.pathname === '/api/health') {
      return json(request, {
        ok: true,
        aiReady: Boolean(env.AI || env.GEMINI_API_KEY),
        provider: env.GEMINI_API_KEY ? 'gemini' : 'workers-ai',
      });
    }
    if (request.method !== 'POST' || !url.pathname.startsWith('/api/ai/')) {
      return json(request, { error: 'Not found' }, 404);
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return json(request, { error: 'Invalid JSON body.' }, 400);
    }

    try {
      if (url.pathname === '/api/ai/chat-stream' || url.pathname === '/api/ai/chat') {
        const messages = chatMessages(body);
        if (!messages.length) return json(request, { error: 'At least one message is required.' }, 400);
        const { text, model } = await runAi(env, tutorSystem(body), messages, extractImage(body));
        return url.pathname.endsWith('-stream')
          ? sse(request, text, model)
          : json(request, { text, reply: text, modelUsed: model });
      }

      if (url.pathname === '/api/ai/explain-stream' || url.pathname === '/api/ai/explain') {
        const prompt = [
          'Explain this NCTB question step by step in simple Bangla.',
          `Question: ${String(body.questionText || '').slice(0, 2000)}`,
          Array.isArray(body.options) ? `Options: ${body.options.join(' | ')}` : '',
          body.correctAnswer ? `Correct answer: ${body.correctAnswer}` : '',
          body.selectedAnswer ? `Student selected: ${body.selectedAnswer}` : '',
          body.subject ? `Subject: ${body.subject}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        const { text, model } = await runAi(env, tutorSystem(body), [{ role: 'user', text: prompt }], null);
        return url.pathname.endsWith('-stream')
          ? sse(request, text, model)
          : json(request, { text, explanation: text, modelUsed: model });
      }

      // study-guide, weakness-analysis, cq-evaluate, generate-quiz,
      // generate-flashcards: generic prompt, JSON text fields for the UI.
      const prompt =
        `RH Learn endpoint ${url.pathname}. Respond helpfully in Bangla for a Bangladeshi Class 6-12 student. ` +
        `If the payload asks for structured data, reply with valid JSON only.\nPayload: ${JSON.stringify(body).slice(0, 6000)}`;
      const { text, model } = await runAi(env, tutorSystem(body), [{ role: 'user', text: prompt }], extractImage(body));
      let parsed = null;
      try {
        parsed = JSON.parse(text.replace(/^```(?:json)?|```$/gm, '').trim());
      } catch {
        // plain text response
      }
      return json(request, { ...(parsed || {}), text, guide: text, modelUsed: model });
    } catch (err) {
      return json(
        request,
        { error: err instanceof Error ? err.message : 'AI সেবা এই মুহূর্তে উত্তর দিতে পারেনি।' },
        503
      );
    }
  },
};
