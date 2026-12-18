---
title: "Can you prefill a Gemini prompt from a URL?"
description: "Not reliably. Google documents no prefill URL for Gemini and our device tests got an empty box. Copy the text, then open Gemini."
date: 2026-12-16
---

Not reliably, as of December 2026. Google does not document a URL parameter that fills a prompt on gemini.google.com, and in our device tests (11 November 2026, iPhone, Android and macOS) Gemini opened with an empty box every time. Reports that `?q=` works conflict, and most working setups use a browser extension. If you need a link or QR code that works for everyone, copy the prompt to the clipboard first and then open Gemini.

The rest of this guide shows what we tested, what other people report, and the fallback we recommend.

## What we tested

The AIL compatibility table records each case with its date, device and evidence level. These are the Gemini rows. The link opened Gemini without a prefill parameter, with the prompt copied to the clipboard beforehand.

| Device | How it was opened | Gemini opened | Prompt in the box | Sent by itself | Evidence |
|---|---|---|---|---|---|
| iPhone 13 | QR code via a landing page | Yes, in the app | No (was on the clipboard) | No | Observed, 2026-11-11 |
| iPhone 13 | QR code straight from the camera | Yes, in the app | No | No | Observed, 2026-11-11 |
| Android phone, Chrome, no Gemini app | QR code via a landing page | Yes, on the web in Chrome | No | No | Observed, 2026-11-11 |
| MacBook Air, Chrome 156, signed in | Link | Yes, on the web | No (was on the clipboard) | No | Observed, 2026-11-11 |
| MacBook Air, Chrome 156, incognito | Link | Yes, on the web | No, empty box | No | Observed, 2026-11-11 |

Two things to notice. Gemini itself opened in every case, so the link part works. On Android, the system first asked whether to open the link with Google or Chrome; Google did nothing and Chrome opened the Gemini page. What did not work was getting the text into the box.

For `https://gemini.google.com/app?q={prompt}` our table marks the result as **conflicting**: some people report it working, others don't, and we could not confirm it. The full per-device data is in the [compatibility table](https://ail-spec.github.io/ail/).

## What other people report

- **No official answer.** A question on the Google AI Developers Forum asking whether a website could open Gemini with a prefilled prompt ([March 2025](https://discuss.ai.google.dev/t/can-the-gemini-api-enable-a-website-to-open-the-gemini-site-with-a-text-prompt-pre-filled-by-that-website/73828)) was closed without an answer. A similar request for AI Studio ([April 2025](https://discuss.ai.google.dev/t/set-prompt-to-aistudio-via-url-query-parameter/77309)) got a thank-you from staff and nothing else.
- **Chrome's address bar is a different thing.** The same AI Studio thread notes that Chrome's `@gemini` shortcut in the address bar sends the prompt in a request header, not in the URL. It only works when the person types it in Chrome, so you cannot put it behind a link or QR code.
- **Browser extensions.** Several Chrome extensions, such as Gemini URL Prompt and Send to Gemini, read `?prompt=` or `?q=` from the Gemini URL and type it into the box for you. According to its store listing, Send to Gemini can also leave the prompt unsent. These only work for people who have installed the extension, and they depend on Gemini's page layout, so a Gemini update can break them.
- **The Gemini API does not help here.** The API runs prompts in your own app. It cannot open a person's Gemini session with text already in it.

## What to do instead: copy, then open

If your link, button or QR code has to work for anyone with Gemini, use copy-and-open:

1. Show the full prompt on the page, so the person can read what they are about to paste.
2. On click, copy the prompt to the clipboard.
3. Open `https://gemini.google.com/app`.
4. Tell the person, in one short line, to paste and send.

```js
async function copyAndOpenGemini(prompt) {
  try {
    await navigator.clipboard.writeText(prompt);
  } catch {
    // Clipboard blocked: keep the prompt visible so the person can copy it by hand.
  }
  window.open("https://gemini.google.com/app", "_blank", "noopener");
}
```

Call it from a click handler: browsers only allow clipboard writes and new tabs in response to a user action. In our iPhone test this flow took three actions (open, paste, send). That is one more than ChatGPT and Claude with `?q=`, but it is predictable and nothing is sent without the person seeing it.

A QR code needs one extra step: the camera opens a URL, not your JavaScript. Point the code at a small landing page that shows the prompt and has the copy-and-open button, not straight at Gemini.

## Keep the destination editable

Prefill behavior changes without notice, for every assistant. If Gemini starts accepting a prefill parameter, you want to switch one link on your server, not reprint every QR code. The [AIL format](https://github.com/ail-spec/ail) is an open proposal (v0.1) for exactly this: one small JSON with the prompt and the assistants to offer, so the button for each assistant can be rebuilt when providers change. The [testing protocol](https://github.com/ail-spec/ail/blob/main/compatibility/PROTOCOL.md) explains how to add your own device results; a fresh Gemini test is the most useful contribution right now.

## Frequently asked questions

### Does `gemini.google.com/app?q=` work?

Reports conflict and we could not confirm it in our tests on 11 November 2026. Treat it as unverified and test on your own devices before relying on it.

### Is there an official Gemini prefill parameter?

Not that we could find. Google documents none, and forum questions about it have been closed without an answer.

### Can I make a QR code that opens Gemini with a prompt?

You can make one that opens Gemini. To get the prompt in, link the QR code to a page that copies the text and then opens Gemini, and tell the person to paste.

### Does any assistant send the message by itself?

Yes. In our tests Perplexity and Mistral Le Chat ran the `?q=` text as soon as they opened, and signed-out ChatGPT on the web did too. See the [compatibility table](https://ail-spec.github.io/ail/) for details by device.