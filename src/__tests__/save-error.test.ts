import { describe, expect, it } from 'vitest';
import { saveErrorText } from '@/lib/save-error';

/** The way Firestore reports it: a short code, and a message in English. */
const refusal = (code: string, message = 'Missing or insufficient permissions.') =>
  Object.assign(new Error(message), { name: 'FirebaseError', code });

describe('why a change was not saved', () => {
  it.each([
    ['permission-denied', /Verifikasi Email.*masuk lagi/],
    ['unauthenticated', /masuk lagi/],
    ['unavailable', /koneksi internet/],
    ['resource-exhausted', /besok/],
  ])('%s says what to do next, without the English text', (code, advice) => {
    const text = saveErrorText(refusal(code));
    expect(text).toMatch(advice);
    expect(text).not.toContain('permissions');
  });

  it('keeps the text of the errors this site writes itself', () => {
    expect(saveErrorText(new Error('Berkas PDF tidak memiliki konten.'))).toBe('Berkas PDF tidak memiliki konten.');
  });

  it('keeps an unknown message, which is still a clue', () => {
    expect(saveErrorText(refusal('invalid-argument', 'Unsupported field value: undefined'))).toBe('Unsupported field value: undefined');
  });

  it.each([[undefined], [null], [new Error('')], ['gagal']])('has a text when there is no message: %s', (error) => {
    expect(saveErrorText(error)).toBe('Terjadi kesalahan. Coba lagi.');
  });
});
