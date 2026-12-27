import { paintings, artFor, currentArt } from "../catalog.js";
import { estimate } from "./shipping.js";
import { usDiscount } from "./messages.js";
import { addDestinations, validPostalCode } from "./destinations.js";
import { reviewRequest } from "./request.js";
import { quotes } from "./quotes.js";
export function initDelivery() {
  const dlg = document.createElement("dialog");
  dlg.className = "helper";
  dlg.setAttribute("aria-labelledby", "helperTitle");
  dlg.innerHTML = `<div class="bar"><em id="helperTitle">Delivery from Košice</em><button class="close" aria-label="Close">×</button></div>
 <form id="delivery">
 <label>Painting<select id="piece" required><option value="">Choose a painting</option></select></label>
 <label>Country<select id="place" required><option value="">Choose a country</option></select></label>
 <div role="status" id="usNotice" hidden style="margin:10px 0;padding:9px 13px;border-left:2px solid #977b57;background:#efe2c780"><span style="font:24px/1.2 Hand">For US buyers*</span><br>Slovenská pošta is currently not accepting commercial parcels to the US. To help with FedEx shipping costs, I’ll take ${usDiscount}% off the painting when I confirm your order.<small style="display:block;margin-top:5px">* Until postal service resumes. The listed price stays the same here. Shipping is charged separately.</small></div>
 <label hidden id="otherLabel">Country or region<input id="otherCountry" maxlength="80"></label>
 <label>Postal code (optional)<input autocomplete="postal-code" id="code" maxlength="12"></label>
 <button class="solid">Calculate shipping</button></form>
 <div id="estimates" aria-live="polite"></div>
 <small>Estimates use the country and packed size. Your postal code helps me confirm the route. I only ship insured originals. I’ll confirm cover, availability and cost before you pay for delivery. You pay any <a href="collecting.html#customs" class="link">import duties, taxes and clearance fees</a> charged to you on arrival.</small>
 <a class="link" href="collecting.html#delivery-info">Delivery, damage &amp; returns →</a>`;
  document.body.append(dlg);
  const el = (s) => dlg.querySelector(s),
    piece = el("#piece"),
    place = el("#place"),
    code = el("#code"),
    results = el("#estimates");
  for (const a of paintings)
    if (a.status === "available") piece.add(new Option(a.name + " · €" + a.price, a.url));
  addDestinations(place);
  const other = el("#otherCountry");
  const showOffer = () => {
    el("#usNotice").hidden = place.value !== "United States";
    other.required = place.value === "Other";
    el("#otherLabel").hidden = !other.required;
  };
  place.onchange = showOffer;
  el(".close").onclick = () => dlg.close();
  function openShipping() {
    piece.value = currentArt?.status === "available" ? currentArt.url : "";
    results.replaceChildren();
    showOffer();
    dlg.showModal();
    dlg.scrollTop = 0;
    (piece.value ? place : piece).focus();
  }
  el("form").oninput = (e) => {
    results.replaceChildren();
    if (e.target === place) {
      code.value = "";
      showOffer();
    }
    if (e.target !== piece) {
      quotes.clear();
    }
  };
  el("form").onsubmit = (e) => {
    e.preventDefault();
    const art = artFor(piece.value),
      country = place.value,
      zip = code.value.trim();
    results.replaceChildren();
    if (art?.status !== "available" || !country) return;
    if (!validPostalCode(country, zip)) {
      results.textContent = "Please check your postal code.";
      code.focus();
      return;
    }
    const destination = country === "Other" ? other.value.trim() : country;
    if (!destination) {
      other.focus();
      return;
    }
    const quote = { country: destination, zip };
    const lines = estimate(art, country);
    const add = (tag, text, parent = results) => {
      const x = document.createElement(tag);
      x.textContent = text;
      parent.append(x);
      return x;
    };
    add("strong", art.name + " · €" + art.price);
    if (!lines.length) add("p", "I’ll check insured delivery for your country. ");
    results.onchange = null;
    const plan =
      art === currentArt && document.querySelector("#panel:not([hidden]) #estimateMonths");
    if (plan) {
      quotes.set(art.url, quote);
      for (const item of lines) {
        add("p", item.name + " · €" + item.amount.toFixed(2));
        add("small", item.note);
      }
      add(
        "p",
        "Today’s estimates only. We’ll choose a carrier and confirm the shipping cost after your last instalment.",
      );
      const back = add("button", "Back to instalments");
      back.className = "solid";
      back.onclick = () => {
        dlg.close();
        plan.focus();
      };
      results.scrollIntoView({ block: "nearest" });
      return;
    }
    for (const item of lines) {
      const label = add("label", "");
      const radio = add("input", "", label);
      radio.type = "radio";
      radio.name = "carrier";
      radio.checked = lines.length === 1 || (country === "United States" && item === lines[0]);
      label.append(item.name + " · €" + item.amount.toFixed(2));
      add("small", item.note, label);
    }
    const buy = add("button", "Buy");
    buy.className = "solid";
    buy.onclick = () => reviewRequest(art, "Buy original");
    const update = () => {
      const index = Array.from(results.querySelectorAll("input")).findIndex((r) => r.checked);
      const pref = lines[index];
      quotes.set(art.url, { ...quote, carrier: pref?.name, amount: pref?.amount });
    };
    results.onchange = update;
    update();
    add("small", "Review your request before sending. No payment is taken.");
    results.scrollIntoView({ block: "nearest" });
  };
  return openShipping;
}
