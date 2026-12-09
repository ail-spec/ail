// Builds the guides section of the site: guides/<slug>.md -> <out>/guides/<slug>/index.html,
// plus a guides index and a sitemap. Run by the Pages workflow after the site is assembled:
//   node scripts/build-guides.mjs _site
//
// A guide is Markdown with optional front matter (title, description, date, updated).
// Without a front-matter title, the first "# " heading is the title; without a description,
// the first paragraph is used. Raw HTML in a guide is shown as text, never rendered.
import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";

export const SITE = "https://ail-spec.github.io/ail";
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const marked = new Marked({ gfm: true });
marked.use({
  renderer: {
    // Raw HTML in a guide is escaped, not rendered.
    html({ text }) {
      return esc(text);
    },
  },
});

// Wide tables scroll inside their own box on small screens.
const wrapTables = (html) => html.replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, "</table></div>");

export function parseGuide(slug, raw) {
  let body = raw.replace(/^﻿/, "");
  const meta = {};
  const fm = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (fm) {
    for (const line of fm[1].split(/\r?\n/)) {
      const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
      if (kv && kv[2] !== "") meta[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim();
    }
    body = body.slice(fm[0].length);
  }
  const h1 = body.match(/^\s*#\s+(.+?)\s*#*\s*$/m);
  const startsWithH1 = /^\s*#\s+/.test(body);
  const title = meta.title || (h1 ? h1[1] : "");
  if (!title) throw new Error(`guides/${slug}.md: needs a front-matter title or a "# " heading`);
  let description = meta.description;
  if (!description) {
    const para = body.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).find((p) => p && !/^(#|\||```|[-*] |\d+\. |>)/.test(p)) ?? "";
    description = para.replace(/[`*_[\]]/g, "").replace(/\((https?:[^)]*)\)/g, "").replace(/\s+/g, " ");
    if (description.length > 160) description = `${description.slice(0, 157).replace(/\s+\S*$/, "")}…`;
  }
  return { slug, title, description, date: meta.date ?? "", updated: meta.updated ?? "", body, hasH1: startsWithH1 };
}

const CSS = `
:root { --bg: #f6f7f6; --surface: #fff; --ink: #18211e; --muted: #5a6762; --line: #d8dfdc; --accent: #0f6b5c; --code: #eef1ef; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111614; --surface: #1a211e; --ink: #e5ebe8; --muted: #9aa8a2; --line: #2e3833; --accent: #4fc2a9; --code: #222b27; color-scheme: dark; }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
main { max-width: 760px; margin: 0 auto; padding: 24px 16px 64px; }
nav { font-size: 14px; margin-bottom: 24px; display: flex; gap: 16px; flex-wrap: wrap; }
a { color: var(--accent); }
h1 { font-size: 30px; line-height: 1.2; margin: 0 0 12px; }
h2 { font-size: 21px; line-height: 1.3; margin: 32px 0 8px; }
h3 { font-size: 17px; margin: 24px 0 6px; }
p, ul, ol, blockquote, .scroll, pre { margin: 0 0 14px; }
.meta { color: var(--muted); font-size: 14px; margin-bottom: 20px; }
code { background: var(--code); border-radius: 4px; padding: 1px 4px; font-size: 0.92em; overflow-wrap: anywhere; }
pre { background: var(--code); border-radius: 8px; padding: 12px; overflow-x: auto; }
pre code { padding: 0; background: none; overflow-wrap: normal; }
blockquote { border-left: 3px solid var(--line); padding-left: 12px; color: var(--muted); }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; min-width: 480px; font-size: 14px; }
th, td { border-bottom: 1px solid var(--line); padding: 8px; text-align: left; vertical-align: top; }
th { color: var(--muted); font-weight: 600; }
.list { list-style: none; padding: 0; }
.list li { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; margin-bottom: 12px; }
.list p { color: var(--muted); margin: 4px 0 0; font-size: 15px; }
footer { margin-top: 40px; color: var(--muted); font-size: 14px; border-top: 1px solid var(--line); padding-top: 16px; }
`;

function page({ title, description, canonical, content }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<style>${CSS}</style>
</head>
<body>
<main>
<nav><a href="${SITE}/">AIL compatibility</a><a href="${SITE}/guides/">Guides</a><a href="https://github.com/ail-spec/ail">GitHub</a></nav>
${content}
<footer>AIL (AI Link) is an open proposal (v0.1) for links that open a person's own AI assistant with a predefined prompt. Compatibility data comes from the <a href="${SITE}/">provider adapters and device tests</a>. Found something out of date? <a href="https://github.com/ail-spec/ail/issues">Open an issue</a>.</footer>
</main>
</body>
</html>
`;
}

export function renderGuide(g) {
  const canonical = `${SITE}/guides/${g.slug}/`;
  const dates = [g.date && `Published ${esc(g.date)}`, g.updated && `updated ${esc(g.updated)}`].filter(Boolean).join(" · ");
  const head = g.hasH1 ? "" : `<h1>${esc(g.title)}</h1>\n`;
  let html = wrapTables(marked.parse(g.body));
  // Show the dates right after the title.
  if (dates) html = g.hasH1 ? html.replace(/<\/h1>/, `</h1>\n<p class="meta">${dates}</p>`) : `<p class="meta">${dates}</p>\n${html}`;
  return page({ title: `${g.title} | AIL`, description: g.description, canonical, content: `<article>\n${head}${html}</article>` });
}

export function buildGuides(srcDir, outDir) {
  const guides = existsSync(srcDir)
    ? readdirSync(srcDir)
        .filter((f) => f.endsWith(".md") && f !== "README.md")
        .map((f) => {
          const slug = f.slice(0, -3);
          if (!SLUG.test(slug)) throw new Error(`guides/${f}: file names must be lowercase words joined by hyphens`);
          return parseGuide(slug, readFileSync(join(srcDir, f), "utf8"));
        })
    : [];
  guides.sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  for (const g of guides) {
    const dir = join(outDir, "guides", g.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), renderGuide(g));
  }
  const items = guides.map((g) => `<li><a href="${SITE}/guides/${g.slug}/"><strong>${esc(g.title)}</strong></a><p>${esc(g.description)}</p></li>`).join("\n");
  mkdirSync(join(outDir, "guides"), { recursive: true });
  writeFileSync(
    join(outDir, "guides", "index.html"),
    page({
      title: "Guides | AIL",
      description: "Practical guides for links and QR codes that open an AI assistant with a prompt, based on tested behavior.",
      canonical: `${SITE}/guides/`,
      content: `<h1>Guides</h1>\n<p class="meta">How-tos for links and QR codes that open an AI assistant with a prompt, based on the AIL compatibility data.</p>\n${guides.length ? `<ul class="list">\n${items}\n</ul>` : "<p>No guides yet.</p>"}`,
    }),
  );
  const urls = [`${SITE}/`, `${SITE}/guides/`, ...guides.map((g) => `${SITE}/guides/${g.slug}/`)];
  writeFileSync(join(outDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
  return guides.map((g) => g.slug);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2] ?? "_site";
  const built = buildGuides("guides", out);
  console.log(`Built ${built.length} guide(s) into ${out}/guides`);
}
