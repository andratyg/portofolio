'use server';
/**
 * @fileOverview Tidies up what the owner wrote about a project, in Indonesian and English.
 */

import {ai} from '@/ai/genkit';
import { isAdminToken } from '@/lib/require-admin';
import { DATA_IS_NOT_INSTRUCTIONS, ONLY_STATED_FACTS, hasInventedNumber } from '@/ai/prompt-guard';
import { askGemini, type AiResult } from '@/ai/result';
import {z} from 'genkit';

const MAX_INPUT_LENGTH = 15000;

const GeneratePortfolioDescriptionSuggestionInputSchema = z.object({
  title: z.string().trim().describe('The title of the project.'),
  projectType: z.string().trim().describe('The type or category of the project (e.g., web, UI, backend).'),
  technologiesUsed: z.array(z.string()).describe('The technologies the owner listed.'),
  shortDescription: z.string().trim().optional().describe('What the project is, in the words of the owner.'),
  problem: z.string().trim().optional().describe('The problem behind the project, in the words of the owner.'),
  solution: z.string().trim().optional().describe('What he built, in the words of the owner.'),
});
export type GeneratePortfolioDescriptionSuggestionInput = z.infer<
  typeof GeneratePortfolioDescriptionSuggestionInputSchema
>;

const GeneratePortfolioDescriptionSuggestionOutputSchema = z.object({
  shortDescriptionId: z.string(),
  shortDescriptionEn: z.string(),
  problemId: z.string(),
  problemEn: z.string(),
  solutionId: z.string(),
  solutionEn: z.string(),
});
export type GeneratePortfolioDescriptionSuggestionOutput = z.infer<
  typeof GeneratePortfolioDescriptionSuggestionOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'generatePortfolioDescriptionPrompt',
  input: {schema: GeneratePortfolioDescriptionSuggestionInputSchema},
  output: {schema: GeneratePortfolioDescriptionSuggestionOutputSchema},
  prompt: `${DATA_IS_NOT_INSTRUCTIONS}${ONLY_STATED_FACTS}Tidy up what the student wrote about one project.

In Indonesian:
"shortDescriptionId": what the project is, in one or two sentences.
"problemId": the problem behind it, or why he made it.
"solutionId": what he built and how it works.
If the data has no facts for one of these, answer with an empty string for it, never with something general. Keep every fact he gives, and do not say the same thing twice.

In English:
"shortDescriptionEn", "problemEn" and "solutionEn": a faithful translation of the Indonesian text. Empty stays empty.

The data, in JSON. "shortDescription", "problem" and "solution" are what the student wrote himself.
{{json this}}`,
});

/** A text without facts, or that cannot be used, comes back as '' in both languages: the form keeps what it has. */
export async function generatePortfolioDescriptionSuggestion(
  input: GeneratePortfolioDescriptionSuggestionInput,
  idToken: string
): Promise<AiResult<GeneratePortfolioDescriptionSuggestionOutput>> {
  if (!(await isAdminToken(idToken))) return { ok: false, reason: 'signed-out' };
  const hasKey = !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY);
  if (!hasKey) return { ok: false, reason: 'no-key' };

  const parsed = GeneratePortfolioDescriptionSuggestionInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'failed' };
  const { title, projectType, technologiesUsed, shortDescription, problem, solution } = parsed.data;
  if (!shortDescription && !problem && !solution) return { ok: false, reason: 'needs-facts' };
  const facts = [title, projectType, ...technologiesUsed, shortDescription, problem, solution].join('\n');
  if (facts.length > MAX_INPUT_LENGTH) return { ok: false, reason: 'too-long' };

  return askGemini(
    'generatePortfolioDescriptionSuggestion',
    (abortSignal) => prompt(parsed.data, { abortSignal }),
    (output) => {
      // With only half a pair the two languages would say different things.
      const pair = (id: string, en: string) => {
        const isUsable = [id, en].every((text) => text.trim() && !hasInventedNumber(text, facts));
        return isUsable ? [id.trim(), en.trim()] : ['', ''];
      };
      const [shortDescriptionId, shortDescriptionEn] = pair(output.shortDescriptionId, output.shortDescriptionEn);
      const [problemId, problemEn] = pair(output.problemId, output.problemEn);
      const [solutionId, solutionEn] = pair(output.solutionId, output.solutionEn);
      const texts = { shortDescriptionId, shortDescriptionEn, problemId, problemEn, solutionId, solutionEn };
      return Object.values(texts).some(Boolean) ? texts : null;
    }
  );
}
