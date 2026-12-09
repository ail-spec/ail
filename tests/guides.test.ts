import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const script = join(__dirname, "../scripts/build-guides.mjs");
const build = (files: Record<string, string>) => {
  const dir = mkdtempSync(join(tmpdir(), "ail-guides-"));
  mkdirSync(join(dir, "guides"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, "guides", name), text);
  execFileSync(process.execPath, [script, "out"], { cwd: dir, stdio: "pipe" });
  return (p: string) => readFileSync(join(dir, "out", p), "utf8");
};

describe("guides", () => {
  it("builds a page per guide, an index and a sitemap", () => {
    const read = build({
      "qr-codes.md": "---\ntitle: \"QR codes: what works\"\ndescription: Short answer.\ndate: 2026-12-01\n---\n\nIntro.\n\n| A | B |\n|---|---|\n| 1 | 2 |\n",
      "buttons.md": "# Open in ChatGPT buttons\n\nAdd a link to `https://chatgpt.com/?q=`. It is not documented.\n\n## Steps\n\nText.\n",
      "README.md": "How to write a guide.",
    });
    const qr = read("guides/qr-codes/index.html");
    expect(qr).toContain("<title>QR codes: what works | AIL</title>");
    expect(qr).toContain('<meta name="description" content="Short answer.">');
    expect(qr).toContain("<h1>QR codes: what works</h1>");
    expect(qr).toContain('<div class="scroll"><table>');
    expect(qr).toContain("Published 2026-12-01");
    const buttons = read("guides/buttons/index.html");
    expect(buttons).toContain("<title>Open in ChatGPT buttons | AIL</title>");
    expect(buttons.match(/<h1>/g)).toHaveLength(1);
    expect(buttons).toContain('content="Add a link to https://chatgpt.com/?q=. It is not documented."');
    expect(read("guides/index.html")).toMatch(/qr-codes\/[\s\S]*buttons\//);
    const sitemap = read("sitemap.xml");
    expect(sitemap).toContain("https://ail-spec.github.io/ail/guides/qr-codes/");
    expect(sitemap).not.toContain("README");
  });

  it("never renders raw HTML from a guide", () => {
    const read = build({ "x.md": "# T\n\n<script>alert(1)</script>\n\nText <b>bold</b>.\n" });
    const html = read("guides/x/index.html");
    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<b>bold</b>");
  });

  it("rejects bad file names and guides without a title", () => {
    expect(() => build({ "Bad_Name.md": "# T\n" })).toThrow();
    expect(() => build({ "no-title.md": "Just text.\n" })).toThrow();
  });
});
