// Builds the static site into dist/.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { defineTheme, renderMasthead } from "subzerodev-platform-ui-masthead";
import { darkTheme, ecosystem, ecosystemLabel } from "subzerodev-platform-ui-masthead/presets/subzerodev";
import { diagram } from "./diagram.mjs";
import { packages } from "./packages.mjs";

const address = "https://packages.subzerodev.com/";
const overview = "Libraries shared between SubZeroDev's products. Each is developed in its own repository.";
const source = (repo) => `https://github.com/${repo}`;

const theme = defineTheme({ ...darkTheme.tokens, spaceInlineInset: "0" });
if (!theme.ok) throw new Error(JSON.stringify(theme.errors));

const main = (path) => `https://subzerodev.com/${path}`;
const masthead = renderMasthead({
  brand: { text: "SubZeroDev", href: main("") },
  meta: "Professional uncertainty since 2026.",
  slogan: "Well… Why not?",
  ecosystem,
  labels: { ecosystem: ecosystemLabel, localNav: "Site navigation" },
  localNav: [
    ["", "Effortless Action"], ["ecosystem/", "The Echo System"], ["in-the-wild/", "In the Wild"],
    ["contamination/", "Contamination"], ["testimonials/", "Testimonials"], ["consulting/", "Consulting"],
    ["investors/", "For Investors"], ["contact/", "Contact"],
  ].map(([path, label]) => ({ href: main(path), label })),
  theme: theme.value,
});
if (!masthead.ok) throw new Error(JSON.stringify(masthead.errors));

const css = masthead.value.css + readFileSync(new URL("site.css", import.meta.url), "utf8");
const icon = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#111113"/><text x="16" y="23" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" fill="#F3F1EC">0</text></svg>');

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const link = (href, text) => `<a class="link" href="${href}">${escape(text)}</a>`;
const block = (heading, body) => `<div class="stack"><h2>${heading}</h2>${body}</div>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
const tabs = [{ file: "index.html", name: "Overview" }, ...packages];
const footer = [
  [main(""), "SubZeroDev.com"],
  ["https://blog.subzerodev.com/", "Journal"],
  ["https://portfolio.subzerodev.com/", "Portfolio"],
  ["https://github.com/The-Running-Dev?tab=repositories", "Projects"],
  [main("contact/"), "Get in Touch"],
];

function page({ file, title, description, content }) {
  const url = file === "index.html" ? address : address + file;
  const nav = tabs.map((tab) => `<a ${tab.file === file ? 'aria-current="page" ' : ""}href="${tab.file}">${tab.name}</a>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#111113">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<link rel="icon" href="${icon}">
<style>${css}</style>
</head>
<body>
<div class="page">
${masthead.value.html}
<p class="section-title">Packages</p>
<nav class="section-tabs" aria-label="Packages sections">${nav}</nav>
<main class="stack">${content}</main>
<hr class="rule">
<footer class="bar"><p>Trust us… It&#x27;ll be fine. Or not.</p><nav aria-label="Footer links">${footer.map(([href, text]) => link(href, text)).join("")}</nav></footer>
</div>
</body>
</html>
`;
}

const pages = [
  {
    file: "index.html",
    title: "SubZeroDev | Packages",
    description: overview,
    content: `<h1>The Parts Underneath</h1><p>${escape(overview)}</p>` +
      diagram() +
      list(packages.map((item) => `${link(item.file, item.name)}: ${escape(item.line)}`)),
  },
  ...packages.map((item) => ({
    file: item.file,
    title: `SubZeroDev | ${item.name}`,
    description: item.line,
    content: `<h1>${item.name}</h1><p>${escape(item.line)}</p><p>${escape(item.what)}</p>` +
      block("Who It Is For", `<p>${escape(item.who)}</p>`) +
      block("What It Does", list(item.does.map(escape))) +
      (item.used ? block("In Use", `<p>${escape(item.used)}</p>`) : "") +
      block("Where It Stands", `<p>${escape(item.status)}</p><p>${escape(item.limit)}</p>`) +
      `<p>${[...item.links.map(([text, href]) => link(href, text)), link(source(item.repo), "Source on GitHub")].join("<br>")}</p>` +
      `<p>${link("index.html", "All Packages")}</p>`,
  })),
];

const out = new URL("dist/", import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const item of pages) writeFileSync(new URL(item.file, out), page(item));
writeFileSync(new URL("404.html", out), page({
  file: "404.html",
  title: "SubZeroDev | Not Found",
  description: "That page is not here.",
  content: `<h1>Not Here</h1><p>That page does not exist.</p><p>${link("/", "All Packages")}</p>`,
}).replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex"><base href="/">'));
writeFileSync(new URL("robots.txt", out), `User-agent: *\nAllow: /\nSitemap: ${address}sitemap.xml\n`);
writeFileSync(new URL("sitemap.xml", out),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map(({ file }) => `  <url><loc>${file === "index.html" ? address : address + file}</loc></url>\n`).join("") +
  `</urlset>\n`);
console.log(`${pages.length} pages written to dist/`);
