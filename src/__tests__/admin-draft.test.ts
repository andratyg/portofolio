import { describe, expect, it } from 'vitest';
import { acceptSave, fillIn, pickSave, refuseSave, startSave, syncDraft, textsToTranslate, unsavedFields, type Draft } from '@/lib/draft';

describe('Unsaved input in an admin form', () => {
  it('names the fields that differ from what is saved', () => {
    const saved = { titleId: 'Fingo', titleEn: '', tags: ['a', 'b'] };
    expect(unsavedFields({ values: saved, saved })).toEqual([]);
    expect(unsavedFields({ values: { ...saved, titleId: 'Fingo 2' }, saved })).toEqual(['titleId']);
    expect(unsavedFields({ values: { ...saved, tags: ['a'] }, saved })).toEqual(['tags']);
  });

  it('does not count a field that was typed in and emptied again', () => {
    expect(unsavedFields({ values: { note: '' }, saved: { note: undefined } })).toEqual([]);
  });

  it('keeps what was typed when newer data arrives, and takes the rest', () => {
    const draft = { values: { name: 'Nara Andra', email: 'old@x.id' }, saved: { name: 'Nara', email: 'old@x.id' } };
    const next = syncDraft(draft, { name: 'Nara', email: 'new@x.id' });
    expect(next.values).toEqual({ name: 'Nara Andra', email: 'new@x.id' });
    expect(unsavedFields(next)).toEqual(['name']);
  });

  it('has nothing left to save once the saved data matches what was typed', () => {
    const draft = { values: { name: 'Nara Andra' }, saved: { name: 'Nara' } };
    expect(unsavedFields(syncDraft(draft, { name: 'Nara Andra' }))).toEqual([]);
  });
});

describe('What the admin sends to the translator', () => {
  const saved = { titleId: 'Catatan', titleEn: 'Notes', summaryId: 'Aplikasi catatan', summaryEn: 'A notes app' };

  it('leaves English text alone when its Indonesian text did not change', () => {
    expect(textsToTranslate(saved, saved)).toEqual([]);
  });

  it('sends a field whose English half is empty or still a copy of the Indonesian text', () => {
    const values = { ...saved, titleEn: '  ', summaryEn: 'Aplikasi catatan' };
    expect(textsToTranslate(values, values)).toEqual([
      { key: 'titleEn', text: 'Catatan' },
      { key: 'summaryEn', text: 'Aplikasi catatan' },
    ]);
  });

  it('sends a field again when its Indonesian text was changed', () => {
    expect(textsToTranslate({ ...saved, summaryId: 'Aplikasi catatan keuangan' }, saved)).toEqual([
      { key: 'summaryEn', text: 'Aplikasi catatan keuangan' },
    ]);
  });

  it('skips empty text, lists, and fields without an English half', () => {
    const values = { titleId: '', titleEn: '', rolesId: ['Siswa'], rolesEn: [], uniqueId: 'abc' };
    expect(textsToTranslate(values, values)).toEqual([]);
  });
});

describe('fillIn', () => {
  const asked = { titleId: 'Karya', titleEn: '', noteId: 'Catatan', noteEn: '' };
  const written = { titleEn: 'Work', noteEn: 'Note' };
  const indonesian = (key: keyof typeof asked) => [key.replace(/En$/, 'Id') as keyof typeof asked];

  it('fills in what the AI wrote', () => {
    expect(fillIn(asked, asked, written, indonesian)).toEqual({ ...asked, ...written });
  });

  it('leaves a field alone that was typed in while the AI was busy', () => {
    const now = { ...asked, noteEn: 'My own note' };
    expect(fillIn(now, asked, written, indonesian)).toEqual({ ...now, titleEn: 'Work' });
  });

  it('drops a translation whose Indonesian text changed in the meantime', () => {
    const now = { ...asked, noteId: 'Catatan baru' };
    expect(fillIn(now, asked, written, indonesian)).toEqual({ ...now, titleEn: 'Work' });
  });

  it('drops the whole answer when it was written from a text that changed in the meantime', () => {
    const now = { ...asked, noteId: 'Catatan baru' };
    expect(fillIn(now, asked, written, () => ['titleId', 'noteId'] as const)).toEqual(now);
  });

  it('writes nothing into another item that was opened in the meantime', () => {
    const other = { titleId: 'Karya lain', titleEn: '', noteId: '', noteEn: '' };
    expect(fillIn(other, asked, written, indonesian)).toEqual(other);
  });

  it('takes the AI text back, except where it was edited afterwards', () => {
    const filled = { ...asked, ...written };
    const edited = { ...filled, titleId: 'Karya baru', noteEn: 'Better note' };
    expect(fillIn(edited, filled, { titleEn: '', noteEn: '' })).toEqual({ ...edited, titleEn: '' });
  });
});

