# How to make a QR code that opens an AI assistant with a prompt (tested on real phones, November 2026)

You can encode a URL like `https://chatgpt.com/?q=<your prompt>` in a QR code, and on most phones it will open ChatGPT, Claude, Perplexity or Mistral with your text. None of these URLs are documented by the providers, though. Some of them send the message the moment the page opens, and some lose it at the login screen. For anything printed, the safer pattern is a QR that points to a short page of your own: it shows the full message and lets the person choose an assistant or copy the text.

This guide covers what each assistant does today when a QR or link tries to pass it a prompt, what is different about QR codes specifically, and a pattern that keeps working when a URL breaks. The data comes from the [AIL compatibility table](https://ail-spec.github.io/ail/), device tests run on 11-17 November 2026 on iPhone, Android and desktop.

## What each assistant does with a prompt URL

Evidence levels: **observed** means seen working in device tests, but undocumented and liable to change. **Conflicting** means sources disagree. No provider documents any of these parameters.

| Assistant | URL | Prompt filled | Sent without tapping send | Notes |
| --- | --- | --- | --- | --- |
| ChatGPT | `https://chatgpt.com/?q={prompt}` | Observed (iOS, Android, desktop) | Observed when signed out | Signed in, it only fills the box. Signed out, it is sent immediately. |
| Claude | `https://claude.ai/new?q={prompt}` | Observed (iOS, Android, desktop) | Never, in our tests | Needs login. Android Chrome lost the message at the login page. A direct iOS camera scan lost it too. |
| Gemini | `https://gemini.google.com/app?q={prompt}` | Conflicting | Unknown | Most reports say a browser extension is needed. Default: copy the text, then open Gemini. |
| Perplexity | `https://www.perplexity.ai/search?q={prompt}` | Observed (iOS, Android, desktop) | Observed | Runs the question as soon as it opens. Opens the app if installed. |
| Mistral (Le Chat) | `https://chat.mistral.ai/chat?q={prompt}` | Observed (iOS, Android, desktop) | Observed | Sends at once. Signed out it asks to log in. On iPhone the message didn't appear (to retest). |

Dates: ChatGPT, Claude and Gemini verified 2026-11-11; Perplexity and Mistral 2026-11-17. The full per-device data is in [status.json](https://ail-spec.github.io/ail/status.json).

## What is different about a QR code

A link in a web page and a QR code on a wall look the same to the assistant, but the situation around them is not.

**The person can't read the URL before opening it.** With a link you can at least hover. With a QR, the phone shows a host name for a second and that's it. If the assistant sends the message by itself (ChatGPT signed out, Perplexity, Mistral), the person has just sent text they never saw. That's the same mechanism security researchers used for prompt injection through `?q=` ([Tenable TRA-2025-22](https://www.tenable.com/security/research/tra-2025-22)). On a printed poster you can't control who replaces your sticker.

**The camera app is not a browser.** On iOS, scanning with the camera opens the URL through the system, which may hand it to the native app or to a browser view. In our tests, a direct camera scan of a Claude `?q=` URL opened Claude without the message, while the same URL from a browser kept it.

**Long prompts make dense codes.** A QR code can hold up to about 2,900 bytes, but a URL-encoded prompt of a few hundred words turns into a code with tiny modules that cheap phone cameras struggle to read from a distance, especially when printed small. Keep the URL in the code short. We treat about 2,000 characters as a safe upper limit for the prompt URL itself.

**Printed codes outlive URL formats.** These parameters change without notice (one third-party project reports Claude's `?q=` breaking in October 2025; it worked again in our November 2026 tests). A sticker you print today may be in a museum or a rental for years.

## A pattern that survives

Instead of encoding the assistant URL directly:

1. Point the QR to a short URL you control, for example `https://example.com/q/museum-room-3`.
2. That page shows the full prompt text, so the person sees exactly what will be sent.
3. It offers one button per assistant, built from the URLs above, plus a "Copy and open" option for assistants without a working prefill (Gemini today).
4. Every button also copies the prompt to the clipboard before opening the assistant, which covers the cases where the message is lost at login.
5. You can edit the prompt, or swap a broken URL format, on the server without reprinting anything.

This is also how you avoid choosing one assistant for everyone: the person picks the one they already use and are logged into.

A minimal version of the button logic:

```js
const ASSISTANTS = {
  chatgpt: p => `https://chatgpt.com/?q=${encodeURIComponent(p)}`,
  claude: p => `https://claude.ai/new?q=${encodeURIComponent(p)}`,
  perplexity: p => `https://www.perplexity.ai/search?q=${encodeURIComponent(p)}`,
  mistral: p => `https://chat.mistral.ai/chat?q=${encodeURIComponent(p)}`,
  gemini: () => 'https://gemini.google.com/app', // copy-and-open
};

async function openAssistant(id, prompt) {
  try { await navigator.clipboard.writeText(prompt); } catch {}
  window.location.href = ASSISTANTS[id](prompt);
}
```

Call `openAssistant` from a click handler, since most browsers only allow clipboard writes after a user gesture.

## Describing the link in a portable way

If you build this for more than one project, it helps to keep the prompt and its options as data rather than as hard-coded URLs. AIL (AI Link) is an open proposal (v0.1) for exactly that: a small JSON document with the prompt, the allowed assistants and the safety rules (show the full message, never send it by itself), plus a TypeScript reference library that turns it into the URLs above. It's open source on [GitHub](https://github.com/ail-spec/ail), and the compatibility table is generated from the same provider adapters, so the table and the code stay in sync.

You don't need it to follow this guide. The table and the pattern above work with any QR generator.

## Frequently asked questions

### Can a QR code open the ChatGPT app directly with a prompt?

On iPhone and Android, `https://chatgpt.com/?q=` opened the installed app with the prompt in our November 2026 tests. The app requires an account. There is no documented deep link.

### Why did my ChatGPT QR send the message by itself?

The person scanning was probably signed out. In our tests, signed-out ChatGPT on the web sent the `?q=` message immediately; signed in, it only filled the box.

### Does Gemini support `?q=`?

Reports conflict and we couldn't confirm it. Most working setups use a browser extension. For a QR code, use copy-and-open for Gemini.

### Is there an official way to do this?

Not today. None of the five providers documents a prefill URL, so test on real devices before you print, and keep the destination editable.