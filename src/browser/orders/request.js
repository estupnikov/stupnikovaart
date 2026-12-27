import { email } from "../../config.js";
import { quotes } from "./quotes.js";
import { composeMessage, orderText } from "./messages.js";
import { zones } from "./tables.js";
import { addDestinations } from "./destinations.js";

const prompts = {
  Question: ["Ask me about this painting", "I’ll reply by email.", "Your question"],
  "Print enquiry": ["Ask about a print", "I’ll check if a print is possible."],
  "Reservation request": [
    "Reserve this painting",
    "I can hold this painting for up to one month for free. I’ll confirm your reservation by email.",
    "Until what date?",
  ],
  "Buy original": [
    "Buy the original",
    "I’ll confirm the price and shipping by email before you pay. Import charges are separate.",
    "Your message (you can change it)",
  ],
  "Instalment plan": ["Pay monthly", "I’ll confirm the details by email. No payment here."],
};

export function reviewRequest(art, action, months) {
  const question = action === "Question",
    print = action === "Print enquiry";
  const original = !question && !print;
  if (!art || (original && art.status !== "available")) return;
  const buy = action === "Buy original",
    hold = action === "Reservation request";
  const saved = original ? quotes.get(art.url) : null;
  const dlg = document.createElement("dialog");
  dlg.className = "helper request";
  dlg.setAttribute("aria-labelledby", "requestTitle");
  dlg.innerHTML = `<div class="bar"><em id="requestTitle"></em><button aria-label="Close" class="close">×</button></div>
 <strong></strong><div class="requestInfo"></div>
 <label class="destination">Country (optional)<select><option value="">Choose a country</option></select></label>
 <label class="custom" hidden>Country or region<input maxlength="80"></label>
 <div class="requestInfo preview" aria-live="polite"></div>
 <label><span></span><textarea rows="3" maxlength="700"></textarea></label>
 <div class="helpLinks"><a class="solid">Open email app</a><button type="button">Copy message</button></div>
 <small role="status"></small><small>Send this message to ${email}. Nothing is sent automatically.</small>`;
  document.body.append(dlg);
  const el = (s) => dlg.querySelector(s),
    place = el("select"),
    other = el("input"),
    note = el("textarea");
  const [title, explanation, label = "Your message (optional)"] = prompts[action];
  el("#requestTitle").textContent = title;
  el("strong").textContent = art.name + (original ? " · €" + art.price : "");
  el(".requestInfo").textContent = explanation;
  el("span").textContent = label;
  if (buy) {
    note.rows = 6;
    note.value =
      "Hi Tania,\n\nI’d like to buy “" + art.name + "”. Is it still available?\n\nThank you!";
    note.parentElement.after(el(".preview"));
  }
  if (hold) {
    note.rows = 1;
    note.placeholder = "e.g. 15 January";
    el(".preview").before(note.parentElement);
  }
  el(".destination").hidden = !original || hold;
  if (original) {
    addDestinations(place);
    if (saved && !hold) {
      place.value = Object.hasOwn(zones, saved.country) ? saved.country : "Other";
      if (place.value === "Other") other.value = saved.country;
    }
  }
  let message;
  const link = el("a");
  const status = el("[role=status]");
  const update = () => {
    el(".custom").hidden = place.value !== "Other";
    const country = place.value === "Other" ? other.value.trim() : place.value;
    const quote = hold ? saved : country === saved?.country ? saved : { country };
    const body = orderText(art, action, months, quote);
    el(".preview").hidden = buy && !body;
    el(".preview").textContent = buy && body ? "Added to your email:\n" + body : body;
    message = composeMessage(art, action, note.value, body);
    if (hold) el(".preview").textContent = message;
    link.href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(action + " — " + art.name) +
      "&body=" +
      encodeURIComponent(message);
    status.textContent = "";
  };

  const valid = () => {
    if (place.value === "Other" && !other.value.trim()) {
      status.textContent = "Please enter your country.";
      other.focus();
      return false;
    }
    if (buy && !note.value.trim()) {
      status.textContent = "Please write a message.";
      note.focus();
      return false;
    }
    if ((hold || question) && !note.value.trim()) {
      status.textContent = hold ? "Please enter a date." : "Please enter your question.";
      note.focus();
      return false;
    }
    return true;
  };
  link.onclick = (e) => {
    if (!valid()) e.preventDefault();
  };
  el(".helpLinks button").onclick = async () => {
    if (!valid()) return;
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = "Copied. Paste into your email app.";
    } catch {
      status.textContent = message;
    }
  };

  place.onchange = other.oninput = note.oninput = update;
  update();
  el(".close").onclick = () => dlg.close();
  dlg.onclose = () => dlg.remove();
  dlg.showModal();
  if (question) note.focus();
}
