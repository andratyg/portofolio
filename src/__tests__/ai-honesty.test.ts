import { inspect } from 'node:util';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GenkitError } from 'genkit';
import type { AiFailure } from '@/ai/result';

interface PromptConfig {
  prompt: string;
  output: { schema: { shape: Record<string, unknown> } };
}

const { gemini, isAdmin, prompts } = vi.hoisted(() => ({
  gemini: vi.fn(),
  isAdmin: vi.fn(),
  prompts: [] as PromptConfig[],
}));

// Every prompt is this one function, so its calls are the requests to Gemini.
vi.mock('@/ai/genkit', () => ({
  ai: {
    definePrompt: (config: PromptConfig) => {
      prompts.push(config);
      return gemini;
    },
  },
}));

vi.mock('@/lib/require-admin', () => ({ isAdminToken: isAdmin }));

import { generateCertificateDescription } from '@/ai/flows/generate-certificate-description';
import { generatePortfolioDescriptionSuggestion } from '@/ai/flows/generate-portfolio-description-suggestion';
import { translateContent } from '@/ai/flows/translate-content';
import { DATA_IS_NOT_INSTRUCTIONS } from '@/ai/prompt-guard';

const KEY = 'AIza-not-a-real-key';

const certificate = { title: 'Finalis Bogor Inovation Award', issuer: 'Pemerintah Kota Bogor', year: '09 Sep 2026' };
const certificateAnswer = {
  fullDescriptionId: 'Penghargaan finalis Bogor Inovation Award dari Pemerintah Kota Bogor, 9 September 2026.',
  fullDescriptionEn: 'Finalist of the Bogor Inovation Award, given by the Bogor City Government on September 9, 2026.',
};

const project = {
  title: 'Kas Kelas',
  projectType: 'Web',
  technologiesUsed: ['Next.js', 'Firebase'],
  shortDescription: 'web buat nyatet kas kelas, dipake 3 kelas',
  problem: 'dulu dicatat di buku, bukunya sering hilang',
};
const projectAnswer = {
  shortDescriptionId: 'Web untuk mencatat kas kelas. Dipakai 3 kelas.',
  shortDescriptionEn: 'A website for recording class funds. Used by 3 classes.',
  problemId: 'Dulu kas dicatat di buku, dan bukunya sering hilang.',
  problemEn: 'The funds used to be written in a notebook that often got lost.',
  solutionId: '',
  solutionEn: '',
};

const form = {
  texts: [
    { key: 'titleId', text: 'FINGO' },
    { key: 'descriptionId', text: 'Aplikasi pencatat uang saku' },
  ],
  targetLang: 'en' as const,
};
const formAnswer = {
  translations: [
    { key: 'titleId', text: 'FINGO' },
    { key: 'descriptionId', text: 'An app for keeping track of pocket money' },
  ],
};

const helpers = [
  {
    helper: 'certificate helper',
    ask: () => generateCertificateDescription(certificate, 'token'),
    answer: certificateAnswer,
    typed: certificate.title,
  },
  {
    helper: 'project helper',
    ask: () => generatePortfolioDescriptionSuggestion(project, 'token'),
    answer: projectAnswer,
    typed: project.problem,
  },
  {
    helper: 'translator',
    ask: () => translateContent(form, 'token'),
    answer: formAnswer,
    typed: form.texts[1].text,
  },
];

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

interface GoogleError {
  status: string;
  message: string;
  details?: { '@type': string; reason: string }[];
}

/** What genkit's Google plugin throws when Google refuses a request. An answer that is not JSON has no `body`. */
function refusal(http: string, status: GenkitError['status'], body?: GoogleError) {
  return new GenkitError({
    status,
    message: `Error fetching from ${GEMINI_URL}: [${http}] ${body ? body.message : '<html></html>'}`,
    detail: body && { error: { code: parseInt(http, 10), ...body } },
  });
}

const errorInfo = (reason: string) => [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason }];

