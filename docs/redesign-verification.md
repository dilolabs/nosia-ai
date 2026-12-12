# Recette du redesign Nosia

7 novembre 2026. Site vitrine uniquement ; aucune modification du produit, de sa base ou des scripts d’installation. Ce rapport décrit l’état validé avant l’intégration Git locale demandée ensuite. Aucun push ou déploiement de production effectué.

## Prévisualisation

- Français : http://localhost:4000/
- Anglais : http://localhost:4000/en/
- Serveur : `bundle exec jekyll serve --host 0.0.0.0 --port 4000 --skip-initial-build --no-watch` après construction. Le serveur sert `_site` ; relancer `bin/verify` après une modification pour actualiser ce mode sans surveillance.

## Livrables

- [Design system, audit sourcé et tableau Nosia / Dilolabs](design-system/nosia.md).
- [Plan et décisions](superpowers/plans/2026-11-07-nosia-redesign.md).
- Couche publique `assets/css/marketing.css`, contenus FR/EN dans `_data/home.yml` et `_data/product.yml`, includes partagés.
- Captures réelles WebP/PNG, police locale licenciée, carte sociale 1200 × 630 ; logo d’origine intact.
- Accueils, cas d’usage, FAQ, comparaisons, engagement et 404 avec un même shell. Les textes du plaidoyer et les MP4 sont inchangés.

## Vérifications exécutées

| Contrôle | Résultat |
| --- | --- |
| État initial | Dépôt propre ; **96/96 tests** avant intervention. |
| Tests ajoutés avant implémentation | Cinq tests de redesign échouaient sur la capture absente, la famille de police, les tableaux et les promesses absolues ; corrigés. Régression Ollama également observée avant correction. |
| `bin/verify` | Construction Jekyll et HTML-Proofer réussis : **14 fichiers**, **37 liens internes**, ancres dans **13 fichiers**. Un avertissement Ruby `IO::Buffer` expérimental émis par html-proofer, pas une erreur du site. Les liens externes ne sont pas couverts par cette commande. |
| `node --test test/*.test.mjs` | **109 tests réussis, 0 échec, 0 ignoré** lors de la recette finale. |
| Responsive | Accueils FR/EN, clair/sombre : 320, 375, 768, 1024, 1280, 1440 px selon les suites ; paysage 812 × 375. Toutes les pages de contenu et 404 vérifiées à 320 et 720 px, sans débordement horizontal de page. |
| Zoom | Reflow vérifié au viewport **720 CSS px**, équivalent d’un écran 1440 px zoomé à **200 %**. Ce n’est pas un essai manuel du zoom dans tous les navigateurs. |
| Typographie et surfaces | Raleway réellement chargée ; rayons mesurés : panneau 28 px mobile / 36 px desktop, carte 24 px, boutons 14 px. Largeur de l’engagement corrigée à 900 px maximum. |
| Contraste | Calcul dans Chromium des couleurs composées des textes visibles, disclosures ouvertes, sur les nouvelles surfaces et les contrôles en clair/sombre : ≥4,5:1 pour texte normal, ≥3:1 pour grands caractères. Tests de contrastes historiques maintenus. Pas de certification d’accessibilité. |
| Navigation clavier | Lien d’évitement, menu mobile, Échap/restitution du focus, changement de breakpoint, copie des commandes et retour en haut. Gouttières de focus du menu testées en portrait/paysage. |
| Tableaux mobiles | Région nommée et focalisable, trois en-têtes de colonnes, défilement indépendant. Un vrai appui Chromium `ArrowRight` a déplacé le tableau ; consigne visible ajoutée. |
| Sans JavaScript | Navigation, liens de langue, étapes écrites, disclosures, commandes sélectionnables et liens vidéo disponibles. Boutons de copie masqués si non initialisés. |
| Médias | Tutoriel Mac et deux films : type MP4, requêtes partielles HTTP 206, décodage, lecture après geste et recherche temporelle testés. Aucune lecture automatique ni requête de tutoriel au chargement. Échec du lecteur : étapes et fichier de secours conservés. |
| Presse-papiers | Succès annoncé seulement après résolution de la copie ; API absente et rejet testés dans les deux parcours. |
| Métadonnées | Canonical, alternates FR/EN et redirection `/index-en.html` conservés. JSON-LD analysable, FAQ identique au contenu visible, publisher Dilolabs corrigé, image OG réellement présente. |
| Sous-chemin | Build `--baseurl /preview --destination /tmp/opencode/nosia-baseurl` réussi. Analyse HTML de tous les `href`, `src` et `poster` relatifs à la racine : préfixe conservé. Quatorze liens historiques en dur ont été corrigés, URL de production inchangée. |
| Prévisualisation réelle | `http://127.0.0.1:4000/` retourne HTTP 200. |

