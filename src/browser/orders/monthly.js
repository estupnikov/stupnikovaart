import { focusSection } from "../navigation.js";
import { reviewRequest } from "./request.js";

export function showPlan(art, openShipping) {
  const price = art.price;
  const panel = document.querySelector("#panel");
  panel.querySelector("#panelText").innerHTML =
    `<em>Pay monthly</em><div class="message">Choose a plan for the painting. Shipping is separate. <label>Months <select id="estimateMonths"><option>3</option><option selected>6</option><option>12</option></select></label>About €<span id=estimate>${(price / 6).toFixed(2)}</span> a month. After your first payment, I keep the painting here for you. I won’t send it to an exhibition without your agreement. Shipping is an estimate today. We’ll choose a carrier after the last instalment and you’ll pay for delivery separately before I ship.</div><div class="actions"><button class="solid">Check message</button><button data-shipping>Calculate shipping</button></div><div class="hint">No payment is taken here. <a class="link" href="collecting.html#originals">How to order</a> · <a class="link" href="collecting.html#returns">Returns</a></div>`;
  const months = panel.querySelector("#estimateMonths");
  months.addEventListener(
    "change",
    () => (panel.querySelector("#estimate").textContent = (price / months.value).toFixed(2)),
  );
  panel
    .querySelector(".solid")
    .addEventListener("click", () => reviewRequest(art, "Instalment plan", months.value));
  panel.querySelector("[data-shipping]").addEventListener("click", openShipping);
  panel.hidden = false;
  focusSection(panel);
}
