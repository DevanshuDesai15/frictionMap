'use client';

import { useEffect, useId, useState } from 'react';
import styles from './preparation-checklist.module.css';

export type ChecklistItem = { id: string; label: string; description?: string };

type Props = { processId: string; items: ChecklistItem[] };

// Bump the version if the saved shape ever changes; old keys are simply ignored.
export const storageKey = (processId: string) => `frictionmap:checklist:v1:${processId}`;

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Returns localStorage, or null when it is missing or blocked (private mode, disabled cookies, SSR). */
export function getStorage(): StorageLike | null {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return null;
    const probe = '__frictionmap_probe__';
    storage.setItem(probe, probe);
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

/** Reads saved IDs, keeping only strings that still match a current item. Bad data reads as nothing checked. */
export function readChecked(storage: StorageLike | null, key: string, itemIds: string[]): string[] {
  if (!storage) return [];
  try {
    const saved: unknown = JSON.parse(storage.getItem(key) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return itemIds.filter(id => saved.includes(id));
  } catch {
    return [];
  }
}

/** Saves IDs; returns false when the write fails (e.g. quota exceeded). */
export function writeChecked(storage: StorageLike | null, key: string, ids: string[]): boolean {
  if (!storage) return false;
  try {
    if (ids.length) storage.setItem(key, JSON.stringify(ids));
    else storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export default function PreparationChecklist({ processId, items }: Props) {
  const uid = useId();
  const key = storageKey(processId);
  const itemIds = items.map(item => item.id);
  const idsSignature = itemIds.join('\u0000');
  const [checked, setChecked] = useState<string[]>([]);
  // null = not loaded yet (server render / first paint), so the storage note never flickers.
  const [canSave, setCanSave] = useState<boolean | null>(null);

  // Load after mount so server and first client render match; reload when the process or item list changes.
  useEffect(() => {
    const storage = getStorage();
    setCanSave(storage !== null);
    setChecked(readChecked(storage, key, itemIds));
  }, [key, idsSignature]);

  const update = (next: string[]) => {
    // Keep item order and drop IDs that no longer exist.
    const clean = itemIds.filter(id => next.includes(id));
    setChecked(clean);
    if (!writeChecked(getStorage(), key, clean)) setCanSave(false);
  };

  const toggle = (id: string) => update(checked.includes(id) ? checked.filter(x => x !== id) : [...checked, id]);

  const done = checked.length;
  const total = items.length;
  const progressLabel = `${done} of ${total} ready`;

  return (
    <section className={styles.checklist} aria-labelledby={`${uid}-title`}>
      <div className={styles.header}>
        <h3 id={`${uid}-title`} className={styles.title}>Preparation checklist</h3>
        <p className={styles.count} id={`${uid}-count`} role="status" aria-live="polite">{progressLabel}</p>
      </div>
      <progress
        className={styles.progress}
        value={done}
        max={Math.max(total, 1)}
        aria-labelledby={`${uid}-title ${uid}-count`}
      />

      {total === 0 ? (
        <p className={styles.empty}>No preparation steps for this process yet.</p>
      ) : (
        <ul className={styles.list}>
          {items.map(item => {
            const inputId = `${uid}-${item.id}`;
            const descId = `${inputId}-desc`;
            return (
              <li key={item.id} className={styles.item}>
                <input
                  id={inputId}
                  type="checkbox"
                  className={styles.box}
                  checked={checked.includes(item.id)}
                  onChange={() => toggle(item.id)}
                  aria-describedby={item.description ? descId : undefined}
                />
                <label htmlFor={inputId} className={styles.text}>
                  <span className={styles.label}>{item.label}</span>
                  {item.description && <span id={descId} className={styles.description}>{item.description}</span>}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      <div className={styles.footer}>
        <p className={styles.note}>
          {canSave === false
            ? 'Progress can’t be saved in this browser, so it will reset when you leave the page.'
            : 'Progress is saved on this device only. It isn’t shared or sent anywhere.'}
        </p>
        <button type="button" className={styles.reset} onClick={() => update([])}>
          Reset checklist
        </button>
      </div>
    </section>
  );
}