describe('Saving a form', () => {
  const old = { name: 'Nara', bio: 'Siswa' };
  const typed = { name: 'Nara Andra', bio: 'Siswa' };
  const begin = <T extends object>(draft: Draft<T>, mine?: (key: keyof T) => boolean) => {
    const save = pickSave(draft, mine);
    return { save, draft: startSave(draft, save) };
  };

  it('shows what was stored in the end: an emptied field can get its default back', () => {
    const { draft, save } = begin({ values: { ...typed, bio: '' }, saved: old });
    const after = acceptSave(syncDraft(draft, { name: 'Nara Andra', bio: 'Bio bawaan' }), save);
    expect(after.values).toEqual({ name: 'Nara Andra', bio: 'Bio bawaan' });
    expect(unsavedFields(after)).toEqual([]);
  });

  it('shows the default again when that was already stored, and no newer data arrives', () => {
    const { draft, save } = begin({ values: { ...old, bio: '' }, saved: old });
    expect(acceptSave(draft, save).values).toEqual(old);
  });

  it('ends with the new text when the answer is faster than the new data', () => {
    const { draft, save } = begin({ values: typed, saved: old });
    const after = syncDraft(acceptSave(draft, save), typed);
    expect(after.values).toEqual(typed);
    expect(unsavedFields(after)).toEqual([]);
  });

  it('keeps what was typed while the save was under way', () => {
    const { draft, save } = begin({ values: typed, saved: old });
    const later = { ...typed, name: 'Nara Andra T' };
    const after = acceptSave(syncDraft({ ...draft, values: later }, typed), save);
    expect(after.values).toEqual(later);
    expect(unsavedFields(after)).toEqual(['name']);
  });

  it('counts nothing as saved before the server has agreed, although Firestore already shows it', () => {
    const { draft, save } = begin({ values: typed, saved: old });
    const shown = syncDraft(draft, typed);
    expect(unsavedFields(shown)).toEqual(['name']);
    expect(unsavedFields(acceptSave(shown, save))).toEqual([]);
  });

  it('leaves the fields of the other form unsaved', () => {
    const { draft, save } = begin({ values: { name: 'Nara Andra', bio: 'Siswa PPLG' }, saved: old }, (key) => key === 'name');
    expect(save.typed).toEqual({ name: 'Nara Andra' });
    expect(unsavedFields(acceptSave(draft, save))).toEqual(['bio']);
  });

  it('keeps what was typed when the save is refused', () => {
    const { draft, save } = begin({ values: typed, saved: old });
    // Firestore shows the new data right away, and puts the old data back once the save is refused.
    const shown = syncDraft(draft, typed);
    const refusedFirst = syncDraft(refuseSave(shown, save), old);
    const oldDataFirst = refuseSave(syncDraft(shown, old), save);
    for (const after of [refusedFirst, oldDataFirst]) {
      expect(after.values).toEqual(typed);
      expect(unsavedFields(after)).toEqual(['name']);
    }
  });

  it('keeps two forms apart that save at the same time', () => {
    const both = { name: 'Nara Andra', bio: 'Siswa PPLG' };
    const first = begin({ values: both, saved: old }, (key) => key === 'name');
    const second = begin(syncDraft(first.draft, { ...old, name: 'Nara Andra' }), (key) => key === 'bio');
    const shown = syncDraft(second.draft, both);
    const after = refuseSave(acceptSave(shown, second.save), first.save);
    expect(after.values).toEqual(both);
    expect(unsavedFields(after)).toEqual(['name']);
  });
});
