# Nosia — le site vitrine « Aurore »

Spécification issue du brainstorming des 11 et 12 décembre 2026. Les maquettes du compagnon visuel sont conservées localement dans `.superpowers/brainstorm/306104-1797028712/` (dossier ignoré par Git) : `directions.html`, `parcours-accueil.html`, `design-system.html`, `gabarits-pages.html`.

## Contexte

Le redesign du 7 novembre 2026 (`docs/design-system/nosia.md`, commit `5a061a9`) a posé un « modernisme chaleureux » apparenté à Dilolabs : Raleway locale, papier ivoire, vert Nosia, captures réelles et sobriété volontaire, sans animation d’entrée, parallaxe ni fond animé. La demande : un design UI/UX « époustouflant » pour le site vitrine.

## Objectif et critères de réussite

Faire de nosia.ai un site mémorable dès le premier écran, sans perdre ce qui fonde la confiance :

- **Impact** : une mise en scène vivante du produit (lumière WebGL, démo recréée, récit au défilement) qui montre en quelques secondes ce que fait Nosia : une question, vos documents, une réponse sourcée.
- **Honnêteté** : faits vérifiés, précautions et étiquetage « Scénario illustratif » conservés. Aucune capacité inventée.
- **Accessibilité** : contrôle de pause, mouvement réduit respecté, contenu complet sans JS ni WebGL, contrastes AA mesurés.
- **Performance** : le H1 texte reste l’élément LCP, CLS nul, budgets JS et CSS vérifiés par des tests.
- **Continuité** : mêmes URL, ancres, langues, données YAML, pile Jekyll sans bundler, mêmes films et textes du plaidoyer.

## Hors périmètre

- L’application Nosia elle-même (dépôt `../nosia`), son installation et ses scripts.
- Nouvelles captures ou vidéos réelles, nouveaux témoignages, tarifs ou chiffres non sourcés.
- Changement d’hébergement, de déploiement, d’analytics (Plausible conservé) ou ajout de ressources externes (CDN, polices distantes).
- Les textes de la page engagement et les films, qui restent inchangés.

## Decisions

1. **Périmètre : tout le site vitrine.** Accueil, cas d’usage, FAQ, engagement, comparaisons et 404, en FR et EN. L’application Nosia n’est pas concernée.
2. **Évolution spectaculaire, pas rupture.** Raleway, vert Nosia et ivoire sont conservés. On s’autorise la grande typographie, les fonds sombres profonds, la mise en scène du produit et le mouvement.
3. **Effets immersifs autorisés.** WebGL et canvas, particules ou 3D sont acceptés malgré leur poids et leurs risques d’accessibilité. L’ancienne règle « pas d’animation d’entrée, de parallaxe ni de fond animé » est levée.
4. **Démo recréée et signalée.** L’interface Nosia peut être reconstruite en HTML/CSS et animée (question → recherche dans les documents → réponse citée), fidèle au produit et étiquetée « Scénario illustratif ». Les captures réelles restent disponibles.
5. **Parcours retravaillé.** Le récit et l’ordre des sections peuvent changer, avec des textes FR/EN resserrés. Restent intacts : faits vérifiés, URL, ancres publiques et précautions (IA faillible, confidentialité conditionnelle).
6. **WebGL natif léger.** Shaders écrits à la main, sans bibliothèque ni outil de build, 60 Ko de JS en plus au maximum, chargé après le contenu. Repli statique si WebGL est absent, si JS est coupé ou si l’utilisateur demande moins de mouvement.
7. **Direction B « Aurore », avec le chapitre « Keynote » de C pour le produit.** Le site prend l’ivoire vivant de B : shader de lumière végétale avec grain papier, fenêtre Nosia en perspective, documents en apesanteur et titre éditorial. La section produit reprend le récit sombre au défilement de C. Retenu sur recommandation (« Ta recommandation »), après comparaison de trois scènes animées (A Constellation, B Aurore, C Keynote).
8. **Parcours de l’accueil « une journée de lumière » validé tel que présenté** (« me convient »). Raison : il garde toutes les sections et ancres actuelles et donne un rôle clair à chaque ambiance.
9. **Design system « Aurore » validé tel que présenté** (« oui ») : typographie, trois ambiances de couleurs, tokens de mouvement et composants. Raison : il prolonge le système du 7 novembre au lieu de le remplacer.
10. **Architecture technique validée telle que présentée** (« oui ») : modules JS natifs sans bundler, toile WebGL unique, replis, budgets, accessibilité et tests. Raison : elle respecte la pile existante et la décision 6.
11. **Gabarits des autres pages validés tels que présentés** (« oui ») : cas d’usage, engagement, FAQ, comparaisons et 404. Raison : un shell commun, et l’engagement comme seule page ouverte de nuit.
12. **404 bilingue** (« oui »). Raison : GitHub Pages ne sert qu’un seul `404.html`, aujourd’hui uniquement en anglais, alors que le site est d’abord français.

