import { readFileSync } from "node:fs";
import { imageBase } from "../config.js";
import { card, dimensions, picture } from "./cards.js";
import { escape } from "./layout.js";

const annotations = readFileSync(new URL("./annotations.svg", import.meta.url), "utf8").trim();
const back = '<button class="link" data-back>↑ Back to the painting</button>';
// Paragraphs are trusted editorial HTML, including links and italic titles.
const paragraphs = (lines) => lines.map((line) => `<p>${line}</p>`).join("\n");
const cropSource = (art) => imageBase(art) + (art.width > 800 ? "-800" : "") + ".webp";

export function paintingMeta(art) {
  return {
    slug: art.slug,
    section: "works",
    painting: true,
    title: art.name,
    artists: art.artists,
    description: `${art.alt} · ${art.medium} · ${dimensions(art)}`,
    archive: art.archive,
    image: imageBase(art) + ".webp",
    width: art.width,
    height: art.height,
    alt: art.detailAlt || art.alt,
  };
}

function canvas(art, notes, illustrated) {
  const buy =
    art.status === "available" ? '<button class="handbuy" data-request="buy">Buy</button>' : "";
  const image = picture(art, art.height > art.width * 1.5 ? "portrait" : "painting");
  if (illustrated) {
    const labels = notes
      .map(
        (n, i) =>
          `<a class="note ${n.className}" href="#n${i}" data-note="${i}">${escape(n.label)}</a>`,
      )
      .join("");
    return `<div class="sheet"><button class="art" aria-label="Enlarge ${escape(art.name)}">${image}</button>${buy}<div class="notes">${labels}${annotations}</div></div>`;
  }
  const labels = notes
    .map((n, i) =>
      n.label ? `<a href="#margin-${i}" data-margin="margin-${i}">${escape(n.label)}</a>` : "",
    )
    .join("");
  return `<div class="sheet simple annotated" id="canvas"><div class="margins">${labels}</div><button class="art" aria-label="Enlarge painting">${image}</button>${buy}<a class="look" href="#fragments">A closer look ↝</a></div>`;
}

function purchase(art) {
  const print = '<button class="link" data-request="print">Ask about a print</button>';
  if (art.status === "sold") return `<h2>Sold</h2><p>€${art.price}</p>${print}`;
  const certificate = '<small class="cert">Includes a certificate of authenticity</small>';
  if (art.status === "reserved")
    return `<div class="price">Reserved · €${art.price}</div>${certificate}`;
  return `<div class="price">€${art.price}<div class="orderButtons"><button class="solid" data-request="buy">Buy</button><button class="reserveBtn" data-request="reserve">Reserve</button></div></div>
<small class="cert orderHelp">Buy or reserve by email. No payment here.</small>${certificate}<button type="button" class="ship link">Calculate shipping</button><div class="hint"><button class="link" data-monthly>Pay monthly</button>${print}</div>`;
}

function article(art, intro) {
  const name = escape(art.name);
  const audio = art.audio
    ? `<div class="song"><label for="song">Listen to ${name}</label><audio id="song" controls preload="none" aria-label="${name}, English song" src="${art.audio}"><a href="${art.audio}">Listen to ${name}</a></audio></div>`
    : "";
  const link = intro
    ? `<em>${escape(intro.heading)}</em><p>${escape(intro.text)}</p><a class="link" href="#n0" data-note="0">Read my notes ↓</a>`
    : '<button class="link" data-story>Read the story ↓</button>';
  return `<article><a class="small" href="works.html">← All paintings</a><h1>${name}</h1>
<div class="details">${art.artists ? escape(art.artists) + "<br>" : ""}${escape(art.medium)} · ${dimensions(art)}<br>${art.year} · Košice, Slovakia</div>${audio}${purchase(art)}
<div class="aside">${link}<button class="stamp">Zoom in</button></div><button class="bot" type="button" data-request="question">Ask me about this painting</button></article>`;
}

function journal(art, { notes, details, afterDetails = [] }) {
  const entries = notes.map(
    (n, i) =>
      `<details id="margin-${i}"><summary>${escape(n.title)}</summary>${paragraphs(n.paragraphs)}<a class="link" href="#canvas">↑ Back to the painting</a></details>`,
  );
  const crops = details.map(
    (d) =>
      `<button data-title="${escape(d.title)}"><div style="background-image:url(${cropSource(art)});background-position:${d.position}"></div>${escape(d.title)} +</button>`,
  );
  return `<div class="journal"><em>Notes in the margins</em>${entries.join("\n")}</div><em id="fragments">A closer look</em><div class="frags">${crops.join("")}</div>${paragraphs(afterDetails)}${back}`;
}

function illustratedNotes(art, notes) {
  const entries = notes.map(
    (n, i) =>
      `<details id="n${i}"><summary>${escape(n.title)}</summary><button class="crop" style="background-image:url(${cropSource(art)});background-size:${n.zoom};background-position:${n.position}"><span>Enlarge +</span></button>${paragraphs(n.paragraphs)}<div class="actions"><button data-back>↑ Back to the painting</button><button data-note="${(i + 1) % notes.length}">Next note →</button></div></details>`,
  );
  return `<em>Notes in the margins</em><div id="stories">${entries.join("\n")}</div>`;
}

export function painting(art, content, catalog) {
  const { intro, notes, story, related } = content;
  return `<div class="layout" data-id="${art.image}">${canvas(art, notes, intro)}
${article(art, intro)}</div>
<section id="panel" hidden><button class="close" aria-label="Close" data-close-panel>×</button><div id="panelText"></div><button class="link" data-close-panel>↑ Back to the painting</button></section>
<section class="read${intro ? "" : " long"}"><div class="story" id="story"><em>${escape(art.name)}</em>${paragraphs(story)}${back}</div>
<div>${intro ? illustratedNotes(art, notes) : journal(art, content)}</div></section>
<div class="bar"><em>Meanwhile, elsewhere…</em><a href="available.html">Available now →</a></div>
<div class="strip">${related.map((id) => card(catalog.get(id), "related", true)).join("\n")}</div>`;
}
