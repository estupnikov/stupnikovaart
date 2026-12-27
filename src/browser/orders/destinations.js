import { zones } from "./tables.js";
export function addDestinations(place) {
  for (const c of Object.keys(zones).sort()) place.add(new Option(c, c));
  place.add(new Option("Other destination", "Other"));
}
export function validPostalCode(country, zip) {
  if (!zip) return true;
  if (country === "United States") return /^\d{5}(-\d{4})?$/.test(zip);
  if (country === "Ukraine") return /^\d{5}$/.test(zip);
  return true;
}