## Parcours de l’accueil

Une seule toile WebGL fixe derrière la page ; sa lumière suit la lecture, comme une journée.

| # | Section | Lumière | Contenu et mouvement | Ancres conservées |
|---|---|---|---|---|
| 01 | Ouverture | Aube | Promesse, téléchargement Mac et prérequis, lien Linux/Windows, signature Dilolabs. Fenêtre Nosia recréée en perspective, trois documents flottants. Titre révélé ligne à ligne, soulignement tracé. La démo se joue une fois puis se fige (bouton « Rejouer »). Contrôle « Mettre en pause les animations ». | — |
| 02 | Usages | Jour | Trois cartes projecteur avec question illustrative, mention « exemples illustratifs », rappel « une IA peut se tromper », lien cas d’usage. Au survol ou au focus, projecteur doux sous la carte. | `#features`, `#use-cases-teaser` |
| 03 | Le produit, en pratique | Nuit | L’ivoire se retire, faisceau vert. Fenêtre épinglée pendant quatre chapitres : « Posez votre question », « Nosia cherche dans vos documents », « Et vous montre ses sources », « Sur votre Mac. Ou sur vos serveurs ». Chaque chapitre correspond à un état réel du produit. Lien « Voir une capture réelle » vers `nosia-macos.png`. | `#product` |
| 04 | Fonctionnement | Petit matin | Documents, modèles, outils et déploiement en schéma SVG dont les fils se tracent à l’entrée. Détail technique (RAG, MCP, API compatible OpenAI) en disclosure, avec lien d’architecture. | `#fonctionnement` |
| 05 | Installation | Jour | Grande carte Mac : téléchargement, prérequis (`_data/downloads.yml`), cinq étapes en frise, vidéo à la demande, mise à jour et notes de version. Linux/Windows en disclosure avec avertissement et commandes copiables. Encart serveur d’équipe. | `#quickstart`, `#other-installations` |
| 06 | Manifeste | Jour | Citation de l’engagement en style Manifeste, mots révélés au défilement ; trois engagements avec précautions sur le lieu de traitement ; lien « Notre engagement ». | `#description` |
| 07 | Dilolabs, communauté, ressources | Jour | Carte Dilolabs (Normandie, trois co-gérants, accompagnement), communauté GitHub (4 liens), documentation (5 liens), comparaisons, démonstration YouTube. | `#community`, `#documentation` |
| 08 | FAQ | Jour | Les huit questions actuelles en disclosures natives, identiques au JSON-LD FAQPage. | `#faq` |
| 09 | Premier pas | Aurore | Lumière à pleine intensité ; « Installer Nosia » et « Parlons de votre besoin » (dilolabs.fr/contact). Footer commun. | `#next-step` |

### Démo du premier écran

- **Fidèle à l’application** (`../nosia/app/views/messages/`, `config/locales/*.nosia_chat.yml`). On y retrouve :
  - l’accueil « Heureux de vous retrouver. » et le champ « Posez votre question… » ;
  - la bulle utilisateur, puis les phases réelles :
    - FR : « Recherche — Recherche dans vos documents… », « Récupération — Récupération du contexte pertinent… », « Génération — Rédaction de la réponse… » ;
    - EN : « Searching — Looking through your documents... », « Retrieving — Retrieving relevant context... », « Generating — Crafting the response... » ;
  - le rôle « Assistant », puis la disclosure « 2 sources » avec une liste numérotée (titre et type : « Note » ou nom du fichier).
- **Scénario FR de référence** :
  - question « Qu’avons-nous décidé lors de la dernière réunion ? » (exemple illustratif déjà publié sur le site) ;
  - sources « Compte rendu — 12 novembre » (Note) et « Procédure de retour » (`procedure-retours.pdf`) ;
  - réponse courte qui s’appuie sur ces deux sources.
  - La version EN est traduite dans `_data`.
