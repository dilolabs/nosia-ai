# Site vitrine « Aurore » — plan d’implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers-ruby:subagent-driven-development (recommended) or superpowers-ruby:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** transformer le site vitrine Nosia (FR/EN) selon la spec « Aurore » : une toile WebGL de lumière, une démo recréée et un chapitre produit nocturne, avec des replis complets.

**Architecture :** Jekyll/Liquid, YAML FR/EN, CSS natif et modules JS natifs, sans bundler ni dépendance. Une toile `<canvas>` fixe (z-index 0) passe sous les conteneurs (`main .container`, z-index 1) mais au-dessus des fonds de section, qui portent la lumière statique de repli. La nuit est un bandeau CSS au-dessus de la toile. La démo et le récit pilotent une fenêtre Nosia recréée par `data-state`.

**Tech Stack :** Jekyll 4, Liquid, CSS (custom properties, container queries), WebGL 1, ES modules, tests `node --test` avec Chromium piloté par CDP (`test/support/browser.mjs`).

**Spécification :** `docs/superpowers/specs/2026-12-11-site-spectaculaire-design.md`, y compris la section « Ajustements d’implémentation ».

---

## Conventions d’exécution

- **Branche isolée** : `git worktree add .worktrees/aurore -b aurore`, puis travailler dans `.worktrees/aurore`. `.worktrees/` est ignoré par Git.
- **Construire avant chaque test** : les tests servent `_site/`.
  ```bash
  mkdir -p /tmp/opencode
  bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs
  ```
  Pour un seul test : `node --test --test-name-pattern="motif" test/aurora.test.mjs`.
- **Suite complète** : `bundle exec jekyll build --baseurl "" --quiet && node --test test/*.test.mjs`. Base de départ : **109 tests réussis**.
- **Règle CSS** : ne jamais utiliser le raccourci `background:` sur un élément `[data-scene]`. Il effacerait la lumière statique (`background-image`). Utiliser `background-color`.
- **Ordre de chargement CSS** : `style.css`, `developer.css`, `marketing.css`, puis `scenes.css`. À spécificité égale, `scenes.css` gagne.
- **Contrastes vérifiés** (rapports calculés) :
  - fenêtre recréée : `#b5bbb5` sur `#1d221e` 8,3:1, `#a3aaa3` sur `#1d221e` 6,8:1 ;
  - nuit : `#aeb7ab` sur `#040605` 9,8:1, `#bbf7d0` sur `#040605` 16,8:1 ;
  - lumière statique : `#545b5c` sur `#c4ebcb` 5,3:1, `#bdc5bb` sur `#183a22` 7,1:1 ;
  - mots du manifeste non encore éclairés (gros texte) : `#848b84` sur `#f8f7f3`, au moins 3:1 ;
  - bulle de question des cas d’usage : `#eef1eb` sur `#2c3a2e` 10,5:1.

## Structure des fichiers

| Fichier | Rôle |
|---|---|
| `test/support/browser.mjs` (modifié) | `waitFor`, options `keepMotion` et `webgl: false` |
| `test/aurora.test.mjs` (nouveau) | Tests de la refonte, ajoutés tâche par tâche |
| `test/redesign.test.mjs` (modifié) | Deux assertions de l’ancienne composition (tâches 5 et 8) |
| `assets/css/marketing.css` (modifié) | Tokens, typographie, shell, composants ; suppression des règles mortes |
| `assets/css/developer.css` (modifié) | Suppression des anciennes règles du premier écran |
| `assets/css/scenes.css` (nouveau) | Lumière statique, fenêtre recréée, premier écran, nuit, schéma, frise, manifeste, gabarits de pages |
| `assets/js/scenes/index.js` | Point d’entrée des modules |
| `assets/js/scenes/motion.js` | État du mouvement et contrôle de pause |
| `assets/js/scenes/aurora.js` | Toile WebGL |
| `assets/js/scenes/demo.js` | Démo du premier écran |
| `assets/js/scenes/story.js` | Chapitre produit épinglé |
| `assets/js/scenes/reveal.js` | Révélations uniques et mots du manifeste |
| `assets/js/scenes/spotlight.js` | Cartes projecteur |
| `assets/js/scenes/toc.js` | Sommaire actif des cas d’usage |
| `_includes/aurora-canvas.html`, `pause-control.html`, `scene-app.html`, `home-demo.html`, `home-story.html`, `home-manifesto.html`, `page-final.html`, `usecase-list.html` (nouveaux) | Composants Liquid |
| `_includes/head.html`, `_layouts/default.html`, `home-hero.html`, `home-content.html`, `home-how.html`, `home-installation.html`, `home-resources.html`, `icon.html` (modifiés) | Intégration |
| `_includes/home-product.html` (supprimé) | Remplacé par `home-story.html` |
| `_data/home.yml`, `_data/product.yml`, `_data/translations.yml` (modifiés) | Textes FR/EN |
| `cas-usage.md`, `en/use-cases.md`, `engagement.md`, `en/commitment.md`, `faq.md`, `en/faq.md`, `nosia-vs-openai.md`, `en/nosia-vs-openai.md`, `nosia-vs-ollama.md`, `en/nosia-vs-ollama.md`, `404.html` (modifiés) | Gabarits de pages |
| `docs/design-system/nosia.md`, `docs/redesign-verification.md` (modifiés) | Documentation et recette |

---

### Task 0 : Branche isolée et état de départ

**Files :** aucun.

- [ ] **Step 1 : Créer la branche isolée**

```bash
git worktree add .worktrees/aurore -b aurore
cd .worktrees/aurore
```

- [ ] **Step 2 : Vérifier l’état de départ**

```bash
mkdir -p /tmp/opencode
bundle exec jekyll build --baseurl "" --quiet && node --test test/*.test.mjs 2>&1 | tail -8
```

Attendu : `ℹ pass 109`, `ℹ fail 0`. Sinon, s’arrêter et signaler l’écart.

---

### Task 1 : Harnais de test — attendre, garder la pause, couper WebGL

**Files :**
- Modify: `test/support/browser.mjs` (objet retourné par `openBrowser`)
- Create: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Créer `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs`
Attendu : FAIL, `browser.waitFor is not a function`.

- [ ] **Step 3 : Implémenter**

Dans `test/support/browser.mjs`, juste avant `return {` (après `await cdp('Network.setBlockedURLs', …);`), ajouter :

```js
    async function evaluate(expression) {
      const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
      return result.result.value;
    }
```

Dans l’objet retourné, remplacer la méthode `async evaluate(expression) { … }` par :

```js
      evaluate,
      async waitFor(expression, { timeout = 5000, interval = 50 } = {}) {
        const deadline = Date.now() + timeout;
        for (;;) {
          const value = await evaluate(expression);
          if (value) return value;
          if (Date.now() >= deadline) throw new Error(`waitFor timed out: ${expression}`);
          await new Promise(resolveWait => setTimeout(resolveWait, interval));
        }
      },
```

Remplacer la méthode `visit` entière par :

```js
      async visit(path = '/', options = {}) {
        await cdp('Emulation.setScriptExecutionDisabled', { value: options.javascript === false });
        await cdp('Emulation.setDeviceMetricsOverride', {
          width: options.width || 1280, height: options.height || 900,
          deviceScaleFactor: 1, mobile: false
        });
        await cdp('Emulation.setEmulatedMedia', { features: [
          { name: 'prefers-color-scheme', value: options.theme || 'light' },
          { name: 'prefers-reduced-motion', value: options.reduced ? 'reduce' : 'no-preference' }
        ] });
        await cdp('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage' });
        // Each visit starts with animations playing, unless a test checks that a pause persists.
        const sources = [];
        if (!options.keepMotion) sources.push("try { sessionStorage.removeItem('nosia-motion'); } catch (error) {}");
        if (options.webgl === false) sources.push("HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply(target, self, args) { return /webgl/i.test(String(args[0])) ? null : Reflect.apply(target, self, args); } });");
        const injected = [];
        for (const source of sources) injected.push(await cdp('Page.addScriptToEvaluateOnNewDocument', { source }));
        try {
          // Local UI initialization must not wait for third-party media or analytics.
          const loaded = once(events, 'Page.domContentEventFired', { signal: AbortSignal.timeout(10000) });
          await cdp('Page.navigate', { url: origin + path });
          await loaded;
        } finally {
          for (const { identifier } of injected) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
        }
      },
```

- [ ] **Step 4 : Vérifier le succès et l’absence de régression**

Run : `node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 110`, `fail 0`.

- [ ] **Step 5 : Commit**

```bash
git add test/support/browser.mjs test/aurora.test.mjs
git commit -m "test: let browser tests wait, keep the motion choice and disable WebGL"
```

---

### Task 2 : Tokens Aurore, typographie, shell et lumière statique

**Files :**
- Modify: `assets/css/marketing.css`, `_includes/head.html`
- Create: `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à la fin de `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="Aurore tokens|budget" test/aurora.test.mjs`
Attendu : FAIL, les tokens sont vides et `scenes.css` est absent.

- [ ] **Step 3 : Tokens dans `marketing.css`**

Dans `:root`, après la ligne `  --header-height: 5.5rem;`, insérer :

```css
  /* Aurore, 12 Dec 2026 — see docs/superpowers/specs/2026-12-11-site-spectaculaire-design.md. */
  --aurora-mint: #dcefd8;
  --aurora-leaf: #9ee6ae;
  --aurora-stroke: #4ade80;
  --doc-paper: #fffefb;
  --night: #040605;
  --night-line: rgb(134 239 172 / 24%);
  --night-ink: #f1f3ed;
  --night-muted: #aeb7ab;
  --night-brand: #86efac;
  --beam: #4ade80;
  --glint: #bbf7d0;
  --app-bg: #1d221e;
  --app-line: #3b423c;
  --app-ink: #eef1eb;
  --app-muted: #b5bbb5;
  --spotlight: rgb(220 239 216 / 85%);
  --ease-out: cubic-bezier(.2, .8, .2, 1);
  --ease-in-out: cubic-bezier(.6, 0, .2, 1);
  --motion-component: 400ms;
  --motion-reveal: 900ms;
  --motion-scene: 1400ms;
  --site-shadow-float: 0 2.5rem 5rem -1.25rem rgb(20 40 25 / 35%), 0 .75rem 1.875rem rgb(32 38 39 / 12%);
  --type-display-xl: clamp(2.5rem, 7vw, 5.75rem);
  --type-page-title: clamp(2.25rem, 5.5vw, 4.5rem);
  --type-display-l: clamp(2rem, 4.5vw, 3.75rem);
  --type-manifesto: clamp(2.25rem, 6vw, 5rem);
  --type-accent: clamp(1.625rem, 3vw, 2.75rem);
```

Dans le bloc `.dark { … }` de `marketing.css`, remplacer :

```css
  --site-paper: #171c19;
  --site-surface: #222923;
  --site-soft: #2b332b;
```

par :

```css
  --site-paper: #0c110d;
  --site-surface: #151c17;
  --site-soft: #1d261f;
  --doc-paper: #151c17;
  --app-bg: #161b17;
  --app-line: #34403a;
  --spotlight: rgb(38 59 43 / 90%);
```

- [ ] **Step 4 : Typographie dans `marketing.css`**

Remplacer :

```css
h1 { font-size: clamp(2.125rem, 4.5vw, 4rem); line-height: 1.1; }
```

par :

```css
h1 { font-size: var(--type-page-title); line-height: 1; font-weight: 750; letter-spacing: -.045em; }
```

Remplacer :

```css
.section-heading h2 { max-width: 22ch; margin: 0; }
```

par :

```css
.section-heading h2 { max-width: 22ch; margin: 0; font-size: var(--type-display-l); font-weight: 700; line-height: 1.02; }
```

- [ ] **Step 5 : Shell et composants à la fin de `marketing.css`**

Ajouter à la fin du fichier :

```css
/* Aurore shell: one fixed light canvas under the content, never under the text.
   Section backgrounds paint below the canvas; containers and the footer stay above it. */
