import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estimate } from "../src/browser/orders/shipping.js";
import { zones } from "../src/browser/orders/tables.js";
import { validPostalCode } from "../src/browser/orders/destinations.js";
import { orderText, composeMessage } from "../src/browser/orders/messages.js";

const sample = { name: "Painting", status: "available", price: 720, size: [60, 60], kg: 3 };

test("Postal insurance, bulky surcharge and FedEx dimensional weight", () => {
  const costs = (country) => estimate(sample, country).map((c) => c.amount);
  assert.deepEqual(costs("Slovakia"), [10.6]);
  assert.deepEqual(costs("Czechia"), [18.3, 252.38]);
  assert.deepEqual(costs("Germany"), [31.8, 242.53]);
  assert.deepEqual(costs("United States"), [253.86, 351.24]);
  assert.deepEqual(costs("Other"), []);
  for (const status of ["sold", "reserved"])
    assert.deepEqual(estimate({ ...sample, status }, "Germany"), []);
});

test("Each listed destination returns finite estimates for available paintings", () => {
  const records = JSON.parse(readFileSync("src/content/paintings.json", "utf8"));
  for (const art of records.filter((a) => a.status === "available")) {
    for (const country of Object.keys(zones)) {
      const choices = estimate(art, country);
      assert.ok(choices.length, art.name + " / " + country);
      for (const choice of choices) assert.ok(Number.isFinite(choice.amount) && choice.amount > 0);
    }
  }
});

test("Postal code checks allow an empty field and country-specific formats", () => {
  assert.ok(validPostalCode("United States", ""));
  assert.ok(validPostalCode("United States", "12345-1234"));
  assert.ok(!validPostalCode("United States", "123"));
  assert.ok(validPostalCode("Ukraine", "01001"));
  assert.ok(!validPostalCode("Ukraine", "0100X"));
  assert.ok(validPostalCode("Canada", "K1A 0B1"));
});

test("A selected carrier is included only for purchases", () => {
  const quote = {
    country: "United States",
    zip: "12345",
    carrier: "FedEx International Economy",
    amount: 253.86,
  };
  const buy = orderText(sample, "Buy original", null, quote);
  assert.match(buy, /United States 12345/);
  assert.match(buy, /20% US discount/);
  assert.match(buy, /FedEx International Economy · estimated shipping €253\.86/);
  const monthly = orderText(sample, "Instalment plan", 6, quote);
  assert.match(monthly, /6 monthly payments of about €120\.00/);
  assert.doesNotMatch(monthly, /FedEx/);
  assert.doesNotMatch(orderText(sample, "Reservation request", null, quote), /FedEx/);
  for (const action of ["Question", "Print enquiry"])
    assert.doesNotMatch(orderText(sample, action, null, quote), /12345|FedEx|discount/);
});

test("Reservation dates and editable purchase messages survive email formatting", () => {
  assert.equal(
    composeMessage(sample, "Buy original", "Hello\nTania", "US"),
    "Hello\r\nTania\r\n\r\nUS",
  );
  assert.equal(
    composeMessage(sample, "Reservation request", " 15 January ", ""),
    "Hi Tania,\r\n\r\nCould you please reserve “Painting” for me until 15 January?\r\n\r\nThank you!",
  );
});
