---
title: "Does claude.ai/new?q= still work to prefill a Claude prompt? (December 2026)"
description: Yes, as undocumented behavior: in November 2026 tests it filled the chat box and never sent. Only the claude:// desktop link is documented.
date: 2026-12-14
---

Short answer: **yes, but undocumented.** In device tests on 11 November 2026, `https://claude.ai/new?q={prompt}` filled the Claude chat box on an iPhone, an Android phone and a Mac, and it never sent the message by itself. Anthropic does not document that web URL. What it does document is the Claude Desktop link `claude://claude.ai/new?q={prompt}`, which prefills the prompt field "so you can review and send it".

Below: the two URLs, what each one did on real devices, and where it failed.

## The two URLs

| URL | Where | Evidence | Source |
|---|---|---|---|
| `https://claude.ai/new?q={prompt}` | Web, and the mobile apps through universal links | Observed (undocumented) | Device tests, 11 Nov 2026 |
| `claude://claude.ai/new?q={prompt}` | Claude Desktop (macOS, Windows, Linux) | Documented | [Anthropic Help Center: Open Claude Desktop with a link](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link), read 14 Dec 2026 |
| `claude://claude.ai/new?q={prompt}` | Claude mobile apps (iOS, Android) | Observed (undocumented for chat) | Device tests, 11 Nov 2026 |
| `https://claude.ai/new` | Everywhere | Documented entry point, no prompt | You paste the message yourself |

`{prompt}` is the URL-encoded message (`encodeURIComponent` in JavaScript). Anthropic's desktop article says all parameter values must be URL-encoded and that the `q` text is truncated to roughly 14,000 characters. That limit is stated for the desktop link; nobody has published one for the web URL.

