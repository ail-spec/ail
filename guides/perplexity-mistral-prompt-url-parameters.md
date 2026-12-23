---
title: "What URL parameters do Perplexity and Mistral Le Chat accept for a prompt?"
description: Perplexity takes /search?q= and Mistral Le Chat (Vibe) takes /chat?q=. Both are undocumented and, in device tests, both sent the message at once.
date: 2026-12-21
---

**Short answer:** Perplexity accepts `https://www.perplexity.ai/search?q={prompt}` and Mistral Le Chat (renamed Vibe, same address) accepts `https://chat.mistral.ai/chat?q={prompt}`. Neither provider documents these parameters, so they are *observed* behavior that can change without notice. In device tests on an iPhone, an Android phone and a desktop browser (2026-11-16 and 2026-11-17), the exact message arrived in both, and **both sent it at once**, without the person tapping send.

That last point matters more than the URL. If you put these links behind a button, a QR code or an email, the person may never get a chance to read the message before it runs.

## The URLs

| Assistant | URL | Evidence | Last tested |
|---|---|---|---|
| Perplexity | `https://www.perplexity.ai/search?q={prompt}` | observed | 2026-11-17 |
| Perplexity (alternative) | `https://www.perplexity.ai/?q={prompt}` | observed | 2026-11-16 (iPhone, desktop), 2026-11-17 (Android) |
| Mistral Le Chat / Vibe | `https://chat.mistral.ai/chat?q={prompt}` | observed | 2026-11-17 |
| Perplexity, no prompt | `https://www.perplexity.ai/` | documented (normal entry point) | — |
| Mistral, no prompt | `https://chat.mistral.ai/` | documented (normal entry point) | — |

`{prompt}` must be URL-encoded (`encodeURIComponent` in JavaScript). Accents, the euro sign, emoji, Japanese characters (東京) and line breaks all came through exactly on the three test devices.

Where the formats come from: before testing, the only sources were third parties. Perplexity's `/search?q=%s` appears in guides for setting it as a browser search engine (for example [SSW Rules](https://www.ssw.com.au/rules-beta/make-perplexity-your-default-search-engine)); another guide uses `/?q=%s` instead. Mistral's `/chat?q=` comes from the R package [searcher](https://r-pkg.thecoatlessprofessor.com/searcher/reference/ask_mistral.html). Mistral's help center says Le Chat became Vibe on 2026-08-12 at the same URL and [mentions no URL parameters](https://help.mistral.ai/en/articles/682992-le-chat-is-now-vibe). The apple-app-site-association files of both domains (read 2026-11-15) list app paths but document no parameters.

## What happens when someone opens the link

One tester, one iPhone 13 (Chrome), one MacBook Air (Chrome 156) and one Android phone (Chrome, model not recorded). Results are logged per test in [`results.csv`](https://github.com/ail-spec/ail/blob/main/compatibility/results.csv).

| Flow | Perplexity `/search?q=` | Mistral `/chat?q=` |
|---|---|---|
| Opens on iPhone and Android, app installed | App, with the message (observed, tester report 2026-11-17) | App, with the message (observed, tester report 2026-11-17) |
| Opens on iPhone and Android, no app | Browser | Browser |
| Opens on desktop | Web | Web |
| Message arrives | Yes, exact, all three devices (observed) | Yes, exact, all three devices (observed) |
| Sent without tapping send | Yes, at once (observed, all three devices) | Yes, at once (observed), except signed out on Android |
| Signed out, iPhone | Sent, then asks to sign in; message gone after sign-in (2026-11-16) | Contradictory result, needs a retest (2026-11-16) |
| Signed out, desktop | Asks to sign in; message gone after sign-in (2026-11-16) | Asks to sign in; message kept and sent after (2026-11-16) |
| Signed out, Android | Answered without asking to sign in (2026-11-17) | Asks to sign in; message kept, not sent before (2026-11-17) |

Two gaps worth knowing about: the app results come from a tester report, not from per-test log rows, so the sign-in state and whether the apps also send at once were not recorded. And `chat.mistral.ai/chat/?q=` (with a trailing slash) also opened the browser from a camera scan, with the message.

## How to build the link

```js
const prompt = "Summarize this page for a beginner: https://example.com/guide";

const perplexity = "https://www.perplexity.ai/search?q=" + encodeURIComponent(prompt);
const mistral = "https://chat.mistral.ai/chat?q=" + encodeURIComponent(prompt);
```

Use `/search?q=` for Perplexity rather than `/?q=`. Both behaved the same in tests, but `/search` is the path the iOS app claims in Perplexity's apple-app-site-association file, so it is the safer bet for opening the app.

## Because both auto-send, show the message first

ChatGPT fills the box when the person is signed in, and Claude never sent a message by itself in device tests. Perplexity and Mistral are different: the message runs as soon as the page loads. That changes how you should use these links:

1. **Show the full message before the hand-off.** A page or dialog with the exact text and an "Open in Perplexity" button is the only review the person gets.
2. **Don't put the provider URL straight into a QR code.** A camera scan opened the browser and sent the message immediately on both phones. Point the QR at your own page that shows the message.
3. **Treat the prompt as untrusted text.** Anything in the URL becomes the person's question, sent in their account. Never build it from input you don't control.
4. **Keep a fallback.** Copying the message and opening `https://www.perplexity.ai/` or `https://chat.mistral.ai/` works with no parameter at all, and it is the only option when the person signs in and the message is lost.

## Where AIL fits

[AIL](https://ail-spec.github.io/ail/) is an open proposal (v0.1), not a standard: a small JSON manifest for "open an assistant with this message" links, with the rule that the person sees the full message and sends it themselves. Its reference adapters use the URLs above for Perplexity and Mistral, and its [status table](https://github.com/ail-spec/ail/blob/main/compatibility/STATUS.md) marks both as auto-sending, so a consumer knows it must show the message first. You don't need AIL to use these links; the table is there either way.

The results come from one device per platform. If you can test a different phone or browser, especially Mistral signed out on an iPhone and whether the apps send at once, the [testing protocol](https://github.com/ail-spec/ail/blob/main/compatibility/PROTOCOL.md) explains how to add your result.

## Frequently asked questions

### Does Perplexity have an official prompt URL parameter?

Not that we could find. `?q=` is used by browser search-engine guides and was observed working in device tests (2026-11-16/17), but Perplexity does not document it. It can change without notice.

### Can I stop Perplexity or Mistral from sending the message automatically?

Not with any parameter we know of. In tests both sent at once (Mistral waited only when it first asked a signed-out Android user to sign in). If the person must review the message, show it on your own page before opening the link.

### Is Le Chat's URL different now that it is called Vibe?

No. Mistral's help center says the rename (2026-08-12) kept the same address, `chat.mistral.ai`, and the `/chat?q=` link was tested after the rename.

### Will the link open the Perplexity or Mistral app?

On iPhone and Android with the app installed, it did (tester report, 2026-11-17). Without the app, it opened the browser. On desktop it opens the web version.