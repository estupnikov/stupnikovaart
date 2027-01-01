import { imageBase } from "../config.js";
import "./about.js";
import "./exhibitions.js";
import "./notes.js";
import { paintings, currentArt } from "./catalog.js";
import { focusSection } from "./navigation.js";
import { inspectPainting } from "./viewer.js";
import { initDelivery } from "./orders/delivery.js";
import { showPlan } from "./orders/monthly.js";
import { reviewRequest } from "./orders/request.js";

document.querySelector("[data-travel]").addEventListener("click", () => {
  const others = paintings.filter((art) => art !== currentArt);
  if (others.length) location.href = others[Math.floor(Math.random() * others.length)].url;
});

// Reuse the same form and quote for the entire visit to a page.
let shipping;
function openShipping() {
  shipping ??= initDelivery();
  shipping();
}
document
  .querySelectorAll(".ship")
  .forEach((button) => button.addEventListener("click", openShipping));

function bindPainting(art) {
  const src = imageBase(art) + ".webp";
  const onClick = (selector, action) =>
    document
      .querySelectorAll(selector)
      .forEach((button) => button.addEventListener("click", () => action(button)));
  onClick(".art,.stamp", () => inspectPainting(art.name, src));
  onClick(".frags [data-title], .journal button[data-title]", (button) =>
    inspectPainting(button.dataset.title, src, button.firstElementChild),
  );
  onClick("#stories .crop", (crop) =>
    inspectPainting(crop.closest("details").querySelector("summary").textContent, src, crop),
  );
  onClick("[data-story]", () => focusSection(document.getElementById("story")));
  onClick("[data-back],[data-close-panel]", (button) => {
    if (button.hasAttribute("data-close-panel")) document.getElementById("panel").hidden = true;
    document.querySelector(".art").focus({ preventScroll: true });
    scrollTo(0, 0);
  });
  const actions = {
    buy: "Buy original",
    reserve: "Reservation request",
    print: "Print enquiry",
    question: "Question",
  };
  onClick("[data-request]", (button) => reviewRequest(art, actions[button.dataset.request]));
  onClick("[data-monthly]", () => showPlan(art, openShipping));
}
if (currentArt) bindPainting(currentArt);