- **Toujours étiquetée** « Scénario illustratif » / « Illustrative scenario ».
- **Déroulé** : frappe de la question, envoi, documents flottants aspirés vers la fenêtre, phases, réponse diffusée mot à mot, sources. Elle démarre la première fois que le premier écran est visible, puis se fige sur l’état final ; « Rejouer » la relance.

## Design system « Aurore »

Il prolonge `docs/design-system/nosia.md` : Raleway locale, ivoire, vert Nosia, rayons 14/24/28–36 px, focus de 3 px. Ce document de référence est mis à jour pendant l’implémentation, et les décisions du 7 novembre levées par cette spécification y sont signalées.

### Typographie (Raleway variable, locale)

| Rôle | Taille | Graisse | Approche / interligne |
|---|---|---|---|
| Display XL (H1) | `clamp(3rem, 7vw, 5.75rem)` | 750 | −0.045em / 0.96 |
| Manifeste | `clamp(2.5rem, 6vw, 5rem)` | 600 | −0.035em / 1.05 |
| Display L (H2) | `clamp(2.25rem, 4.5vw, 3.75rem)` | 700 | −0.035em / 1.0 |
| Accent | `clamp(1.75rem, 3vw, 2.75rem)` | 600, `--site-brand` | −0.03em |
| H3 | 1.375rem | 650 | −0.015em |
| Corps L / Corps | 19 px / 17 px | 400 | 1.6 |
| Surtitre | 13 px, capitales | 700 | +0.14em, filet 28 px |
| Commandes | monospace système | — | — |

### Couleurs

Les tokens `--site-*` existants restent.

- **Aurore** (shader uniquement) : `--aurora-mint #dcefd8`, `--aurora-leaf #9ee6ae`, trait `#4ade80`, document `#fffefb`.
- **Nuit** (chapitre produit, page engagement) : `--night #040605`, `--night-surface #0d130f`, `--night-ink #f1f3ed`, `--night-muted #aeb7ab`, `--beam #4ade80`, `--night-brand #86efac`, `--glint #bbf7d0`. Le halo n’est autorisé que dans la nuit et sur le CTA nocturne.
- **Thème sombre « aurore nocturne »** : `--site-paper` passe de `#171c19` à `#0c110d` ; `--site-surface #151c17`, encre `#f1f3ed`, brand `#86efac`, voiles `#14532d` / `#166534`, trait `#22c55e`, texte secondaire `#bdc5bb`.

**Contrastes mesurés** : encre `#202627` sur aurora-leaf 10,5:1 ; brand `#166534` sur aurora-leaf 4,9:1 ; night-muted sur night 9,8:1 ; `#bdc5bb` sur `#0c110d` 10,8:1.

**Point de vigilance** : `#bdc5bb` sur le voile `#166534` ne donne que 4,0:1. La lumière du shader est donc plafonnée sous le texte : au plus aurora-leaf en clair, au plus 50 % du voile en sombre.

### Mouvement

- **Courbes** : `--ease-out: cubic-bezier(.2,.8,.2,1)` pour les arrivées, `--ease-in-out: cubic-bezier(.6,0,.2,1)` pour les transformations.
- **Durées** : 160 ms (micro), 400 ms (composant), 900 ms (révélation, décalage de 100 ms), 1 400 ms (scène).
- **Règles de chorégraphie** :
  - chaque élément n’apparaît qu’une fois ;
  - au plus trois groupes en mouvement simultané ;
  - pas de parallaxe sur le texte, pas de détournement de la molette ;
  - seuls transform, opacity et les uniforms du shader sont animés.
- **Pause** : elle arrête le shader, la démo et les documents flottants ; le choix est mémorisé pour la session. `prefers-reduced-motion` affiche directement les états finaux, sans toile.

### Composants nouveaux ou revus

