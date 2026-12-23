---
title: "Is there an official URL parameter to open ChatGPT with a prompt?"
description: No. chatgpt.com/?q= works but is undocumented. Signed in it fills the box; signed out it sends at once (device tests, November 2026).
date: 2026-12-21
---

**Short answer:** No. As of 2026-12-21 we found no OpenAI documentation for a URL parameter that pre-fills a ChatGPT prompt. The parameter people use, `https://chatgpt.com/?q={prompt}`, is undocumented behavior: it worked in device tests on 2026-11-11 (iPhone, Android and a desktop browser), filling the message box for signed-in users and **sending the message immediately for signed-out users**. It can change or disappear without notice.

So the honest label for `?q=` is *observed*, not *documented*. This guide explains what that means in practice and how to use it without surprises.

## What exists today

| URL | What it does | Evidence | Source |
|---|---|---|---|
| `https://chatgpt.com/` | Opens ChatGPT, no prompt | documented (normal entry point) | — |
| `https://chatgpt.com/?q={prompt}` | Fills the prompt; sends it when signed out | observed, device tests 2026-11-11 | [AIL results.csv](https://github.com/ail-spec/ail/blob/main/compatibility/results.csv) |
| `https://chatgpt.com/?q={prompt}&temporary-chat=true` | Reported to start a temporary chat (kept out of history) | observed by the community; not device-tested with `?q=` | [OpenAI community thread](https://community.openai.com/t/query-parameters-in-chatgpt/1027747) |
| `&hints=search` | Reported to turn on web search | unverified | [same thread](https://community.openai.com/t/query-parameters-in-chatgpt/1027747) |
| Custom GPT with a prompt | No known mechanism | unsupported | [feature request](https://community.openai.com/t/deep-linking-for-custom-gpts-with-url-parameters-launch-context/1370871) |

The best third-party confirmation that `?q=` is real is a security advisory: [Tenable TRA-2025-22](https://www.tenable.com/security/research/tra-2025-22) reported it as a prompt-injection vector and confirmed the web interface reads it. That is also a reason to expect it to change: providers have every reason to add confirmation steps or restrict it.

One iOS report from 2026-12-14 (Apple Shortcuts "Open URL" with `?temporary-chat=true` and no `?q=`) opened a Safari window instead of the app. Whether the chat was temporary was not reported.

## What `?q=` actually did on real devices

Tests on 2026-11-11, one tester: an iPhone 13 (the log says Chrome; notes mention Safari prompts, unconfirmed), an Android phone (Chrome, model not recorded) and a MacBook Air (Chrome 156).

| Situation | App opened | Message in the box | Sent by itself |
|---|---|---|---|
| iPhone, app installed, signed in | Yes | Yes | No |
| iPhone, QR scanned with the camera, straight to `chatgpt.com/?q=` | Yes | Yes | No |
| iPhone, link opened from WhatsApp | Yes | Yes | No |
| Android, QR scanned with the camera | Yes (asks app or Chrome the first time) | Yes | No |
| Android, private Chrome tab, signed out | No, stayed in the browser | Yes | **Yes** |
| Desktop Chrome, signed in | Web | Yes | No |
| Desktop Chrome incognito, signed out | Web | Yes | **Yes, immediately** |

Accents, the euro sign and line breaks came through exactly on all three devices. The same table, with the other assistants, is in AIL's [compatibility status](https://github.com/ail-spec/ail/blob/main/compatibility/STATUS.md).

The sign-in split explains why reports online disagree about whether ChatGPT "auto-submits": both are right, depending on whether the person was signed in.

## How to use it responsibly

Build the link with proper encoding:

```js
const prompt = "Explain this error message in plain English: TypeError: x is undefined";
const url = "https://chatgpt.com/?q=" + encodeURIComponent(prompt);
```

Then design for the cases where it goes wrong:

1. **Show the full message before opening ChatGPT.** A signed-out visitor never sees it before it is sent, so your page is their only chance to read it.
2. **Keep a copy-and-open fallback.** A "Copy message" button plus a plain `https://chatgpt.com/` link uses only the documented entry point and keeps working if `?q=` changes.
3. **Never build the prompt from text you don't control.** Whatever is in `q` is sent as the person's own message, in their account.
4. **Re-test before you rely on it.** One tester and one device per platform is enough to replace guesses with observations, not to promise behavior. The [testing protocol](https://github.com/ail-spec/ail/blob/main/compatibility/PROTOCOL.md) takes a few minutes per device.

## How other assistants compare

Anthropic's help center now documents [`claude://claude.ai/new?q=`](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) for Claude Desktop: it pre-fills the prompt so the person can review and send it, and truncates `q` to roughly 14,000 characters (read 2026-12-21). The web form `https://claude.ai/new?q=` is still undocumented and was observed working on 2026-11-11. Perplexity (`/search?q=`) and Mistral Le Chat (`/chat?q=`) have no documented parameter either, and in device tests both sent the message at once. Gemini has no reliable prefill; the safe option there is copy and open.

If you need one link that works across assistants, [AIL](https://ail-spec.github.io/ail/) is an open proposal (v0.1), not a standard: a small JSON manifest plus adapters that pick the URL for each assistant, mark each one with its evidence level and fall back to copy-and-open where prefill isn't reliable.

## Frequently asked questions

### Is `chat.openai.com/?q=` the same as `chatgpt.com/?q=`?

Older guides use `chat.openai.com`. The device tests above used `chatgpt.com`, which is ChatGPT's current address; use that.

### Can I open a specific Custom GPT with a prompt?

We know of no way to do it. People in the OpenAI community have asked for an official deep link with launch context; the request itself shows there isn't one.

### Can I stop ChatGPT from sending the message automatically?

Not with any known parameter. Signed-in users get a filled box and press send themselves; signed-out users get the message sent at once. Showing the message on your own page first is the only reliable review step.

### Does `?q=` open the ChatGPT mobile app?

On the test iPhone and Android phone, yes, with the message, including from a camera QR scan (2026-11-11). In a private browser tab on Android, signed out, it stayed in the browser.