Les tests d’ancienne composition ont été actualisés pour l’ordre des sections, le nouveau titre, les huit questions et le retour inline plutôt que flottant. Les assertions de contenu du plaidoyer, de métadonnées, de films, de navigation, de copie, de thèmes et de lecture ont été conservées. L’ancienne assertion « tous les fonds identiques » exclut désormais les nouveaux bandeaux volontairement teintés, pas les contrôles de contraste.

Relecture indépendante en lecture seule : aucune anomalie importante détectée ; rendu statique sans cible locale manquante, doublon d’identifiant ou JSON-LD invalide. Deux remarques mineures intégrées avec tests de régression : traduction « Normandy » dans le pied de page anglais et avertissement d’exécution placé **avant** les commandes copiables.

## Inspection visuelle réalisée

Captures Chromium dans `/tmp/opencode/nosia-review/` : les deux accueils en FR/EN et clair/sombre, 320/375/768/1440 px et paysage ; détails usages, produit, installation, équipe, FAQ, comparaison et engagement. Images effectivement relues : ouvertures FR desktop clair/sombre, FR mobile, EN 320 sombre et desktop, tablette, capture produit mobile, installation mobile/desktop, comparaison mobile et engagement desktop.

Points corrigés après lecture : coupures mal équilibrées de la promesse desktop, capture d’ouverture trop vide remplacée par l’espace de travail réel, mesure de lecture de l’engagement, typographie des prérequis, couleur de la promesse en sombre, tableau mobile sans consigne et retour flottant empiétant auparavant sur l’espace de lecture. Aucun panneau n’ajoute de découpe `overflow: hidden` aux textes ou aux focus.

Références visuelles Dilolabs : `/tmp/opencode/dilolabs-current-1440.png`, `/tmp/opencode/dilolabs-current-375.png`. Avant Nosia local : `/tmp/opencode/nosia-before-desktop.png`, `/tmp/opencode/nosia-before-mobile.png`. Ces captures de diagnostic sont temporaires et non publiées sur le site.

## Limites et informations manquantes

- **Nosia public et installateurs non joignables** depuis cet environnement (`nosia.ai`, `get.nosia.ai`). Les méthodes et prérequis sont vérifiés dans le README public et la release GitHub ; les scripts n’ont pas été exécutés, le DMG n’a pas été installé. Leur disponibilité réseau et le parcours système complet restent à tester sur les OS concernés.
- L’application elle-même n’a pas été exécutée : captures extraites du tutoriel réel v0.6.1. Interface en français signalée sur l’accueil anglais. Pas de nouveaux cas clients, de métriques ou de résultats inventés.
- Tests sur Chromium headless/Linux ARM ; pas de Safari, Firefox, lecteur d’écran matériel ou appareil mobile réel. Les vérifications sémantiques et clavier ne remplacent pas une recette assistive humaine.
- Pas d’audit exhaustif des services externes ni de leurs politiques. Les chemins GitHub de documentation/contribution et le contact Dilolabs ont été consultés ; la disponibilité future des liens n’est pas garantie.
- Un lancement initial de prévisualisation a rencontré une collision entre deux builds écrivant simultanément `_site`. Cause identifiée, construction séquentielle puis serveur `--skip-initial-build --no-watch` ; aucune modification de dépendance nécessaire.
- Le choix d’un hébergement, d’un modèle, d’un service documentaire ou d’un serveur MCP exige une analyse de flux et des droits adaptée à l’organisation. Le site n’en déduit ni conformité, ni confidentialité absolue, ni coût garanti.

## Aurore — recette du 12 décembre 2026

Branche `aurore` (worktree `.worktrees/aurore`), plan `docs/superpowers/plans/2026-12-12-site-aurore.md`. Site vitrine uniquement ; l’application Nosia n’a pas été modifiée ni exécutée. Aucun push ni déploiement.

### Résultats observés

