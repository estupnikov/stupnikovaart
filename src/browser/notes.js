function showMargin(id) {
  const panel = document.getElementById(id);
  if (!panel || !panel.matches(".journal details")) return;
  panel.open = true;
  panel.querySelector("summary").focus({ preventScroll: true });
  panel.scrollIntoView({ block: "start" });
}
document.querySelectorAll("[data-margin]").forEach((link) => {
  link.addEventListener("click", () => showMargin(link.dataset.margin));
});
window.addEventListener("hashchange", () => showMargin(location.hash.slice(1)));
showMargin(location.hash.slice(1));

const stories = document.getElementById("stories");
if (stories) {
  const curves = [
    [
      "M65 220 Q36 266 134 286",
      "M718 291 C686 350 545 335 478 330",
      "M460 31 Q409 14 391 79",
      "M224 636 Q258 649 281 565",
    ],
    [
      "M34 51 Q10 111 42 202",
      "M369 429 Q395 300 263 250",
      "M256 40 Q222 20 205 89",
      "M120 429 Q94 341 155 313",
    ],
  ];
  document
    .querySelectorAll("svg.lines:not([style])")
    .forEach(
      (el, k) =>
        (el.innerHTML =
          `<defs><marker id="arrow${k}" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M1 1L8 4 2 8" stroke="#392718" fill="none"/></marker></defs>` +
          curves[k]
            .map(
              (d, i) =>
                `<path d="${d}" marker-end="url(#arrow${k})"/><path class=hit d="${d}" data-note="${i}"/>`,
            )
            .join("")),
    );
  const entries = Array.from(stories.querySelectorAll("details"));
  function note(i) {
    const current = entries[i];
    if (!current) return;
    entries.forEach((d, j) => (d.open = j === i));
    current.querySelector("summary").focus({ preventScroll: true });
    current.scrollIntoView({ block: "start" });
  }
  function openHash() {
    if (/^#n[0-3]$/.test(location.hash)) note(Number(location.hash.slice(2)));
  }
  window.addEventListener("hashchange", openHash);
  openHash();

  document.querySelectorAll("[data-note]").forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      note(Number(link.dataset.note));
    }),
  );
}
