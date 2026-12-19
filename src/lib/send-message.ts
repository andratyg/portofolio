/**
 * Sends a visitor's message through /api/contact so middleware origin checks,
 * body limits, validation, honeypot, and rate limiting always apply.
 */
export async function sendMessage(fields: {
  name: string;
  email: string;
  message: string;
  _honey?: string;
  turnstileToken?: string;
}) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  });
  if (!res.ok) {
    let message = 'Failed to send message';
    try {
      const data = (await res.json()) as { error?: string };
      if (typeof data?.error === 'string' && data.error) message = data.error;
    } catch {
      // Keep generic error message.
    }
    throw new Error(message);
  }
}