.aurora-canvas { position: fixed; inset: 0; z-index: 0; display: block; width: 100%; height: 100%; pointer-events: none; opacity: 0; transition: opacity var(--motion-component) var(--ease-out); }
.aurora-canvas:is([data-state="running"], [data-state="paused"], [data-state="idle"]) { opacity: 1; }
.aurora-canvas:not([data-state]), .aurora-canvas[data-state="fallback"] { display: none; }
main { overflow-x: clip; }
main .container, .footer { position: relative; z-index: 1; }
.visually-hidden { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.eyebrow-rule { display: inline-flex; align-items: center; gap: .625rem; }
.eyebrow-rule::before { content: ""; flex: none; width: 1.75rem; height: 1.5px; background: currentColor; }
.btn-primary { box-shadow: 0 .75rem 1.875rem -.5rem rgb(22 101 52 / 55%); }
.dark .btn-primary { box-shadow: 0 .625rem 2.5rem rgb(74 222 128 / 22%); }
.scenario-badge { display: inline-flex; align-items: center; padding: .375rem .625rem; border: 1px solid var(--site-line); border-radius: 999px; background-color: var(--site-surface); color: var(--site-brand); font-size: .6875rem; font-weight: 700; letter-spacing: .08em; line-height: 1; text-transform: uppercase; }
.motion-toggle { display: inline-flex; align-items: center; gap: .625rem; min-height: 44px; padding: 0 .25rem 0 0; border: 0; background: none; color: var(--text-muted); font: inherit; font-size: .8125rem; font-weight: 600; cursor: pointer; }
.motion-toggle-icon { display: inline-grid; place-items: center; width: 2.375rem; height: 2.375rem; border: 1.5px solid var(--site-control); border-radius: 50%; color: var(--text-strong); }
.motion-toggle svg { width: 18px; height: 18px; }
.motion-toggle .icon-play, .motion-toggle[aria-pressed="true"] .icon-pause { display: none; }
.motion-toggle[aria-pressed="true"] .icon-play { display: block; }
[data-spotlight], a.card[data-spotlight]:hover { background-image: radial-gradient(16rem circle at var(--x, 30%) var(--y, 20%), var(--spotlight), transparent 70%); }
a.card[data-spotlight]:hover { background-color: var(--site-surface); }
html[data-motion="full"] [data-spotlight] { transition: transform var(--motion-component) var(--ease-out), box-shadow var(--motion-component) var(--ease-out); }
html[data-motion="full"] [data-spotlight]:is(:hover, :focus-within) { transform: translateY(-4px); box-shadow: 0 0 0 3px var(--green-200), 0 1.5rem 2.5rem -1rem rgb(22 101 52 / 35%); }
html[data-motion="paused"] *, html[data-motion="paused"] *::before, html[data-motion="paused"] *::after { animation-play-state: paused !important; }
```

- [ ] **Step 6 : Créer `assets/css/scenes.css`**

```css
/* Nosia « Aurore » — static light, scenes, recreated app, night chapter and page templates.
   Spec: docs/superpowers/specs/2026-12-11-site-spectaculaire-design.md
   Section backgrounds sit under the aurora canvas: they show only without JS, without WebGL or in reduced motion.
   Never use the `background` shorthand on a [data-scene] element: it would erase this static light. */
:root { --fallback-mint: #e3f1df; --fallback-leaf: #c4ebcb; --fallback-morning: #e6ece3; --manifesto-dim: #848b84; }
.dark { --fallback-mint: #14251a; --fallback-leaf: #183a22; --fallback-morning: #111a14; --manifesto-dim: #7c867d; }
[data-scene="dawn"] { background-image: radial-gradient(48% 70% at 88% 18%, var(--fallback-leaf), var(--fallback-mint) 42%, transparent 75%), radial-gradient(34% 50% at 62% 0%, var(--fallback-mint), transparent 70%); }
[data-scene="morning"] { background-image: linear-gradient(var(--fallback-morning), transparent 70%); }
[data-scene="aurora"] { background-image: radial-gradient(70% 90% at 50% 105%, var(--fallback-leaf), var(--fallback-mint) 45%, transparent 80%); }
```

- [ ] **Step 7 : Charger `scenes.css`**

Dans `_includes/head.html`, après la ligne `<link rel="stylesheet" href="{{ '/assets/css/marketing.css' | relative_url }}">`, ajouter :

```html
<link rel="stylesheet" href="{{ '/assets/css/scenes.css' | relative_url }}">
```

- [ ] **Step 8 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 112`, `fail 0`. Les tests de contraste existants passent avec le nouveau papier sombre (`#bdc5bb` sur `#0c110d` donne 10,8:1).

- [ ] **Step 9 : Commit**

```bash
git add assets/css/marketing.css assets/css/scenes.css _includes/head.html test/aurora.test.mjs
git commit -m "feat(site): add Aurore tokens, typography, shell and static light"
```

---

### Task 3 : État du mouvement et contrôle de pause

**Files :**
- Modify: `_includes/head.html`, `_layouts/default.html`, `_includes/icon.html`, `_data/translations.yml`, `_includes/home-hero.html`
- Create: `assets/js/scenes/motion.js`, `assets/js/scenes/index.js`, `_includes/pause-control.html`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="motion starts" test/aurora.test.mjs`
Attendu : FAIL, `[data-motion-toggle]` est absent.

- [ ] **Step 3 : Poser l’état avant le premier rendu**

Dans `_includes/head.html`, juste après le `</script>` du script de thème, ajouter :

```html
<!-- Motion: decided before paint so CSS never flashes a state the scripts would undo. -->
<script>
  (function () {
    var reduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var paused = false;
    try { paused = sessionStorage.getItem('nosia-motion') === 'paused'; } catch (error) {}
    document.documentElement.dataset.motion = reduced ? 'reduced' : paused ? 'paused' : 'full';
  })();
</script>
```

- [ ] **Step 4 : Créer `assets/js/scenes/motion.js`**

```js
// Central motion state shared by every scene module.
// html[data-motion] is first set by the inline script in _includes/head.html.
const KEY = 'nosia-motion';
const root = document.documentElement;
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();
const state = { reduced: reducedQuery.matches, paused: readPaused() };

function readPaused() {
  try { return sessionStorage.getItem(KEY) === 'paused'; } catch (error) { return false; }
}

function writePaused(paused) {
  try {
    if (paused) sessionStorage.setItem(KEY, 'paused');
    else sessionStorage.removeItem(KEY);
  } catch (error) { /* Blocked storage: the choice lasts for this page only. */ }
}

export function motionState() {
  return { reduced: state.reduced, paused: state.paused, still: state.reduced || state.paused };
}

export function onMotionChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setPaused(paused) {
  state.paused = paused;
  writePaused(paused);
  publish();
}

function publish() {
  root.dataset.motion = state.reduced ? 'reduced' : state.paused ? 'paused' : 'full';
  const snapshot = motionState();
  listeners.forEach(listener => listener(snapshot));
}

export function initMotion() {
  reducedQuery.addEventListener('change', event => {
    state.reduced = event.matches;
    publish();
  });
  document.querySelectorAll('[data-motion-toggle]').forEach(button => {
    button.addEventListener('click', () => setPaused(!state.paused));
    listeners.add(({ reduced, paused }) => {
      button.hidden = reduced;
      button.setAttribute('aria-pressed', String(paused));
    });
  });
  publish();
}
```

- [ ] **Step 5 : Créer `assets/js/scenes/index.js`**

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';

initMotion();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 6 : Charger le module**

Dans `_layouts/default.html`, après `<script src="{{ site.baseurl }}/assets/js/site.js"></script>`, ajouter :

```html
  <script type="module" src="{{ '/assets/js/scenes/index.js' | relative_url }}"></script>
```

- [ ] **Step 7 : Icônes, libellés et contrôle**

Dans `_includes/icon.html`, avant `{% endcase %}`, ajouter (Heroicons 24 outline) :

```liquid
{% when 'pause' %}<path d="M15.75 5.25v13.5m-7.5-13.5v13.5"/>
{% when 'play' %}<path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z"/>
{% when 'replay' %}<path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>
```

Dans `_data/translations.yml`, ajouter sous `fr:` (après `copy_failed`) :

```yaml
  pause_animations: "Mettre en pause les animations"
  usecase_toc: "Sommaire des cas d’usage"
  usecase_need: "Le besoin :"
  usecase_solution: "Avec Nosia :"
  example_label: "Exemple illustratif"
```

et sous `en:` (après `copy_failed`) :

```yaml
  pause_animations: "Pause animations"
  usecase_toc: "Use cases on this page"
  usecase_need: "The need:"
  usecase_solution: "With Nosia:"
  example_label: "Illustrative example"
```

Créer `_includes/pause-control.html` :

```liquid
{%- comment -%} WCAG 2.2.2: stops the aurora, the demo and floating documents. Revealed by assets/js/scenes/motion.js. {%- endcomment -%}
{%- assign t = site.data.translations[page.lang] -%}
<button type="button" class="motion-toggle" data-motion-toggle aria-pressed="false" hidden>
  <span class="motion-toggle-icon">{% include icon.html name="pause" class="icon-pause" %}{% include icon.html name="play" class="icon-play" %}</span>
  <span>{{ t.pause_animations }}</span>
</button>
```

Dans `_includes/home-hero.html`, remplacer :

```liquid
    <p class="hero-byline">{{ product.by }} <a href="https://dilolabs.fr/">Dilolabs</a></p>
```

par :

```liquid
    <p class="hero-byline">{{ product.by }} <a href="https://dilolabs.fr/">Dilolabs</a></p>
    {% include pause-control.html %}
```

- [ ] **Step 8 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 113`, `fail 0`.

- [ ] **Step 9 : Commit**

```bash
git add _includes/head.html _layouts/default.html _includes/icon.html _includes/pause-control.html _includes/home-hero.html _data/translations.yml assets/js/scenes test/aurora.test.mjs
git commit -m "feat(site): decide motion before paint and add a persistent pause control"
```

---

### Task 4 : Toile aurora et ambiances de l’accueil

**Files :**
- Create: `_includes/aurora-canvas.html`, `assets/js/scenes/aurora.js`
- Modify: `_layouts/default.html`, `assets/js/scenes/index.js`, `_includes/home-hero.html`, `_includes/home-content.html`, `_includes/home-product.html`, `_includes/home-how.html`, `_includes/home-installation.html`, `_includes/home-resources.html`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à `test/aurora.test.mjs` :

```js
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
  await browser.waitFor(`Number(${aurora}.dataset.frames) > 3`);
});

test('the aurora falls back to static light without WebGL, in reduced motion and without JavaScript', async () => {
  for (const options of [{ webgl: false }, { reduced: true }]) {
    await browser.visit('/', options);
    await browser.waitFor(`${aurora}.dataset.state === 'fallback'`);
    assert.equal(await browser.evaluate(`getComputedStyle(${aurora}).display`), 'none', JSON.stringify(options));
  }
  await browser.visit('/', { javascript: false });
  assert.equal(await browser.evaluate(`getComputedStyle(${aurora}).display`), 'none');
  assert.match(await browser.evaluate('getComputedStyle(document.querySelector(".home-hero")).backgroundImage'), /radial-gradient/);
});

test('pausing freezes the aurora and resuming restarts it', async () => {
  await browser.visit('/');
  await browser.waitFor(`${aurora}.dataset.state === 'running'`);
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs`
Attendu : FAIL sur les cinq tests liés à la toile (`data-scene` absent, `[data-aurora]` introuvable).

- [ ] **Step 3 : Déclarer les ambiances**

Ajouter `data-scene` sur chaque `<section>` de premier niveau de l’accueil :

| Fichier | Élément | Attribut |
|---|---|---|
| `_includes/home-hero.html` | `<section class="home-hero"` | `data-scene="dawn"` |
| `_includes/home-content.html` | `#features`, `#use-cases-teaser`, `#description`, `#faq` | `data-scene="day"` |
| `_includes/home-content.html` | `#next-step` | `data-scene="aurora"` |
| `_includes/home-product.html` | `#product` | `data-scene="night"` |
| `_includes/home-how.html` | `#fonctionnement` | `data-scene="morning"` |
| `_includes/home-installation.html` | `#quickstart` | `data-scene="day"` |
| `_includes/home-resources.html` | `#story`, `#commitment-teaser`, `#community`, `#documentation`, `#comparisons-teaser`, `#demo` | `data-scene="day"` |

Exemple pour `_includes/home-hero.html` :

```liquid
<section class="home-hero" data-scene="dawn" aria-labelledby="home-title">
```

- [ ] **Step 4 : Créer `_includes/aurora-canvas.html`**

```html
<canvas class="aurora-canvas" data-aurora aria-hidden="true"></canvas>
```

Dans `_layouts/default.html`, juste après la ligne `<body class="page-{{ page.ref | default: 'error' }}">`, ajouter :

```liquid
  {% include aurora-canvas.html %}
```

- [ ] **Step 5 : Créer `assets/js/scenes/aurora.js`**

```js
import { motionState, onMotionChange } from './motion.js';

// Light level per scene. Reading scenes stay low so ink keeps its contrast.
const GLOW = { dawn: 1, day: .25, night: .25, morning: .35, aurora: 1 };
const FRAME_MS = 1000 / 30;
const SLOW_MS = 50;
const SLOW_LIMIT = 45;
const OUTSIDE = [2, 2, 2, 2];
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uPointer;uniform float uGlow;uniform float uDark;uniform float uWide;uniform vec4 uSafe;uniform vec3 uSpot;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
float box(vec2 uv,vec4 r){vec2 d=max(r.xy-uv,uv-r.zw);return 1.-smoothstep(0.,.06,max(d.x,d.y));}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=uv*vec2(asp,1.)*1.5;float t=uTime*.035;
  vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.6+uPointer*.2),fbm(p+3.*q+vec2(8.3,2.8)-t));
  float f=fbm(p+2.6*r);
  float mask=(smoothstep(.3,.85,uv.x)*1.1+.15*smoothstep(.5,0.,uv.y))*uGlow*mix(.35,1.,uWide);
  mask*=1.-.8*box(uv,uSafe);
  vec3 base=mix(vec3(.973,.969,.953),vec3(.047,.067,.051),uDark);
  vec3 mint=mix(vec3(.863,.937,.847),vec3(.078,.325,.176),uDark);
  vec3 leaf=mix(vec3(.62,.902,.682),vec3(.086,.396,.204),uDark);
  vec3 deep=mix(vec3(.16,.75,.3),vec3(.29,.87,.5),uDark);
  vec3 col=base;
  col=mix(col,mint,smoothstep(.3,.65,f)*min(mask,1.));
  col=mix(col,leaf,smoothstep(.42,.8,f*length(q)*1.3)*min(mask*.9,.9));
  col=mix(col,deep,smoothstep(.55,.9,f*r.x*1.6)*min(mask*.4,.4)*uWide*smoothstep(.55,.8,uv.x)*(1.-.5*uDark));
  vec2 s=(uv-uSpot.xy)*vec2(asp,1.);col=mix(col,mint,exp(-dot(s,s)*18.)*uSpot.z*.6);
  col+=(hash(gl_FragCoord.xy*.73+floor(uTime*24.))-.5)*.025;
  gl_FragColor=vec4(col,1.);
}`;

function compile(gl) {
  const shader = (type, source) => {
    const object = gl.createShader(type);
    gl.shaderSource(object, source);
    gl.compileShader(object);
    return gl.getShaderParameter(object, gl.COMPILE_STATUS) ? object : null;
  };
  const vertex = shader(gl.VERTEX_SHADER, VERTEX);
  const fragment = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function initAurora() {
  const canvas = document.querySelector('[data-aurora]');
  if (!canvas) return;
  const fallback = () => { canvas.dataset.state = 'fallback'; };
  const connection = navigator.connection;
  if (motionState().reduced || (connection && connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 4)) {
    fallback();
    return;
  }
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) {
    fallback();
    return;
  }

  const root = document.documentElement;
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const safe = document.querySelector('[data-aurora-safe]');
  const pointer = [0, 0];
  const pointerTarget = [0, 0];
  const spot = [0, 0, 0];
  const spotTarget = [0, 0, 0];
  const started = performance.now();
  let uniforms = null;
  let resolution = innerWidth < 768 ? .5 : .6;
  let glow = GLOW.dawn;
  let dark = root.classList.contains('dark') ? 1 : 0;
  let frames = 0;
  let slowFrames = 0;
  let last = 0;
  let raf = 0;

  function resize() {
    canvas.width = Math.max(1, Math.round(innerWidth * resolution));
    canvas.height = Math.max(1, Math.round(innerHeight * resolution));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function sceneTarget() {
    let total = 0;
    let weighted = 0;
    let largest = 0;
    let dominant = 'day';
    for (const element of scenes) {
      const box = element.getBoundingClientRect();
      const visible = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      if (visible <= 0) continue;
      const level = GLOW[element.dataset.scene] ?? GLOW.day;
      total += visible;
      weighted += visible * level;
      if (visible > largest) {
        largest = visible;
        dominant = element.dataset.scene;
      }
    }
    canvas.dataset.scene = dominant;
    return total ? weighted / total : GLOW.day;
  }

  function safeRect() {
    if (!safe) return OUTSIDE;
    const box = safe.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= innerHeight) return OUTSIDE;
    return [box.left / innerWidth, 1 - box.bottom / innerHeight, box.right / innerWidth, 1 - box.top / innerHeight];
  }

  function draw(now) {
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, (now - started) / 1000);
    gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
    gl.uniform1f(uniforms.glow, glow);
    gl.uniform1f(uniforms.dark, dark);
    gl.uniform1f(uniforms.wide, Math.min(1, Math.max(0, (innerWidth - 700) / 400)));
    gl.uniform4fv(uniforms.safe, safeRect());
    gl.uniform3fv(uniforms.spot, spot);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frames += 1;
    canvas.dataset.frames = String(frames);
  }

  function stop(state) {
    cancelAnimationFrame(raf);
    raf = 0;
    canvas.dataset.state = state;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (last && now - last < FRAME_MS - 2) return;
    const delta = last ? now - last : FRAME_MS;
    last = now;
    slowFrames = delta > SLOW_MS ? slowFrames + 1 : 0;
    if (slowFrames > SLOW_LIMIT) {
      slowFrames = 0;
      if (resolution > .4) {
        resolution = .4;
        resize();
      } else {
        stop('fallback');
        return;
      }
    }
    const ease = Math.min(1, delta / 500);
    const target = sceneTarget();
    const darkTarget = root.classList.contains('dark') ? 1 : 0;
    glow += (target - glow) * ease;
    dark += (darkTarget - dark) * ease;
    for (let index = 0; index < 2; index += 1) pointer[index] += (pointerTarget[index] - pointer[index]) * ease;
    for (let index = 0; index < 3; index += 1) spot[index] += (spotTarget[index] - spot[index]) * ease;
    draw(now);
    const settled = Math.abs(target - glow) < .005 && target <= GLOW.day + .001 && Math.abs(darkTarget - dark) < .005 && spotTarget[2] === 0 && spot[2] < .005;
    if (settled) stop('idle');
  }

  function wake() {
    if (raf || !uniforms || canvas.dataset.state === 'fallback' || motionState().still) return;
    canvas.dataset.state = 'running';
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function boot() {
    const program = compile(gl);
    if (!program) {
      fallback();
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const location = name => gl.getUniformLocation(program, name);
    uniforms = { res: location('uRes'), time: location('uTime'), pointer: location('uPointer'), glow: location('uGlow'), dark: location('uDark'), wide: location('uWide'), safe: location('uSafe'), spot: location('uSpot') };
    resize();
    glow = sceneTarget();
    if (motionState().still) {
      draw(performance.now());
      canvas.dataset.state = 'paused';
    } else {
      wake();
    }
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    stop('fallback');
  });
  addEventListener('resize', () => {
    if (!uniforms) return;
    resize();
    wake();
  });
  addEventListener('scroll', wake, { passive: true });
  addEventListener('pointermove', event => {
    pointerTarget[0] = event.clientX / innerWidth * 2 - 1;
    pointerTarget[1] = 1 - event.clientY / innerHeight * 2;
  }, { passive: true });
  document.addEventListener('nosia:spot', event => {
    const { x, y, active } = event.detail;
    spotTarget[0] = x;
    spotTarget[1] = y;
    spotTarget[2] = active ? 1 : 0;
    wake();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (raf) stop('paused');
    } else {
      wake();
    }
  });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['class'] });
  onMotionChange(({ reduced, still }) => {
    if (reduced) stop('fallback');
    else if (still) {
      if (canvas.dataset.state !== 'fallback') stop('paused');
    } else {
      wake();
    }
  });
  const start = () => (window.requestIdleCallback || (callback => setTimeout(callback, 200)))(boot);
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}
```

- [ ] **Step 6 : Brancher le module**

Remplacer `assets/js/scenes/index.js` par :

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initAurora } from './aurora.js';

initMotion();
initAurora();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 7 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 119`, `fail 0`.