| Contrôle | Résultat |
| --- | --- |
| État de départ | 109/109 tests réussis avant intervention. |
| `bin/verify` | Build et HTML-Proofer réussis : 14 fichiers, 47 liens internes, ancres vérifiées dans 13 fichiers. Liens externes non couverts. |
| `node --test test/*.test.mjs` | 144 tests, 144 réussis, 0 échec, 0 ignoré : les 109 existants et 35 nouveaux dans `test/aurora.test.mjs`. Trois exécutions consécutives de la suite complète, stables. |
| Tests existants modifiés | Deux assertions de `test/redesign.test.mjs` seulement : capture du premier écran remplacée par la démo étiquetée, trois annotations produit remplacées par quatre chapitres. Les autres tests passent sans changement. |
| Sous-chemin | Build `--baseurl /preview` : aucune URL `href`, `src`, `poster` ou `srcset` non préfixée ; module `/preview/assets/js/scenes/index.js` ; URL CSS du logo de la fenêtre recréée relative (`../images/nosia-logo.png`). |
| Budgets | JS `assets/js/scenes/` : 18 766 octets (budget de 61 440). CSS total : 90 288 octets (budget de 93 258), après retrait de 4 310 octets de règles `developer-*`/`terminal-*` mortes. |
| LCP / CLS (Chromium headless, 1 440 × 900) | LCP = `span.hero-line` du H1 : 128 ms (FR), 72 ms (EN). CLS mesuré : 0,0020 (FR), 0,0019 (EN). Le CLS n’est pas strictement nul, comme le visait la spec, mais il reste très inférieur au seuil de 0,1. |
| Replis | Testés : sans JS (démo finale, contrôle de pause masqué, lumière statique), sans WebGL (`getContext` neutralisé), mouvement réduit (pas de toile, démo finale, récit empilé, mots du manifeste affichés), pause (toile figée, démo terminée), persistance de la pause entre pages. |
| Captures | 104 captures des suites existantes (`NOSIA_SCREENSHOTS`) et une revue dédiée par page : accueil FR/EN de 320 à 1 440 px, clair et sombre, paysage 812 × 375 ; chapitre nuit ; fonctionnement ; installation ; manifeste ; appel final ; cas d’usage ; engagement ; FAQ ; comparaisons (dont 320 px avec colonne figée) ; 404. |

### Écarts trouvés pendant la revue visuelle et corrigés

- **Toile masquée par les sections.** `style.css` positionne toute `section`, ce qui peignait leurs fonds opaques au-dessus de la toile (z-index 0), premier écran compris. Les sections de `main` sont désormais `position: static` ; un test le garde.
- **Contraste en sombre.** Le voile vert vif passait sous la légende de la démo et la mention de confidentialité. Le shader accepte maintenant trois zones protégées (`data-aurora-safe`) : texte du premier écran, légende, mention.
- **Nuit en clair.** L’animation de respiration appliquée à toute la bande la rendait à 80 % d’opacité (gris sur les côtés). Bande opaque pleine largeur ; la respiration ne s’applique plus qu’au halo de la fenêtre épinglée.
- **Fils du schéma tronqués.** `vector-effect: non-scaling-stroke` mesure les tirets en pixels écran, donc `pathLength` ne couvrait plus tout le tracé. Retiré des fils et du soulignement.
- **Disclosures animées.** La transition de `content-visibility` gardait le contenu masqué juste après l’ouverture (commandes non focalisables). Seule la hauteur s’anime désormais.
- **Divers.** Spécificités écrasées (grilles FAQ et 404), espaces perdus entre les mots du manifeste (Liquid ignore les blocs ne contenant que des espaces), projecteur des cartes allumé en permanence, colonne figée des tableaux laissant voir le texte défiler sur sa gauche, H1 qui débordait à 92 px (plafonné à 84 px).
- **LCP.** La révélation du titre partait de l’opacité 0, ce qui exclut le H1 des candidats LCP. Elle part maintenant de 0,06.

### Limites

- Les captures pleine fenêtre de Chromium headless (SwiftShader) montrent une bande noire en bas de page dès qu’une page avec la toile WebGL défile. Une lecture directe du tampon WebGL (`readPixels` avec `preserveDrawingBuffer`) montre des pixels corrects sur ces lignes : il s’agit d’un artefact de composition de la capture, pas d’un défaut de rendu. Non vérifié sur un navigateur avec GPU réel.
- Pas de Safari, Firefox, appareil mobile réel ni lecteur d’écran matériel. Les performances GPU réelles (30 images/s, bascule en repli après des images lentes répétées) ne sont pas mesurées sur matériel modeste.
- La démo recréée reprend les libellés de `../nosia` au commit `1a14db9` ; elle devra être revue si l’interface change notablement.
