---
title: 'How to add "Open in ChatGPT" and "Open in Claude" buttons to your docs (tested November 2026)'
description: "Docs tools like Mintlify and ReadMe ship these buttons. Otherwise they are prompt links whose URLs no provider documents; what our device tests found."
date: 2026-12-07
---

# How to add "Open in ChatGPT" and "Open in Claude" buttons to your docs (tested November 2026)

If your docs run on Mintlify, ReadMe, Sphinx (Breeze theme) or MkDocs, turn on the built-in option: each of them ships these buttons. If not, an "Open in ChatGPT" button is a link to `https://chatgpt.com/?q=` and an "Open in Claude" button is a link to `https://claude.ai/new?q=`, each followed by a short URL-encoded prompt such as "Read from {page URL} so I can ask questions about it." Neither web URL is documented by its provider. Both filled the prompt in our device tests on 11 November 2026, and signed-out ChatGPT sent it without a click.

This guide covers the platform settings, the URLs if you build the buttons yourself, what to put in the prompt, and the cases where the button fails. The behaviour data comes from the [AIL compatibility table](https://ail-spec.github.io/ail/), device tests run on 11-17 November 2026 on iPhone, Android and desktop.

## Option 1: your docs platform already has it

| Platform | How to turn it on | What it offers |
| --- | --- | --- |
| [Mintlify](https://www.mintlify.com/docs/ai/contextual-menu) | `"contextual": { "options": ["copy", "view", "chatgpt", "claude"] }` in `docs.json` | ChatGPT, Claude, Perplexity, Grok, Google AI Studio and more, with the page as context. Custom options can build a URL from `$page`, `$path` or `$mcp`. |
| [ReadMe](https://docs.readme.com/main/docs/askai) | AI → AI Readiness → Show AI Dropdown | ChatGPT, Claude and Markdown export on guide pages (not API reference). |
| [Sphinx Breeze theme](https://sphinx-breeze-theme.readthedocs.io/en/latest/user_guide/components/page-actions/) | `page_actions_ai_chatgpt = True` and `page_actions_ai_claude = True` in `html_theme_options` | Links to `chatgpt.com/?q=` and `claude.ai/new?q=` with the prompt "Read from %s so I can ask questions about it." Override it with `page_actions_ai_prompt`. |
| [MkDocs (`mkdocs-copy-to-llm`)](https://pypi.org/project/mkdocs-copy-to-llm/) | `pip install`, then add it under `plugins` in `mkdocs.yml` | "Copy to LLM" plus open-in-ChatGPT and open-in-Claude buttons. |

These settings only add the buttons: what happens after the click still depends on the same undocumented assistant URLs described below.

## Option 2: build the buttons yourself

Evidence levels: **documented** means the provider's own docs describe it. **Observed** means seen working in our device tests but undocumented, so it can change. **Conflicting** means sources disagree.

| Button | URL | Evidence | Sends without a click? |
| --- | --- | --- | --- |
| Open in ChatGPT | `https://chatgpt.com/?q={prompt}` | Observed (iOS, Android, desktop, 2026-11-11) | Signed in: no, it fills the box. Signed out on the web: yes |
| Open in Claude | `https://claude.ai/new?q={prompt}` | Observed (iOS, Android, desktop, 2026-11-11) | No, in every test |
| Open in Claude Desktop | `claude://claude.ai/new?q={prompt}` | Documented by Anthropic ([help article](https://support.claude.com/en/articles/14729294)) | No: prefilled for review |
| Open in Perplexity | `https://www.perplexity.ai/search?q={prompt}` | Observed (2026-11-17) | Yes, it runs at once |
| Open in Mistral Le Chat | `https://chat.mistral.ai/chat?q={prompt}` | Observed (2026-11-17) | Yes, it sends at once |
| Open in Gemini | `https://gemini.google.com/app` | Prefill via URL: conflicting | Nothing to send: copy, then paste |

`{prompt}` must be URL-encoded. The full per-device data is in [status.json](https://ail-spec.github.io/ail/status.json).

One thing that is easy to mix up: Anthropic's article "Open the Claude mobile app with a link" documents `claude://code/new?q=`, which opens a **Claude Code** session and requires Claude Code access. It is not a link to a normal Claude chat, so don't use it for a docs button.

A minimal implementation, with a copy fallback:

```html
<div class="ai-actions" data-page-url="https://docs.example.com/guides/auth">
  <button data-ai="chatgpt">Open in ChatGPT</button>
  <button data-ai="claude">Open in Claude</button>
  <button data-ai="copy">Copy prompt</button>
</div>
```

```js
const PROMPT = url => `Read from ${url} so I can ask questions about it.`;
const TARGETS = {
  chatgpt: p => `https://chatgpt.com/?q=${encodeURIComponent(p)}`,
  claude: p => `https://claude.ai/new?q=${encodeURIComponent(p)}`,
};

document.querySelectorAll('.ai-actions').forEach(box => {
  const prompt = PROMPT(box.dataset.pageUrl);
  box.addEventListener('click', async e => {
    const id = e.target.dataset.ai;
    if (!id) return;
    try { await navigator.clipboard.writeText(prompt); } catch {}
    if (TARGETS[id]) window.open(TARGETS[id](prompt), '_blank', 'noopener');
  });
});
```

Copying the prompt on every click costs nothing and saves the cases where the assistant drops it.

## What to put in the prompt

**Send the URL, not the page.** A prompt that contains the full page text gets long fast. We treat about 2,000 characters of URL-encoded prompt as a safe ceiling for links that may be opened on a phone; Anthropic documents roughly 14,000 characters for its desktop scheme only. A short instruction plus the page URL stays well under that.

**Point to a version the assistant can read.** Whether the assistant actually fetches the URL depends on the assistant, the model and the person's settings, and we have not tested that part. Pages that are plain HTML or have a Markdown version (several platforms serve one, for example Mintlify's "view as Markdown") are the safer bet than pages rendered only by client-side JavaScript.

**Say what you want.** "Read from {url} so I can ask questions about it" is a sensible default. For API references, "Read {url} and help me write a request to this endpoint" gets the person further.

**Keep it public and impersonal.** Don't put user data, tokens or account IDs in the prompt. The URL ends up in browser history and in the assistant's chat history.

## When the button fails

**Signed-out ChatGPT sends the message.** On the web, signed out, `?q=` sent the prompt immediately in our tests. For "Read this page" that is mostly harmless, but the person never saw the text first. Show the prompt next to the buttons, or in a tooltip.

**Perplexity and Mistral send immediately.** If you add those buttons, label them so people expect an answer, not a prefilled box.

**Claude can lose the prompt at login.** Signed out on Android Chrome, the message was gone after the login page (desktop Chrome kept it). The copy fallback covers this.

**Gemini has no reliable URL prefill.** Make the Gemini button "Copy prompt and open Gemini" rather than pretending it prefills.

**In-app browsers don't hand off.** Docs opened from Slack, Facebook or Instagram's built-in browser may open the assistant's website instead of its app. Again, copy first.

**These URLs change.** One third-party project reported Claude's `?q=` breaking in October 2025; it worked again in our November 2026 tests. Put the URL templates in one place in your code and re-test them when you update your docs theme.

## Keeping the buttons in one place

If you maintain buttons for several assistants across several sites, it helps to keep the prompt and the list of assistants as data instead of hard-coded URLs. AIL (AI Link) is an open proposal (v0.1) for that: a small JSON document with the prompt, the allowed assistants and two safety rules (show the full message, never send it by itself), plus a TypeScript reference library that builds the URLs above. It's open source on [GitHub](https://github.com/ail-spec/ail), and I maintain it. You don't need it: the table and snippet above work on their own.

## Frequently asked questions

### Is there an official "Open in ChatGPT" URL?

No. OpenAI does not publish a prefill URL for ChatGPT. `chatgpt.com/?q=` is observed behaviour (November 2026) that the docs platforms above also rely on.

### Does `claude.ai/new?q=` still work in 2026?

It filled the prompt on web, iOS and Android in our tests on 11 November 2026, and never sent it by itself. Only the desktop `claude://` version is documented by Anthropic.

### Can I pass the whole page content instead of a URL?

You can, but long prompts break on mobile and make the link fragile. Pass the URL, or a link to a Markdown version of the page.

### Why did the button send the message straight away?

The person was probably signed out of ChatGPT on the web, or the button opened Perplexity or Mistral, which send at once. Show the prompt on the page so nobody sends text they haven't read.