- [ ] **Step 8 : Contrôle visuel rapide**

```bash
bundle exec jekyll serve --host 127.0.0.1 --port 4000 --skip-initial-build --no-watch
```

Ouvrir http://127.0.0.1:4000/, clair puis sombre. Attendu : une lumière verte douce à droite du premier écran, calme sous la colonne de texte, presque invisible dans les sections de lecture. Arrêter le serveur.

- [ ] **Step 9 : Commit**

```bash
git add _includes _layouts/default.html assets/js/scenes test/aurora.test.mjs
git commit -m "feat(site): add the aurora light canvas with scenes, pause and static fallbacks"
```

---

### Task 5 : Premier écran — fenêtre Nosia recréée et documents flottants

**Files :**
- Modify: `_data/home.yml`, `_includes/home-hero.html`, `assets/css/scenes.css`, `assets/css/marketing.css`, `assets/css/developer.css`, `test/redesign.test.mjs`
- Create: `_includes/scene-app.html`, `_includes/home-demo.html`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à `test/aurora.test.mjs` :

```js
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
      alternative: hero.alternative, hidden: 'true', focusable: 0, state: 'done', title: 92, documents: 3, safe: true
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
```

Dans `test/redesign.test.mjs` (premier test), remplacer :

```js
    assert.equal(await browser.evaluate('Boolean(document.querySelector(".home-hero picture img[data-product-capture]"))'), true);
```

par :

```js
    assert.equal(await browser.evaluate('Boolean(document.querySelector(".home-hero [data-demo] .scenario-badge"))'), true);
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs test/redesign.test.mjs`
Attendu : FAIL, `[data-demo]` est absent.

- [ ] **Step 3 : Ajouter le scénario aux données**

Dans `_data/home.yml`, à la fin du bloc `fr:` (après `website: "Site web"`), ajouter :

```yaml
  demo:
    label: "Scénario illustratif"
    caption: "Démonstration recréée d’après l’interface de Nosia ; la question et la réponse sont des exemples."
    alt: "Démonstration : la question « Qu’avons-nous décidé lors de la dernière réunion ? » reçoit une réponse qui s’appuie sur deux sources, le compte rendu du 12 novembre et la procédure de retour."
    replay: "Rejouer la démonstration"
    window_title: "Votre espace de travail"
    greeting: "Bonjour"
    lede: "Interrogez Nosia sur vos sources, ou reprenez votre travail en cours."
    placeholder: "Posez votre question…"
    pdf: "PDF"
    account_label: "Compte"
    disclaimer: "Nosia peut se tromper, vérifiez l’essentiel."
    question: "Qu’avons-nous décidé lors de la dernière réunion ?"
    phases:
      - { title: "Recherche", detail: "Recherche dans vos documents…" }
      - { title: "Récupération", detail: "Récupération du contexte pertinent…" }
      - { title: "Génération", detail: "Rédaction de la réponse…" }
    role: "Assistant"
    answer: "D’après le compte rendu du 12 novembre, l’équipe a validé la nouvelle procédure de retour, à publier avant la fin du mois. Le prochain point d’étape est fixé au 3 décembre."
    sources_label: "2 sources"
    sources:
      - { title: "Compte rendu — 12 novembre", meta: "Note" }
      - { title: "Procédure de retour", meta: "procedure-retours.pdf" }
    documents:
      - { kind: "NOTE", title: "Compte rendu — 12 nov." }
      - { kind: "PDF", title: "procedure-retours.pdf" }
      - { kind: "MD", title: "guide-accueil.md" }
```

À la fin du bloc `en:` (après `website: "Website"`), ajouter :

```yaml
  demo:
    label: "Illustrative scenario"
    caption: "Demo recreated from the Nosia interface; the question and answer are examples."
    alt: "Demo: the question “What did we decide at the last meeting?” gets an answer grounded in two sources, the November 12 meeting notes and the returns procedure."
    replay: "Replay the demo"
    window_title: "Your workspace"
    greeting: "Good morning"
    lede: "Ask Nosia about your sources, or pick up where you left off."
    placeholder: "Ask anything…"
    pdf: "PDF"
    account_label: "Account"
    disclaimer: "Nosia can make mistakes, check what matters."
    question: "What did we decide at the last meeting?"
    phases:
      - { title: "Searching", detail: "Looking through your documents..." }
      - { title: "Retrieving", detail: "Retrieving relevant context..." }
      - { title: "Generating", detail: "Crafting the response..." }
    role: "Assistant"
    answer: "According to the November 12 meeting notes, the team approved the new returns procedure, to be published before the end of the month. The next check-in is set for December 3."
    sources_label: "2 sources"
    sources:
      - { title: "Meeting notes — November 12", meta: "Note" }
      - { title: "Returns procedure", meta: "returns-procedure.pdf" }
    documents:
      - { kind: "NOTE", title: "Meeting notes — Nov 12" }
      - { kind: "PDF", title: "returns-procedure.pdf" }
      - { kind: "MD", title: "welcome-guide.md" }
```

Les libellés de l’interface viennent de `../nosia` (commit `1a14db9`) : `config/locales/*.nosia_dashboard.yml`, `*.nosia_chat.yml`.

- [ ] **Step 4 : Créer `_includes/scene-app.html`**

```liquid
{%- comment -%}
  Recreated Nosia window, rendered in its final state so the content reads without JS.
  Decorative: the caller wraps it in an aria-hidden host and provides a text alternative.
  Usage: <div class="app-host">{% include scene-app.html state="done" %}</div>
{%- endcomment -%}
{%- assign demo = site.data.home[page.lang].demo -%}
<div class="nosia-app" data-app data-state="{{ include.state | default: 'done' }}">
  <div class="app-titlebar"><span class="app-lights"><i></i><i></i><i></i></span><span class="app-title">{{ demo.window_title }}</span></div>
  <div class="app-body">
    <div class="app-sidebar"><span class="app-logo"></span><i></i><i></i><i></i><i></i></div>
    <div class="app-main">
      <div class="app-home">
        <p class="app-greeting">{{ demo.greeting }}</p>
        <p class="app-lede">{{ demo.lede }}</p>
        <div class="app-card">
          <div class="app-composer"><span class="app-typed" data-app-typed>{{ demo.question }}</span><span class="app-placeholder">{{ demo.placeholder }}</span><span class="app-caret"></span>
            <span class="app-tools"><span>{{ demo.pdf }}</span><span>{{ demo.account_label }} <b>Nosia</b></span><span class="app-send">➤</span></span>
          </div>
          <p class="app-fine">{{ demo.disclaimer }}</p>
        </div>
      </div>
      <div class="app-chat">
        <p class="app-bubble">{{ demo.question }}</p>
        <div class="app-phase"><span class="app-spinner"></span><span><b data-app-phase-title>{{ demo.phases[0].title }}</b><small data-app-phase-detail>{{ demo.phases[0].detail }}</small></span></div>
        <div class="app-answer">
          <p class="app-role">{{ demo.role }}</p>
          <p class="app-answer-text" data-app-answer>{{ demo.answer }}</p>
          <div class="app-sources">
            <p class="app-sources-summary">{{ demo.sources_label }}</p>
            <ol>{% for source in demo.sources %}<li><span class="app-source-index">{{ forloop.index }}</span><span><b>{{ source.title }}</b><small>{{ source.meta }}</small></span></li>{% endfor %}</ol>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

- [ ] **Step 5 : Créer `_includes/home-demo.html`**

```liquid
{%- assign home = site.data.home[page.lang] -%}
{%- assign demo = home.demo -%}
<figure class="hero-product hero-stage" data-demo data-phases='{{ demo.phases | jsonify | escape }}'>
  <div class="hero-scene" aria-hidden="true">
    {% for document in demo.documents %}<div class="hero-doc hero-doc-{{ forloop.index }}"><b><em>{{ document.kind }}</em>{{ document.title }}</b><i></i><i></i><i></i></div>{% endfor %}
    <div class="app-host">{% include scene-app.html state="done" %}</div>
  </div>
  <figcaption class="hero-caption">
    <span class="scenario-badge">{{ demo.label }}</span>
    <span>{{ demo.caption }}</span>
    <span class="visually-hidden">{{ demo.alt }}</span>
    <button type="button" class="text-link demo-replay" data-demo-replay hidden>{% include icon.html name="replay" %}{{ demo.replay }}</button>
  </figcaption>
  <p class="home-privacy">{{ home.privacy }}</p>
</figure>
```

- [ ] **Step 6 : Réécrire `_includes/home-hero.html`**

```liquid
{%- assign home = site.data.home[page.lang] -%}
{%- assign macos = site.data.downloads.macos -%}
{%- assign product = site.data.product[page.lang] -%}
<section class="home-hero" data-scene="dawn" aria-labelledby="home-title">
  <div class="container hero-layout">
    <div class="hero-copy" data-aurora-safe>
      <p class="home-eyebrow eyebrow-rule">{{ home.eyebrow }}</p>
      <h1 id="home-title" class="hero-title">{% assign statements = home.title | split: '. ' %}{% for statement in statements %}<span class="hero-line" style="--i: {{ forloop.index0 }}">{{ statement }}{% unless forloop.last %}.{% endunless %}</span> {% endfor %}<span class="hero-accent" style="--i: {{ statements.size }}">{{ home.title_accent }}<svg class="hero-underline" viewBox="0 0 420 22" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="1" d="M4 14 C 90 4, 180 20, 260 10 S 380 6, 416 12"/></svg></span></h1>
      <p class="home-intro">{{ home.intro }}</p>
      <p class="home-summary">{{ home.summary }}</p>
      <div class="home-actions">
        <a class="btn btn-primary home-download" href="{{ macos.download_url }}" aria-describedby="hero-requirements">{% include icon.html name="download" %}{{ home.download }} · v{{ macos.version }}</a>
        <a class="text-link" href="#fonctionnement">{{ product.discover }} {% include icon.html name="arrow" %}</a>
      </div>
      {% include mac-requirements.html id="hero-requirements" %}
      <div class="hero-platform-links">
        <a class="home-install-link" href="#quickstart">{{ home.installation }}</a>
        <a class="home-other-link" href="#other-installations">Linux / Windows</a>
      </div>
      <div class="hero-meta">
        <p class="hero-byline">{{ product.by }} <a href="https://dilolabs.fr/">Dilolabs</a></p>
        {% include pause-control.html %}
      </div>
    </div>
    {% include home-demo.html %}
  </div>
</section>
```

- [ ] **Step 7 : Supprimer les anciennes règles du premier écran**

Dans `assets/css/marketing.css`, supprimer ce bloc entier :

```css
/* A warm, rounded opening with a real product, not a fabricated chat. */
.home-hero { padding: 2rem var(--site-gutter) 0; background: var(--site-paper); }
.home-hero .container { max-width: var(--max-width); }
.hero-panel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); align-items: center; gap: clamp(2rem, 4vw, 3.5rem); padding: clamp(1.25rem, 3.5vw, 3rem); background: var(--site-soft); border-radius: var(--site-radius-panel); }
.home-eyebrow { margin-bottom: 1.5rem; }
.home-hero h1 { max-width: 17ch; font-size: clamp(2.125rem, 3.9vw, 3.625rem); line-height: 1.08; }
.home-hero h1 span { display: block; color: var(--site-brand); margin-top: .1em; }
.home-hero h1 .hero-statement { color: var(--text-strong); margin: 0; }
.dark .home-hero h1 .hero-statement { color: var(--text-strong); }
.home-intro { margin-top: 1.75rem; font-size: 1.0625rem; }
.home-summary { margin-top: .75rem; color: var(--text-muted); font-size: .9375rem; }
.home-actions { gap: 1rem 1.25rem; margin-top: 1.75rem; }
.home-actions .text-link { font-size: .875rem; }
.mac-requirements { color: var(--text-muted); font-size: .8125rem; line-height: 1.75; margin-top: 1rem; }
.hero-platform-links { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin-top: .5rem; }
.hero-platform-links a { font-size: .8125rem; min-height: 36px; display: inline-flex; align-items: center; margin: 0; }
.hero-byline { margin-top: 1.25rem; font-size: .8125rem; color: var(--text-muted); }
.hero-byline a { color: var(--text-strong); font-weight: 600; }
.hero-product { background: var(--site-surface); padding: clamp(1rem, 2vw, 1.5rem); border: 1px solid var(--site-line); border-radius: var(--site-radius-card); box-shadow: var(--site-shadow-soft); }
.product-label { display: flex; justify-content: space-between; flex-wrap: wrap; gap: .5rem; margin-bottom: 1.5rem; font-size: .625rem; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; color: var(--text-muted); }
.capture-link { display: block; border-radius: var(--site-radius-control); }
.hero-product img { width: 100%; height: auto; border-radius: var(--site-radius-control); }
.hero-product figcaption { margin-top: 1.25rem; font-size: .9375rem; line-height: 1.6; }
.hero-product figcaption strong { display: block; font-size: 1.125rem; font-weight: 600; letter-spacing: -.02em; }
.hero-product figcaption span { display: block; color: var(--text-muted); font-size: .6875rem; margin-top: .625rem; }
.home-privacy { color: var(--text-muted); border-top: 1px solid var(--site-line); padding-top: 1rem; margin-top: 1rem; font-size: .8125rem; }
```

Dans le `@media (max-width: 1000px)` de `marketing.css`, supprimer ces lignes :

```css
  .hero-panel { grid-template-columns: minmax(0, 1fr); }
  .home-hero h1 { max-width: 22ch; font-size: clamp(2.125rem, 6vw, 3.625rem); }
  .hero-product { max-width: 800px; width: 100%; }
  .hero-product img { width: 100%; }
  .home-intro, .home-summary { max-width: 62ch; }
```

Dans le `@media (max-width: 480px)` de `marketing.css`, supprimer ces lignes :

```css
  .home-hero { padding-top: 1rem; }
  .hero-panel { padding: 1.25rem 1rem; gap: 2rem; }
  .home-hero h1 { font-size: clamp(1.875rem, 8vw, 2.375rem); max-width: 19ch; }
  .home-hero h1 .hero-statement { display: inline; }
  .home-eyebrow { font-size: .625rem; letter-spacing: .07em; margin-bottom: 1rem; }
  .home-intro { margin-top: 1.25rem; font-size: 1rem; }
  .home-summary { font-size: .875rem; }
  .home-actions { margin-top: 1.25rem; gap: .875rem; }
  .home-actions .btn { width: 100%; }
  .hero-product { padding: 1rem; }
  .product-label { font-size: .5625rem; margin-bottom: 1rem; }
  .hero-product figcaption strong { font-size: 1rem; }
  .hero-byline { margin-top: .75rem; }
  .mac-requirements { font-size: .8125rem; }
