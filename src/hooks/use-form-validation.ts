/**
 * use-form-validation
 *
 * A generic form-state hook that manages values, errors, touched state,
 * isValid, isSubmitting and submitCount for any form shape T.
 *
 * Validation strategy:
 *  - Validate a field on blur (marks it as touched).
 *  - Re-validate a field on change ONLY if it has already been touched.
 *  - Validate ALL fields on submit regardless of touch state.
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */

'use client';

import { useCallback, useState } from 'react';
import type React from 'react';

import { validateField } from '@/lib/validators';
import type { ValidationRule } from '@/lib/validators';
import type { FormState } from '@/types/ui';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UseFormValidationOptions<T extends Record<string, string>> {
  initialValues: T;
  validationRules: Partial<Record<keyof T, ValidationRule[]>>;
  onSubmit: (values: T) => Promise<void> | void;
  /** Locale used for bilingual error messages (default: 'en'). */
  language?: 'id' | 'en';
}

export interface UseFormValidationReturn<T extends Record<string, string>> {
  formState: FormState<T>;
  handleChange: (field: keyof T, value: string) => void;
  handleBlur: (field: keyof T) => void;
  handleSubmit: (e?: React.FormEvent) => Promise<void>;
  reset: () => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build the initial errors map (all fields → empty arrays). */
function buildInitialErrors<T extends Record<string, string>>(
  values: T,
): Record<keyof T, string[]> {
  return Object.fromEntries(
    Object.keys(values).map((k) => [k, [] as string[]]),
  ) as unknown as Record<keyof T, string[]>;
}

/** Build the initial touched map (all fields → false). */
function buildInitialTouched<T extends Record<string, string>>(
  values: T,
): Record<keyof T, boolean> {
  return Object.fromEntries(
    Object.keys(values).map((k) => [k, false]),
  ) as Record<keyof T, boolean>;
}

/**
 * Run validation rules for a single field.
 * Returns an empty array when no rules are configured for that field.
 */
function runFieldValidation<T extends Record<string, string>>(
  field: keyof T,
  value: string,
  rules: Partial<Record<keyof T, ValidationRule[]>>,
  language: 'id' | 'en',
): string[] {
  const fieldRules = rules[field];
  if (!fieldRules || fieldRules.length === 0) return [];
  return validateField(value, fieldRules, language).errors;
}

/**
 * Validate every field and return the full errors map plus the derived
 * `isValid` flag.
 */
function validateAllFields<T extends Record<string, string>>(
  values: T,
  rules: Partial<Record<keyof T, ValidationRule[]>>,
  language: 'id' | 'en',
): { errors: Record<keyof T, string[]>; isValid: boolean } {
  let isValid = true;
  const errors = Object.fromEntries(
    Object.keys(values).map((k) => {
      const fieldErrors = runFieldValidation(k as keyof T, values[k as keyof T], rules, language);
      if (fieldErrors.length > 0) isValid = false;
      return [k, fieldErrors];
    }),
  ) as Record<keyof T, string[]>;

  return { errors, isValid };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useFormValidation<T extends Record<string, string>>({
  initialValues,
  validationRules,
  onSubmit,
  language = 'en',
}: UseFormValidationOptions<T>): UseFormValidationReturn<T> {
  // Build initial FormState once
  const buildInitialState = (): FormState<T> => ({
    values: { ...initialValues },
    errors: buildInitialErrors(initialValues),
    touched: buildInitialTouched(initialValues),
    isValid: false,
    isSubmitting: false,
    submitCount: 0,
  });

  const [formState, setFormState] = useState<FormState<T>>(buildInitialState);

  // -------------------------------------------------------------------------
  // handleChange
  // -------------------------------------------------------------------------
  const handleChange = useCallback(
    (field: keyof T, value: string) => {
      setFormState((prev) => {
        const newValues = { ...prev.values, [field]: value } as T;

        // Re-validate only when the field has previously been touched
        if (prev.touched[field]) {
          const fieldErrors = runFieldValidation(field, value, validationRules, language);
          const newErrors = { ...prev.errors, [field]: fieldErrors };

          // Recompute global isValid from the updated errors map
          const isValid = Object.values(newErrors).every(
            (errs) => (errs as string[]).length === 0,
          );

          return { ...prev, values: newValues, errors: newErrors, isValid };
        }

        // Field not yet touched — just update the value, leave errors as-is
        return { ...prev, values: newValues };
      });
    },
    [validationRules, language],
  );

  // -------------------------------------------------------------------------
  // handleBlur
  // -------------------------------------------------------------------------
  const handleBlur = useCallback(
    (field: keyof T) => {
      setFormState((prev) => {
        const fieldErrors = runFieldValidation(
          field,
          prev.values[field],
          validationRules,
          language,
        );
        const newErrors = { ...prev.errors, [field]: fieldErrors };
        const newTouched = { ...prev.touched, [field]: true };

        // Recompute global isValid from all current errors
        const isValid = Object.values(newErrors).every(
          (errs) => (errs as string[]).length === 0,
        );

        return { ...prev, errors: newErrors, touched: newTouched, isValid };
      });
    },
    [validationRules, language],
  );

  // -------------------------------------------------------------------------
  // handleSubmit
  // -------------------------------------------------------------------------
  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      // Mark all fields as touched and validate everything
      setFormState((prev) => {
        const touchedAll = Object.fromEntries(
          Object.keys(prev.values).map((k) => [k, true]),
        ) as Record<keyof T, boolean>;

        const { errors, isValid } = validateAllFields(prev.values, validationRules, language);

        return {
          ...prev,
          touched: touchedAll,
          errors,
          isValid,
          isSubmitting: isValid, // only start submitting when the form is valid
        };
      });

      // Read the latest state after the synchronous setState above.
      // We perform a second validation pass to get the current result
      // without having to rely on stale closure values.
      setFormState((prev) => {
        // If isSubmitting was set to false it means the form was invalid
        if (!prev.isSubmitting) return prev;

        // Fire the async submission in a microtask so React can flush the
        // isSubmitting=true update before the user's onSubmit callback runs.
        Promise.resolve().then(async () => {
          try {
            await onSubmit(prev.values);
          } finally {
            setFormState((s) => ({
              ...s,
              isSubmitting: false,
              submitCount: s.submitCount + 1,
            }));
          }
        });

        return prev; // state unchanged here; final updates happen in the Promise
      });
    },
    [validationRules, language, onSubmit],
  );

  // -------------------------------------------------------------------------
  // reset
  // -------------------------------------------------------------------------
  const reset = useCallback(() => {
    setFormState(buildInitialState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValues]);

  return { formState, handleChange, handleBlur, handleSubmit, reset };
}