On mobile, Anthropic documents `claude://` links only for the Code tab ([Open the Claude mobile app with a link](https://support.claude.com/en/articles/14898120-open-the-claude-mobile-app-with-a-link), dated 6 May 2026), for example `claude://code/new?q=...`, and those require Claude Code access on the account. The chat route `claude://claude.ai/new?q=` on a phone is not in that article.

## What happened on real devices

All rows are from the AIL compatibility log ([`results.csv`](https://github.com/ail-spec/ail/blob/main/compatibility/results.csv)), tested on 11 November 2026 on an iPhone 13 (Chrome), an Android phone (model not recorded, Chrome) and a MacBook Air (Chrome 156). "Opened" and "prompt arrived" are recorded separately on purpose.

| Device | Case | URL | App opened | Prompt arrived | Sent by itself |
|---|---|---|---|---|---|
| iPhone 13 | App installed, signed in, link from a private tab | `https://claude.ai/new?q=` | Yes (the system offered to open the app) | Yes | No |
| iPhone 13 | Accents, € and line breaks | `https://claude.ai/new?q=` | Yes | Yes, exact | No |
| iPhone 13 | QR scanned by camera, then a landing page button | `https://claude.ai/new?q=` | Yes | Yes | No |
| iPhone 13 | QR scanned by camera, straight to the URL | `https://claude.ai/new?q=` | Yes | **No, message lost** | No |
| iPhone 13 | QR scanned by camera, straight to the URL | `claude://claude.ai/new?q=` | Yes | Yes | No |
| Android | App installed, signed out, private Chrome tab | `https://claude.ai/new?q=` | No, stayed in the browser | **No, went to the login page** | No |
| Android | Accents, € and line breaks | `https://claude.ai/new?q=` | Yes | Yes, exact | No |
| Android | QR scanned by camera, straight to the URL | `https://claude.ai/new?q=` | Yes | Yes | No |
| Android | QR scanned by camera, straight to the URL | `claude://claude.ai/new?q=` | Yes | Yes | No |
| MacBook Air | Web, signed in | `https://claude.ai/new?q=` | n/a | Yes, with a warning | No |
| MacBook Air | Web, signed out | `https://claude.ai/new?q=` | n/a | Yes, kept through sign-in | No |

Three things stand out:

- **Claude never sent a prefilled message on its own** in any of these tests, signed in or out. ChatGPT, Perplexity and Mistral did in some cases (see the [compatibility status](https://github.com/ail-spec/ail/blob/main/compatibility/STATUS.md)).
- **On the Mac, Claude showed a warning** above the prefilled prompt: "Use caution before running this prompt. Malicious content could trick Claude into attempting harmful actions or sharing your data." Expect your users to see it.
- **The web URL can lose the message on a phone**: on the iPhone when the camera opened the link directly (the app opened with an empty box), and on Android when signed out (login page). Going through a page that shows the message first, and copies it, avoided the iPhone case.

## Why the web link can open the iOS app

`claude.ai` publishes an Apple app-site-association file that lists `/new` among the paths the Claude iOS apps handle ([file](https://claude.ai/.well-known/apple-app-site-association), read 14 December 2026). That is why `https://claude.ai/new?q=` can jump into the app on an iPhone. The file is routing configuration: it says nothing about what the app does with `q`, so it is not documentation of the prefill.

## "But I read it stopped working"

Some pages say it broke. For example, the [starlight-llm-actions concepts page](https://holdenhewett.github.io/starlight-llm-actions/getting-started/concepts/) claims `?q=` broke in October 2025, without a source, and uses a copy-and-open approach for Claude instead. Our November 2026 tests contradict that for the devices above, but that is the nature of undocumented behavior: it worked on those dates and devices, and it can change without notice. If you depend on it, re-test it.

Security researchers also used this parameter. Oasis Security's ["Claudy Day" write-up](https://www.oasis.security/blog/claude-ai-prompt-injection-data-exfiltration-vulnerability) describes `/new?q=` as pre-filling the chat box; the hidden-HTML injection it reported was fixed.

## What to build today

1. **Default:** `https://claude.ai/new?q=` + the encoded message. It is the variant with the most passing tests.
2. **Always show the full message** on your page before the person taps, and **copy it to the clipboard** on the same tap. That covers the two failures above (iPhone direct scan, Android signed out) without extra work.
3. **Use `claude://claude.ai/new?q=` only when you know the app is installed**: in a desktop tool for Claude Desktop users (documented), or as an extra button. If the app is missing, a custom scheme simply fails, so it should never be the only link.
4. **Fallback:** `https://claude.ai/new` plus "paste the message".

```js
const message = "Explain this error and suggest a fix:\n\nTypeError: x is undefined";
const q = encodeURIComponent(message);

const webLink = `https://claude.ai/new?q=${q}`;          // observed, undocumented
const desktopLink = `claude://claude.ai/new?q=${q}`;     // documented for Claude Desktop

button.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(message); } catch {}
  location.href = webLink;
});
```

[AIL](https://ail-spec.github.io/ail/), an open v0.1 proposal for assistant links, describes these as three launch variants (`claude-web-q`, `claude-native-scheme`, `claude-open`) with their evidence levels, so a link can declare the message once and each app can pick what works. You don't need it to use the URLs above.

## Test it yourself

The rows above are one phone of each kind and one laptop. The tests that are still missing (Claude Desktop with the web URL, the iOS app signed out, a long prompt of about 1,800 characters) are listed in the [test protocol](https://github.com/ail-spec/ail/blob/main/compatibility/PROTOCOL.md). Results from other devices are welcome.

## FAQ

**Does Claude send the message automatically?**
Not in any of our tests (11 Nov 2026, iPhone 13, Android, MacBook Air), signed in or out. The person has to press send.

**Is there an official URL to open Claude with a prompt?**
Only for Claude Desktop: `claude://claude.ai/new?q=` is in Anthropic's help center. The web `claude.ai/new?q=` is not documented.

**How long can the prompt be?**
Anthropic documents truncation at roughly 14,000 characters for the desktop link. For the web URL there is no published limit, and we have not tested long prompts yet.

**Why did my QR code open Claude with an empty box?**
On the iPhone, a direct camera scan of `https://claude.ai/new?q=` opened the app without the message (11 Nov 2026). The `claude://` link, or a landing page that shows and copies the message, worked in the same test.