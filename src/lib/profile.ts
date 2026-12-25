import { DEFAULT_PROFILE, type ProfileData } from '@/lib/types';

/** The text in the visitor's language, or in the other one when that is empty. */
export function pick(language: string, id?: string, en?: string): string {
  const [own, other] = language === 'id' ? [id, en] : [en, id];
  return own?.trim() || other?.trim() || '';
}

/** Splits off the first sentence to set large, unless the whole bio is short enough for that. */
export function splitLead(text: string): [string, string] {
  if (text.length <= 160) return [text, ''];
  const end = text.search(/[.!?](\s|$)/);
  // No short first sentence: the whole bio reads at body size.
  if (end < 0 || end > 220) return ['', text];
  return [text.slice(0, end + 1), text.slice(end + 1).trim()];
}

const FACTS = [1, 2, 3, 4] as const;
const FACT_FIELDS = FACTS.flatMap((n) =>
  (['Icon', 'LabelId', 'LabelEn', 'ValueId', 'ValueEn'] as const).map((part) => `highlight${n}${part}` as const),
);
type FactField = (typeof FACT_FIELDS)[number];

/** The admin's "4 Kartu Sorotan", in the visitor's language. One without a label or a value is left out. */
export function profileFacts(profile: ProfileData, language: string): { label: string; value: string }[] {
  return FACTS.map((n) => ({
    label: pick(language, profile[`highlight${n}LabelId` as const], profile[`highlight${n}LabelEn` as const]),
    value: pick(language, profile[`highlight${n}ValueId` as const], profile[`highlight${n}ValueEn` as const]),
  })).filter((fact) => fact.label && fact.value);
}

/** The fields behind those facts. A cleared one stays empty; only one that was never saved gets the default. */
export function savedFacts(saved: Partial<Record<FactField, unknown>>): Partial<Record<FactField, string>> {
  return Object.fromEntries(
    FACT_FIELDS.map((field) => {
      const value = saved[field];
      return [field, typeof value === 'string' ? value : DEFAULT_PROFILE[field]];
    }),
  );
}