| Composant | Description |
|---|---|
| Carte projecteur | Lumière radiale qui suit le pointeur et le focus (variables CSS `--x`/`--y`), légère élévation. |
| Frise d’installation | Cinq étapes numérotées qui se remplissent à la lecture. Liste ordonnée sémantique. |
| Boutons jour et nuit | Jour : `--site-brand`, texte blanc, ombre portée verte. Nuit : `#86efac`, texte `#052e16`, halo. |
| Badge « Scénario illustratif » | Pastille visible sur toute interface recréée, en FR et en EN. |
| Contrôle de pause | Bouton rond de 38 px avec libellé visible « Mettre en pause les animations » / « Pause animations », `aria-pressed`, mémorisé en `sessionStorage`. |
| Disclosure revue | Carte arrondie, ouverture animée (instantanée en mouvement réduit), état ouvert teinté. |
| Fenêtre Nosia recréée | Chrome macOS, barre latérale, états accueil, conversation, phase, réponse et sources. |

## Gabarits des autres pages

Toutes les pages partagent le shell (header, footer, toile, contrôle de pause) et s’ouvrent par un bandeau d’aube compact, puis passent au jour pour la lecture. URL, ancres, H1, textes, FAQ et JSON-LD restent inchangés, sauf mention contraire.

| Page | Ambiance | Gabarit |
|---|---|---|
| Cas d’usage FR/EN | Aube → Jour | Sommaire épinglé à gauche qui suit la lecture. Les cinq scénarios en grandes cartes projecteur : « Le besoin », « Avec Nosia », mini-fenêtre Nosia statique avec question illustrative et badge, précaution, CTA. Ancres FR `#base-connaissances`, `#assistant-support`, `#outils-dev`, `#integration-mcp`, `#deploiement-souverain` ; EN `#knowledge-base`, `#support-assistant`, `#developer-tooling`, `#mcp-integration`, `#sovereign-deployment`. |
| Engagement FR/EN | Nuit → Aube | Ouverture de nuit avec le film sous le faisceau (contrôles, `preload="none"`, lien de secours). Le fond passe de la nuit à l’aube au fil de la lecture. Colonne de 680 px en 19 px. La phrase « Le droit de comprendre un système… » prend le style Manifeste. Texte et films inchangés. Clôture en aurore avec le CTA. |
| FAQ FR/EN | Aube → Jour | Titre « Questions fréquentes » / « Frequently Asked Questions » et lien de contact épinglés à gauche ; les 12 disclosures natives en cartes à droite. |
| Comparaisons OpenAI et Ollama FR/EN | Aube → Jour | Titre en duel typographique (« Nosia × OpenAI / ChatGPT », concurrent en gris, ton factuel). Tableau existant restylé : colonne Nosia teintée avec filet vert, première colonne fixe sur mobile, région focalisable conservée. Sources datées et FAQ conservées. |
| 404 | Aurore | Bilingue : H1 « Cette page s’est envolée. », puis « This page has drifted away. » avec `lang="en"`. Documents flottants, dont l’un s’envole ; la page manquante est un contour en pointillés. Liens vers les accueils FR et EN. |

## Architecture technique

La pile reste Jekyll/Liquid, YAML FR/EN, CSS natif et JS progressif sans bundler ni dépendance.

### CSS

- `assets/css/marketing.css` est réécrit en couche publique « Aurore » : tokens, shell et composants. Les règles des composants abandonnés (capture annotée, ancien premier écran) sont supprimées. `style.css` et `developer.css` restent chargés pour les tokens historiques.
- Nouveau `assets/css/scenes.css` : premier écran, chapitre nuit, manifeste, gabarits de pages et dégradés de repli par ambiance, via `[data-scene="dawn|day|night|morning|aurora"]` sur les sections.

### JavaScript

Modules natifs dans `assets/js/scenes/`, chargés par `<script type="module" src="…/scenes/index.js">` dans `_layouts/default.html`. Ils sont différés par défaut et ignorés par les vieux navigateurs. `site.js` (menu, thème, copie, retour en haut) n’est modifié que si la coordination avec le thème l’exige.

| Module | Rôle |
|---|---|
| `index.js` | Point d’entrée ; initialise les modules utiles à la page. |
| `motion.js` | État central du mouvement : `prefers-reduced-motion`, pause en `sessionStorage` (clé `nosia-motion`), événement de changement auquel les autres modules s’abonnent. |
| `aurora.js` | Toile WebGL unique, fixe, `aria-hidden`. Triangle plein écran, shader en ligne. Uniforms : ambiance interpolée selon les sections `data-scene` visibles, thème clair/sombre, pointeur, position du projecteur. Limitée à 30 fps, coupée sur `visibilitychange`, hors de la page et sur pause. Le rendu s’arrête aussi quand l’ambiance visible est « jour » et que la transition est terminée. Gère `webglcontextlost`. Expose `data-state="running|paused|idle|fallback"` sur la toile. |
| `demo.js` | Démo du premier écran (voir le Parcours). Les textes viennent du DOM. |
| `story.js` | Chapitre nuit : conteneur `position: sticky` ; des IntersectionObserver sur quatre sentinelles posent `data-chapter="1…4"` ; le CSS fait le reste. |
| `reveal.js` | Révélations uniques : lignes du H1, mots du manifeste (selon la progression), fils SVG, frise, sommaire actif des cas d’usage. |

