"use client"

import { useCallback, useMemo, useRef, useState, type SetStateAction } from 'react';
import { acceptSave, pickSave, refuseSave, startSave, syncDraft, unsavedFields, type Draft } from '@/lib/draft';

/** Form state that knows which fields are typed but not stored on the server. */
export function useDraft<T extends object>(initial: T) {
  const [draft, setDraft] = useState<Draft<T>>({ values: initial, saved: initial });
  const latest = useRef(draft);
  latest.current = draft;

  const setValues = useCallback((next: SetStateAction<T>) => {
    setDraft((prev) => ({ ...prev, values: typeof next === 'function' ? next(prev.values) : next }));
  }, []);
  /** Fills the form with an item, or empties it. Nothing counts as unsaved afterwards. */
  const reset = useCallback((values: T) => setDraft({ values, saved: values }), []);
  /** Drops what was typed and not saved. */
  const discard = useCallback(() => setDraft((prev) => ({ ...prev, values: prev.saved })), []);
  /** Newer stored data arrived. */
  const sync = useCallback((next: T) => setDraft((prev) => syncDraft(prev, next)), []);
  /** Call this before a save, and then the half that says how it went. */
  const beginSave = useCallback((mine?: (key: keyof T) => boolean) => {
    const save = pickSave(latest.current, mine);
    setDraft((prev) => startSave(prev, save));
    return {
      accept: () => setDraft((prev) => acceptSave(prev, save)),
      refuse: () => setDraft((prev) => refuseSave(prev, save)),
    };
  }, []);
  /** The fields as they are now, for code that waited for an answer. */
  const current = useCallback(() => latest.current.values, []);

  const unsaved = useMemo(() => unsavedFields(draft), [draft]);
  return { ...draft, unsaved, setValues, reset, discard, sync, beginSave, current };
}

export type DraftForm<T extends object> = ReturnType<typeof useDraft<T>>;

/** The form next to a list: a draft, and the id of the item in it. A new item has none yet. */
export function useItemForm<T extends object>(empty: T) {
  const draft = useDraft(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fill = (id: string, values: T) => {
    setEditingId(id);
    draft.reset(values);
  };
  const clear = () => {
    setEditingId(null);
    draft.reset(empty);
  };
  return { ...draft, editingId, fill, clear };
}
