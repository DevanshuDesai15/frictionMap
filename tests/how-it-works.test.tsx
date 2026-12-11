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

const { default: HowItWorks, steps, stepForKey, iso, STATIONS, TRAVELLED } = await import('../components/how-it-works');

const render = (initialStep = 0) => renderToStaticMarkup(createElement(HowItWorks, { initialStep }));
const text = (html: string) => html.replace(/<[^>]+>/g, ' ');

test('tells the four-step story in order', () => {
  assert.deepEqual(steps.map(s => s.name), ['Prepare', 'Navigate', 'Resolve', 'Contribute']);
});

test('arrow, Home and End keys move between steps and wrap', () => {
  assert.equal(stepForKey('ArrowRight', 0), 1);
  assert.equal(stepForKey('ArrowDown', 3), 0);
  assert.equal(stepForKey('ArrowLeft', 0), 3);
  assert.equal(stepForKey('ArrowUp', 2), 1);
  assert.equal(stepForKey('Home', 2), 0);
  assert.equal(stepForKey('End', 0), 3);
  assert.equal(stepForKey('Tab', 1), null);
  assert.equal(stepForKey('Enter', 1), null);
});

test('renders a tablist with one selected, focusable tab and a panel per step', () => {
  const html = render(1);
  assert.equal(html.match(/role="tab"/g)?.length, 4);
  assert.equal(html.match(/role="tabpanel"/g)?.length, 4);
  assert.equal(html.match(/aria-selected="true"/g)?.length, 1);
  assert.match(html, /aria-selected="true"[^>]*tabindex="0"/);
  assert.equal(html.match(/tabindex="-1"/g)?.length, 3);
  // Only the active panel is visible.
  assert.equal(html.match(/role="tabpanel"[^>]*hidden=""/g)?.length, 3);
  assert.match(html, /Step 2 of 4: Navigate/);
});

test('server render is the static version: paused, with every step caption readable', () => {
  const html = render();
  assert.match(html, /aria-label="Play walkthrough"/);
  for (const s of steps) assert.ok(text(html).includes(s.caption), s.name);
});

test('illustrative community content is labelled Example and kept apart from official guidance', () => {
  const html = render(2);
  assert.match(html, /Official guidance/);
  assert.match(html, /Source-linked/);
  assert.match(html, /Community experience/);
  assert.match(html, /Self-reported/);
  for (let i = 0; i < steps.length; i++) assert.match(render(i), />Example</, `step ${i + 1}`);
});

test('shows no statistics', () => {
  for (let i = 0; i < steps.length; i++) {
    // Strip step numbering (badges and "Step N of 4"); anything numeric left would be a statistic.
    const body = text(render(i).replace(/<span class="num"[^>]*>\d<\/span>/g, '')).replace(/step \d( of \d)?/gi, '');
    assert.doesNotMatch(body, /\d/, `step ${i + 1} contains a number`);
  }
});

test('isometric projection is a 2:1 map view', () => {
  assert.deepEqual(iso([0, 0, 0]), [0, 0]);
  assert.deepEqual(iso([1, 0, 0]), [16, 8]);   // +x runs down-right
  assert.deepEqual(iso([0, 1, 0]), [-16, 8]);  // +y runs down-left
  assert.deepEqual(iso([0, 0, 1]), [0, -16]);  // +z goes straight up
});

test('the diorama is decorative and its marker sits on the active station', () => {
  assert.equal(STATIONS.length, steps.length);
  for (let i = 0; i < steps.length; i++) {
    const html = render(i);
    assert.match(html, /<svg[^>]*aria-hidden="true"/);
    const [x, y] = iso([...STATIONS[i], 0]);
    assert.ok(html.includes(`translate(${x}px, ${y}px)`), `marker at station ${i + 1}`);
    // The travelled line reveals exactly the road covered so far.
    assert.match(html, new RegExp(`stroke-dashoffset="${TRAVELLED[3] - TRAVELLED[i]}"`));
  }
});

test('stations are on corners of a loop, so each leg is a straight road', () => {
  for (let i = 1; i < STATIONS.length; i++) {
    const [ax, ay] = STATIONS[i - 1], [bx, by] = STATIONS[i];
    assert.ok(ax === bx || ay === by, `leg ${i}`);
    assert.equal(Math.abs(ax - bx) + Math.abs(ay - by), TRAVELLED[i] - TRAVELLED[i - 1]);
  }
});
