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

test('motion starts in the head, honours reduced motion and a paused choice survives navigation', async () => {
  const toggle = 'document.querySelector("[data-motion-toggle]")';
  await browser.visit('/', { javascript: false });
  assert.equal(await browser.evaluate('document.documentElement.hasAttribute("data-motion")'), false);
  assert.equal(await browser.evaluate(`getComputedStyle(${toggle}).display`), 'none');
  await browser.visit('/', { reduced: true });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('document.documentElement.dataset.motion'), 'reduced');
  assert.equal(await browser.evaluate(`${toggle}.hidden`), true);
  await browser.visit('/');
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('document.documentElement.dataset.motion'), 'full');
  assert.equal(await browser.evaluate(`${toggle}.hidden`), false);
  assert.equal(await browser.evaluate(`${toggle}.getAttribute('aria-pressed')`), 'false');
  assert.match(await browser.evaluate(`${toggle}.textContent`), /Mettre en pause les animations/);
  await browser.evaluate(`${toggle}.click()`);
  assert.equal(await browser.evaluate('document.documentElement.dataset.motion'), 'paused');
  assert.equal(await browser.evaluate(`${toggle}.getAttribute('aria-pressed')`), 'true');
  await browser.visit('/en/', { keepMotion: true });
  assert.equal(await browser.evaluate('document.documentElement.dataset.motion'), 'paused');
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate(`${toggle}.getAttribute('aria-pressed')`), 'true');
  assert.match(await browser.evaluate(`${toggle}.textContent`), /Pause animations/);
  await browser.evaluate(`${toggle}.click()`);
  assert.equal(await browser.evaluate('sessionStorage.getItem("nosia-motion")'), null);
});

test('every home section declares the light it lives in', async () => {
  for (const path of ['/', '/en/']) {
    await browser.visit(path, { javascript: false });
    assert.deepEqual(await browser.evaluate('[...document.querySelectorAll("main > section")].filter(section => !section.dataset.scene).map(section => section.id || section.className)'), [], path);
    assert.deepEqual(await browser.evaluate('[...new Set([...document.querySelectorAll("main [data-scene]")].map(node => node.dataset.scene))].sort()'), ['aurora', 'dawn', 'day', 'morning', 'night'], path);
  }
});

test('one aurora canvas runs under the content and stays out of the accessibility tree', async () => {
  await browser.visit('/');
  await browser.waitFor(`${aurora}?.dataset.state === 'running'`);
  const canvas = await browser.evaluate(`(() => {
    const node = ${aurora};
    const style = getComputedStyle(node);
    return { count: document.querySelectorAll('canvas').length, hidden: node.getAttribute('aria-hidden'), position: style.position, layer: style.zIndex, events: style.pointerEvents, content: getComputedStyle(document.querySelector('main .container')).zIndex, scene: node.dataset.scene };
  })()`);
  assert.deepEqual(canvas, { count: 1, hidden: 'true', position: 'fixed', layer: '0', events: 'none', content: '1', scene: 'dawn' });
  // Positioned sections would paint their opaque backgrounds over the canvas.
  assert.deepEqual(await browser.evaluate('[...document.querySelectorAll("main > section")].filter(section => getComputedStyle(section).position !== "static").map(section => section.id || section.className)'), []);
  await browser.waitFor(`Number(${aurora}.dataset.frames) > 3`);
});

test('the aurora falls back to static light without WebGL, in reduced motion and without JavaScript', async () => {
  for (const options of [{ webgl: false }, { reduced: true }]) {
    await browser.visit('/', options);
    await browser.waitFor(`${aurora}.dataset.state === 'fallback'`);
    assert.equal(await browser.evaluate(`getComputedStyle(${aurora}).display`), 'none', JSON.stringify(options));
  }
  await browser.visit('/', { javascript: false });
  await browser.waitFor('document.readyState === "complete"');
  assert.equal(await browser.evaluate(`getComputedStyle(${aurora}).display`), 'none');
  assert.match(await browser.evaluate('getComputedStyle(document.querySelector(".home-hero")).backgroundImage'), /radial-gradient/);
});

