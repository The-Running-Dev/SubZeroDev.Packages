import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { packages } from "../packages.mjs";

const read = (file) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
const files = ["index.html", ...packages.map((item) => item.file)];

test("every package has a page, listed on the overview and in the sitemap", () => {
  for (const { file } of packages) {
    assert.ok(read("index.html").includes(`href="${file}"`), file);
    assert.ok(read("sitemap.xml").includes(`/${file}</loc>`), file);
  }
});

test("every page has one heading, one canonical address and no broken local link", () => {
  for (const file of files) {
    const html = read(file);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${file}: h1`);
    assert.equal(html.match(/rel="canonical"/g)?.length, 1, `${file}: canonical`);
    for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]*)"/g)) {
      if (!href.startsWith("https://")) assert.ok(existsSync(new URL(`../dist/${href}`, import.meta.url)), `${file}: ${href}`);
    }
  }
});
