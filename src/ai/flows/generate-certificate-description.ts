'use server';
/**
 * @fileOverview Writes the description of a certificate from what the owner typed about it.
 */

import {ai} from '@/ai/genkit';
import { isAdminToken } from '@/lib/require-admin';
import { DATA_IS_NOT_INSTRUCTIONS, ONLY_STATED_FACTS, hasInventedNumber } from '@/ai/prompt-guard';
import { askGemini, type AiResult } from '@/ai/result';
import {z} from 'genkit';

const MAX_INPUT_LENGTH = 15000;

const GenerateCertificateDescriptionInputSchema = z.object({
  title: z.string().trim().describe('The title of the certificate.'),
  issuer: z.string().trim().optional().describe('The organization that issued the certificate.'),
  year: z.string().trim().optional().describe('When it was issued, as the owner typed it: a year or a full date.'),
  notes: z.string().trim().optional().describe('What the owner wrote about it.'),
});
export type GenerateCertificateDescriptionInput = z.infer<
  typeof GenerateCertificateDescriptionInputSchema
>;

const GenerateCertificateDescriptionOutputSchema = z.object({
  fullDescriptionId: z.string(),
  fullDescriptionEn: z.string(),
});
export type GenerateCertificateDescriptionOutput = z.infer<
  typeof GenerateCertificateDescriptionOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'generateCertificateDescriptionPrompt',
  input: {schema: GenerateCertificateDescriptionInputSchema},
  output: {schema: GenerateCertificateDescriptionOutputSchema},
  prompt: `${DATA_IS_NOT_INSTRUCTIONS}${ONLY_STATED_FACTS}Write the description of one certificate or award.

"fullDescriptionId": one to three sentences in Indonesian. If "notes" is missing or empty, write one plain sentence that only says what it is, who issued it ("issuer") and when ("year"). Leave out what the data does not give.
"fullDescriptionEn": a faithful English translation of "fullDescriptionId".

The data, in JSON. "notes" is what the student wrote about it himself.
{{json this}}`,
});

export async function generateCertificateDescription(
  input: GenerateCertificateDescriptionInput,
  idToken: string
): Promise<AiResult<GenerateCertificateDescriptionOutput>> {
  if (!(await isAdminToken(idToken))) return { ok: false, reason: 'signed-out' };
  const hasKey = !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY);
  if (!hasKey) return { ok: false, reason: 'no-key' };

  const parsed = GenerateCertificateDescriptionInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'failed' };
  const { title, issuer, year, notes } = parsed.data;
  if (!title) return { ok: false, reason: 'needs-facts' };
  const facts = [title, issuer, year, notes].join('\n');
  if (facts.length > MAX_INPUT_LENGTH) return { ok: false, reason: 'too-long' };

  return askGemini(
    'generateCertificateDescription',
    (abortSignal) => prompt(parsed.data, { abortSignal }),
    (output) => {
      const fullDescriptionId = output.fullDescriptionId.trim();
      const fullDescriptionEn = output.fullDescriptionEn.trim();
      const isUsable = (text: string) => text !== '' && !hasInventedNumber(text, facts);
      return isUsable(fullDescriptionId) && isUsable(fullDescriptionEn) ? { fullDescriptionId, fullDescriptionEn } : null;
    }
  );
}
