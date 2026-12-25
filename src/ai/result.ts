/**
 * What the AI helpers of /admin answer: the text, or the reason there is none.
 * The browser imports this file too, so 'use server' and genkit stay out of it.
 */

export type AiFailure =
  | 'signed-out'   // token missing or expired, or not an admin
  | 'no-key'       // no Gemini key on the server
  | 'bad-key'      // Google refused the key
  | 'needs-facts'  // nothing written yet that the AI could tidy up
  | 'too-long'     // over the input limits
  | 'busy'         // quota used up, service overloaded, or timed out
  | 'failed';      // anything else, including an answer that cannot be used

export type AiResult<T> = { ok: true; data: T } | { ok: false; reason: AiFailure };

export const AI_FAILURE_TEXT: Record<AiFailure, string> = {
  'signed-out': 'Sesi masuk sudah habis. Keluar, masuk lagi, lalu coba sekali lagi.',
  'no-key': 'Kunci Gemini belum dipasang di server. Tambahkan GEMINI_API_KEY di pengaturan Vercel, lalu deploy ulang.',
  'bad-key': 'Google menolak kunci Gemini di server. Ganti GEMINI_API_KEY di pengaturan Vercel, lalu deploy ulang.',
  'needs-facts': 'Tulis dulu satu atau dua kalimat di Ringkasan Singkat. AI hanya merapikan tulisan yang sudah ada.',
  'too-long': 'Teksnya terlalu panjang untuk AI. Pendekkan dulu, lalu coba lagi.',
  busy: 'Kuota Gemini habis atau layanannya sedang penuh. Coba lagi nanti.',
  failed: 'AI tidak memberi jawaban yang bisa dipakai. Coba lagi, atau tulis sendiri.',
};

/** Room for the largest form, and less than the 300 seconds Vercel gives a function by default. */
const TIMEOUT_MS = 120_000;

/**
 * genkit's Google plugin only names the status of HTTP 400, 429, 499, 500 and 503. Any other
 * refusal is UNKNOWN there, and a wrong key is INVALID_ARGUMENT like every bad request, so the
 * HTTP status and Google's own codes count as well.
 */
const BUSY = ['TIMEOUT', 'RESOURCE_EXHAUSTED', 'UNAVAILABLE', 'DEADLINE_EXCEEDED', '402', '408', '429', '502', '503', '504'];
const BAD_KEY = ['API_KEY_INVALID', 'UNAUTHENTICATED', 'PERMISSION_DENIED', '401', '403'];

/**
 * The codes of an error: its class, genkit's status, the HTTP status, and Google's status and
 * reasons. Only these are logged, because genkit quotes the text that was sent in its messages
 * and Google can quote the key.
 */
function errorCodes(error: unknown): string[] {
  const { name, status, message, detail } = (error ?? {}) as {
    name?: string;
    status?: string;
    message?: string;
    detail?: { error?: { status?: string; details?: { reason?: string }[] } };
  };
  const http = message?.match(/Error fetching from \S+: \[(\d{3})/)?.[1];
  const details = detail?.error?.details;
  const reasons = Array.isArray(details) ? details.map((item) => item?.reason) : [];
  const codes = [name, status, http, detail?.error?.status, ...reasons];
  return [...new Set(codes.filter(Boolean).map(String))];
}

/**
 * Sends one request to Gemini and gives the output to `pick`, which returns the part that can be
 * used, or null. Whatever goes wrong comes back as a reason, never as an exception.
 */
export async function askGemini<Output, T>(
  helper: string,
  send: (abortSignal: AbortSignal) => Promise<{ output: Output | null; finishReason?: string }>,
  pick: (output: Output) => T | null
): Promise<AiResult<T>> {
  const abortSignal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const { output, finishReason } = await send(abortSignal);
    // genkit closes JSON that was cut off, so half a sentence would pass for a whole one.
    const data = output && finishReason !== 'length' ? pick(output) : null;
    if (data) return { ok: true, data };
    console.warn(`[AI] ${helper}: failed (no usable answer, finish reason ${finishReason})`);
    return { ok: false, reason: 'failed' };
  } catch (error) {
    const codes = abortSignal.aborted ? ['TIMEOUT'] : errorCodes(error);
    const hasOneOf = (list: string[]) => codes.some((code) => list.includes(code));
    const reason: AiFailure = hasOneOf(BUSY) ? 'busy' : hasOneOf(BAD_KEY) ? 'bad-key' : 'failed';
    console.warn(`[AI] ${helper}: ${reason} (${codes.join(' ')})`);
    return { ok: false, reason };
  }
}