```

Dans `assets/css/developer.css`, supprimer ces lignes :

```css
.home-hero { background: var(--bg-app); padding-block: clamp(2rem, 6vw, 5rem); }
.home-hero .container { max-width: 64rem; }
.home-eyebrow { color: var(--accent-strong); font-size: var(--text-sm); font-weight: 600; margin-bottom: var(--space-4); }
.dark .home-eyebrow { color: var(--accent-soft-text); }
.home-hero h1 { max-width: 22ch; font-size: clamp(2rem, 5vw, 3.75rem); line-height: 1.12; text-wrap: balance; }
.home-hero h1 span { display: block; color: var(--accent-strong); }
.dark .home-hero h1 span { color: var(--accent-soft-text); }
.home-intro, .home-summary, .home-privacy { max-width: 65ch; }
.home-intro { margin-top: var(--space-6); font-size: var(--text-lg); }
.home-summary { margin-top: var(--space-4); }
.home-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); margin-top: var(--space-6); }
.home-actions a { min-height: 44px; display: inline-flex; align-items: center; }
.home-privacy { margin-top: var(--space-4); font-size: var(--text-sm); }
@media (max-width: 600px) {
  .home-hero { padding-block: var(--space-8); }
  .home-eyebrow { font-size: var(--text-xs); margin-bottom: var(--space-3); }
  .home-intro { margin-top: var(--space-4); font-size: var(--text-base); }
  .home-summary { font-size: var(--text-15); }
  .home-actions { margin-top: var(--space-4); gap: var(--space-2) var(--space-4); }
  .home-actions .btn { padding-inline: var(--space-4); }
}
```

Les lignes `.mac-requirements { … }` et `.mac-requirements span { … }` de `developer.css` restent : elles servent aussi à l’installation.

- [ ] **Step 8 : Styles de la fenêtre et du premier écran**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Recreated Nosia window (_includes/scene-app.html) ----------
   Decorative and aria-hidden; sizes scale with the host width through container units. */
.app-host { container-type: inline-size; }
.nosia-app { position: relative; display: flex; flex-direction: column; width: 100%; aspect-ratio: 760 / 480; overflow: hidden; border: 1px solid var(--app-line); border-radius: 14px; background-color: var(--app-bg); color: var(--app-ink); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", ui-sans-serif, system-ui, sans-serif; font-size: clamp(9px, 1.58cqi, 12px); line-height: 1.5; letter-spacing: 0; text-align: left; box-shadow: var(--site-shadow-float); }
.app-titlebar { display: flex; flex: none; align-items: center; gap: .75em; height: 3.2em; padding: 0 1.2em; border-bottom: 1px solid #2c322d; background-color: #191d1a; }
.app-lights { display: flex; gap: .55em; }
.app-lights i { width: .95em; height: .95em; border-radius: 50%; background: #ff5f57; }
.app-lights i:nth-child(2) { background: #febc2e; }
.app-lights i:nth-child(3) { background: #28c840; }
.app-title { margin-left: .5em; font-weight: 600; }
.app-body { display: flex; flex: 1; min-height: 0; }
.app-sidebar { display: flex; flex: none; flex-direction: column; align-items: center; gap: 1.5em; width: 4.4em; padding-top: 1em; border-right: 1px solid #2c322d; }
.app-logo { width: 2.7em; height: 2.7em; border-radius: .7em; background: #fff url("../images/nosia-logo.png") center / 82% auto no-repeat; }
.app-sidebar i { width: 1.25em; height: 1.25em; border: 1.5px solid #8f978f; border-radius: .35em; opacity: .8; }
.app-main { position: relative; flex: 1; min-width: 0; padding: 1.4em 1.6em; }
.app-greeting { font-size: 1.4em; font-weight: 700; }
.app-lede { margin-top: .2em; color: var(--app-muted); }
.app-card { margin-top: 1.1em; padding: 1.2em; border: 1px solid #444b45; border-radius: 1em; }
.app-composer { position: relative; min-height: 7.4em; padding: 1em; border: 1px solid #59615a; border-radius: 1em; }
.app-typed { color: #f1f3ed; }
.app-placeholder { color: #a3aaa3; }
.app-caret { width: 1.5px; height: 1.15em; margin-left: 1px; vertical-align: -.2em; background: var(--night-brand); }
.app-tools { position: absolute; right: 1em; bottom: .8em; left: 1em; display: flex; align-items: center; gap: 1.2em; color: var(--app-muted); font-size: .92em; }
.app-tools b { color: #f1f3ed; }
.app-send { display: grid; place-items: center; width: 2.6em; height: 2.5em; margin-left: auto; border-radius: .75em; background: #bfe5c3; color: #173a1d; }
.app-fine { margin-top: .8em; color: var(--app-muted); font-size: .88em; text-align: center; }
.app-chat { flex-direction: column; gap: 1em; }
.app-bubble { align-self: flex-end; max-width: 72%; padding: .75em 1em; border: 1px solid #3d5541; border-radius: 1.15em 1.15em .35em 1.15em; background-color: #2c3a2e; }
.app-phase { align-items: center; gap: .85em; }
.app-spinner { width: 1.2em; height: 1.2em; border: 2px solid var(--night-brand); border-right-color: transparent; border-radius: 50%; animation: app-spin .8s linear infinite; }
.app-phase b { display: block; }
.app-phase small { color: var(--app-muted); font-size: 1em; }
.app-role { color: var(--night-brand); font-size: .92em; font-weight: 700; }
.app-answer-text { margin-top: .3em; font-size: 1.08em; line-height: 1.6; }
.app-sources { margin-top: 1em; }
.app-sources-summary { color: #cfd5cf; font-size: .95em; font-weight: 700; }
.app-sources ol { display: flex; gap: .65em; margin-top: .5em; padding: 0; list-style: none; }
.app-sources li { display: flex; flex: 1; align-items: center; gap: .65em; min-width: 0; padding: .6em .8em; border: 1px solid #3f4740; border-radius: .85em; background-color: #232924; }
.app-source-index { display: grid; flex: none; place-items: center; width: 1.5em; height: 1.5em; border-radius: .5em; background: #2f4a34; color: var(--night-brand); font-size: .88em; font-weight: 700; }
.app-sources b { display: block; font-size: .95em; }
.app-sources small { color: var(--app-muted); font-size: .88em; }
@keyframes app-spin { to { transform: rotate(360deg); } }
@keyframes app-in { from { opacity: 0; transform: translateY(.6em); } }
@keyframes app-blink { 50% { opacity: 0; } }
@container (max-width: 520px) {
  .app-sidebar { display: none; }
  .nosia-app { aspect-ratio: 4 / 3.3; }
  .app-sources ol { flex-direction: column; }
}

/* States: idle → typing → typed → sent → thinking → answering → done (final, also without JS). */
.app-chat, .app-phase, .app-answer, .app-sources, .app-placeholder, .app-caret { display: none; }
.nosia-app:is([data-state="sent"], [data-state="thinking"], [data-state="answering"], [data-state="done"]) .app-home { display: none; }
.nosia-app:is([data-state="sent"], [data-state="thinking"], [data-state="answering"], [data-state="done"]) .app-chat { display: flex; animation: app-in var(--motion-component) var(--ease-out); }
.nosia-app[data-state="idle"] .app-placeholder { display: inline; }
.nosia-app:is([data-state="idle"], [data-state="typing"]) .app-caret { display: inline-block; animation: app-blink 1s steps(2) infinite; }
.nosia-app[data-state="thinking"] .app-phase { display: flex; animation: app-in var(--motion-component) var(--ease-out); }
.nosia-app:is([data-state="answering"], [data-state="done"]) .app-answer { display: block; }
.nosia-app[data-state="done"] .app-sources { display: block; animation: app-in var(--motion-component) var(--ease-out); }
/* Before demo.js runs, a playing opening shows an empty composer instead of flashing the answer. */
html[data-motion="full"] .hero-stage .nosia-app:not([data-demo-ready]) .app-home { display: block; }
html[data-motion="full"] .hero-stage .nosia-app:not([data-demo-ready]) .app-chat { display: none; }
html[data-motion="full"] .hero-stage .nosia-app:not([data-demo-ready]) .app-typed { display: none; }
html[data-motion="full"] .hero-stage .nosia-app:not([data-demo-ready]) .app-placeholder { display: inline; }

/* ---------- Home opening: dawn ---------- */
.home-hero { padding: clamp(1.5rem, 4vw, 3.5rem) 0 clamp(3rem, 7vw, 6rem); background-color: var(--bg-app); }
.home-hero .hero-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); align-items: center; gap: clamp(2rem, 4vw, 4.5rem); }
.home-hero .home-eyebrow { margin-bottom: 1.5rem; color: var(--site-brand); font-size: .8125rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
.home-hero .hero-title { max-width: none; font-size: var(--type-display-xl); font-weight: 750; letter-spacing: -.045em; line-height: .96; text-wrap: balance; }
.home-hero .hero-line { display: block; margin: 0; color: var(--text-strong); }
.home-hero .hero-accent { position: relative; display: inline-block; margin-top: .45em; color: var(--site-brand); font-size: var(--type-accent); font-weight: 600; letter-spacing: -.03em; line-height: 1.1; }
.hero-underline { position: absolute; bottom: -.4em; left: -.15em; width: calc(100% + .3em); height: .5em; overflow: visible; color: var(--aurora-stroke); }
.dark .hero-underline { color: var(--green-500); }
.hero-underline path { fill: none; stroke: currentColor; stroke-width: 5; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.home-hero .home-intro { max-width: 34rem; margin-top: 2rem; color: var(--text-body); font-size: 1.1875rem; line-height: 1.6; }
.home-hero .home-summary { margin-top: .5rem; color: var(--text-muted); font-size: 1rem; }
.home-hero .home-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.5rem; margin-top: 2rem; }
.home-hero .home-actions .text-link { min-height: 44px; font-size: .9375rem; }
.home-hero .mac-requirements { margin-top: 1rem; color: var(--text-muted); font-size: .8125rem; line-height: 1.7; }
.hero-platform-links { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin-top: .25rem; }
.hero-platform-links a { display: inline-flex; align-items: center; min-height: 44px; font-size: .8125rem; font-weight: 600; }
.hero-meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .5rem 1.5rem; margin-top: 1rem; }
.hero-byline { color: var(--text-muted); font-size: .8125rem; }
.hero-byline a { color: var(--text-strong); font-weight: 600; }
html[data-motion="full"] .home-hero :is(.hero-line, .hero-accent) { animation: hero-rise var(--motion-reveal) var(--ease-out) both; animation-delay: calc(var(--i, 0) * 110ms); }
html[data-motion="full"] .hero-underline path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: hero-draw var(--motion-scene) var(--ease-in-out) .8s forwards; }
@keyframes hero-rise { from { opacity: 0; transform: translateY(.45em); } }
@keyframes hero-draw { to { stroke-dashoffset: 0; } }

.hero-stage { position: relative; margin: 0; }
.hero-scene { position: relative; padding: 3rem 0 2.5rem; perspective: 1600px; }
.hero-scene .app-host { transform: rotateY(-12deg) rotateX(4deg); }
.hero-doc { position: absolute; z-index: 2; width: clamp(8.5rem, 14vw, 11rem); padding: .875rem; border: 1px solid var(--site-line); border-radius: .875rem; background-color: var(--doc-paper); color: var(--text-strong); font-size: .75rem; box-shadow: 0 1.125rem 2.5rem -.75rem rgb(32 38 39 / 22%); transition: transform 1.1s var(--ease-in-out), opacity .9s var(--ease-out); }
.hero-doc b { display: flex; align-items: center; gap: .4rem; font-weight: 700; overflow-wrap: anywhere; }
.hero-doc em { padding: .125rem .3rem; border-radius: .3rem; background: var(--site-tint); color: var(--site-brand); font-size: .625rem; font-style: normal; font-weight: 800; }
.hero-doc i { display: block; height: .3rem; margin-top: .45rem; border-radius: .2rem; background: var(--site-soft); }
.hero-doc i:nth-of-type(2) { width: 82%; }
.hero-doc i:nth-of-type(3) { width: 64%; }
.hero-doc-1 { top: 0; left: -1.5rem; rotate: -7deg; --to: translate(11rem, 9rem); }
.hero-doc-2 { top: -1rem; right: -.5rem; rotate: 6deg; --to: translate(-9rem, 10rem); }
.hero-doc-3 { right: 12%; bottom: 0; rotate: -3deg; --to: translate(-6rem, -9rem); }
html[data-motion="full"] :is(.hero-doc-1, .hero-doc-3) { animation: doc-float 7s ease-in-out infinite; }
html[data-motion="full"] .hero-doc-2 { animation: doc-float 8s ease-in-out infinite reverse; }
@keyframes doc-float { 50% { translate: 0 -.75rem; } }
.hero-stage[data-docs="absorbed"] .hero-doc { opacity: 0; transform: var(--to) scale(.3); }
.hero-caption { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1rem; margin-top: .5rem; color: var(--text-muted); font-size: .8125rem; }
.demo-replay { min-height: 44px; margin-left: auto; padding: 0; border: 0; background: none; font: inherit; font-size: .8125rem; cursor: pointer; }
.demo-replay svg { width: 18px; height: 18px; }
.hero-stage .home-privacy { margin-top: .75rem; padding-top: .75rem; border-top: 1px solid var(--site-line); color: var(--text-muted); font-size: .8125rem; }
@media (max-width: 1000px) {
  .home-hero .hero-layout { grid-template-columns: minmax(0, 1fr); }
  .hero-scene .app-host { transform: none; }
  .hero-doc-3 { display: none; }
}
@media (max-width: 600px) {
  .home-hero .home-eyebrow { margin-bottom: 1rem; font-size: .6875rem; }
  .home-hero .home-intro { margin-top: 1.25rem; font-size: 1rem; }
  .home-hero .home-actions { margin-top: 1.25rem; }
  .home-hero .home-actions .btn { width: 100%; }
  .hero-scene { padding-top: 2rem; }
  .hero-doc { width: 8rem; font-size: .6875rem; }
}
```

- [ ] **Step 9 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 122`, `fail 0`. Ces tests existants doivent passer sans modification :
- `hero … explains Nosia without developer jargon` : le texte du H1 est inchangé, aucun terme technique n’apparaît dans le premier écran ;
- `Mac download and requirements are visible in the first small-phone viewport` ;
- `navigation exposes the active page` : `.hero-product` contient bien `.home-privacy` ;
- tous les tests de contraste.

- [ ] **Step 10 : Contrôle visuel**

Servir (`bundle exec jekyll serve --host 127.0.0.1 --port 4000 --skip-initial-build --no-watch`). Vérifier `/` et `/en/` à 1440, 1024, 768 et 375 px, en clair et en sombre. Attendu : fenêtre inclinée à droite et trois documents autour ; empilement sous 1 000 px ; aucune coupure de texte dans la fenêtre à 375 px. Si le texte de la fenêtre déborde à 375 px, ajuster seulement `aspect-ratio` dans `@container (max-width: 520px)`.

- [ ] **Step 11 : Commit**

```bash
git add _data/home.yml _includes/scene-app.html _includes/home-demo.html _includes/home-hero.html assets/css test/aurora.test.mjs test/redesign.test.mjs
git commit -m "feat(site): stage the recreated Nosia app in the opening"
```

---

### Task 6 : Démo animée, jouée une fois

**Files :**
- Create: `assets/js/scenes/demo.js`
- Modify: `assets/js/scenes/index.js`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à `test/aurora.test.mjs` :

```js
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
    if (options.javascript !== false) await browser.waitFor(ready);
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="demo" test/aurora.test.mjs`
Attendu : FAIL, `waitFor timed out` sur `demoState === 'playing'`.

- [ ] **Step 3 : Créer `assets/js/scenes/demo.js`**

```js
import { motionState, onMotionChange } from './motion.js';

// ?demo-speed=8 accelerates the timeline for tests and reviews.
const speed = Number(new URLSearchParams(location.search).get('demo-speed')) || 1;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms / speed));