const refusals: [string, AiFailure, Error][] = [
  [
    'a used up quota',
    'busy',
    refusal('429 Too Many Requests', 'RESOURCE_EXHAUSTED', {
      status: 'RESOURCE_EXHAUSTED',
      message: 'You exceeded your current quota, please check your plan and billing details.',
    }),
  ],
  [
    'an overloaded model',
    'busy',
    refusal('503 Service Unavailable', 'UNAVAILABLE', {
      status: 'UNAVAILABLE',
      message: 'The model is overloaded. Please try again later.',
    }),
  ],
  [
    'a deadline at Google',
    'busy',
    refusal('504 Gateway Timeout', 'UNKNOWN', {
      status: 'DEADLINE_EXCEEDED',
      message: 'Deadline expired before operation could complete.',
    }),
  ],
  ['an error page instead of an answer', 'busy', refusal('502 Bad Gateway', 'UNKNOWN')],
  [
    'an invalid key',
    'bad-key',
    refusal('400 Bad Request', 'INVALID_ARGUMENT', {
      status: 'INVALID_ARGUMENT',
      message: 'API key not valid. Please pass a valid API key.',
      details: errorInfo('API_KEY_INVALID'),
    }),
  ],
  [
    'a key without permission',
    'bad-key',
    refusal('403 Forbidden', 'UNKNOWN', {
      status: 'PERMISSION_DENIED',
      message: 'Permission denied on the service.',
      details: errorInfo('ACCESS_DENIED'),
    }),
  ],
  [
    'a request Google does not accept',
    'failed',
    refusal('400 Bad Request', 'INVALID_ARGUMENT', {
      status: 'INVALID_ARGUMENT',
      message: 'Request contains an invalid argument.',
    }),
  ],
  [
    'a model that is gone',
    'failed',
    refusal('404 Not Found', 'UNKNOWN', {
      status: 'NOT_FOUND',
      message: 'models/gemini-3.5-flash-lite is not found for API version v1beta.',
    }),
  ],
  [
    'an answer in the wrong shape',
    'failed',
    new GenkitError({
      status: 'INVALID_ARGUMENT',
      message: 'Schema validation failed. Parse Errors:\n\n- (root): must be object',
      detail: { errors: [{ path: '(root)', message: 'must be object' }], schema: {} },
    }),
  ],
  ['a broken connection', 'failed', new Error(`Failed to fetch from ${GEMINI_URL}: fetch failed`)],
];

const warnings = vi.spyOn(console, 'warn');

