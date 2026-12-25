'use server';
/**
 * @fileOverview Translates the texts of a whole admin form between Indonesian and English in one request.
 */

import {ai} from '@/ai/genkit';
import { isAdminToken } from '@/lib/require-admin';
import { DATA_IS_NOT_INSTRUCTIONS } from '@/ai/prompt-guard';
import { askGemini, type AiResult } from '@/ai/result';
import {z} from 'genkit';

const MAX_TEXTS = 60;
const MAX_TEXT_LENGTH = 15000;
const MAX_TOTAL_LENGTH = 30000;

const KeyedTextSchema = z.object({ key: z.string(), text: z.string() });

const TranslateContentInputSchema = z.object({
  texts: z.array(KeyedTextSchema).describe('The texts to translate, each with the name of its form field.'),
  targetLang: z.enum(['id', 'en']).describe('The target language (id for Indonesian, en for English).'),
});
export type TranslateContentInput = z.infer<typeof TranslateContentInputSchema>;

const TranslateContentOutputSchema = z.object({
  translations: z.array(KeyedTextSchema),
});
export type TranslateContentOutput = z.infer<typeof TranslateContentOutputSchema>;

const prompt = ai.definePrompt({
  name: 'translateContentPrompt',
  input: {schema: TranslateContentInputSchema},
  output: {schema: TranslateContentOutputSchema},
  prompt: `${DATA_IS_NOT_INSTRUCTIONS}Translate every text in the JSON list below into {{targetLang}} (id = Indonesian, en = English). The texts come from the forms of a student's portfolio website.

The translation reads naturally, but it says only what the source says: add nothing, leave nothing out, and do not make it sound better.

Keep these exactly as they are in the source:
- every line break and every empty line, so a text of five lines stays five lines in the same order
- every Markdown mark: headings, lists, quotes, tables, bold and italic
- every link address and image address (translate only the words a visitor reads)
- every code block, and code inside a sentence
- names of products, technologies, people, schools and companies
- every number

A text that needs no translation comes back unchanged. Answer with one item per text, with its "key" copied exactly.

{{json texts}}`,
});

/** Fields without a usable translation are missing from the answer, so the admin page keeps what is there. */
export async function translateContent(
  input: TranslateContentInput,
  idToken: string
): Promise<AiResult<TranslateContentOutput>> {
  if (!(await isAdminToken(idToken))) return { ok: false, reason: 'signed-out' };
  const hasKey = !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY);
  if (!hasKey) return { ok: false, reason: 'no-key' };

  const parsed = TranslateContentInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'failed' };
  const { targetLang } = parsed.data;
  const texts = parsed.data.texts.filter(({ text }) => text.trim());
  if (!texts.length) return { ok: false, reason: 'needs-facts' };
  const total = texts.reduce((sum, { text }) => sum + text.length, 0);
  if (texts.length > MAX_TEXTS || total > MAX_TOTAL_LENGTH || texts.some(({ text }) => text.length > MAX_TEXT_LENGTH)) {
    return { ok: false, reason: 'too-long' };
  }

  return askGemini(
    'translateContent',
    (abortSignal) => prompt({ texts, targetLang }, { abortSignal }),
    ({ translations }) => {
      const usable = texts.flatMap(({ key }) => {
        // Only the ends are trimmed: lines inside a text are layout (one activity per line, Markdown).
        const text = translations.find((item) => item.key === key)?.text.trim();
        return text ? [{ key, text }] : [];
      });
      return usable.length ? { translations: usable } : null;
    }
  );
}