export function initDemo() {
  const figure = document.querySelector('[data-demo]');
  if (!figure) return;
  const app = figure.querySelector('[data-app]');
  const typed = app.querySelector('[data-app-typed]');
  const answer = app.querySelector('[data-app-answer]');
  const phaseTitle = app.querySelector('[data-app-phase-title]');
  const phaseDetail = app.querySelector('[data-app-phase-detail]');
  const replay = figure.querySelector('[data-demo-replay]');
  const question = typed.textContent;
  const reply = answer.textContent;
  const phases = JSON.parse(figure.dataset.phases || '[]');
  let run = 0;

  function finish() {
    run += 1;
    typed.textContent = question;
    answer.textContent = reply;
    app.dataset.state = 'done';
    delete figure.dataset.docs;
    figure.dataset.demoState = 'done';
    replay.hidden = motionState().still;
  }

  async function play() {
    const id = ++run;
    const current = () => id === run;
    replay.hidden = true;
    figure.dataset.demoState = 'playing';
    typed.textContent = '';
    answer.textContent = '';
    app.dataset.state = 'idle';
    await wait(700);
    if (!current()) return;
    app.dataset.state = 'typing';
    for (const character of question) {
      typed.textContent += character;
      await wait(28 + Math.random() * 40);
      if (!current()) return;
    }
    app.dataset.state = 'typed';
    await wait(450);
    if (!current()) return;
    app.dataset.state = 'sent';
    figure.dataset.docs = 'absorbed';
    await wait(500);
    for (const phase of phases) {
      if (!current()) return;
      phaseTitle.textContent = phase.title;
      phaseDetail.textContent = phase.detail;
      app.dataset.state = 'thinking';
      await wait(900);
    }
    if (!current()) return;
    app.dataset.state = 'answering';
    for (const word of reply.split(' ')) {
      answer.textContent += (answer.textContent ? ' ' : '') + word;
      await wait(45 + Math.random() * 45);
      if (!current()) return;
    }
    finish();
  }

  app.dataset.demoReady = '';
  replay.addEventListener('click', () => {
    if (!motionState().still) play();
  });
  onMotionChange(({ still }) => {
    if (still) finish();
    else if (figure.dataset.demoState === 'done') replay.hidden = false;
  });
  if (motionState().still) {
    finish();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (!motionState().still) play();
  }, { threshold: .35 });
  observer.observe(figure);
}
```

- [ ] **Step 4 : Brancher le module**

Remplacer `assets/js/scenes/index.js` par :

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initDemo } from './demo.js';
import { initAurora } from './aurora.js';

initMotion();
initDemo();
initAurora();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 5 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 124`, `fail 0`.

- [ ] **Step 6 : Commit**

```bash
git add assets/js/scenes test/aurora.test.mjs
git commit -m "feat(site): play the opening demo once with replay, pause and reduced-motion support"
```

---

### Task 7 : Usages et cartes projecteur

**Files :**
- Create: `assets/js/scenes/spotlight.js`
- Modify: `assets/js/scenes/index.js`, `_includes/home-content.html`, `_includes/home-resources.html`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="spotlight" test/aurora.test.mjs`
Attendu : FAIL, `false !== true` (aucun `data-spotlight`).

- [ ] **Step 3 : Marquer les cartes**

Dans `_includes/home-content.html`, remplacer `<article class="card use-card">` par :

```liquid
      <article class="card use-card" data-spotlight>
```

Dans `_includes/home-resources.html`, dans les deux boucles (`home.community` et `home.documentation`), remplacer :

```liquid
      <a href="{{ resource.url }}" class="card" target="_blank" rel="noopener noreferrer">
```

par :

```liquid
      <a href="{{ resource.url }}" class="card" data-spotlight target="_blank" rel="noopener noreferrer">
```

- [ ] **Step 4 : Créer `assets/js/scenes/spotlight.js`**

```js
// Cards light up under the pointer or the keyboard focus, and tell the aurora where to glow.
function announce(x, y, active) {
  document.dispatchEvent(new CustomEvent('nosia:spot', { detail: { x: x / innerWidth, y: 1 - y / innerHeight, active } }));
}

export function initSpotlight() {
  document.querySelectorAll('[data-spotlight]').forEach(card => {
    const place = (x, y) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--x', `${x - box.left}px`);
      card.style.setProperty('--y', `${y - box.top}px`);
      announce(x, y, true);
    };
    card.addEventListener('pointermove', event => place(event.clientX, event.clientY));
    card.addEventListener('pointerleave', () => announce(0, 0, false));
    card.addEventListener('focusin', () => {
      const box = card.getBoundingClientRect();
      place(box.left + box.width / 2, box.top + box.height / 3);
    });
    card.addEventListener('focusout', () => announce(0, 0, false));
  });
}
```

- [ ] **Step 5 : Brancher le module**

Remplacer `assets/js/scenes/index.js` par :

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initSpotlight } from './spotlight.js';
import { initDemo } from './demo.js';
import { initAurora } from './aurora.js';

initMotion();
initSpotlight();
initDemo();
initAurora();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 6 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 125`, `fail 0`. Le test `page backgrounds stay uniform` reste vert : `background-color` des cartes inchangé.

- [ ] **Step 7 : Commit**

```bash
git add _includes/home-content.html _includes/home-resources.html assets/js/scenes test/aurora.test.mjs
git commit -m "feat(site): light cards under the pointer and keyboard focus"
```

---

### Task 8 : Chapitre nuit — le produit, en pratique

**Files :**
- Create: `_includes/home-story.html`, `assets/js/scenes/story.js`
- Delete: `_includes/home-product.html`
- Modify: `_data/product.yml`, `_includes/home-content.html`, `assets/js/scenes/index.js`, `assets/css/scenes.css`, `assets/css/marketing.css`, `test/redesign.test.mjs`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

Dans `test/redesign.test.mjs`, remplacer :

```js
    assert.equal(await browser.evaluate('document.querySelectorAll("#product .product-annotations li").length'), 3);
```

par :

```js
    assert.equal(await browser.evaluate('document.querySelectorAll("#product [data-chapter-step]").length'), 4);
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="product chapter" test/aurora.test.mjs`
Attendu : FAIL, `[data-story]` est absent.

- [ ] **Step 3 : Données du récit**

Dans `_data/product.yml`, bloc `fr:`, remplacer la clé `annotations:` et ses trois lignes par :

```yaml
  story:
    chapters:
      - { title: "Posez votre question.", text: "Écrivez avec vos mots, pour explorer une idée ou préparer un contenu. Le compte choisi détermine les sources utilisées." }
      - { title: "Nosia cherche dans vos documents.", text: "Les passages pertinents de vos notes et documents sont retrouvés avant la rédaction de la réponse." }
      - { title: "Et vous montre ses sources.", text: "Une réponse peut lister les notes et documents utilisés. Vérifiez l’essentiel dans les sources d’origine." }
      - { title: "Sur votre Mac. Ou sur vos serveurs.", text: "Dans l’espace « Sur ce Mac », l’IA fonctionne sur votre ordinateur. Pour une équipe, Nosia s’installe sur une infrastructure que vous administrez." }
    hosts: ["Sur ce Mac", "Sur votre serveur"]
    real_title: "Nosia, en vrai."
```

Dans le bloc `en:`, remplacer `annotations:` et ses trois lignes par :

```yaml
  story:
    chapters:
      - { title: "Ask your question.", text: "Use your own words to explore an idea or prepare a piece of writing. The selected account determines which sources are used." }
      - { title: "Nosia searches your documents.", text: "Relevant passages from your notes and documents are retrieved before the answer is written." }
      - { title: "And shows you its sources.", text: "An answer can list the notes and documents it used. Check what matters against the original sources." }
      - { title: "On your Mac. Or on your servers.", text: "In the “On this Mac” workspace, AI runs on your computer. For a team, Nosia runs on infrastructure you administer." }
    hosts: ["On this Mac", "On your server"]
    real_title: "The real Nosia."
```

Dans les deux langues, supprimer les clés devenues inutiles `preview_label`, `preview_type`, `preview_caption` et `workspace_alt`. Contrôle :

```bash
grep -rn "preview_label\|preview_type\|preview_caption\|workspace_alt\|annotations" _includes _layouts *.md en
```

Attendu : aucune sortie, après suppression de `home-product.html` à l’étape suivante.

- [ ] **Step 4 : Créer `_includes/home-story.html` et retirer l’ancien include**

```liquid
{%- assign product = site.data.product[page.lang] -%}
{%- assign story = product.story -%}
<section id="product" class="home-content story-section" data-scene="night" aria-labelledby="product-title">
  <div class="container">
    <div class="night-stage">
      <header class="section-heading"><p class="eyebrow">{{ product.product_eyebrow }}</p><div><h2 id="product-title">{{ product.product_title }}</h2><p>{{ product.product_intro }}</p></div></header>
      <div class="story" data-story>
        <ol class="story-steps">
          {% for chapter in story.chapters %}<li class="story-step" data-chapter-step="{{ forloop.index }}"><p class="story-index">0{{ forloop.index }}</p><h3>{{ chapter.title }}</h3><p>{{ chapter.text }}</p></li>{% endfor %}
        </ol>
        <div class="story-visual" aria-hidden="true">
          <div class="app-host">{% include scene-app.html state="done" %}</div>
          <p class="story-hosts">{% for host in story.hosts %}<span>{{ host }}</span>{% endfor %}</p>
        </div>
      </div>
      <figure class="product-figure">
        <picture><source type="image/webp" srcset="{{ '/assets/images/nosia-macos.webp' | relative_url }}"><img src="{{ '/assets/images/nosia-macos.png' | relative_url }}" alt="{{ product.capture_alt | escape }}" width="904" height="574" loading="lazy"></picture>
        <figcaption><span class="real-title">{{ story.real_title }}</span> {{ product.capture_note }} <a href="{{ '/assets/images/nosia-macos.png' | relative_url }}">{{ product.full_capture }}</a></figcaption>
      </figure>
    </div>
  </div>
</section>
```

```bash
git rm _includes/home-product.html
```

Dans `_includes/home-content.html`, remplacer `{% include home-product.html %}` par `{% include home-story.html %}`.

- [ ] **Step 5 : Créer `assets/js/scenes/story.js`**

```js
import { motionState } from './motion.js';

// Chapter → state of the recreated app (see the state machine in scenes.css).
const STATES = { 1: 'typed', 2: 'thinking', 3: 'done', 4: 'done' };

export function initStory() {
  const story = document.querySelector('[data-story]');
  if (!story || motionState().reduced) return;
  const app = story.querySelector('[data-app]');
  const show = chapter => {
    story.dataset.chapter = chapter;
    if (app) app.dataset.state = STATES[chapter] || 'done';
  };
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => show(entry.target.dataset.chapterStep));
  }, { rootMargin: '-45% 0px -45% 0px' });
  story.querySelectorAll('[data-chapter-step]').forEach(step => observer.observe(step));
  show('1');
  story.dataset.storyReady = '';
}
```

Remplacer `assets/js/scenes/index.js` par :

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initSpotlight } from './spotlight.js';
import { initDemo } from './demo.js';
import { initStory } from './story.js';
import { initAurora } from './aurora.js';

initMotion();
initSpotlight();
initDemo();
initStory();
initAurora();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 6 : Styles de la nuit**

Dans `assets/css/marketing.css`, supprimer ces lignes :

```css
/* Product frame: full images, no clipping by parent panels. */
.product-panel { padding: clamp(1.25rem, 4vw, 3.5rem); background: var(--site-tint); border-radius: var(--site-radius-panel); }
.product-panel .section-heading { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); }
.product-figure { width: min(100%, 904px); margin-inline: auto; }
.product-figure img { display: block; width: 100%; height: auto; border-radius: var(--site-radius-control); box-shadow: var(--site-shadow-raised); }
.product-figure figcaption { display: flex; justify-content: space-between; flex-wrap: wrap; gap: .75rem; font-size: .75rem; color: var(--text-muted); margin-top: 1rem; }
.product-annotations { list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem; margin-top: 2.5rem; }
.product-annotations li { display: flex; gap: .875rem; align-items: flex-start; }
.step-number { display: inline-flex; flex: none; align-items: center; justify-content: center; width: 32px; height: 32px; background: var(--site-surface); border-radius: var(--site-radius-small); color: var(--site-brand); font-size: .75rem; font-weight: 700; }
.product-annotations h3 { font-size: 1rem; margin-bottom: .5rem; }
.product-annotations p { color: var(--text-muted); font-size: .875rem; }
.product-section { padding-bottom: 0; }
```

et, dans les media queries :

```css
  .product-annotations { gap: 1.25rem; }
  .product-annotations li { flex-direction: column; }
```

```css
  .product-annotations { grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
  .product-annotations li { flex-direction: row; }
```

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Night chapter: a CSS band above the canvas, so contrast is measurable ---------- */
#product.story-section { padding-block: 6rem; }
.night-stage { position: relative; isolation: isolate; padding-block: clamp(3rem, 7vw, 6rem); background-color: var(--night); color: var(--night-ink); }
.night-stage::before { content: ""; position: absolute; z-index: -1; inset: -6rem calc(50% - 50vw); background:
  radial-gradient(45% 55% at 70% 100%, rgb(74 222 128 / 22%), transparent 70%),
  conic-gradient(from 180deg at 70% 112%, transparent 160deg, rgb(74 222 128 / 7%) 172deg, transparent 178deg, rgb(74 222 128 / 9%) 186deg, transparent 196deg),
  linear-gradient(transparent, var(--night) 6rem, var(--night) calc(100% - 6rem), transparent); }
html[data-motion="full"] .night-stage::before { animation: night-breathe 7s ease-in-out infinite; }
@keyframes night-breathe { 50% { opacity: .8; } }
.night-stage :is(h2, h3) { color: var(--night-ink); }
.night-stage p, .night-stage .section-heading h2 + p { color: var(--night-muted); }
.night-stage .eyebrow, .night-stage .story-index { color: var(--night-brand); }
.night-stage a { color: var(--glint); }
.night-stage :focus-visible { outline-color: var(--night-brand); }
.story { display: grid; gap: 3rem; margin-top: 3rem; }
.story-steps { display: grid; gap: 2rem; margin: 0; padding: 0; list-style: none; }
.story-step { padding-left: 1.25rem; border-left: 2px solid var(--night-line); transition: border-color var(--motion-component) var(--ease-out); }
.story-index { font-size: .8125rem; font-weight: 800; letter-spacing: .14em; }
.story-step h3 { margin-top: .5rem; font-size: clamp(1.5rem, 2.6vw, 2.25rem); font-weight: 650; letter-spacing: -.03em; }
.story-step p:not(.story-index) { max-width: 34rem; margin-top: .75rem; font-size: 1.0625rem; }
.story[data-chapter="1"] [data-chapter-step="1"], .story[data-chapter="2"] [data-chapter-step="2"], .story[data-chapter="3"] [data-chapter-step="3"], .story[data-chapter="4"] [data-chapter-step="4"] { border-left-color: var(--beam); }
.story-visual { min-width: 0; }
.story-visual .nosia-app { box-shadow: 0 0 5rem rgb(74 222 128 / 14%), 0 3rem 6rem rgb(0 0 0 / 60%); }
.story-hosts { display: flex; flex-wrap: wrap; justify-content: center; gap: .625rem; margin-top: 1.25rem; }
.story-hosts span { padding: .4rem .875rem; border: 1px solid var(--night-line); border-radius: 999px; color: var(--glint); font-size: .8125rem; font-weight: 700; transition: background-color var(--motion-component) var(--ease-out), color var(--motion-component) var(--ease-out); }
.story[data-chapter="4"] .story-hosts span:first-child { background-color: var(--night-brand); color: var(--green-950); }
@media (min-width: 1000px) {
  .story[data-story-ready] { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: start; gap: 4rem; }
  .story[data-story-ready] .story-step { display: flex; flex-direction: column; justify-content: center; min-height: 72vh; }
  .story[data-story-ready] .story-visual { position: sticky; top: calc(50vh - 14rem); }
}
#product .product-figure { width: min(100%, 904px); margin: 4rem auto 0; }
#product .product-figure img { display: block; width: 100%; height: auto; border-radius: var(--site-radius-control); box-shadow: 0 2rem 4rem rgb(0 0 0 / 55%); }
#product .product-figure figcaption { display: flex; flex-wrap: wrap; gap: .5rem .75rem; margin-top: 1rem; font-size: .8125rem; color: var(--night-muted); }
.real-title { color: var(--night-ink); font-weight: 700; }
```

- [ ] **Step 7 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 128`, `fail 0`. Restent verts sans changement :
- `public journey … follows direction C` (ordre des sections) ;
- `page backgrounds stay uniform` : le fond de la section reste celui de la page, la nuit vit dans le conteneur ;
- les tests de contraste : texte clair sur un ancêtre `#040605`.