### Liquid et données

- `_includes/home-hero.html` est réécrit ; `home-product.html` et `home-how.html` sont remplacés.
- Nouveaux includes : `scene-app.html` (fenêtre recréée, paramétrée par état), `home-story.html`, `home-manifesto.html`, `pause-control.html`, `aurora-canvas.html`.
- `_data/home.yml` et `_data/product.yml` portent en FR et EN : scénario de la démo, chapitres du récit, textes resserrés. `_data/translations.yml` porte les libellés de pause, « Rejouer » et badge.
- Le HTML rendu par Liquid contient toujours l’état final complet de la démo et les quatre chapitres. Le JS ne fait que réinitialiser puis animer.

### Replis

| Situation | Comportement |
|---|---|
| Sans JS | Démo dans son état final, chapitres empilés, révélations affichées, dégradés CSS par ambiance. Contrôle de pause masqué (rien ne bouge). |
| Sans WebGL ou perte de contexte | Dégradés CSS (`data-state="fallback"`) ; la démo DOM et le récit s’animent quand même. |
| `prefers-reduced-motion`, Save-Data, `navigator.deviceMemory < 4` | Pas de toile ; dégradés CSS. Démo à l’état final, récit empilé, mots du manifeste affichés. |
| Pause | Toile arrêtée sur l’image courante, démo à l’état final, documents immobiles, révélations restantes affichées. |
| Mobile < 768 px | Toile en demi-résolution, récit empilé sans `sticky`, fenêtre sans perspective, deux documents flottants au lieu de trois. |

### Performance

- **JS** : fichiers de `assets/js/scenes/` ≤ 60 Ko bruts au total (cible d’environ 35 Ko).
- **CSS** : total de `style.css`, `developer.css`, `marketing.css` et `scenes.css` ≤ 93 258 octets, soit l’état du 7 novembre (67 658 octets) plus 25 Ko au maximum. Les deux budgets sont vérifiés par un test.
- **LCP** : l’élément LCP reste le H1 texte. La toile démarre après `load` et en `requestIdleCallback`, puis apparaît en fondu de 400 ms au-dessus d’un dégradé quasi identique.
- **CLS** : nul ; toile fixe, démo et film de dimensions définies (`aspect-ratio`).
- **Résolution de la toile** : de 0,5 à 0,75 × DPR. Si les images dépassent 40 ms de manière répétée, la résolution baisse, puis la toile bascule en repli CSS.

### Accessibilité

- La fenêtre animée est `aria-hidden` et ne contient aucun élément focalisable. Sa `figcaption` donne l’alternative textuelle (question, réponse, sources) et le badge.
- Les chapitres du récit sont de vrais titres et paragraphes, dans l’ordre du DOM ; l’état visuel de l’app est décoratif.
- Le contrôle de pause (WCAG 2.2.2) est présent dans le premier écran de chaque page qui anime. Le projecteur suit aussi le focus. Aucun clignotement.
- H1 unique, navigation nommée et active, lien d’évitement, menu progressif, focus de 3 px non rogné, tableaux défilants : conservés.

### Tests

- Les 109 tests existants sont conservés. Seules les assertions liées à l’ancienne composition (capture du premier écran, trois annotations produit, grille « fonctionnement », 404 anglaise) sont modifiées, et chaque modification est listée dans le plan.
- Nouveau `test/aurora.test.mjs`, accueils FR/EN et pages concernées :
  - une seule toile et `data-state` correct ;
  - pause : arrêt et persistance entre les pages ;
  - mouvement réduit : pas de toile, démo finale, récit empilé ;
  - sans JS : `Emulation.setScriptExecutionDisabled` est ajouté au harnais `test/support/browser.mjs` ;
  - sans WebGL : `getContext` neutralisé avant chargement ;
  - démo jouée une fois puis « Rejouer », badge et alternative textuelle en FR et EN ;
  - progression `data-chapter` ;
  - les 11 ancres de chaque accueil et les 5 ancres de chaque page de cas d’usage, en FR et en EN ;
  - budgets JS et CSS ;
  - absence de débordement horizontal à 320, 375, 768, 1024 et 1440 px dans les deux thèmes ;
  - 404 bilingue avec `lang="en"`.
