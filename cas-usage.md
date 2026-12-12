---
layout: default
lang: fr
ref: use-cases
permalink: /cas-usage/
title: Cas d'usage
seo_title: "Cas d'usage Nosia — IA privée pour bases de connaissances, support et dev"
seo_description: "Découvrez ce que vous pouvez construire avec Nosia : questions-réponses sur documents et bases de connaissances privées, assistants de support, outils pour développeurs, intégration MCP et IA souveraine on-premise."
schema: [BreadcrumbList]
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