- [ ] **Step 8 : Contrôle visuel**

Servir, faire défiler `/` à 1440 px puis à 375 px. Attendu : l’ivoire s’efface en fondu vers la nuit, le faisceau vert respire, la fenêtre reste épinglée à droite et les chapitres s’éclairent. Sous 1 000 px, le récit est empilé. La capture réelle conclut le chapitre.

- [ ] **Step 9 : Commit**

```bash
git add -A _data/product.yml _includes assets test
git commit -m "feat(site): tell the product in a pinned night chapter"
```

---

### Task 9 : Fonctionnement — un schéma vivant

**Files :**
- Create: `assets/js/scenes/reveal.js`
- Modify: `_includes/home-how.html`, `assets/js/scenes/index.js`, `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="wires" test/aurora.test.mjs`
Attendu : FAIL, `.how-wires` est absent.

- [ ] **Step 3 : Réécrire `_includes/home-how.html`**

```liquid
{%- assign product = site.data.product[page.lang] -%}
<section id="fonctionnement" class="home-content how-section" data-scene="morning" aria-labelledby="how-title">
  <div class="container">
    <header class="section-heading"><p class="eyebrow">{{ product.how_eyebrow }}</p><div><h2 id="how-title">{{ product.how_title }}</h2><p>{{ product.how_intro }}</p></div></header>
    <div class="how-diagram" data-reveal>
      <svg class="how-wires" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="1" d="M273 180 C 318 180, 318 90, 363 90"/><path pathLength="1" d="M273 180 C 318 180, 318 270, 363 270"/><path pathLength="1" d="M636 90 C 681 90, 681 180, 726 180"/><path pathLength="1" d="M636 270 C 681 270, 681 180, 726 180"/></svg>
      <ol class="how-grid">{% for item in product.how %}<li class="how-node"><span class="how-icon">{% include icon.html name=item.icon %}</span><h3>{{ item.title }}</h3><p>{{ item.text }}</p></li>{% endfor %}</ol>
    </div>
    <details class="technical-details"><summary>{{ product.technical }}</summary><p>{{ product.technical_text }}</p><a href="https://github.com/dilolabs/nosia/blob/main/docs/ARCHITECTURE.md" class="text-link">{{ product.technical_link }} {% include icon.html name="arrow" %}</a></details>
  </div>
</section>
```

- [ ] **Step 4 : Créer `assets/js/scenes/reveal.js`**

```js
import { motionState } from './motion.js';

// Elements marked [data-reveal] appear once, the first time they enter the viewport.
export function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (motionState().still) {
    items.forEach(item => item.classList.add('is-revealed'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: .2 });
  items.forEach(item => observer.observe(item));
}
```

Remplacer `assets/js/scenes/index.js` par :

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initReveal } from './reveal.js';
import { initSpotlight } from './spotlight.js';
import { initDemo } from './demo.js';
import { initStory } from './story.js';
import { initAurora } from './aurora.js';

initMotion();
initReveal();
initSpotlight();
initDemo();
initStory();
initAurora();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 5 : Styles du schéma**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- How it works: four nodes, wires drawn once ---------- */
.how-diagram { position: relative; }
.how-wires { display: none; }
.how-wires path { fill: none; stroke: var(--aurora-stroke); stroke-width: 2.5; stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset var(--motion-scene) var(--ease-in-out); }
.how-wires path:nth-child(n + 3) { transition-delay: .5s; }
html[data-motion="full"] .how-diagram:not(.is-revealed) .how-wires path { stroke-dashoffset: 1; }
.how-diagram .how-grid { position: relative; z-index: 1; }
.how-node { padding: 1.5rem; border: 1px solid var(--site-line); border-radius: var(--site-radius-card); background-color: var(--site-surface); box-shadow: var(--site-shadow-soft); }
.how-node:last-child { border-color: var(--site-brand); background-color: var(--site-brand); }
.how-node:last-child :is(h3, p, .how-icon) { color: var(--text-on-accent); }
@media (min-width: 1000px) {
  .how-wires { position: absolute; inset: 0; display: block; width: 100%; height: 100%; overflow: visible; }
  .how-diagram .how-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: auto auto; align-items: center; column-gap: clamp(3rem, 7vw, 7rem); row-gap: 2rem; }
  .how-node:nth-child(1) { grid-column: 1; grid-row: 1 / 3; }
  .how-node:nth-child(2) { grid-column: 2; grid-row: 1; }
  .how-node:nth-child(3) { grid-column: 2; grid-row: 2; }
  .how-node:nth-child(4) { grid-column: 3; grid-row: 1 / 3; }
}
```

- [ ] **Step 6 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 129`, `fail 0`. Le test `public journey` lit toujours Olala et BGE-M3 dans `#fonctionnement .how-grid` ; le test `navigation` voit des icônes à trait de 1,5.

- [ ] **Step 7 : Commit**

```bash
git add _includes/home-how.html assets test/aurora.test.mjs
git commit -m "feat(site): turn how it works into a diagram whose wires draw once"
```

---

### Task 10 : Installation — grande carte Mac et frise verticale

**Files :**
- Modify: `_includes/home-installation.html`, `assets/css/scenes.css`, `assets/css/marketing.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
test('the Mac frieze fills once it is read', async () => {
  await browser.visit('/', { width: 1280, height: 900 });
  await browser.waitFor(ready);
  assert.equal(await browser.evaluate('document.querySelector(".mac-steps").classList.contains("is-revealed")'), false);
  assert.deepEqual(await browser.evaluate('[...document.querySelectorAll(".mac-steps li")].map(item => item.style.getPropertyValue("--i").trim())'), ['0', '1', '2', '3', '4']);
  await browser.evaluate('document.querySelector(".mac-steps").scrollIntoView({ block: "center", behavior: "instant" })');
  await browser.waitFor('document.querySelector(".mac-steps").classList.contains("is-revealed")');
  assert.equal(await browser.evaluate('getComputedStyle(document.querySelector(".mac-steps li"), "::before").content'), 'counter(mac-step)');
});
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="frieze" test/aurora.test.mjs`
Attendu : FAIL, `--i` est vide.

- [ ] **Step 3 : Balisage**

Dans `_includes/home-installation.html`, remplacer :

```liquid
        <ol class="mac-steps">{% for step in home.steps %}<li>{{ step }}</li>{% endfor %}</ol>
```

par :

```liquid
        <ol class="mac-steps" data-reveal>{% for step in home.steps %}<li style="--i: {{ forloop.index0 }}">{{ step }}</li>{% endfor %}</ol>
```

- [ ] **Step 4 : Styles**

Dans `assets/css/marketing.css`, supprimer :

```css
.mac-installation { gap: 3rem; }
.mac-steps { padding-left: 1.5rem; counter-reset: none; }
.mac-steps li { padding-left: .75rem; margin-bottom: 1.25rem; }
.mac-steps li::marker { color: var(--site-brand); font-weight: 700; }
```

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Installation: one Mac card, a vertical frieze, the tutorial beside it ---------- */
.home-installation .mac-installation { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; gap: clamp(2rem, 4vw, 3.5rem); padding: clamp(1.25rem, 3.5vw, 3rem); border: 1px solid var(--site-line); border-radius: var(--site-radius-panel); background-color: var(--site-surface); background-image: linear-gradient(120deg, transparent 55%, var(--site-tint)); box-shadow: var(--site-shadow-raised); }
.home-installation .mac-steps { position: relative; display: grid; gap: 1.25rem; margin: 0 0 2rem; padding: 0; list-style: none; counter-reset: mac-step; }
.home-installation .mac-steps::before, .home-installation .mac-steps::after { content: ""; position: absolute; top: 1rem; bottom: 1rem; left: 1rem; width: 2px; background: var(--site-line); }
.home-installation .mac-steps::after { background: var(--aurora-stroke); transform-origin: top; transition: transform var(--motion-scene) var(--ease-in-out); }
html[data-motion="full"] .home-installation .mac-steps:not(.is-revealed)::after { transform: scaleY(0); }
.home-installation .mac-steps li { position: relative; min-height: 2.125rem; margin: 0; padding: .3rem 0 0 3rem; line-height: 1.6; counter-increment: mac-step; }
.home-installation .mac-steps li::before { content: counter(mac-step); position: absolute; z-index: 1; top: 0; left: 0; display: grid; place-items: center; width: 2.125rem; height: 2.125rem; border-radius: .625rem; background: var(--site-brand); color: var(--text-on-accent); font-size: .8125rem; font-weight: 800; transition: background-color var(--motion-component) var(--ease-out), color var(--motion-component) var(--ease-out); transition-delay: calc(var(--i, 0) * 180ms); }
html[data-motion="full"] .home-installation .mac-steps:not(.is-revealed) li::before { background: var(--site-tint); color: var(--site-brand); }
@media (max-width: 800px) { .home-installation .mac-installation { grid-template-columns: minmax(0, 1fr); } }
```

- [ ] **Step 5 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 130`, `fail 0`. Restent verts : `layout … preserves the real tutorial ratio` (vidéo à droite à 1280, sous la frise à ≤ 768) et `installation … native Mac flow`.

- [ ] **Step 6 : Commit**

```bash
git add _includes/home-installation.html assets test/aurora.test.mjs
git commit -m "feat(site): present the Mac install as one card with a vertical frieze"
```

---

### Task 11 : Manifeste — les mots s’allument

**Files :**
- Create: `_includes/home-manifesto.html`
- Modify: `_includes/home-content.html`, `assets/js/scenes/reveal.js`, `assets/css/scenes.css`, `assets/css/marketing.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="manifesto" test/aurora.test.mjs`
Attendu : FAIL, `[data-words]` est absent.

- [ ] **Step 3 : Créer `_includes/home-manifesto.html`**

```liquid
{%- assign home = site.data.home[page.lang] -%}
{%- assign product = site.data.product[page.lang] -%}
{%- assign t = site.data.translations[page.lang] -%}
{%- assign words = home.quote | split: ' ' -%}
<section id="description" class="home-content ownership manifesto" data-scene="day" aria-labelledby="ownership-title">
  <div class="container">
    <header class="section-heading"><p class="eyebrow">{{ product.ownership_eyebrow }}</p><div><h2 id="ownership-title">{{ product.ownership_title }}</h2></div></header>
    <figure class="home-quote manifesto-quote" data-words><blockquote><p>{% for word in words %}<span class="word">{{ word }}</span>{% unless forloop.last %} {% endunless %}{% endfor %}</p></blockquote><figcaption><a href="{{ t.engagement_url | relative_url }}">{{ home.commitment_link }}</a></figcaption></figure>
    <div class="ownership-grid">{% for item in product.ownership %}<div><h3>{{ item.title }}</h3><p>{{ item.text }}</p></div>{% endfor %}</div>
  </div>
</section>
```

Dans `_includes/home-content.html`, remplacer la section `#description` entière (de `<section id="description"` à son `</section>`) par :

```liquid
{% include home-manifesto.html %}
```

- [ ] **Step 4 : Ajouter les mots à `reveal.js`**

Remplacer `assets/js/scenes/reveal.js` par :

```js
import { motionState } from './motion.js';

// Elements marked [data-reveal] appear once; [data-words] light up word by word while scrolling.
export function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  const blocks = [...document.querySelectorAll('[data-words]')];
  if (motionState().still) {
    items.forEach(item => item.classList.add('is-revealed'));
    blocks.forEach(block => block.classList.add('is-complete'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: .2 });
  items.forEach(item => observer.observe(item));
  blocks.forEach(trackWords);
}

function trackWords(block) {
  const words = [...block.querySelectorAll('.word')];
  let lit = 0;
  let scheduled = false;
  const update = () => {
    scheduled = false;
    const box = block.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * .85 - box.top) / (box.height + innerHeight * .35)));
    lit = Math.max(lit, Math.ceil(progress * words.length));
    words.forEach((word, index) => word.classList.toggle('is-lit', index < lit));
    if (lit >= words.length) {
      block.classList.add('is-complete');
      removeEventListener('scroll', schedule);
    }
  };
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  update();
}
```

- [ ] **Step 5 : Styles**

Dans `assets/css/marketing.css`, supprimer :

```css
#description.ownership { padding-top: 0; }
```

```css
.home-quote { margin-top: 3rem; border: 0; border-radius: var(--site-radius-panel); padding: clamp(1.5rem, 4vw, 3rem); background: var(--site-soft); text-align: left; }
#description .home-quote p { font-size: clamp(1.25rem, 2.5vw, 2rem); line-height: 1.4; letter-spacing: -.025em; color: var(--text-strong); font-weight: 600; max-width: 45ch; }
.home-quote figcaption { font-size: .9375rem; }
```

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Manifesto: very large words that light up once ---------- */
#description .manifesto-quote { margin: 0 0 clamp(2.5rem, 6vw, 4.5rem); padding: 0; border: 0; border-radius: 0; background: none; }
#description .manifesto-quote p { max-width: 20ch; color: var(--text-strong); font-size: var(--type-manifesto); font-weight: 600; letter-spacing: -.035em; line-height: 1.05; }
#description .manifesto-quote figcaption { margin-top: 1.5rem; font-size: 1rem; }
.manifesto-quote .word { transition: color var(--motion-component) var(--ease-out); }
html[data-motion="full"] [data-words]:not(.is-complete) .word:not(.is-lit) { color: var(--manifesto-dim); }
```

- [ ] **Step 6 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 131`, `fail 0`. Le test `public journey` lit toujours la citation exacte et le lien d’engagement dans `#description`.

- [ ] **Step 7 : Commit**

```bash
git add _includes/home-manifesto.html _includes/home-content.html assets test/aurora.test.mjs
git commit -m "feat(site): light the manifesto word by word"
```

---

### Task 12 : Appel final en aurore et ancres de l’accueil

**Files :**
- Modify: `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="anchor|final call" test/aurora.test.mjs`
Attendu : le test des ancres PASSE déjà (les tâches 5 à 11 les ont conservées) ; le test de l’appel final ÉCHOUE (`backdropFilter` vaut `none`).

- [ ] **Step 3 : Styles de l’appel final**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Final call: frosted glass over the aurora ---------- */
.final-section { padding-block: clamp(4rem, 9vw, 8rem); }
.final-section .final-panel { flex-direction: column; align-items: center; justify-content: center; gap: 2rem; padding: clamp(2rem, 6vw, 5rem); border: 1px solid color-mix(in srgb, var(--site-line) 70%, transparent); background-color: color-mix(in srgb, var(--site-paper) 74%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); text-align: center; }
.final-section .final-panel h2 { max-width: 18ch; margin-inline: auto; font-size: var(--type-display-l); }
.final-section .final-panel p { margin-inline: auto; }
.final-section .final-actions { flex-direction: row; flex-wrap: wrap; align-items: center; justify-content: center; }
```

- [ ] **Step 4 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 133`, `fail 0`.

- [ ] **Step 5 : Commit**

```bash
git add assets/css/scenes.css test/aurora.test.mjs
git commit -m "feat(site): end the home in an aurora and guard every public anchor"
```

---

### Task 13 : Gabarit des pages et cas d’usage

**Files :**
- Create: `_includes/page-final.html`, `_includes/usecase-list.html`, `assets/js/scenes/toc.js`
- Modify: `cas-usage.md`, `en/use-cases.md`, `assets/js/scenes/index.js`, `assets/css/scenes.css`, `assets/css/marketing.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire les tests qui échouent**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="use cases" test/aurora.test.mjs`
Attendu : FAIL, `.usecase-card` est absent.

- [ ] **Step 3 : Créer `_includes/page-final.html`**

