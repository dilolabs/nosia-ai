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
