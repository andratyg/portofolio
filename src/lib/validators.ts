/**
 * Form validation utilities for the portfolio contact form.
 * Pure functions — no React dependencies, no side effects.
 *
 * Requirements: 1.1, 4.2, 4.3, 4.4
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ValidationRule {
  type: 'required' | 'email' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  /** Rule-specific value (e.g. minLength: 5, pattern: /^[a-z]+$/) */
  value?: unknown;
  /** Bilingual error message shown to the user */
  message: {
    id: string;
    en: string;
  };
  /** Custom validation function — used when type === 'custom' */
  validator?: (value: string) => boolean;
}

export interface ValidationResult {
  isValid: boolean;
  /** Locale-resolved error strings */
  errors: string[];
  /** Unix timestamp (ms) at which validation ran */
  validatedAt: number;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

/**
 * Evaluate a single rule against the trimmed field value.
 * Returns `true` when the value passes the rule (no error).
 */
function evaluateRule(value: string, rule: ValidationRule): boolean {
  const trimmed = value.trim();

  switch (rule.type) {
    case 'required':
      return trimmed.length > 0;

    case 'email':
      // An empty value is not an email error — use a `required` rule for that
      return trimmed.length === 0 || EMAIL_REGEX.test(trimmed);

    case 'minLength': {
      const min = rule.value as number;
      return trimmed.length >= min;
    }

    case 'maxLength': {
      const max = rule.value as number;
      return trimmed.length <= max;
    }

    case 'pattern': {
      const pattern = rule.value as RegExp;
      return pattern.test(trimmed);
    }

    case 'custom': {
      if (typeof rule.validator !== 'function') {
        // Misconfigured rule — treat as passed so it doesn't block submission
        return true;
      }
      return rule.validator(trimmed);
    }

    default:
      return true;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Validate a field value against a list of rules.
 *
 * @param value    - The raw string value from the input element
 * @param rules    - Ordered list of `ValidationRule` objects to check
 * @param language - Locale to use when resolving bilingual messages ('en' | 'id', default 'en')
 * @returns        A `ValidationResult` with `isValid`, locale-resolved `errors`, and `validatedAt`
 */
export function validateField(
  value: string,
  rules: ValidationRule[],
  language: 'id' | 'en' = 'en',
): ValidationResult {
  const errors: string[] = [];

  for (const rule of rules) {
    const passed = evaluateRule(value, rule);
    if (!passed) {
      errors.push(rule.message[language]);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    validatedAt: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Pre-built rule factory helpers (used in task 9.1)
// ---------------------------------------------------------------------------

/**
 * Create a `required` rule with bilingual messages.
 *
 * @param messageBilingual - Override the default bilingual message if provided
 */
export function requiredValidator(messageBilingual?: {
  id: string;
  en: string;
}): ValidationRule {
  return {
    type: 'required',
    message: messageBilingual ?? {
      id: 'Field ini wajib diisi',
      en: 'This field is required',
    },
  };
}

/**
 * Create an `email` rule with bilingual messages.
 */
export function emailValidator(messageBilingual?: {
  id: string;
  en: string;
}): ValidationRule {
  return {
    type: 'email',
    message: messageBilingual ?? {
      id: 'Masukkan alamat email yang valid',
      en: 'Please enter a valid email address',
    },
  };
}

/**
 * Create a `minLength` rule with bilingual messages.
 *
 * @param min - Minimum number of characters required (after trimming)
 */
export function minLengthValidator(
  min: number,
  messageBilingual?: { id: string; en: string },
): ValidationRule {
  return {
    type: 'minLength',
    value: min,
    message: messageBilingual ?? {
      id: `Minimal ${min} karakter`,
      en: `Minimum ${min} characters`,
    },
  };
}

/**
 * Create a `maxLength` rule with bilingual messages.
 *
 * @param max - Maximum number of characters allowed (after trimming)
 */
export function maxLengthValidator(
  max: number,
  messageBilingual?: { id: string; en: string },
): ValidationRule {
  return {
    type: 'maxLength',
    value: max,
    message: messageBilingual ?? {
      id: `Maksimal ${max} karakter`,
      en: `Maximum ${max} characters`,
    },
  };
}
