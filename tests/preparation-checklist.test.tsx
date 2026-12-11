// Run: npx tsx --test tests/preparation-checklist.test.tsx
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Node can't load CSS; stub CSS modules so each class name maps to itself.
registerHooks({
  load(url, context, next) {
    if (url.endsWith('.module.css')) {
      return { format: 'module', shortCircuit: true, source: 'export default new Proxy({}, { get: (_, k) => String(k) });' };
    }
    return next(url, context);
  },
});

const { default: PreparationChecklist, storageKey, readChecked, writeChecked, getStorage } =
  await import('../components/preparation-checklist');

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const ids = ['lease', 'photos', 'address'];
const key = storageKey('deposit');

test('key is versioned and process-specific', () => {
  assert.equal(key, 'frictionmap:checklist:v1:deposit');
  assert.notEqual(storageKey('deposit'), storageKey('permit'));
});

test('saved IDs round-trip', () => {
  const s = memoryStorage();
  assert.equal(writeChecked(s, key, ['lease', 'address']), true);
  assert.deepEqual(readChecked(s, key, ids), ['lease', 'address']);
});

test('resetting removes the saved entry', () => {
  const s = memoryStorage({ [key]: '["lease"]' });
  writeChecked(s, key, []);
  assert.equal(s.data.has(key), false);
});

test('malformed or wrong-shape data reads as nothing checked', () => {
  for (const raw of ['{not json', '"lease"', '{"lease":true}', 'null', '42']) {
    assert.deepEqual(readChecked(memoryStorage({ [key]: raw }), key, ids), [], raw);
  }
  assert.deepEqual(readChecked(memoryStorage({ [key]: '["lease", 7, null]' }), key, ids), ['lease']);
});

test('item list changes drop stale IDs and keep current order', () => {
  const s = memoryStorage({ [key]: '["removed-step","address","lease"]' });
  assert.deepEqual(readChecked(s, key, ids), ['lease', 'address']);
});

test('unavailable or throwing storage degrades without errors', () => {
  assert.deepEqual(readChecked(null, key, ids), []);
  assert.equal(writeChecked(null, key, ids), false);
  const broken = {
    getItem: () => { throw new Error('SecurityError'); },
    setItem: () => { throw new Error('QuotaExceededError'); },
    removeItem: () => { throw new Error('SecurityError'); },
  };
  assert.deepEqual(readChecked(broken, key, ids), []);
  assert.equal(writeChecked(broken, key, ['lease']), false);
  assert.equal(getStorage(), null); // Node has no usable localStorage without --localstorage-file
});

test('renders accessible markup with progress and device-only note', () => {
  const html = renderToStaticMarkup(createElement(PreparationChecklist, {
    processId: 'deposit',
    items: [
      { id: 'lease', label: 'Lease and deposit receipt', description: 'Keep the signed copy.' },
      { id: 'photos', label: 'Move-out photos' },
    ],
  }));
  assert.match(html, /<section[^>]*aria-labelledby=/);
  assert.match(html, /role="status"[^>]*>0 of 2 ready</);
  assert.match(html, /<progress[^>]*value="0"[^>]*max="2"/);
  assert.equal(html.match(/type="checkbox"/g)?.length, 2);
  assert.match(html, /<label for="[^"]+"/);
  assert.match(html, /aria-describedby="[^"]+-desc"/);
  assert.match(html, /Reset checklist/);
  assert.match(html, /saved on this device only/);
});

test('renders an empty state for no items', () => {
  const html = renderToStaticMarkup(createElement(PreparationChecklist, { processId: 'x', items: [] }));
  assert.match(html, /0 of 0 ready/);
  assert.match(html, /No preparation steps/);
});