test('pausing freezes the aurora and resuming restarts it', async () => {
  await browser.visit('/');
  await browser.waitFor(`${aurora}.dataset.state === 'running' && Number(${aurora}.dataset.frames) > 0`);
  await browser.evaluate('document.querySelector("[data-motion-toggle]").click()');
  assert.equal(await browser.evaluate(`${aurora}.dataset.state`), 'paused');
  const frames = Number(await browser.evaluate(`${aurora}.dataset.frames`));
  await new Promise(resolve => setTimeout(resolve, 400));
  assert.equal(Number(await browser.evaluate(`${aurora}.dataset.frames`)), frames);
  await browser.evaluate('document.querySelector("[data-motion-toggle]").click()');
  await browser.waitFor(`${aurora}.dataset.state === 'running' && Number(${aurora}.dataset.frames) > ${frames + 2}`);
});

test('the aurora goes idle in reading scenes and wakes up on scroll', async () => {
  await browser.visit('/', { width: 1280, height: 900 });
  await browser.waitFor(`${aurora}.dataset.state === 'running'`);
  await browser.evaluate('document.querySelector("#other-installations").scrollIntoView({ block: "center", behavior: "instant" })');
  await browser.waitFor(`${aurora}.dataset.scene === 'day' && ${aurora}.dataset.state === 'idle'`, { timeout: 8000 });
  await browser.evaluate('scrollTo({ top: 0, behavior: "instant" })');
  await browser.waitFor(`${aurora}.dataset.state === 'running' && ${aurora}.dataset.scene === 'dawn'`);
});

test('scene scripts stay within the JavaScript budget', async () => {
  const total = await directoryBytes('assets/js/scenes', name => name.endsWith('.js'));
  assert.ok(total <= 61440, `JS: ${total} bytes for a 61440-byte budget`);
});

for (const [path, lang] of [['/', 'fr'], ['/en/', 'en']]) {
  test(`opening ${lang} stages the recreated app as an honest illustration`, async () => {
    await browser.visit(path, { width: 1440, height: 900, reduced: true });
    const hero = await browser.evaluate(`(() => {
      const figure = document.querySelector('.home-hero [data-demo]');
      const scene = figure.querySelector('.hero-scene');
      return {
        badge: figure.querySelector('.scenario-badge').textContent.trim(),
        alternative: figure.querySelector('figcaption .visually-hidden').textContent,
        hidden: scene.getAttribute('aria-hidden'),
        focusable: scene.querySelectorAll('a, button, input, textarea, select, [tabindex]').length,
        state: figure.querySelector('[data-app]').dataset.state,
        title: parseFloat(getComputedStyle(document.querySelector('.home-hero .hero-title')).fontSize),
        documents: figure.querySelectorAll('.hero-doc').length,
        safe: document.querySelector('.hero-copy').hasAttribute('data-aurora-safe')
      };
    })()`);
    assert.deepEqual(hero, {
      badge: lang === 'fr' ? 'Scénario illustratif' : 'Illustrative scenario',
      alternative: hero.alternative, hidden: 'true', focusable: 0, state: 'done', title: 84, documents: 3, safe: true
    });
    assert.match(hero.alternative, lang === 'fr' ? /Qu’avons-nous décidé/ : /What did we decide/);
  });
}

test('the recreated app keeps the real product wording', async () => {
  await browser.visit('/', { reduced: true });
  const copy = await browser.evaluate('document.querySelector(".home-hero [data-app]").textContent.replace(/\\s+/g, " ")');
  for (const label of ['Votre espace de travail', 'Posez votre question…', 'Nosia peut se tromper, vérifiez l’essentiel.', 'Recherche dans vos documents…', 'Assistant', '2 sources']) assert.ok(copy.includes(label), label);
  await browser.visit('/en/', { reduced: true });
  const english = await browser.evaluate('document.querySelector(".home-hero [data-app]").textContent.replace(/\\s+/g, " ")');
  for (const label of ['Your workspace', 'Ask anything…', 'Nosia can make mistakes, check what matters.', 'Looking through your documents...', 'Assistant', '2 sources']) assert.ok(english.includes(label), label);
});

