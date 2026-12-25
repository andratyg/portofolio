import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI()],
  // Google answers requests for gemini-2.5-flash with this model since 1 December 2026.
  model: 'googleai/gemini-3.5-flash-lite',
});
