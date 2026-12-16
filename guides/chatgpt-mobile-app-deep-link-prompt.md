---
title: "How to open the ChatGPT mobile app with a prompt from a link (tested on iPhone and Android)"
description: Use https://chatgpt.com/?q= with the encoded prompt. In November 2026 tests it opened the app with the message on iPhone and Android, unsent.
date: 2026-12-14
---

There is no documented URL scheme for opening the ChatGPT app with a prompt. What works in practice is the normal web link, `https://chatgpt.com/?q={prompt}`: when the app is installed, iOS and Android hand that link to the app, and in device tests on 11 November 2026 the app opened with the message in the composer, not sent, on an iPhone 13 and on an Android phone. It is undocumented behavior, so test it again before you depend on it.

## The link

```
https://chatgpt.com/?q={prompt}
```

`{prompt}` is the URL-encoded message (`encodeURIComponent` in JavaScript). You don't need a `chatgpt://` scheme or an Android intent: the HTTPS link is the one that opened the app in our tests.

| Variant | URL | Evidence |
|---|---|---|
| Prompt in the web link | `https://chatgpt.com/?q={prompt}` | Observed (device tests, 11 Nov 2026). Undocumented. |
| Same, temporary chat | `https://chatgpt.com/?q={prompt}&temporary-chat=true` | Community-reported flag; not device-tested on phones by us. One [iOS report](https://community.openai.com/t/restore-the-start-a-temporary-chat-action-in-apple-shortcuts-ios/1428313) (14 Dec 2026): `https://chatgpt.com/?temporary-chat=true`, with no `q`, opened Safari, not the app, which fits the app-site-association file below. |
| Plain entry point | `https://chatgpt.com/` | Opens ChatGPT; no prompt. The person pastes it. |

OpenAI has not documented a prefill parameter. Developers keep asking for one in the OpenAI community (for example, [deep linking for Custom GPTs](https://community.openai.com/t/deep-linking-for-custom-gpts-with-url-parameters-launch-context/1370871) and [custom URL schemes for the mobile app](https://community.openai.com/t/support-custom-url-schemes-or-intent-handlers-to-trigger-specific-behaviors-in-the-chatgpt-mobile-app/1255168)). That is why many answers, including some AI assistants, say it "isn't supported". It isn't documented; it does work on the devices below.

## Why an HTTPS link opens the app

On iOS, a website lists the paths its app handles in an Apple app-site-association file. The one at [chatgpt.com/.well-known/apple-app-site-association](https://chatgpt.com/.well-known/apple-app-site-association) (read 14 December 2026) routes the home page `/` to the ChatGPT iOS app when it carries a `q` value, with the comment "Matches query links if they have a value for the q parameter". The same file also lists `prompt`, `hints` and `mode` on `/`, and `#native`, which it describes as starting a new conversation in the app.

Two caveats. First, this file is routing configuration that OpenAI publishes, not documentation of what the app does with `q`. Second, we only device-tested `q`; `?prompt=` is listed in the file but unverified.

On Android, `chatgpt.com/.well-known/assetlinks.json` declares the `com.openai.chatgpt` app as able to handle the site's links. The exact paths live in the app itself, so the file alone doesn't tell you which URLs open the app; the tests below do.

## What happened on real devices

From the AIL compatibility log ([`results.csv`](https://github.com/ail-spec/ail/blob/main/compatibility/results.csv)), 11 November 2026. iPhone 13 with Chrome and the latest ChatGPT app; Android phone (model not recorded) with Chrome. "App opened" and "prompt arrived" are separate questions.

| Device | Case | App opened | Prompt arrived | Sent by itself | Taps |
|---|---|---|---|---|---|
| iPhone 13 | App installed, signed in, link from a private tab | Yes, after the system offered to open it | Yes | No | 3 |
| iPhone 13 | Accents, € and line breaks | Yes | Yes, exact | No | 2 |
| iPhone 13 | QR scanned by camera, then a landing page button | Yes | Yes | No | 2 |
| iPhone 13 | QR scanned by camera, straight to the URL | Yes | Yes | No | 1 |
| iPhone 13 | Link tapped in WhatsApp | Yes | Yes | No | 3 |
| Android | App installed, signed out, private Chrome tab | No, stayed in the browser | Yes | **Yes, at once** | n/a |
| Android | Accents, € and line breaks | Yes | Yes, exact | No | 1 |
| Android | QR scanned by camera, then a landing page button | Yes (the first time it asked: app or Chrome, once or always) | Yes | No | 3 |
| Android | QR scanned by camera, straight to the URL | Yes | Yes | No | not recorded |

Not tested yet on phones: a long prompt (about 1,800 characters), the app not installed, and the Android WhatsApp case. If you need those, test them (see [the protocol](https://github.com/ail-spec/ail/blob/main/compatibility/PROTOCOL.md)).

## The one case that sends the message

When ChatGPT handles the link **in the browser while signed out**, it sent the message immediately: on the Android phone in a private Chrome tab, and on a MacBook Air (Chrome 156, incognito) with zero taps, both on 11 November 2026. Signed in, it only filled the composer.

That matters if your message carries anything the person should read first. Tenable's advisory [TRA-2025-22](https://www.tenable.com/security/research/tra-2025-22) shows `?q=` being used for prompt injection when it was auto-submitted. The safe pattern: show the full message on your page before the tap, so nothing is sent that the person hasn't seen.

## A link that works on phones

```js
const message = "Plan a 3-day trip to Lisbon in March. I like food and walking.";
const link = `https://chatgpt.com/?q=${encodeURIComponent(message)}`;

openButton.addEventListener("click", async () => {
  // Backup in case the app opens without the text.
  try { await navigator.clipboard.writeText(message); } catch {}
  location.href = link;
});
```

Practical notes from the tests:

- **Use a real tap.** A button, a camera scan and a link tapped in WhatsApp (iPhone) all opened the app.
- **Expect a prompt the first time on Android** asking whether to open the link in the app or in Chrome.
- **Keep it short.** Long prompts are untested on phones, and a long QR code is harder to scan. For long content, link to a page and put a short instruction in `q`.
- **Want to stay in the browser?** The iOS file excludes URLs with `#no_universal_links` or `?no_universal_links=1` from opening the app. We have not device-tested this.

If you also want to offer Claude, Gemini, Perplexity or Mistral, each one behaves differently (Gemini has no prefill by default; Perplexity and Mistral sent the message at once in our tests). [AIL](https://ail-spec.github.io/ail/), an open v0.1 proposal, keeps those variants and their evidence in one [status table](https://github.com/ail-spec/ail/blob/main/compatibility/STATUS.md); you can use the URLs above without it.

## FAQ

**Is there a `chatgpt://` URL scheme for prompts?**
None is documented, and we didn't need one: `https://chatgpt.com/?q=` opened the app on iPhone and Android (11 Nov 2026).

**Does the ChatGPT app send the message automatically?**
In the app, no: in every mobile test where the app opened, the message waited for the person to send it. Signed out in the browser, it was sent at once.

**Why does my link open the browser instead of the app?**
In our Android test, a signed-out private Chrome tab stayed in the browser; in the other Android tests (camera scan, landing page button) the app opened. The app has to be installed.

**Is `?q=` official?**
No. OpenAI does not document it. It is observed behavior that can change without notice; check the [compatibility status](https://github.com/ail-spec/ail/blob/main/compatibility/STATUS.md) for the latest test date.