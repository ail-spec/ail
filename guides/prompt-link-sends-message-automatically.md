---
title: "Why does my ChatGPT prompt link send the message automatically?"
description: "chatgpt.com/?q= sent the prompt at once when signed out; Perplexity and Mistral sent it on open. Device tests, November 2026."
date: 2026-12-09
---

In our device tests (November 2026), `https://chatgpt.com/?q=<prompt>` only filled the chat box when the person was signed in. When they were **signed out**, ChatGPT sent the message immediately, with no tap on send. Perplexity and Mistral sent the message as soon as they opened (Mistral asks signed-out users to sign in first). Claude never sent by itself. None of this is documented by the providers, so treat it as observed behavior that can change.

If your link sends the message, check these three things first: whether the person was signed out, which assistant the link opens, and whether a browser extension is rewriting the link.

## What we observed, assistant by assistant

Tests on an iPhone 13, an Android phone with Chrome and a MacBook Air with Chrome 156, between 2026-11-11 and 2026-11-17. "Sent by itself" means the message was submitted without the person tapping send. Raw rows are in [`compatibility/results.csv`](https://github.com/ail-spec/ail/blob/main/compatibility/results.csv).

| Assistant | Link tested | Signed in | Signed out | Evidence |
|---|---|---|---|---|
| ChatGPT | `https://chatgpt.com/?q={prompt}` | Fills the box, person taps send | **Sent immediately** (Android Chrome private tab, macOS Chrome incognito, 2026-11-11) | observed |
| Claude | `https://claude.ai/new?q={prompt}` | Fills the box, never sends | Never sends; desktop kept the message through sign-in, Android lost it at the login page | observed |
| Perplexity | `https://www.perplexity.ai/search?q={prompt}` | **Runs the question at once** | Runs it at once; on iPhone it then asked to sign in and the message was gone | observed (2026-11-16, 2026-11-17) |
| Mistral | `https://chat.mistral.ai/chat?q={prompt}` | **Sends at once** | Asks to sign in first; desktop and Android kept the message | observed (2026-11-16, 2026-11-17) |
| Gemini | `https://gemini.google.com/app` | No prefill by default, so nothing to send | Same | unverified for auto-send |

In the signed-in ChatGPT cases (iOS camera scan, WhatsApp in-app browser, Android camera, desktop Chrome) the message was in the box and the person still had to send it.

## Why it happens

There is no official prefill URL for any of these assistants. OpenAI does not document `?q=` at all, and community threads show there is no stable deep-link mechanism ([OpenAI community: deep linking for Custom GPTs](https://community.openai.com/t/deep-linking-for-custom-gpts-with-url-parameters-launch-context/1370871)). What a link does is whatever the web app does with that parameter today.

Search-style assistants treat `?q=` the way a search engine does: as a query to run. That is why Perplexity's `/search?q=` is also used to set Perplexity as a browser search engine. A chat assistant that fills the box and waits is making a different choice, and ChatGPT appears to make both, depending on sign-in.

This has security history too. A 2025 advisory showed that ChatGPT read `q=` and, at the time, submitted it automatically, which made it a prompt-injection vector ([Tenable TRA-2025-22](https://www.tenable.com/security/research/tra-2025-22)). On desktop, claude.ai now shows a "use caution before running this prompt" warning when a message comes from a link (observed 2026-11-11).

Extensions can also cause it. Several Chrome extensions add their own parameters, such as `autoSubmit=1` or `?prompt=`, and submit by default. If the link works differently on your machine than on a clean browser, test in a private window with extensions off.

## How to design a link when you can't control sending

You can't switch auto-send off with a parameter we could verify. So design for the case where the message is sent the moment the assistant opens:

- **Show the full message before the link.** The person should read exactly what will be sent before they tap. This is the first safety rule in the [AIL proposal](https://ail-spec.github.io/ail/).
- **Never put personal or secret data in the prompt.** If it can be sent without review, assume it will be: no emails, names, order numbers or tokens in the URL.
- **Write prompts that are safe to run as-is.** "Explain how to set up this app step by step" is fine to auto-send. "Draft an email to my boss saying..." with blanks to fill is not.
- **Offer copy-and-open as an alternative.** Copy the prompt to the clipboard, then open the assistant's normal page (`https://chatgpt.com/`, `https://www.perplexity.ai/`). The person pastes and decides when to send.
- **Label the button honestly.** "Ask Perplexity" sets the right expectation for a link that runs at once; "Open in ChatGPT" for one that usually fills the box.
- **Encode the whole prompt** with `encodeURIComponent`. An unencoded `&` or `#` cuts the message, and a half prompt sent automatically is worse than none. For links handed to phones (QR codes, app launches) we keep the encoded URL under about 2,000 characters; we haven't verified longer ones.

## How to check your own link

Ten minutes and one phone are enough:

1. Open the link in a private window, signed out. Note whether the assistant opened, whether the message was in the box, and whether it was sent.
2. Repeat signed in.
3. Repeat from the phone camera (a QR on another screen) and from a messaging app.
4. Record "the assistant opened" and "the message was in the box" separately: they fail independently.

The [testing protocol](https://github.com/ail-spec/ail/blob/main/compatibility/PROTOCOL.md) lists the columns we use. Results that contradict the table above are the most useful ones to report.

## Frequently asked questions

### Is there a parameter to stop ChatGPT from sending the prompt?

Not one we have verified. `?q=` itself is undocumented. The fix that works is outside the URL: show the message first, keep it free of personal data, and offer copy-and-open.

### Why does the same link fill the box for me but send for my users?

You are probably signed in and they are not. In our tests ChatGPT on the web sent the message immediately only when signed out.

### Does Claude ever send a prefilled message automatically?

Not in our tests, signed in or out, on iOS, Android or desktop (2026-11-11). It fills the box and waits. On Android, signed out, the message was lost at the login page.

### Is `?q=` an official ChatGPT feature?

No. No provider documents a prefill URL. Everything here is observed behavior and can change without notice, which is why each row carries its test date.