const demo = 'document.querySelector("[data-demo]")';

test('the opening demo plays once, then offers a replay', async () => {
  await browser.visit('/?demo-speed=8', { width: 1280, height: 900 });
  await browser.waitFor(`${demo}.dataset.demoState === 'playing'`);
  await browser.waitFor(`${demo}.dataset.demoState === 'done'`, { timeout: 8000 });
  const done = await browser.evaluate(`(() => {
    const app = ${demo}.querySelector('[data-app]');
    return { state: app.dataset.state, replay: ${demo}.querySelector('[data-demo-replay]').hidden, answer: app.querySelector('[data-app-answer]').textContent.length > 40, sources: getComputedStyle(app.querySelector('.app-sources')).display };
  })()`);
  assert.deepEqual(done, { state: 'done', replay: false, answer: true, sources: 'block' });
  await browser.evaluate(`${demo}.querySelector('[data-demo-replay]').click()`);
  assert.equal(await browser.evaluate(`${demo}.dataset.demoState`), 'playing');
  await browser.waitFor(`${demo}.dataset.demoState === 'done'`, { timeout: 8000 });
});

test('the demo shows its final state at once when motion is reduced, paused or scripts are off', async () => {
  for (const options of [{ reduced: true }, { javascript: false }]) {
    await browser.visit('/', options);
    await browser.waitFor(options.javascript === false ? 'document.readyState === "complete"' : ready);
    const state = await browser.evaluate(`(() => {
      const app = ${demo}.querySelector('[data-app]');
      return { state: app.dataset.state, answer: getComputedStyle(app.querySelector('.app-answer')).display, replay: ${demo}.querySelector('[data-demo-replay]').hidden };
    })()`);
    assert.deepEqual(state, { state: 'done', answer: 'block', replay: true }, JSON.stringify(options));
  }
  await browser.visit('/?demo-speed=4');
  await browser.waitFor(`${demo}.dataset.demoState === 'playing'`);
  await browser.evaluate('document.querySelector("[data-motion-toggle]").click()');
  assert.equal(await browser.evaluate(`${demo}.dataset.demoState`), 'done');
  assert.equal(await browser.evaluate(`${demo}.querySelector('[data-app]').dataset.state`), 'done');
});

test('cards follow the pointer and the keyboard with a soft spotlight', async () => {
  await browser.visit('/', { width: 1280, height: 900 });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('[...document.querySelectorAll("#features .use-card, #community .card, #documentation .card")].every(card => card.hasAttribute("data-spotlight"))'), true);
  const point = await browser.evaluate(`(() => {
    const card = document.querySelector('#features [data-spotlight]');
    card.scrollIntoView({ block: 'center', behavior: 'instant' });
    const box = card.getBoundingClientRect();
    return { x: Math.round(box.left) + 40, y: Math.round(box.top) + 30 };
  })()`);
  await browser.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
  const spot = await browser.evaluate('(() => { const style = document.querySelector("#features [data-spotlight]").style; return [parseFloat(style.getPropertyValue("--x")), parseFloat(style.getPropertyValue("--y"))]; })()');
  assert.ok(Math.abs(spot[0] - 40) <= 1 && Math.abs(spot[1] - 30) <= 1, JSON.stringify(spot));
  await browser.evaluate('document.querySelector("#community .card").focus()');
  assert.match(await browser.evaluate('document.querySelector("#community .card").style.getPropertyValue("--x")'), /px$/);
});

