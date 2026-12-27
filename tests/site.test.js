import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { siteUrl, productionUrl } from "../src/config.js";
import { renderPage, card } from "../src/templates/cards.js";
import { painting } from "../src/templates/painting.js";

const read = (file) => readFileSync(file, "utf8");
const content = (path) => JSON.parse(read("src/content/" + path + ".json"));
const records = content("paintings");
const catalog = new Map(records.map((a) => [a.slug, a]));
const pages = readdirSync(".").filter((file) => file.endsWith(".html"));

test("Published pages match the current catalog and page list", () => {
  const routes = [...catalog.keys(), ...Object.keys(content("pages")), "404", "artwork"];
  assert.deepEqual(pages.sort(), routes.map((slug) => slug + ".html").sort());
  for (const file of pages) {
    const html = read(file);
    assert.doesNotMatch(html, /\son\w+\s*=|{{|<script>/i, file);
    const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, file + " has duplicate ids");
  }
});

function checkLinks(root, origin, documents) {
  const errors = [];
  function check(from, url) {
    if (url.startsWith(origin)) url = url.slice(origin.length) || "index.html";
    if (/^(?:https?:|mailto:|tel:)/.test(url) || url === new URL(origin).pathname) return;
    const [path, id] = url.split("#");
    const target = path ? resolve(dirname(from), path.split("?")[0]) : from;
    if (
      relative(root, target).startsWith("..") || !existsSync(target) ||
      (id && target.endsWith(".html") && !read(target).includes('id="' + id + '"'))
    )
      errors.push(from + " → " + url);
  }
  const styles = readdirSync(join(root, "assets/css")).map((file) => "assets/css/" + file);
  for (const name of [...documents, ...styles]) {
    const file = join(root, name);
    const text = read(file);
    for (const [, url] of text.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) check(file, url);
    for (const [, url] of text.matchAll(/url\(["']?([^)"']+)["']?\)/g)) check(file, url);
    for (const [, srcset] of text.matchAll(/srcset="([^"]+)"/g)) {
      for (const entry of srcset.split(",")) check(file, entry.trim().split(/\s+/)[0]);
    }
    for (const [, url] of text.matchAll(/property="og:(?:image|url)" content="([^"]+)"/g))
      check(file, url);
  }
  assert.deepEqual(errors, []);
}

test("Local links, fragments, embeds and responsive image candidates resolve", () => {
  checkLinks(".", siteUrl, [...pages, "legacy/styles.css"]);
});

test("The Hostinger directory is self-contained and only includes public routes", () => {
  const routes = [...catalog.keys(), ...Object.keys(content("pages"))].map((slug) => slug + ".html");
  const published = [...routes, "404.html"];
  assert.deepEqual(readdirSync("public").sort(), [
    ...published, "assets", "Tania-Stupnikova-Statement-CV.pdf", ".htaccess", "sitemap.xml", "robots.txt",
  ].sort());
  checkLinks("public", productionUrl, published);
  const missing = read("public/404.html");
  assert.ok(missing.includes('<base href="/"'));
  assert.ok(missing.includes('content="noindex"'));
  assert.match(read("public/.htaccess"), /^ErrorDocument 404 \/404\.html$/m);
});

test("Production metadata and sitemap agree while GitHub Pages stays noindex", () => {
  const urls = [];
  for (const file of pages.filter((name) => !["404.html", "artwork.html"].includes(name))) {
    const url = productionUrl + (file === "index.html" ? "" : file);
    urls.push(url);
    const html = read("public/" + file);
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'), file);
    assert.ok(html.includes('property="og:url" content="' + url + '"'), file);
    assert.ok(html.includes('property="og:image" content="' + productionUrl), file);
    assert.ok(!html.includes(siteUrl) && !html.includes("noindex"), file);
    assert.ok(read(file).includes('content="noindex"'), file);
  }
  const sitemap = read("public/sitemap.xml");
  const listed = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  assert.deepEqual(listed.sort(), urls.sort());
  assert.ok(read("public/robots.txt").includes("Sitemap: " + productionUrl + "sitemap.xml"));
});

test("Wall order and availability follow the catalog", () => {
  for (const page of ["works", "available"]) {
    const actual = Array.from(
      read(page + ".html").matchAll(/class="card" href="([^"]+)\.html"/g),
      (m) => m[1],
    );
    const expected = content("wall").filter(
      (id) => page === "works" || catalog.get(id).status === "available",
    );
    assert.deepEqual(actual, expected);
  }
});

test("A hold or sale removes purchase controls and keeps the original price", () => {
  const art = { ...records[0], name: "A & B <study>", price: 123 };
  const story = content("stories/" + art.slug);
  for (const status of ["available", "reserved", "sold"]) {
    const item = { ...art, status };
    const html = painting(item, story, catalog);
    assert.match(html, /A &amp; B &lt;study&gt;/);
    assert.match(card(item), /€123/);
    assert.equal(html.includes('data-request="buy"'), status === "available");
    assert.equal(html.includes('data-request="reserve"'), status === "available");
    assert.equal(html.includes("data-monthly"), status === "available");
    assert.equal(html.includes('data-request="print"'), status !== "reserved");
    assert.ok(html.includes('data-request="question"'));
    const available = renderPage("{{wall}}", "available", new Map([[art.slug, item]]), [art.slug]);
    assert.equal(Boolean(available), status === "available");
  }
});
