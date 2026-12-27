import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { siteUrl } from "../src/config.js";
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

test("Local links, fragments, embeds and responsive image candidates resolve", () => {
  const errors = [];
  function check(from, url) {
    if (url.startsWith(siteUrl)) url = url.slice(siteUrl.length) || "index.html";
    if (/^(?:https?:|mailto:|tel:|\/stupnikovaart\/$)/.test(url)) return;
    const [path, id] = url.split("#");
    const target = path ? join(dirname(from), path.split("?")[0]) : from;
    if (
      !existsSync(target) ||
      (id && target.endsWith(".html") && !read(target).includes('id="' + id + '"'))
    )
      errors.push(from + " → " + url);
  }
  const styles = readdirSync("assets/css").map((file) => "assets/css/" + file);
  for (const file of [...pages, ...styles, "legacy/styles.css"]) {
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
