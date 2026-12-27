import { postalRates, zones, fedZones, fedEU, fedWorld, usEconomy } from "./tables.js";

function postalBand(country, zone) {
  if (country === "Slovakia") return 0;
  if (country === "Czechia") return 1;
  return zone < 7 ? 2 : 3;
}

export function estimate(art, country) {
  if (!Object.hasOwn(zones, country) || art?.status !== "available" || !art.price) return [];
  const zone = zones[country],
    [a, b] = art.size;
  const length = Math.max(a, b) + 5,
    width = Math.min(a, b) + 5,
    height = 7;
  const mass = art.kg,
    bulky = length + 2 * (width + height) > 200;
  const post = postalRates[postalBand(country, zone)][mass - 1] + (bulky ? 6 : 0);
  const days = {
    Ukraine: "5–16",
    Germany: "4–9",
    Austria: "4–9",
    France: "4–9",
    Poland: "4–9",
    Spain: "4–9",
    Italy: "4–9",
    Hungary: "4–9",
    "United Kingdom": "4–9",
    Switzerland: "4–13",
    Slovakia: "2",
  };
  const insurance = zone && art.price <= 1000 ? (art.price <= 500 ? 2 : 2.8) : null;
  const choices = [];
  if (country !== "United States") {
    const details = insurance
      ? "Includes €" + insurance.toFixed(2) + " for insurance if eligible."
      : "Full cover needs a separate quote.";
    choices.push({
      name: "Slovenská pošta",
      amount: post + (insurance || 0),
      note:
        (days[country]
          ? "About " + days[country] + " working days. "
          : "Transit time on request. ") + details,
    });
  }
  const carrierZone = fedZones.findIndex((group) => group.split("|").includes(country));
  // FedEx bills the greater of actual and dimensional weight, rounded up to 0.5 kg.
  const kg = Math.ceil(2 * Math.max(mass, (length * width * height) / 5000)) / 2;
  const rate = carrierZone < 6 ? fedEU[kg]?.[carrierZone] : fedWorld[kg]?.[carrierZone - 6];
  if (country === "United States" && usEconomy[kg * 2])
    choices.push({
      name: "FedEx International Economy",
      amount: usEconomy[kg * 2],
      note: "Base rate from 4 Jan 2027. Insurance, fuel and other surcharges extra. Typically 2–5 working days, depending on postal codes.",
    });
  if (rate)
    choices.push({
      name: "FedEx International Priority",
      amount: rate,
      note:
        "Base rate from 4 Jan 2027. Typically " +
        (country === "United States" ? "2–3" : "1–3") +
        " working days where available. Insurance, fuel and other surcharges extra.",
    });
  return choices;
}
