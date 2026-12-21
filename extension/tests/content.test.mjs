import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('hides only matching job cards and restores them on storage changes', async () => {
  const cssClass = 'job-scam-detector-hidden';
  const listeners = [];
  const frames = [];
  const makeCard = id => {
    const classes = new Set();
    return {
      classes,
      getAttribute: () => id,
      querySelector: () => null,
      matches: () => true,
      classList: {
        toggle: (name, value) => value ? classes.add(name) : classes.delete(name),
        remove: name => classes.delete(name),
      },
    };
  };
  const tagged = makeCard('123'), other = makeCard('456');
  const document = {
    documentElement: {},
    querySelector: () => null,
    querySelectorAll: selector => selector === '.' + cssClass
      ? [tagged, other].filter(card => card.classes.has(cssClass)) : [tagged, other],
  };
  const context = {
    document, URL, location: { href: 'https://www.linkedin.com/jobs/search/', pathname: '/jobs/search/' },
    chrome: { storage: {
      local: { get: async () => ({ hiddenTags: ['https://www.linkedin.com/jobs/view/123/'] }) },
      onChanged: { addListener: listener => listeners.push(listener) },
    }, runtime: { sendMessage: async () => ({ ok: true }) } },
    requestAnimationFrame: callback => frames.push(callback),
    MutationObserver: class { observe() {} },
    window: { addEventListener() {} },
    setTimeout: () => 1, clearTimeout: () => {},
  };
  vm.runInNewContext(readFileSync(new URL('../public/linkedin-content.js', import.meta.url), 'utf8'), context);
  await new Promise(resolve => setImmediate(resolve));
  while (frames.length) frames.shift()();
  assert.equal(tagged.classes.has(cssClass), true);
  assert.equal(other.classes.has(cssClass), false);
  listeners.forEach(fn => fn({ hiddenTags: { newValue: [] } }, 'local'));
  while (frames.length) frames.shift()();
  assert.equal(tagged.classes.has(cssClass), false);
});