- `bin/verify` (build et HTML-Proofer), build avec `--baseurl`, revue visuelle des captures Chromium (clair, sombre, mouvement réduit, mobile), consignée dans `docs/redesign-verification.md`.

## Ajustements d’implémentation (12 décembre 2026)

En rédigeant le plan, la lecture des 109 tests existants et du CSS a imposé ces précisions. Elles remplacent les passages correspondants ci-dessus.

1. **La nuit est un bandeau CSS au-dessus de la toile**, pas une ambiance du shader. Le bandeau a une vraie couleur de fond, donc les tests de contraste calculent juste, et le repli est identique avec ou sans WebGL. La toile ne rend que les lumières de jour, avec une intensité variable. Le faisceau du chapitre nuit est fait de dégradés CSS.
2. **Toutes les ancres existantes sont conservées** : les 26 `id` de chaque accueil, y compris `#story`, `#commitment-teaser`, `#comparisons-teaser` et `#demo`, et pas seulement 11. L’ordre des sections est déjà celui du parcours.
3. **Typographie** : H1 du premier écran `clamp(2.5rem, 6.4vw, 5.25rem)`, colonne de texte à 1,2fr. Le minimum de 2.5rem fait tenir le premier écran sur un téléphone de 375 px ; le maximum de 84 px garde « Vos documents. » sur une ligne à 1 440 px (92 px le coupait en deux). H1 des autres pages : `clamp(2.25rem, 5.5vw, 4.5rem)`. Display L, réservé aux titres de section de l’accueil : `clamp(2rem, 4.5vw, 3.75rem)`.
4. **La capture réelle reste affichée** à la fin du chapitre produit (« Nosia, en vrai »), et pas seulement en lien.
5. **La frise d’installation est verticale**, dans la colonne de gauche, avec la vidéo à droite. Les tests fixent cette disposition en deux colonnes.
6. **Résolution de la toile** : 0,6 × la taille en px CSS (0,5 sous 768 px, 0,4 si les images sont lentes), et non 0,5 à 0,75 × DPR : un shader fbm en pleine définition Retina coûterait trop.
7. **Le contrôle de pause** est placé dans le premier écran de chaque page (accueil, pages, 404), pas dans l’en-tête : à 320 px, l’en-tête n’a plus de place.
8. **Cas d’usage** : une bulle de question illustrative avec badge au lieu d’une mini-fenêtre complète. Le contenu migre dans le front matter, rendu par un include commun.
9. **Libellés de la démo** repris de l’application actuelle (`../nosia`, commit `1a14db9`) : « Bonjour », « Interrogez Nosia sur vos sources… », « Posez votre question… », « Nosia peut se tromper, vérifiez l’essentiel. », et leurs équivalents anglais.
10. **Récit épinglé à partir de 1 000 px** ; en dessous, les chapitres sont empilés.
11. **Engagement** : pas de surtitre (la liste exacte des paragraphes de l’article est testée). Le contrôle de pause précède le H1, et le fondu nuit → jour se fait sous le film.

## Risques et parades

| Risque | Parade |
|---|---|
| Lumière du shader qui réduit le contraste du texte | Plafond de lumière sous le texte, contrastes mesurés, revue visuelle en clair et sombre. |
| Coût GPU sur machines modestes | 30 fps maximum, résolution réduite, arrêt hors écran et en « jour », bascule automatique en repli CSS. |
| Démo qui diverge du produit au fil des versions | Libellés repris des locales de l’app, scénario centralisé dans `_data`, badge illustratif. Vérifier `scene-app.html` à chaque release Mac notable. |
| Récit `sticky` instable sur certains navigateurs mobiles | Pas de `sticky` sous 768 px : chapitres empilés. |
| Esthétique « keynote » banale | Nuit limitée au chapitre produit et à l’engagement ; identité portée par l’ivoire et l’aurore. |
