/** What an admin form holds: the text as typed, and the version that is stored. */
export interface Draft<T extends object> {
  values: T;
  saved: T;
  /** Saves the server has not answered yet. Firestore already shows their text as stored. */
  saves?: Save<T>[];
}

/** One save under way: the fields it stores, and what was stored in them before. */
export interface Save<T extends object> {
  typed: Partial<T>;
  before: Partial<T>;
}

/** An empty field and a missing one are the same to whoever typed it. */
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');

/** The fields that were changed and are not certain to be stored yet. */
export function unsavedFields<T extends object>({ values, saved, saves = [] }: Draft<T>): (keyof T)[] {
  const keys = new Set([...Object.keys(values), ...Object.keys(saved)]) as Set<keyof T>;
  return [...keys].filter((key) => !same(values[key], saved[key]) || saves.some(({ typed }) => key in typed));
}

/** Takes in newer stored data. What was typed and not saved yet stays as typed. */
export function syncDraft<T extends object>(draft: Draft<T>, next: T): Draft<T> {
  const values = { ...next };
  for (const key of unsavedFields(draft)) values[key] = draft.values[key];
  return { ...draft, values, saved: next };
}

/**
 * The fields whose English half needs the translator: it is empty, still a copy of the
 * Indonesian text, or older than an Indonesian text that was just changed. English that
 * somebody wrote is left alone.
 */
export function textsToTranslate(values: object, saved: object): { key: string; text: string }[] {
  const now = values as Record<string, unknown>;
  const before = saved as Record<string, unknown>;
  return Object.keys(now).flatMap((key) => {
    const text = now[key];
    const english = key.replace(/Id$/, 'En');
    if (!key.endsWith('Id') || !(english in now) || typeof text !== 'string' || !text.trim()) return [];
    const translation = String(now[english] ?? '').trim();
    const outdated = !same(text, before[key]) && same(now[english], before[english]);
    return !translation || translation === text.trim() || outdated ? [{ key: english, text }] : [];
  });
}

/**
 * Puts in text that took a while to arrive. `asked` is the form as it was when the text was asked
 * for. A field that was changed since then is left alone. So is one that was written from a text
 * that changed, which is also what it looks like when another item was opened in the form.
 */
export function fillIn<T extends object>(
  now: T,
  asked: T,
  written: Partial<T>,
  sourcesOf: (key: keyof T) => readonly (keyof T)[] = () => [],
): T {
  const filled = { ...now };
  for (const key of Object.keys(written) as (keyof T)[]) {
    if ([key, ...sourcesOf(key)].every((field) => same(now[field], asked[field]))) filled[key] = written[key] as T[keyof T];
  }
  return filled;
}

/** `mine` picks the fields of the form that is being saved, when two forms share a draft. */
export function pickSave<T extends object>(draft: Draft<T>, mine: (key: keyof T) => boolean = () => true): Save<T> {
  const save: Save<T> = { typed: {}, before: {} };
  for (const key of unsavedFields(draft).filter(mine)) {
    save.typed[key] = draft.values[key];
    save.before[key] = draft.saved[key];
  }
  return save;
}

export function startSave<T extends object>(draft: Draft<T>, save: Save<T>): Draft<T> {
  return { ...draft, saves: [...(draft.saves ?? []), save] };
}

const endSave = <T extends object>(draft: Draft<T>, save: Save<T>): Draft<T> =>
  ({ ...draft, saves: draft.saves?.filter((other) => other !== save) });

/** The form now shows what was stored. That can differ from what was typed: some emptied fields get their default back. */
export function acceptSave<T extends object>(draft: Draft<T>, save: Save<T>): Draft<T> {
  const values = { ...draft.values };
  for (const key of Object.keys(save.typed) as (keyof T)[]) {
    if (same(values[key], save.typed[key])) values[key] = draft.saved[key];
  }
  return { ...endSave(draft, save), values };
}

/** Firestore takes back what it showed when the save is refused. The typed text stays. */
export function refuseSave<T extends object>(draft: Draft<T>, save: Save<T>): Draft<T> {
  return { ...endSave(draft, save), values: { ...draft.values, ...save.typed }, saved: { ...draft.saved, ...save.before } };
}
