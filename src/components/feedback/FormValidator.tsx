'use client';

/**
 * FormValidator — render-prop component that provides real-time, debounced
 * form field validation with ARIA-compliant error reporting.
 *
 * Requirements: 1.1, 4.1, 4.2, 4.3, 4.4
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

import { validateField, type ValidationRule } from '@/lib/validators';
import type { FormFieldProps } from '@/types/ui';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface FormValidatorProps {
  /** Field identifier — used to build the ARIA error ID. */
  field: string;
  /** Current raw string value from the input element. */
  value: string;
  /** Ordered list of validation rules to evaluate. */
  rules: ValidationRule[];
  /** Whether the user has interacted with (touched) this field. */
  touched: boolean;
  /**
   * Called whenever the validation result changes.
   * Receives `(isValid, errors)` so the parent can track overall form validity.
   */
  onValidationChange: (isValid: boolean, errors: string[]) => void;
  /** Locale used for bilingual error messages (default: 'en'). */
  language?: 'id' | 'en';
  /** Render-prop children receive a `FormFieldProps` object. */
  children: (props: FormFieldProps) => React.ReactNode;
}

// ---------------------------------------------------------------------------
// Debounce delay (ms)
// ---------------------------------------------------------------------------

const DEBOUNCE_MS = 300;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * FormValidator wraps a form field via a render prop and exposes validated
 * state to its children after a 300 ms debounce.
 *
 * When `touched` is `false` the component shows a pristine (no-error) state
 * so users aren't greeted with errors before they've interacted.
 *
 * @example
 * ```tsx
 * <FormValidator field="email" value={email} rules={emailRules} touched={touched.email} onValidationChange={handleChange}>
 *   {({ isValid, errors, validationIcon, ariaDescribedBy }) => (
 *     <div>
 *       <input aria-describedby={ariaDescribedBy} aria-invalid={!isValid && touched} ... />
 *       {validationIcon}
 *       {errors.map((e) => <p id={ariaDescribedBy} role="alert" key={e}>{e}</p>)}
 *     </div>
 *   )}
 * </FormValidator>
 * ```
 */
export function FormValidator({
  field,
  value,
  rules,
  touched,
  onValidationChange,
  language = 'en',
  children,
}: FormValidatorProps) {
  // Stable ID used by aria-describedby
  const ariaDescribedBy = `${field}-error`;

  // ---------------------------------------------------------------------------
  // Validation state — starts in pristine (untouched) state
  // ---------------------------------------------------------------------------

  const [isValid, setIsValid] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  // Ref for the debounce timer
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep a stable ref for `onValidationChange` so the effect doesn't re-run
  // every render just because an inline arrow was passed.
  const onValidationChangeRef = useRef(onValidationChange);
  useEffect(() => {
    onValidationChangeRef.current = onValidationChange;
  });

  // ---------------------------------------------------------------------------
  // Debounced validation effect
  // ---------------------------------------------------------------------------

  const runValidation = useCallback(() => {
    if (!touched) {
      // Field hasn't been interacted with yet — show pristine state
      setIsValid(true);
      setErrors([]);
      onValidationChangeRef.current(true, []);
      return;
    }

    const result = validateField(value, rules, language);
    setIsValid(result.isValid);
    setErrors(result.errors);
    onValidationChangeRef.current(result.isValid, result.errors);
  }, [value, rules, touched, language]);

  useEffect(() => {
    // Clear any pending debounce before scheduling a new one
    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      runValidation();
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current !== null) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [runValidation]);

  // ---------------------------------------------------------------------------
  // Validation icon
  // ---------------------------------------------------------------------------

  let validationIcon: React.ReactNode = null;

  if (touched && isValid) {
    validationIcon = (
      <CheckCircle2
        className="h-4 w-4 text-emerald-500"
        aria-hidden="true"
      />
    );
  } else if (touched && !isValid) {
    validationIcon = (
      <XCircle
        className="h-4 w-4 text-red-500"
        aria-hidden="true"
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <>
      {children({
        isValid,
        errors,
        validationIcon,
        ariaDescribedBy,
      })}
    </>
  );
}

export default FormValidator;
