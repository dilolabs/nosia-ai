import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { openBrowser } from './support/browser.mjs';

let browser;
before(async () => { browser = await openBrowser(); });
after(async () => { if (browser) await browser.close(); });

const ready = 'document.documentElement.dataset.scenes === "ready"';
const aurora = 'document.querySelector("[data-aurora]")';

async function directoryBytes(directory, keep) {
  let total = 0;
  for (const name of (await readdir(directory)).filter(keep)) total += (await stat(join(directory, name))).size;
  return total;
}

test('the harness waits, keeps a paused motion choice on request and can disable WebGL', async () => {
  await browser.visit('/');
  assert.equal(await browser.evaluate('Boolean(document.createElement("canvas").getContext("webgl"))'), true);
  await browser.waitFor('document.readyState === "complete"');
  await browser.evaluate('sessionStorage.setItem("nosia-motion", "paused")');
  await browser.visit('/', { keepMotion: true });
  assert.equal(await browser.evaluate('sessionStorage.getItem("nosia-motion")'), 'paused');
  await browser.visit('/');
  assert.equal(await browser.evaluate('sessionStorage.getItem("nosia-motion")'), null);
  await browser.visit('/', { webgl: false });
  assert.equal(await browser.evaluate('document.createElement("canvas").getContext("webgl")'), null);
  assert.equal(await browser.evaluate('Boolean(document.createElement("canvas").getContext("2d"))'), true);
  await browser.visit('/');
  assert.equal(await browser.evaluate('Boolean(document.createElement("canvas").getContext("webgl"))'), true);
  await assert.rejects(browser.waitFor('false', { timeout: 200 }), /waitFor timed out/);
});

test('Aurore tokens extend the November system in both themes', async () => {
  await browser.visit('/', { width: 1440, reduced: true });
  const tokens = await browser.evaluate(`(() => {
    const style = getComputedStyle(document.documentElement);
    return ['--aurora-leaf', '--night', '--ease-out', '--fallback-leaf'].map(name => style.getPropertyValue(name).trim());
  })()`);
  assert.deepEqual(tokens, ['#9ee6ae', '#040605', 'cubic-bezier(.2, .8, .2, 1)', '#c4ebcb']);
  assert.equal(await browser.evaluate('getComputedStyle(document.body).backgroundColor'), 'rgb(248, 247, 243)');
  await browser.visit('/faq/', { width: 1440, reduced: true });
  assert.equal(await browser.evaluate('getComputedStyle(document.querySelector("h1")).fontWeight'), '750');
  await browser.visit('/', { theme: 'dark', reduced: true });
  assert.equal(await browser.evaluate('getComputedStyle(document.body).backgroundColor'), 'rgb(12, 17, 13)');
});

test('stylesheets stay within the Aurore budget', async () => {
  const total = await directoryBytes('assets/css', name => name.endsWith('.css'));
  assert.ok(total <= 93258, `CSS: ${total} bytes for a 93258-byte budget`);
  assert.equal(await directoryBytes('assets/css', name => name === 'scenes.css') > 0, true);
});
