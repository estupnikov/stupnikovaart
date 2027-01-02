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

// Keep the answer readable when scripts are disabled.
const ice = document.querySelector("[data-ice-word]");
if (ice) {
  const answer = "INFINITY";
  ice.innerHTML = `Tap the cubes in order.
    <button type="button" class="link" data-enlarge aria-pressed="false">Larger cubes +</button>
    <span class="iceTiles"></span>
    <output aria-live="polite"></output>
    <button type="button" class="link" data-reset>Start again</button>
    <button type="button" class="link" data-reveal>Show the answer</button>`;
  const tiles = ice.querySelector(".iceTiles");
  const status = ice.querySelector("output");
  const reveal = ice.querySelector("[data-reveal]");
  ice.querySelector("[data-enlarge]").addEventListener("click", ({ currentTarget }) => {
    const large = tiles.classList.toggle("large");
    currentTarget.setAttribute("aria-pressed", String(large));
    currentTarget.textContent = large ? "Smaller cubes −" : "Larger cubes +";
  });
  let word = "";
  function render() {
    const done = word === answer;
    status.textContent = done ? "INFINITY. One less job for Gerda." : word.padEnd(8, "·");
    reveal.hidden = done;
    const order = Array.from(tiles.children);
    if (done) {
      for (const letter of answer) {
        const index = order.findIndex((tile) => tile.textContent === letter);
        tiles.append(order.splice(index, 1)[0]);
      }
    } else if (!word) {
      tiles.append(...original);
    }
    for (const tile of tiles.children) tile.disabled = done || tile.hasAttribute("data-used");
  }
  for (const [index, letter] of [..."FINTIINY"].entries()) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.textContent = letter;
    tile.style.setProperty("--cube", ((index % 4) * 100) / 3 + "% " + (index < 4 ? "0%" : "100%"));
    tile.addEventListener("click", () => {
      if (letter !== answer[word.length]) {
        status.textContent = word.padEnd(8, "·") + "  Try another cube";
        return;
      }
      word += letter;
      tile.setAttribute("data-used", "");
      render();
    });
    tiles.append(tile);
  }
  const original = Array.from(tiles.children);
  ice.querySelector("[data-reset]").addEventListener("click", () => {
    word = "";
    for (const tile of tiles.children) tile.removeAttribute("data-used");
    render();
  });
  reveal.addEventListener("click", () => {
    word = answer;
    render();
  });
  render();
}
