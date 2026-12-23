import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// `npm test` builds first; Next.js writes its prerendered pages here.
const built = (file) => readFile(new URL(`../.next/server/app/${file}`, import.meta.url), "utf8");

test("prerenders the home page with its title and link preview", async () => {
  const html = await built("index.html");

  assert.match(html, /<title>Elevation Bible Study/);
  assert.match(html, /<meta property="og:image" content="https:\/\/elevationbiblestudy\.com\/opengraph-image/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
});

test("keeps private areas out of search engines and lists the public pages", async () => {
  const robots = await built("robots.txt.body");
  const sitemap = await built("sitemap.xml.body");

  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /Disallow: \/member/);
  assert.match(sitemap, /<loc>https:\/\/elevationbiblestudy\.com\/studies<\/loc>/);
  assert.doesNotMatch(sitemap, /\/(admin|member)/);
});