for (const [path, lang] of [['/', 'fr'], ['/en/', 'en']]) {
  test(`product chapter ${lang} pins the app and follows four product states`, async () => {
    await browser.visit(path, { width: 1440, height: 900 });
    await browser.waitFor('document.querySelector("[data-story]")?.hasAttribute("data-story-ready")');
    assert.equal(await browser.evaluate('getComputedStyle(document.querySelector(".story-visual")).position'), 'sticky');
    const states = [];
    for (const step of [1, 2, 3, 4]) {
      await browser.evaluate(`document.querySelector('[data-chapter-step="${step}"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await browser.waitFor(`document.querySelector('[data-story]').dataset.chapter === '${step}'`);
      states.push(await browser.evaluate('document.querySelector("[data-story] [data-app]").dataset.state'));
    }
    assert.deepEqual(states, ['typed', 'thinking', 'done', 'done']);
  });
}

test('product chapter stacks in reduced motion and keeps light text on the night band', async () => {
  for (const theme of ['light', 'dark']) {
    await browser.visit('/', { width: 1440, height: 900, reduced: true, theme });
    await browser.waitFor(ready);
    const night = await browser.evaluate(`(() => {
      const stage = document.querySelector('#product .night-stage');
      return { ready: document.querySelector('[data-story]').hasAttribute('data-story-ready'), position: getComputedStyle(document.querySelector('.story-visual')).position, background: getComputedStyle(stage).backgroundColor, title: getComputedStyle(stage.querySelector('h2')).color, steps: document.querySelectorAll('#product [data-chapter-step]').length, capture: Boolean(document.querySelector('#product .product-figure img')) };
    })()`);
    assert.deepEqual(night, { ready: false, position: 'static', background: 'rgb(4, 6, 5)', title: 'rgb(241, 243, 237)', steps: 4, capture: true }, theme);
  }
});

test('how it works draws its wires once and keeps them visible without motion', async () => {
  await browser.visit('/', { width: 1440, height: 900 });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('getComputedStyle(document.querySelector(".how-wires path")).strokeDashoffset'), '1px');
  await browser.evaluate('document.querySelector(".how-diagram").scrollIntoView({ block: "center", behavior: "instant" })');
  await browser.waitFor('document.querySelector(".how-diagram").classList.contains("is-revealed")');
  await browser.visit('/', { width: 1440, height: 900, reduced: true });
  await browser.waitFor(ready);
  const diagram = await browser.evaluate('({ offset: getComputedStyle(document.querySelector(".how-wires path")).strokeDashoffset, hidden: document.querySelector(".how-wires").getAttribute("aria-hidden"), nodes: document.querySelectorAll("#fonctionnement .how-grid > li").length })');
  assert.deepEqual(diagram, { offset: '0px', hidden: 'true', nodes: 4 });
});

test('the Mac frieze fills once it is read', async () => {
  await browser.visit('/', { width: 1280, height: 900 });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('document.querySelector(".mac-steps").classList.contains("is-revealed")'), false);
  assert.deepEqual(await browser.evaluate('[...document.querySelectorAll(".mac-steps li")].map(item => item.style.getPropertyValue("--i").trim())'), ['0', '1', '2', '3', '4']);
  await browser.evaluate('document.querySelector(".mac-steps").scrollIntoView({ block: "center", behavior: "instant" })');
  await browser.waitFor('document.querySelector(".mac-steps").classList.contains("is-revealed")');
  assert.equal(await browser.evaluate('getComputedStyle(document.querySelector(".mac-steps li"), "::before").content'), 'counter(mac-step)');
});

test('the manifesto lights its words while scrolling and reads fully otherwise', async () => {
  await browser.visit('/', { width: 1280, height: 900 });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('document.querySelectorAll("[data-words] .word").length > 8'), true);
  assert.equal(await browser.evaluate('document.querySelectorAll("[data-words] .word.is-lit").length'), 0);
  await browser.evaluate('document.querySelector("[data-words]").scrollIntoView({ block: "end", behavior: "instant" })');
  await browser.waitFor('document.querySelectorAll("[data-words] .word.is-lit").length > 0');
  await browser.evaluate('document.querySelector("[data-words]").scrollIntoView({ block: "start", behavior: "instant" })');
  await browser.waitFor('document.querySelector("[data-words]").classList.contains("is-complete")');
  assert.equal(await browser.evaluate('document.querySelector("#description blockquote").textContent.trim()'), 'Le droit de comprendre un système, de l’adapter et de pouvoir en changer.');
  await browser.visit('/', { reduced: true });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('document.querySelector("[data-words]").classList.contains("is-complete")'), true);
});

const homeIds = ['primary-nav', 'main-content', 'home-title', 'hero-requirements', 'features', 'uses-title', 'use-cases-teaser', 'product', 'product-title', 'fonctionnement', 'how-title', 'quickstart', 'mac-preflight-title', 'install-requirements', 'other-installations', 'install-unix', 'install-windows', 'description', 'ownership-title', 'story', 'commitment-teaser', 'community', 'documentation', 'comparisons-teaser', 'demo', 'faq', 'faq-title', 'next-step', 'next-title'];

test('every public anchor and id of both homes survives the redesign', async () => {
  for (const path of ['/', '/en/']) {
    await browser.visit(path, { javascript: false });
    assert.deepEqual(await browser.evaluate(`${JSON.stringify(homeIds)}.filter(id => !document.getElementById(id))`), [], path);
  }
});

test('the final call rises in an aurora behind frosted glass', async () => {
  await browser.visit('/', { reduced: true });
  const final = await browser.evaluate('({ scene: document.querySelector("#next-step").dataset.scene, blur: getComputedStyle(document.querySelector("#next-step .final-panel")).backdropFilter, align: getComputedStyle(document.querySelector("#next-step .final-panel")).textAlign })');
  assert.equal(final.scene, 'aurora');
  assert.match(final.blur, /blur/);
  assert.equal(final.align, 'center');
});

const useCaseIds = {
  '/cas-usage/': ['base-connaissances', 'assistant-support', 'outils-dev', 'integration-mcp', 'deploiement-souverain'],
  '/en/use-cases/': ['knowledge-base', 'support-assistant', 'developer-tooling', 'mcp-integration', 'sovereign-deployment']
};

for (const [path, ids] of Object.entries(useCaseIds)) {
  test(`use cases ${path} keep their anchors and a table of contents that follows reading`, async () => {
    await browser.visit(path, { width: 1440, height: 900 });
    await browser.waitFor(ready);
    assert.deepEqual(await browser.evaluate('[...document.querySelectorAll(".usecase-card[id]")].map(card => card.id)'), ids);
    assert.deepEqual(await browser.evaluate('[...document.querySelectorAll("[data-toc] a")].map(link => link.getAttribute("href"))'), ids.map(id => `#${id}`));
    assert.equal(await browser.evaluate('getComputedStyle(document.querySelector("[data-toc]")).position'), 'sticky');
    await browser.evaluate(`document.getElementById('${ids[2]}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await browser.waitFor(`document.querySelector('[data-toc] a[aria-current="location"]')?.getAttribute('href') === '#${ids[2]}'`);
    const page = await browser.evaluate('({ badges: document.querySelectorAll(".usecase-card .scenario-badge").length, hero: document.querySelector(".page-hero").dataset.scene, final: document.querySelector(".page-final").dataset.scene, pause: Boolean(document.querySelector(".page-hero [data-motion-toggle]")) })');
    assert.deepEqual(page, { badges: 5, hero: 'dawn', final: 'aurora', pause: true });
  });
}

for (const [path, sentence] of [['/engagement/', 'Le droit de comprendre un système, de l’adapter et de pouvoir en changer.'], ['/en/commitment/', 'The right to understand a system, adapt it, and be able to switch to another.']]) {
  test(`engagement ${path} opens at night and keeps its text intact`, async () => {
    for (const theme of ['light', 'dark']) {
      await browser.visit(path, { width: 1280, theme, reduced: true });
      const night = await browser.evaluate(`(() => {
        const title = document.querySelector('article.engagement h1');
        return { background: getComputedStyle(title).backgroundColor, color: getComputedStyle(title).color, manifesto: document.querySelector('.engagement-manifesto')?.textContent, final: document.querySelector('.page-final')?.dataset.scene, pause: Boolean(document.querySelector('article.engagement > .page-tools [data-motion-toggle]')) };
      })()`);
      assert.deepEqual(night, { background: 'rgb(4, 6, 5)', color: 'rgb(241, 243, 237)', manifesto: sentence, final: 'aurora', pause: true }, theme);
    }
  });
}

for (const path of ['/faq/', '/en/faq/']) {
  test(`FAQ ${path} pins its title beside the questions on wide screens`, async () => {
    await browser.visit(path, { width: 1440, height: 900, reduced: true });
    const layout = await browser.evaluate(`(() => {
      const aside = document.querySelector('.faq-aside');
      const list = document.querySelector('#faq');
      return { beside: list.getBoundingClientRect().left > aside.getBoundingClientRect().right, sticky: getComputedStyle(aside).position, items: list.querySelectorAll('.faq-item').length, contact: Boolean(aside.querySelector('a[href="https://dilolabs.fr/contact"]')), final: document.querySelector('.page-final')?.dataset.scene };
    })()`);
    assert.deepEqual(layout, { beside: true, sticky: 'sticky', items: 12, contact: true, final: 'aurora' });
    await browser.visit(path, { width: 375, reduced: true });
    assert.equal(await browser.evaluate('document.querySelector("#faq").getBoundingClientRect().top >= document.querySelector(".faq-aside").getBoundingClientRect().bottom'), true);
  });
}

for (const [path, title] of [['/nosia-vs-openai/', 'Nosia vs OpenAI / ChatGPT'], ['/en/nosia-vs-openai/', 'Nosia vs OpenAI / ChatGPT'], ['/nosia-vs-ollama/', 'Nosia vs Ollama'], ['/en/nosia-vs-ollama/', 'Nosia vs Ollama']]) {
  test(`comparison ${path} reads as a factual duel`, async () => {
    await browser.visit(path, { width: 1280, reduced: true });
    const duel = await browser.evaluate(`({ title: document.querySelector('h1').textContent, versus: Boolean(document.querySelector('h1 .duel-vs')), rule: getComputedStyle(document.querySelector('.comparison-table thead th:nth-child(2)')).boxShadow, hero: document.querySelector('.page-hero')?.dataset.scene, final: document.querySelector('.page-final')?.dataset.scene })`);
    assert.equal(duel.title, title);
    assert.equal(duel.versus, true);
    assert.match(duel.rule, /inset/);
    assert.equal(duel.hero, 'dawn');
    assert.equal(duel.final, 'aurora');
    await browser.visit(path, { width: 320, reduced: true });
    assert.equal(await browser.evaluate('getComputedStyle(document.querySelector(".comparison-table tbody th[scope=row]")).position'), 'sticky');
  });
}

test('the 404 page speaks French first and English second', async () => {
  await browser.visit('/404.html', { reduced: true });
  const page = await browser.evaluate(`({
    lang: document.documentElement.lang,
    title: document.querySelector('h1').textContent,
    headings: document.querySelectorAll('h1').length,
    english: [...document.querySelectorAll('main [lang="en"]')].map(node => node.textContent.trim()).filter(Boolean).length,
    links: [...document.querySelectorAll('.error-actions a')].map(link => link.getAttribute('href')),
    scene: document.querySelector('.error-hero').dataset.scene,
    documents: document.querySelectorAll('.error-scene .error-doc').length
  })`);
  assert.deepEqual(page, { lang: 'fr', title: 'Cette page s’est envolée.', headings: 1, english: 3, links: ['/', '/en/'], scene: 'aurora', documents: 4 });
});
