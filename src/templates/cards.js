import { escape } from "./layout.js";
import { email, imageBase } from "../config.js";

const sizes = {
  normal: "(max-width:760px) 43vw, (max-width:1100px) 45vw, 400px",
  hero: "(max-width:760px) 55vw, (max-width:1340px) 46vw, 610px",
  wide: "(max-width:760px) 90vw, 540px",
  related: "(max-width:760px) 43vw, 290px",
  painting: "(max-width:760px) 90vw, (max-width:1150px) 54vw, 720px",
  portrait: "(max-width:760px) 60vw, 380px",
};

export const dimensions = (art) => (art.round ? "Ø " + art.size[0] : art.size.join(" × ")) + " cm";

export function picture(art, variant, lazy = false) {
  const base = imageBase(art);
  const { width, height } = art;
  const main = ["painting", "portrait"].includes(variant);
  const srcset = [400, 800].filter((w) => w < width).map((w) => `${base}-${w}.webp ${w}w`);
  srcset.push(`${base}.webp ${width}w`);
  const priority = main ? ' fetchpriority="high" id="mainpic"' : lazy ? ' loading="lazy"' : "";
  const alt = (main && art.detailAlt) || art.alt;
  return `<img src="${base}-400.webp" srcset="${srcset.join(", ")}" sizes="${sizes[variant]}"${priority} alt="${escape(alt)}" width="${width}" height="${height}">`;
}

export function card(art, variant = "normal", lazy = false) {
  const status = { sold: "Sold · ", reserved: "Reserved · ", available: "" }[art.status];
  return `<a class="card" href="${art.slug}.html">${picture(art, variant, lazy)}<div><span>${escape(art.name)}</span><b>${status}€${art.price}</b></div><small>${art.artists ? escape(art.artists) + "<br>" : ""}${dimensions(art)} · ${art.year}</small></a>`;
}

export function renderPage(source, slug, catalog, wall) {
  return source
    .replaceAll("{{email}}", email)
    .replace("{{wall}}", () =>
      wall
        .map((id) => catalog.get(id))
        .filter((a) => slug !== "available" || a.status === "available")
        .map((a, i) => card(a, "normal", i >= 2))
        .join("\n"),
    )
    .replace(/{{card ([\w-]+)(?:\s+(wide|hero))?(\s+lazy)?}}/g, (_, id, variant, lazy) =>
      card(catalog.get(id), variant, lazy),
    );
}
