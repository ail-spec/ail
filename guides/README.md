# Guides

Each guide is one Markdown file here, named `<slug>.md` (lowercase words joined by hyphens). It is published at `https://ail-spec.github.io/ail/guides/<slug>/` by the Pages workflow (`scripts/build-guides.mjs`), together with the guides index and `sitemap.xml`. Don't rename a published guide: the file name is its URL.

Optional front matter:

```markdown
---
title: "How to make a QR code that opens an AI assistant with a prompt"
description: One or two sentences, under 160 characters.
date: 2026-12-09
updated: 2026-12-20
---
```

Without a `title`, the first `# ` heading is used; without a `description`, the first paragraph.

Rules:

- GitHub-flavored Markdown: headings, lists, tables, code, links. Raw HTML is shown as text, never rendered.
- Compatibility claims follow the project rules: evidence levels (documented, observed, conflicting, unverified, unsupported), "documented" only with the provider's own docs, and "the assistant opened" reported separately from "the prompt arrived". Give the date and devices of each test.
- Neutral: AIL is an open proposal (v0.1), not a standard. Name implementations only where they are the answer, never as advertising.

Preview locally: `node scripts/build-guides.mjs _site` and open `_site/guides/index.html`.
