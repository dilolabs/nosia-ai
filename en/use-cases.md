---
layout: default
lang: en
ref: use-cases
permalink: /en/use-cases/
title: Use cases
seo_title: "Nosia Use Cases — Private AI for Knowledge Bases, Support & Dev Tools"
seo_description: "See what you can build with Nosia: private document Q&A and knowledge bases, customer-support assistants, developer tooling, MCP tool integration, and sovereign on-premise AI."
schema: [BreadcrumbList]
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
---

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
