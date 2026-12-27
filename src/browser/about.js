import { inspectPainting } from "./viewer.js";

document.querySelectorAll(".cutout a").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      const d = document.querySelector(a.hash);
      document.querySelectorAll(".talk details").forEach((x) => (x.open = x === d));
      d.querySelector("summary").focus({ preventScroll: true });
      d.scrollIntoView({ block: "nearest" });
    }),
);

document.getElementById("fresh-hell")?.addEventListener("click", function (e) {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  inspectPainting("fresh HELL · Arboreal Literary Magazine", this.href);
});
