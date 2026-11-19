import { describe, test, expect, vi } from 'vitest';
import { validateField, requiredValidator, emailValidator, minLengthValidator } from '@/lib/validators';

describe('Contact Form Validation Scenarios', () => {
  const rules = {
    name: [requiredValidator(), minLengthValidator(2)],
    email: [requiredValidator(), emailValidator()],
    message: [requiredValidator(), minLengthValidator(10)],
  };

  test('empty submission shows required errors for all fields', () => {
    const nameResult = validateField('', rules.name);
    const emailResult = validateField('', rules.email);
    const msgResult = validateField('', rules.message);

    expect(nameResult.isValid).toBe(false);
    expect(emailResult.isValid).toBe(false);
    expect(msgResult.isValid).toBe(false);

    expect(nameResult.errors.length).toBeGreaterThan(0);
    expect(emailResult.errors.length).toBeGreaterThan(0);
    expect(msgResult.errors.length).toBeGreaterThan(0);
  });

  test('invalid email shows email format error', () => {
    const invalidEmails = ['invalid', 'test@', '@domain.com', 'user@domain'];
    for (const email of invalidEmails) {
      const res = validateField(email, rules.email);
      expect(res.isValid).toBe(false);
      expect(res.errors.some((e) => e.toLowerCase().includes('email'))).toBe(true);
    }
  });

  test('valid input produces isValid === true for all fields', () => {
    const nameResult = validateField('John Doe', rules.name);
    const emailResult = validateField('john.doe@example.com', rules.email);
    const msgResult = validateField('Hello, I would like to collaborate on a project.', rules.message);

    expect(nameResult.isValid).toBe(true);
    expect(emailResult.isValid).toBe(true);
    expect(msgResult.isValid).toBe(true);

    expect(nameResult.errors).toEqual([]);
    expect(emailResult.errors).toEqual([]);
    expect(msgResult.errors).toEqual([]);
  });

  test('bilingual error messages display correctly in Indonesian', () => {
    const emailResult = validateField('invalid-email', rules.email, 'id');
    expect(emailResult.isValid).toBe(false);
    expect(emailResult.errors[0]).toBe('Masukkan alamat email yang valid');
  });

  test('bilingual error messages display correctly in English', () => {
    const emailResult = validateField('invalid-email', rules.email, 'en');
    expect(emailResult.isValid).toBe(false);
    expect(emailResult.errors[0]).toBe('Please enter a valid email address');
  });
});