```liquid
{%- assign product = site.data.product[page.lang] -%}
{%- assign home_url = '/' -%}{%- if page.lang == 'en' -%}{%- assign home_url = '/en/' -%}{%- endif -%}
<section class="home-content final-section page-final" data-scene="aurora" aria-labelledby="final-title">
  <div class="container"><div class="final-panel"><div><h2 id="final-title">{{ product.final_title }}</h2><p>{{ product.final_text }}</p></div><div class="final-actions"><a class="btn btn-primary" href="{{ home_url | relative_url }}#quickstart">{{ product.start }} {% include icon.html name="arrow" %}</a><a class="text-link" href="https://dilolabs.fr/contact">{{ product.contact }}</a></div></div></div>
</section>
```

- [ ] **Step 4 : Créer `_includes/usecase-list.html`**

```liquid
{%- comment -%} Renders page.usecases (front matter of cas-usage.md and en/use-cases.md). {%- endcomment -%}
{%- assign t = site.data.translations[page.lang] -%}
<div class="container usecase-layout" data-scene="day">
  <nav class="usecase-toc" aria-label="{{ t.usecase_toc }}" data-toc>{% for item in page.usecases %}<a href="#{{ item.id }}">0{{ forloop.index }} · {{ item.short }}</a>{% endfor %}</nav>
  <div class="usecase-list">
    {% for item in page.usecases %}
    <section id="{{ item.id }}" class="usecase-card" data-spotlight aria-labelledby="{{ item.id }}-title">
      <p class="usecase-index">0{{ forloop.index }}</p>
      <h2 id="{{ item.id }}-title">{{ item.title | escape }}</h2>
      <div class="usecase-body"><p><strong>{{ t.usecase_need }}</strong> {{ item.need }}</p><p><strong>{{ t.usecase_solution }}</strong> {{ item.solution }}</p></div>
      <div class="usecase-example"><span class="scenario-badge">{{ t.example_label }}</span><p class="usecase-bubble">{{ item.example }}</p></div>
      <a href="{{ item.cta_url | relative_url }}" class="btn {% if item.cta_primary %}btn-primary{% else %}btn-secondary{% endif %}">{{ item.cta }}</a>
    </section>
    {% endfor %}
  </div>
</div>
```

- [ ] **Step 5 : Réécrire `cas-usage.md`**

Garder le front matter existant et y ajouter la clé `usecases` avant le `---` final. Remplacer tout le corps :

```yaml
usecases:
  - id: base-connaissances
    short: "Base de connaissances"
    title: "Base de connaissances interne et questions-réponses sur documents"
    need: "retrouver une procédure sans relire tous les dossiers."
    solution: "importez vos documents puis posez une question. La génération augmentée par récupération (RAG) retrouve des passages pour apporter du contexte à la réponse. Vérifiez les informations importantes dans les sources. Le lieu de traitement dépend de l’hébergement et des modèles configurés."
    example: "« Quelle est la procédure de retour ? »"
    cta: "Commencer"
    cta_url: "/#quickstart"
    cta_primary: true
  - id: assistant-support
    short: "Assistant de support"
    title: "Assistant de support client privé"
    need: "préparer une réponse à une question récurrente."
    solution: "apportez votre documentation produit et demandez une proposition de réponse. L’équipe de support la relit, la corrige et décide de l’envoyer. Aucun envoi automatique ni connecteur de support particulier n’est présumé ici."
    example: "« Aide-moi à répondre à une demande d’échange. »"
    cta: "Voir les fonctionnalités"
    cta_url: "/#features"
    cta_primary: false
  - id: outils-dev
    short: "Outils pour développeurs"
    title: "Outils pour développeurs avec une API compatible OpenAI"
    need: "relier une application existante à une instance Nosia."
    solution: "configurez l’interface de programmation (API) compatible OpenAI et un jeton d’accès. Testez les fonctions dont votre application dépend : la compatibilité n’implique pas une parité complète avec tous les services OpenAI."
    example: "« Quels documents évoquent la garantie ? »"
    cta: "Commencer"
    cta_url: "/#quickstart"
    cta_primary: true
  - id: integration-mcp
    short: "Outils internes (MCP)"
    title: "Connecter l'IA à vos outils internes (MCP)"
    need: "utiliser une information provenant d’un autre outil."
    solution: "configurez un serveur compatible avec le Model Context Protocol (MCP), le protocole ouvert qui relie l’IA à des outils et sources de données. Vérifiez ses autorisations, testez la connexion et activez-la pour la conversation. Les actions disponibles et les données transmises dépendent du serveur et du service externe choisis."
    example: "« Quelles tâches restent ouvertes sur ce projet ? »"
    cta: "Voir les fonctionnalités"
    cta_url: "/#features"
    cta_primary: false
  - id: deploiement-souverain
    short: "Déploiements souverains"
    title: "Déploiements réglementés et souverains"
    need: "choisir où héberger et traiter des informations sensibles."
    solution: "vous pouvez installer la plateforme sur votre infrastructure, avec des modèles et services adaptés à vos contraintes. L’auto-hébergement seul ne garantit pas la conformité : accès, sécurité, sauvegardes, modèles et connexions externes doivent faire l’objet d’une analyse et d’une configuration appropriées."
    example: "« Résume notre politique de sécurité des données. »"
    cta: "Commencer"
    cta_url: "/#quickstart"
    cta_primary: true
---

<section class="hero page-hero" data-scene="dawn">
  <div class="container">
    <p class="eyebrow eyebrow-rule">Cas d’usage</p>
    <h1>Que pouvez-vous construire avec Nosia ?</h1>
    <p class="subtitle">Retrouver une procédure, préparer une réponse ou connecter un outil : partez du travail à accomplir. Ces scénarios sont illustratifs, pas des cas clients ni des résultats mesurés.</p>
    <div class="page-tools">{% include pause-control.html %}</div>
  </div>
</section>

{% include usecase-list.html %}
{% include page-final.html %}
```

- [ ] **Step 6 : Réécrire `en/use-cases.md`**

Même structure. Clé `usecases` :

```yaml
usecases:
  - id: knowledge-base
    short: "Knowledge base"
    title: "Internal knowledge base & document Q&A"
    need: "find a procedure without rereading every folder."
    solution: "import your documents and ask a question. Retrieval Augmented Generation (RAG) finds passages to add context to the answer. Check important information against the sources. Where processing takes place depends on your hosting and configured models."
    example: "“What is our returns procedure?”"
    cta: "Get started"
    cta_url: "/en/#quickstart"
    cta_primary: true
  - id: support-assistant
    short: "Support assistant"
    title: "Private customer-support assistant"
    need: "prepare a reply to a recurring question."
    solution: "provide your product documentation and ask for a draft. Your support team reviews, corrects and decides whether to send it. No automatic sending or specific support connector is implied here."
    example: "“Help me reply to an exchange request.”"
    cta: "See features"
    cta_url: "/en/#features"
    cta_primary: false
  - id: developer-tooling
    short: "Developer tooling"
    title: "Developer tooling with an OpenAI-compatible API"
    need: "connect an existing application to a Nosia instance."
    solution: "configure the OpenAI-compatible application programming interface (API) and an access token. Test the functions your application relies on: compatibility does not mean full parity with every OpenAI service."
    example: "“Which documents mention the warranty?”"
    cta: "Get started"
    cta_url: "/en/#quickstart"
    cta_primary: true
  - id: mcp-integration
    short: "Internal tools (MCP)"
    title: "Connecting AI to your internal tools (MCP)"
    need: "use information from another tool."
    solution: "configure a server supporting the Model Context Protocol (MCP), an open protocol linking AI to tools and data sources. Review permissions, test the connection and enable it for the conversation. Available actions and data sent depend on the server and external service you choose."
    example: "“Which tasks are still open on this project?”"
    cta: "See features"
    cta_url: "/en/#features"
    cta_primary: false
  - id: sovereign-deployment
    short: "Sovereign deployments"
    title: "Regulated & sovereign deployments"
    need: "choose where to host and process sensitive information."
    solution: "install the platform on your infrastructure with models and services suited to your constraints. Self-hosting alone does not guarantee compliance: access, security, backups, models and external connections require appropriate assessment and configuration."
    example: "“Summarize our data security policy.”"
    cta: "Get started"
    cta_url: "/en/#quickstart"
    cta_primary: true
```

Corps :

```liquid
<section class="hero page-hero" data-scene="dawn">
  <div class="container">
    <p class="eyebrow eyebrow-rule">Use cases</p>
    <h1>What can you build with Nosia?</h1>
    <p class="subtitle">Find a procedure, prepare a reply or connect a tool: start with the work to be done. These are illustrative scenarios, not customer stories or measured results.</p>
    <div class="page-tools">{% include pause-control.html %}</div>
  </div>
</section>

{% include usecase-list.html %}
{% include page-final.html %}
```

- [ ] **Step 7 : Créer `assets/js/scenes/toc.js`**

```js
// The use-case table of contents marks the section being read with aria-current="location".
export function initToc() {
  const nav = document.querySelector('[data-toc]');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const mark = id => links.forEach(link => {
    if (link.hash.slice(1) === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => mark(entry.target.id));
  }, { rootMargin: '-40% 0px -55% 0px' });
  links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean).forEach(target => observer.observe(target));
}
```

Remplacer `assets/js/scenes/index.js` par :

```js
// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initReveal } from './reveal.js';
import { initSpotlight } from './spotlight.js';
import { initToc } from './toc.js';
import { initDemo } from './demo.js';
import { initStory } from './story.js';
import { initAurora } from './aurora.js';

initMotion();
initReveal();
initSpotlight();
initToc();
initDemo();
initStory();
initAurora();
document.documentElement.dataset.scenes = 'ready';
```

- [ ] **Step 8 : Styles des pages**

Dans `assets/css/marketing.css`, supprimer :

```css
.hero:not(.home-hero) { background: var(--site-soft); margin: 2rem var(--site-gutter) 0; border-radius: var(--site-radius-panel); padding: clamp(2rem, 5vw, 4rem) 0; }
.hero h1 { max-width: 25ch; font-size: clamp(2.125rem, 4.5vw, 4rem); }
.hero .subtitle { max-width: 70ch; font-size: 1.0625rem; line-height: 1.7; }
```

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Pages: a compact dawn band, then daylight for reading ---------- */
.page-hero.hero { margin: 0; padding: clamp(3rem, 8vw, 6.5rem) 0 clamp(2.5rem, 6vw, 4.5rem); border-radius: 0; background-color: var(--bg-app); text-align: left; }
.page-hero.hero .container { display: block; }
.page-hero.hero .eyebrow { margin-bottom: 1.25rem; }
.page-hero.hero h1 { max-width: 20ch; margin-bottom: 1.25rem; font-size: var(--type-page-title); }
.page-hero.hero .subtitle { max-width: 62ch; margin: 0; color: var(--text-body); font-size: 1.1875rem; line-height: 1.6; }
.page-tools { margin-top: 1.5rem; }