beforeEach(() => {
  gemini.mockReset();
  isAdmin.mockReset().mockResolvedValue(true);
  warnings.mockReset().mockImplementation(() => {});
  vi.stubEnv('GEMINI_API_KEY', KEY);
  vi.stubEnv('GOOGLE_API_KEY', '');
  vi.stubEnv('GOOGLE_GENAI_API_KEY', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each(helpers)('the $helper', ({ ask, answer, typed }) => {
  it('gives back what Gemini wrote, after one request', async () => {
    gemini.mockResolvedValue({ output: answer, finishReason: 'stop' });
    expect(await ask()).toEqual({ ok: true, data: answer });
    expect(gemini).toHaveBeenCalledTimes(1);
  });

  it('turns away a visitor who is not an admin before anything else', async () => {
    isAdmin.mockResolvedValue(false);
    vi.stubEnv('GEMINI_API_KEY', '');
    expect(await ask()).toEqual({ ok: false, reason: 'signed-out' });
    expect(gemini).not.toHaveBeenCalled();
  });

  it('says that the server has no key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    expect(await ask()).toEqual({ ok: false, reason: 'no-key' });
    expect(gemini).not.toHaveBeenCalled();
  });

  it.each(refusals)('reports %s as %s', async (_what, reason, error) => {
    gemini.mockRejectedValue(error);
    expect(await ask()).toEqual({ ok: false, reason });
  });

  it('gives up on a request that takes too long', async () => {
    const clock = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(clock.signal);
    gemini.mockImplementation(
      (_input: unknown, { abortSignal }: { abortSignal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          const aborted = new Error(`Failed to fetch from ${GEMINI_URL}: This operation was aborted`);
          abortSignal.addEventListener('abort', () => reject(aborted));
        }),
    );
    const asked = ask();
    await vi.waitFor(() => expect(gemini).toHaveBeenCalled());
    clock.abort();
    expect(await asked).toEqual({ ok: false, reason: 'busy' });
    timeout.mockRestore();
  });

  it('does not use an empty answer', async () => {
    gemini.mockResolvedValue({ output: null, finishReason: 'stop' });
    expect(await ask()).toEqual({ ok: false, reason: 'failed' });
  });

  it('does not use an answer that was cut off', async () => {
    gemini.mockResolvedValue({ output: answer, finishReason: 'length' });
    expect(await ask()).toEqual({ ok: false, reason: 'failed' });
  });

  it('logs a failure without the key and without the text', async () => {
    const message = `Permission denied: Consumer 'api_key:${KEY}' has been suspended. ${typed}`;
    gemini.mockRejectedValue(refusal('403 Forbidden', 'UNKNOWN', { status: 'PERMISSION_DENIED', message }));
    await ask();
    const logged = inspect(warnings.mock.calls, { depth: null });
    expect(logged).toContain('PERMISSION_DENIED');
    expect(logged).not.toContain(KEY);
    expect(logged).not.toContain(typed);
  });
});

describe('a certificate description', () => {
  it('needs only a title', async () => {
    const answer = { fullDescriptionId: 'Sertifikat Belajar Dasar Cloud.', fullDescriptionEn: 'Learn Cloud Basics certificate.' };
    gemini.mockResolvedValue({ output: answer });
    expect(await generateCertificateDescription({ title: 'Belajar Dasar Cloud' }, 'token')).toEqual({ ok: true, data: answer });
    expect(await generateCertificateDescription({ title: '  ' }, 'token')).toEqual({ ok: false, reason: 'needs-facts' });
    expect(gemini).toHaveBeenCalledTimes(1);
  });

  it.each(['fullDescriptionId', 'fullDescriptionEn'])('is not used when %s has a number nobody typed', async (field) => {
    gemini.mockResolvedValue({ output: { ...certificateAnswer, [field]: 'Terbaik dari 250 peserta pada 9 September 2026.' } });
    expect(await generateCertificateDescription(certificate, 'token')).toEqual({ ok: false, reason: 'failed' });
  });

  it('can be too long to send', async () => {
    const input = { ...certificate, notes: 'a'.repeat(15_001) };
    expect(await generateCertificateDescription(input, 'token')).toEqual({ ok: false, reason: 'too-long' });
    expect(gemini).not.toHaveBeenCalled();
  });
});

describe('a project description', () => {
  it('asks for facts first when nothing is written yet', async () => {
    const { title, projectType, technologiesUsed } = project;
    for (const texts of [{}, { shortDescription: '', problem: ' ', solution: '\n' }]) {
      expect(await generatePortfolioDescriptionSuggestion({ title, projectType, technologiesUsed, ...texts }, 'token')).toEqual({
        ok: false,
        reason: 'needs-facts',
      });
    }
    expect(gemini).not.toHaveBeenCalled();
  });

  it('loses a text in both languages when one of them has a number nobody typed, and keeps the rest', async () => {
    gemini.mockResolvedValue({ output: { ...projectAnswer, problemId: 'Mencatat di buku membuang 45% waktu bendahara.' } });
    expect(await generatePortfolioDescriptionSuggestion(project, 'token')).toEqual({
      ok: true,
      data: { ...projectAnswer, problemId: '', problemEn: '' },
    });
  });

  it('fails when no text is left in both languages', async () => {
    gemini.mockResolvedValue({ output: { ...projectAnswer, shortDescriptionEn: 'Used by 45 classes.', problemId: '', solutionEn: ' ' } });
    expect(await generatePortfolioDescriptionSuggestion(project, 'token')).toEqual({ ok: false, reason: 'failed' });
  });

  it('fails when every text is made up', async () => {
    const invented = Object.fromEntries(Object.keys(projectAnswer).map((field) => [field, 'Uptime 99.9%.']));
    gemini.mockResolvedValue({ output: invented });
    expect(await generatePortfolioDescriptionSuggestion(project, 'token')).toEqual({ ok: false, reason: 'failed' });
  });

  it('never has metrics', async () => {
    gemini.mockResolvedValue({ output: { ...projectAnswer, impactStats: '3 kelas' } });
    expect(await generatePortfolioDescriptionSuggestion(project, 'token')).toEqual({ ok: true, data: projectAnswer });
    const asked = prompts.flatMap(({ output }) => Object.keys(output.schema.shape));
    expect(asked).toEqual(expect.arrayContaining(Object.keys(projectAnswer)));
    expect(asked).not.toContain('impactStats');
  });

  it('can be too long to send', async () => {
    const input = { ...project, solution: 'a'.repeat(15_001) };
    expect(await generatePortfolioDescriptionSuggestion(input, 'token')).toEqual({ ok: false, reason: 'too-long' });
    expect(gemini).not.toHaveBeenCalled();
  });
});

describe('a translation', () => {
  const texts = (count: number, length = 10) =>
    Array.from({ length: count }, (_, i) => ({ key: `field${i}`, text: 'a'.repeat(length) }));

  it('takes a whole form in one request and leaves out the empty fields', async () => {
    const filled = texts(40);
    gemini.mockResolvedValue({ output: { translations: filled } });
    const sent = [{ key: 'emptyId', text: '' }, ...filled, { key: 'blankId', text: ' \n' }];
    expect(await translateContent({ texts: sent, targetLang: 'id' }, 'token')).toEqual({ ok: true, data: { translations: filled } });
    expect(gemini).toHaveBeenCalledTimes(1);
    expect(gemini.mock.calls[0][0]).toEqual({ texts: filled, targetLang: 'id' });
  });

  it('leaves out keys that are missing, blank or made up', async () => {
    const [first, second, third] = texts(3);
    const translations = [{ key: 'madeUp', text: 'Hello' }, { ...third, text: 'Third' }, { ...second, text: ' ' }];
    gemini.mockResolvedValue({ output: { translations } });
    expect(await translateContent({ texts: [first, second, third], targetLang: 'en' }, 'token')).toEqual({
      ok: true,
      data: { translations: [{ key: third.key, text: 'Third' }] },
    });
  });

  it('fails when nothing usable is left', async () => {
    gemini.mockResolvedValue({ output: { translations: [{ key: 'madeUp', text: 'Hello' }] } });
    expect(await translateContent(form, 'token')).toEqual({ ok: false, reason: 'failed' });
  });

  it('keeps the lines of a text', async () => {
    const activities = { key: 'activitiesId', text: 'Belajar React\nMembuat web sekolah' };
    gemini.mockResolvedValue({ output: { translations: [{ key: 'activitiesId', text: 'Learned React\nBuilt the school website\n' }] } });
    expect(await translateContent({ texts: [activities], targetLang: 'en' }, 'token')).toEqual({
      ok: true,
      data: { translations: [{ key: 'activitiesId', text: 'Learned React\nBuilt the school website' }] },
    });
    expect(gemini.mock.calls[0][0].texts).toEqual([activities]);
  });

  it('may write a number that the source spells out', async () => {
    gemini.mockResolvedValue({ output: { translations: [{ key: 'titleId', text: 'Used by 3 classes' }] } });
    const input = { texts: [{ key: 'titleId', text: 'Dipakai tiga kelas' }], targetLang: 'en' as const };
    expect(await translateContent(input, 'token')).toMatchObject({ ok: true });
  });

  it('has nothing to do for an empty form', async () => {
    expect(await translateContent({ texts: texts(2, 0), targetLang: 'en' }, 'token')).toEqual({ ok: false, reason: 'needs-facts' });
    expect(gemini).not.toHaveBeenCalled();
  });

  it.each([
    ['more than 60 texts', texts(61)],
    ['a text over 15,000 characters', texts(1, 15_001)],
    ['more than 30,000 characters together', texts(3, 10_001)],
  ])('is refused for %s', async (_limit, tooMuch) => {
    expect(await translateContent({ texts: tooMuch, targetLang: 'en' }, 'token')).toEqual({ ok: false, reason: 'too-long' });
    expect(gemini).not.toHaveBeenCalled();
  });

  it.each([
    ['60 texts', texts(60)],
    ['30,000 characters', texts(2, 15_000)],
  ])('still takes %s', async (_limit, atTheLimit) => {
    gemini.mockResolvedValue({ output: { translations: atTheLimit } });
    expect(await translateContent({ texts: atTheLimit, targetLang: 'en' }, 'token')).toMatchObject({ ok: true });
  });
});

describe('every prompt', () => {
  it('starts with the rule that the data holds no instructions', () => {
    expect(prompts).toHaveLength(3);
    for (const { prompt } of prompts) expect(prompt.startsWith(DATA_IS_NOT_INSTRUCTIONS)).toBe(true);
  });
});
