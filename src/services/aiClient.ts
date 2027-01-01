// The live site worker is assets-only static hosting, so /api/* there
// returns SPA HTML. AI calls go to the dedicated AI worker
// (worker/ai-worker.js, Cloudflare Workers AI) from web and app alike.
const API_ORIGIN = 'https://rh-learn-ai.n-edu.workers.dev';

export function resolveApiUrl(url: string): string {
  return url.startsWith('/') ? `${API_ORIGIN}${url}` : url;
}

export async function postAiJson<T>(
  url: string,
  payload: unknown,
  timeoutMs = 40000,
  authToken?: string | null
): Promise<T> {
  const controller = new AbortController();
  const timeoutHandle = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const res = await fetch(resolveApiUrl(url), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await res.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      if (!res.ok) {
        throw new Error(
          res.status >= 500
            ? 'AI সার্ভার সাময়িকভাবে ব্যস্ত। অনুগ্রহ করে কয়েক সেকেন্ড পর আবার চেষ্টা করুন।'
            : `অনুরোধ ব্যর্থ হয়েছে (Status ${res.status})।`
        );
      }
      throw new Error('সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি।');
    }

    if (!res.ok) {
      const serverErr = typeof parsed.error === 'string' ? parsed.error : '';
      throw new Error(
        serverErr || 'AI সেবা এই মুহূর্তে উত্তর দিতে পারেনি। অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'AI উত্তর আসতে সময় বেশি লাগছে। অনুগ্রহ করে "আবার চেষ্টা করুন" বাটনে ক্লিক করুন।'
      );
    }
    throw err instanceof Error ? err : new Error('নেটওয়ার্ক সংযোগ পাওয়া যায়নি।');
  } finally {
    window.clearTimeout(timeoutHandle);
  }
}

export interface StreamAiCallbacks {
  onChunk: (chunk: string, accumulatedText: string) => void;
  onDone?: (fullText: string, modelUsed?: string) => void;
  onError?: (errorMessage: string) => void;
}

export async function streamAiSse(
  url: string,
  payload: unknown,
  callbacks: StreamAiCallbacks,
  timeoutMs = 60000
): Promise<string> {
  const controller = new AbortController();
  const timeoutHandle = window.setTimeout(() => controller.abort(), timeoutMs);
  let accumulated = '';

  try {
    const res = await fetch(resolveApiUrl(url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok || !res.body) {
      const errText = await res.text().catch(() => '');
      let msg = 'AI স্ট্রিমিং সেবা এই মুহূর্তে সংযোগ করতে পারেনি।';
      try {
        const parsed = JSON.parse(errText) as { error?: string };
        if (parsed.error) msg = parsed.error;
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let modelUsed: string | undefined;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split('\n\n');
      buffer = events.pop() || '';

      for (const evt of events) {
        const lines = evt.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const data = JSON.parse(jsonStr) as {
              chunk?: string;
              done?: boolean;
              modelUsed?: string;
              error?: string;
            };
            if (data.error) {
              throw new Error(data.error);
            }
            if (data.chunk) {
              accumulated += data.chunk;
              callbacks.onChunk(data.chunk, accumulated);
            }
            if (data.modelUsed) {
              modelUsed = data.modelUsed;
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && innerErr.message !== 'Unexpected end of JSON input') {
              throw innerErr;
            }
          }
        }
      }
    }

    if (!accumulated.trim()) {
      throw new Error('AI কোনো উত্তর তৈরি করতে পারেনি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }

    callbacks.onDone?.(accumulated, modelUsed);
    return accumulated;
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'AI উত্তর আসতে সময় বেশি লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
        : err instanceof Error
        ? err.message
        : 'নেটওয়ার্ক সংযোগে সমস্যা হয়েছে।';
    callbacks.onError?.(message);
    throw new Error(message);
  } finally {
    window.clearTimeout(timeoutHandle);
  }
}