/* ---------- Use cases ---------- */
.usecase-layout { display: grid; gap: 2rem; padding-block: 1rem var(--site-section); }
.usecase-toc { display: flex; flex-wrap: wrap; gap: .5rem; }
.usecase-toc a { display: inline-flex; align-items: center; min-height: 44px; padding: .5rem .875rem; border: 1px solid var(--site-line); border-radius: 999px; color: var(--text-body); font-size: .875rem; font-weight: 600; text-decoration: none; }
.usecase-toc a[aria-current="location"] { border-color: var(--site-brand); background-color: var(--site-tint); color: var(--site-brand); }
.usecase-list { display: grid; gap: 1.5rem; }
.usecase-card { padding: clamp(1.5rem, 4vw, 2.75rem); border: 1px solid var(--site-line); border-radius: var(--site-radius-panel); background-color: var(--site-surface); box-shadow: var(--site-shadow-soft); }
.usecase-index { color: var(--site-brand); font-size: .8125rem; font-weight: 800; letter-spacing: .14em; }
.usecase-card h2 { max-width: 26ch; margin-top: .5rem; font-size: clamp(1.625rem, 3vw, 2.25rem); }
.usecase-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1.5rem 2.5rem; margin-top: 1.5rem; }
.usecase-body p { color: var(--text-body); font-size: 1.0625rem; line-height: 1.65; }
.usecase-body strong { display: block; margin-bottom: .375rem; color: var(--text-strong); font-size: .75rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.usecase-example { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin-top: 1.5rem; }
.usecase-bubble { padding: .75rem 1rem; border: 1px solid #3d5541; border-radius: 1.15rem 1.15rem .35rem 1.15rem; background-color: #2c3a2e; color: var(--app-ink); font-size: .9375rem; }
.usecase-card .btn { margin-top: 1.75rem; }
@media (min-width: 1000px) {
  .usecase-layout { grid-template-columns: 15rem minmax(0, 1fr); align-items: start; gap: 3rem; }
  .usecase-toc { position: sticky; top: 7.5rem; flex-direction: column; flex-wrap: nowrap; }
  .usecase-toc a { border-width: 0 0 0 2px; border-radius: 0; padding-left: 1rem; }
}
@media (max-width: 800px) { .usecase-body { grid-template-columns: minmax(0, 1fr); } }
```

- [ ] **Step 9 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 135`, `fail 0`. Restent verts :
- `privacy and cost copy is conditional` ;
- `navigation exposes the active page` (`aria-current="page"` de l’en-tête) ;
- `home cards … language sibling links` ;
- les tests de contraste sur `/en/use-cases/` (bulle 10,5:1).

- [ ] **Step 10 : Commit**

```bash
git add _includes/page-final.html _includes/usecase-list.html cas-usage.md en/use-cases.md assets test/aurora.test.mjs
git commit -m "feat(site): give pages a dawn band and rebuild use cases with a live table of contents"
```

---

### Task 14 : Engagement — ouverture de nuit, lecture de jour

**Files :**
- Modify: `engagement.md`, `en/commitment.md`, `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="engagement /" test/aurora.test.mjs`
Attendu : FAIL, le fond du titre est transparent.

- [ ] **Step 3 : Balisage FR**

Dans `engagement.md`, remplacer :

```html
<article class="container engagement" aria-labelledby="engagement-title">
  <h1 id="engagement-title">
```

par :

```html
<article class="container engagement" data-scene="day" aria-labelledby="engagement-title">
  <div class="page-tools">{% include pause-control.html %}</div>
  <h1 id="engagement-title">
```

Remplacer :

```html
quels modèles nous utilisons et comment nos outils évoluent. Le droit de comprendre un système, de l’adapter et de pouvoir en changer.</p>
```

par :

```html
quels modèles nous utilisons et comment nos outils évoluent. <span class="engagement-manifesto">Le droit de comprendre un système, de l’adapter et de pouvoir en changer.</span></p>
```

Après `</article>`, ajouter :

```liquid

{% include page-final.html %}
```

- [ ] **Step 4 : Balisage EN**

Mêmes modifications dans `en/commitment.md`. La phrase à entourer :

```html
which models we use, and how our tools evolve. <span class="engagement-manifesto">The right to understand a system, adapt it, and be able to switch to another.</span></p>
```

- [ ] **Step 5 : Styles**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Engagement: opens at night under the film, reads in daylight ----------
   border-image paints full-bleed bands without adding scrollable overflow. */
.container.engagement { padding-top: 0; }
.engagement > :is(.page-tools, h1) { background-color: var(--night); border-image: conic-gradient(var(--night) 0 0) fill 0 / / 0 100vmax; }
.engagement > .page-tools { margin: 0; padding-top: clamp(2.5rem, 6vw, 5rem); }
.engagement > .page-tools .motion-toggle { color: var(--night-muted); }
.engagement > .page-tools .motion-toggle-icon { border-color: var(--night-muted); color: var(--night-ink); }
.engagement > h1 { margin: 0; padding-block: 1.5rem 2.5rem; color: var(--night-ink); font-size: clamp(2.25rem, 5.5vw, 4.25rem); }
.engagement > .engagement-film { margin: 0 0 1.5rem; padding-bottom: 6rem; background-color: var(--night); border-image: linear-gradient(var(--night) calc(100% - 4.5rem), var(--bg-app)) fill 0 / / 0 100vmax; }
.engagement-film video { border-color: var(--night-line); box-shadow: 0 0 5rem rgb(74 222 128 / 18%), 0 2.5rem 5rem rgb(0 0 0 / 60%); }
.engagement-film figcaption { color: var(--night-muted); }
.engagement-film figcaption a { color: var(--glint); }
.engagement p { font-size: 1.1875rem; line-height: 1.7; }
.engagement-manifesto { display: block; margin-top: 1.5rem; color: var(--text-strong); font-size: clamp(1.75rem, 4vw, 2.75rem); font-weight: 600; letter-spacing: -.03em; line-height: 1.15; }
```

- [ ] **Step 6 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 137`, `fail 0`. Restent verts sans changement :
- `engagement preserves the complete French advocacy` (même liste de paragraphes) ;
- `film … previous: 'engagement-title', next: 'P'` ;
- `reading layout` (corps de 19 px, contraste du premier paragraphe sur le fond de page) ;
- `conclusion stays clear of the back-to-top control`.

- [ ] **Step 7 : Contrôle visuel**

Servir `/engagement/` et `/en/commitment/`, en clair et sombre, à 1280 et 375 px. Attendu : bandeau de nuit pleine largeur derrière le contrôle, le titre et le film, puis fondu vers le papier sous le film, sans barre de défilement horizontale.

- [ ] **Step 8 : Commit**

```bash
git add engagement.md en/commitment.md assets/css/scenes.css test/aurora.test.mjs
git commit -m "feat(site): open the commitment at night and read it in daylight"
```

---

### Task 15 : Page FAQ — titre épinglé, réponses animées

**Files :**
- Modify: `faq.md`, `en/faq.md`, `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="FAQ /" test/aurora.test.mjs`
Attendu : FAIL, `.faq-aside` est absent.

- [ ] **Step 3 : Corps de `faq.md`**

Remplacer tout le corps après le front matter par :

```liquid
<section class="hero page-hero faq-page" data-scene="dawn">
  <div class="container faq-page-layout">
    <div class="faq-aside">
      <p class="eyebrow eyebrow-rule">FAQ</p>
      <h1>Questions fréquentes</h1>
      <p class="subtitle">Tout ce qu'il faut savoir sur Nosia — la plateforme IA open source et auto-hébergée.</p>
      <a class="text-link" href="https://dilolabs.fr/contact">{{ site.data.product[page.lang].contact }} {% include icon.html name="arrow" %}</a>
      <div class="page-tools">{% include pause-control.html %}</div>
    </div>
    <div id="faq" class="faq-list">
      {% for item in page.faq %}
      <details class="faq-item">
        <summary><h2>{{ item.q }}</h2></summary>
        <p>{{ item.a }}</p>
      </details>
      {% endfor %}
    </div>
  </div>
</section>

{% include page-final.html %}
```

- [ ] **Step 4 : Corps de `en/faq.md`**

Même corps avec :

```liquid
      <h1>Frequently Asked Questions</h1>
      <p class="subtitle">Everything you need to know about Nosia — the open-source, self-hosted AI platform.</p>
```

- [ ] **Step 5 : Styles**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- FAQ page ---------- */
.faq-page .faq-list { margin-top: 2.5rem; }
.faq-aside .text-link { margin-top: 1.5rem; }
.faq-item[open] { border-color: var(--green-300); box-shadow: 0 1.125rem 1.875rem -1.125rem rgb(22 101 52 / 35%); }
@media (min-width: 1000px) {
  .faq-page-layout { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: start; gap: 4rem; }
  .faq-aside { position: sticky; top: 7.5rem; }
  .faq-page .faq-list { margin-top: 0; }
}

/* Disclosures open smoothly where the browser can animate to auto; instantly elsewhere and in reduced motion. */
@supports (interpolate-size: allow-keywords) {
  :root { interpolate-size: allow-keywords; }
  :is(.faq-item, .technical-details, .other-installations)::details-content { block-size: 0; overflow-y: clip; transition: block-size var(--motion-component) var(--ease-out), content-visibility var(--motion-component) allow-discrete; }
  :is(.faq-item, .technical-details, .other-installations)[open]::details-content { block-size: auto; }
}
```

- [ ] **Step 6 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 139`, `fail 0`. Restent verts : `dedicated FAQ … describes the native Mac path` (lecture de `#faq`) et les tests de commandes et de disclosures de l’installation.

- [ ] **Step 7 : Commit**

```bash
git add faq.md en/faq.md assets/css/scenes.css test/aurora.test.mjs
git commit -m "feat(site): pin the FAQ title beside animated answers"
```

---

### Task 16 : Comparaisons — un duel factuel

**Files :**
- Modify: `nosia-vs-openai.md`, `en/nosia-vs-openai.md`, `nosia-vs-ollama.md`, `en/nosia-vs-ollama.md`, `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="comparison /" test/aurora.test.mjs`
Attendu : FAIL, `.duel-vs` est absent.

- [ ] **Step 3 : Balisage des quatre pages**

Dans chacun des quatre fichiers :

1. Remplacer `<section class="hero">` par `<section class="hero page-hero" data-scene="dawn">`.
2. Remplacer le H1 :
   - pages OpenAI : `<h1>Nosia vs OpenAI / ChatGPT</h1>` → `<h1 class="duel"><span class="duel-a">Nosia</span> <span class="duel-vs">vs</span> <span class="duel-b">OpenAI / ChatGPT</span></h1>`
   - pages Ollama : `<h1>Nosia vs Ollama</h1>` → `<h1 class="duel"><span class="duel-a">Nosia</span> <span class="duel-vs">vs</span> <span class="duel-b">Ollama</span></h1>`
3. Juste après la ligne `<p class="subtitle">…</p>` du premier écran, ajouter :
   ```liquid
       <div class="page-tools">{% include pause-control.html %}</div>
   ```
4. Ajouter `data-scene="day"` aux sections `#tldr`, `#comparison`, `#details`, `#related` et `#faq`. Exemple : `<section id="tldr" class="description" data-scene="day">`.
5. À la fin du fichier, ajouter :
   ```liquid

   {% include page-final.html %}
   ```

- [ ] **Step 4 : Styles**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- Comparisons: a factual duel ---------- */
.page-hero .duel { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .35em; max-width: none; }
.duel-vs { color: var(--site-brand); font-weight: 300; }
.duel-b { color: var(--text-muted); font-weight: 600; }
.comparison-table-wrap { border-color: var(--site-line); box-shadow: var(--site-shadow-soft); }
.comparison-table thead th:nth-child(2) { box-shadow: inset 0 4px 0 var(--green-500); }
.comparison-table :is(thead th:first-child, tbody th[scope="row"]) { position: sticky; left: 0; z-index: 1; background-color: var(--site-surface); }
.comparison-table thead th:first-child { background-color: var(--surface-sunken); }
```

- [ ] **Step 5 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 143`, `fail 0`. Restent verts : `comparison tables can be reached and scrolled with a keyboard` (la région défile toujours à 320 px) et `Ollama comparisons acknowledge…`.

- [ ] **Step 6 : Commit**

```bash
git add nosia-vs-openai.md en/nosia-vs-openai.md nosia-vs-ollama.md en/nosia-vs-ollama.md assets/css/scenes.css test/aurora.test.mjs
git commit -m "feat(site): stage comparisons as a factual duel"
```

---

### Task 17 : 404 bilingue

**Files :**
- Modify: `404.html`, `assets/css/scenes.css`
- Test: `test/aurora.test.mjs`

- [ ] **Step 1 : Écrire le test qui échoue**

Ajouter à `test/aurora.test.mjs` :

```js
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
```

- [ ] **Step 2 : Vérifier l’échec**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test --test-name-pattern="404" test/aurora.test.mjs`
Attendu : FAIL, `lang` vaut `en`.

- [ ] **Step 3 : Réécrire `404.html`**

```liquid
---
layout: default
lang: fr
permalink: /404.html
title: Page introuvable
seo_description: "Page introuvable — retrouvez votre chemin vers Nosia. Page not found — find your way back to Nosia."
---
<section class="hero page-hero error-hero" data-scene="aurora">
  <div class="container error-layout">
    <div class="error-copy">
      <p class="eyebrow eyebrow-rule">Erreur 404</p>
      <h1>Cette page s’est envolée.</h1>
      <p class="error-en" lang="en">This page has drifted away.</p>
      <p class="subtitle">Le produit, le guide d’installation et la documentation sont toujours là.</p>
      <p class="subtitle" lang="en">The product, installation guide and documentation are still here.</p>
      <div class="error-actions">
        <a href="{{ '/' | relative_url }}" class="btn btn-primary">Retour à l’accueil {% include icon.html name="arrow" %}</a>
        <a href="{{ '/en/' | relative_url }}" class="text-link" lang="en">Back to Nosia in English {% include icon.html name="arrow" %}</a>
      </div>
      <div class="page-tools">{% include pause-control.html %}</div>
    </div>
    <div class="error-scene" aria-hidden="true">
      <div class="error-doc error-doc-1">Compte rendu — 12 nov.<i></i><i></i></div>
      <div class="error-doc error-doc-2">procedure-retours.pdf<i></i><i></i></div>
      <div class="error-doc error-doc-missing error-doc-3">/cette-page<i></i></div>
      <div class="error-doc error-doc-4">guide-accueil.md<i></i></div>
    </div>
  </div>
</section>
```

- [ ] **Step 4 : Styles**

Ajouter à la fin de `assets/css/scenes.css` :

```css
/* ---------- 404: the missing page drifted away ---------- */
.error-hero.page-hero { display: grid; align-items: center; min-height: calc(100vh - var(--header-height)); }
.error-layout { display: grid; align-items: center; gap: 3rem; }
.error-hero h1 { max-width: 12ch; font-size: var(--type-display-xl); line-height: .96; }
.error-en { margin-top: .75rem; color: var(--text-muted); font-size: var(--type-accent); font-weight: 600; letter-spacing: -.02em; }
.error-copy .subtitle + .subtitle { margin-top: .5rem; }
.error-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.5rem; margin-top: 2rem; }
.error-scene { position: relative; min-height: 22rem; }
.error-doc { position: absolute; width: 12rem; padding: 1rem; border: 1px solid var(--site-line); border-radius: 1rem; background-color: var(--doc-paper); color: var(--text-strong); font-size: .8125rem; font-weight: 700; box-shadow: 0 1.375rem 2.75rem -.875rem rgb(32 38 39 / 25%); }
.error-doc i { display: block; height: .375rem; margin-top: .5rem; border-radius: .2rem; background: var(--site-soft); }
.error-doc-missing { border: 2px dashed var(--green-300); background-color: transparent; color: var(--site-brand); box-shadow: none; }
.error-doc-1 { top: 8%; left: 5%; rotate: -8deg; }
.error-doc-2 { top: 38%; right: 4%; rotate: 7deg; }
.error-doc-3 { bottom: 6%; left: 18%; rotate: 3deg; }
.error-doc-4 { top: 0; right: 12%; rotate: 14deg; }
html[data-motion="full"] :is(.error-doc-1, .error-doc-2) { animation: doc-float 8s ease-in-out infinite; }
html[data-motion="full"] .error-doc-4 { animation: doc-away 6s ease-in infinite; }
@keyframes doc-away { from { opacity: .7; translate: 0 0; } to { opacity: 0; translate: 11rem -10rem; rotate: 40deg; } }
@media (min-width: 1000px) { .error-layout { grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); } }
@media (max-width: 999px) { .error-scene { min-height: 14rem; } .error-doc { width: 9rem; } }
```

- [ ] **Step 5 : Vérifier**

Run : `bundle exec jekyll build --baseurl "" --quiet && node --test test/aurora.test.mjs && node --test test/*.test.mjs 2>&1 | tail -6`
Attendu : `pass 144`, `fail 0`. Restent verts : `public shell` (un H1, bouton de 14 px, footer unique), `reflow` et `secondary pages` pour `/404.html`.

- [ ] **Step 6 : Commit**

```bash
git add 404.html assets/css/scenes.css test/aurora.test.mjs
git commit -m "feat(site): make the 404 bilingual and let the missing page drift away"
```

---

### Task 18 : Documentation, recette complète et revue visuelle

**Files :**
- Modify: `docs/design-system/nosia.md`, `docs/redesign-verification.md`

- [ ] **Step 1 : Mettre à jour le design system**

Ajouter en tête de `docs/design-system/nosia.md`, juste sous le premier paragraphe :

```markdown
> **Mise à jour « Aurore », 12 décembre 2026.** La spécification `docs/superpowers/specs/2026-12-11-site-spectaculaire-design.md` lève trois règles de novembre :
>
> - « pas d’animation d’entrée, de parallaxe ni de fond animé » ;
> - « pas d’ombre interne ni de glow » (le halo est autorisé dans la nuit et sur le CTA nocturne) ;
> - « captures uniquement » (une démo recréée, étiquetée « Scénario illustratif », est autorisée).
>
> Elle ajoute les tokens `--aurora-*`, `--night-*`, `--app-*`, `--type-*` et `--ease-*` (`assets/css/marketing.css`), la lumière statique et les scènes (`assets/css/scenes.css`), ainsi que les modules `assets/js/scenes/`. Le papier sombre passe à `#0c110d`. Tout le reste de ce document reste valable.
```

- [ ] **Step 2 : Suite complète, liens et sous-chemin**

```bash
bin/verify
bundle exec jekyll build --baseurl "" --quiet && node --test test/*.test.mjs 2>&1 | tail -8
bundle exec jekyll build --baseurl /preview --destination /tmp/opencode/nosia-baseurl --quiet && grep -rhoE '(href|src|poster|srcset)="/[^"]*"' /tmp/opencode/nosia-baseurl --include=*.html | grep -v '"/preview' | sort -u
```

Attendu :
- `bin/verify` affiche `==> OK` ;
- la suite donne `pass 144`, `fail 0` ;
- la dernière commande ne sort rien : chaque URL racine du build sous-chemin commence par `/preview`.

Contrôler aussi l’URL CSS de `.app-logo` : `curl -s http://127.0.0.1:4000/preview/assets/images/nosia-logo.png -o /dev/null -w '%{http_code}'` après `bundle exec jekyll serve --baseurl /preview --port 4000 --no-watch`. Attendu : `200`.

- [ ] **Step 3 : Captures de recette**

```bash
mkdir -p /tmp/opencode/aurore-shots
bundle exec jekyll build --baseurl "" --quiet && NOSIA_SCREENSHOTS=/tmp/opencode/aurore-shots node --test test/site-ui.test.mjs test/home-macos.test.mjs test/engagement-films.test.mjs
```

Ouvrir les captures et vérifier, page par page :

- [ ] Accueil FR/EN, clair et sombre, de 375 à 1440 px : pas de débordement ; titre et CTA dans le premier écran ; fenêtre recréée lisible ; documents qui ne masquent pas le texte.
- [ ] Chapitre nuit : bords en fondu, texte clair, capture réelle en fin de chapitre.
- [ ] Engagement : bande de nuit pleine largeur, fondu sous le film, lecture de jour.
- [ ] Toile active (serveur local, navigateur réel) : sous le texte du premier écran, la lumière ne dépasse jamais le vert d’« aurora-leaf » ; en sombre, aucun voile vif derrière le texte secondaire. Sinon, réduire `GLOW.dawn` ou le multiplicateur `mask*.9` dans `aurora.js` et refaire la vérification.

- [ ] **Step 4 : Consigner la recette**

Ajouter à la fin de `docs/redesign-verification.md` une section `## Aurore — recette du <date>` contenant :

- les sorties réelles de `bin/verify` (nombre de fichiers et de liens) ;
- le décompte réel de la suite (`pass`, `fail`) ;
- le résultat du contrôle de sous-chemin ;
- la liste des captures examinées et des écarts corrigés ;
- les tailles réelles : `wc -c assets/js/scenes/*.js assets/css/*.css`.

Ne pas recopier les attendus de ce plan : seulement les résultats observés.

- [ ] **Step 5 : Commit**

```bash
git add docs/design-system/nosia.md docs/redesign-verification.md
git commit -m "docs: record the Aurore design system update and its verification"
```

- [ ] **Step 6 : Intégration**

Invoquer `superpowers-ruby:finishing-a-development-branch` pour choisir entre fusion locale et PR. Aucun push ni déploiement sans accord explicite.
