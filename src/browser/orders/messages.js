export const usDiscount = 20;
export function orderText(art, action, months, quote) {
  const buy = action === "Buy original";
  const lines =
    buy || action === "Reservation request" ? [] : ["Hi Tania,", "", action + " — " + art.name];
  if (action === "Print enquiry")
    lines.push("Can I buy a print? What sizes and prices are available?");
  else if (action !== "Question") {
    if (!buy && action !== "Reservation request") lines.push("Original · €" + art.price);
    if (action === "Instalment plan")
      lines.push(
        months +
          " monthly payments of about €" +
          (art.price / months).toFixed(2) +
          " before shipping and any discount.",
      );
    if (quote?.country) {
      lines.push([quote.country, quote.zip].filter(Boolean).join(" "));
      if (quote.country === "United States") {
        lines.push(
          action === "Buy original"
            ? "Please confirm the " + usDiscount + "% US discount on the painting."
            : "Does the " + usDiscount + "% US discount apply to this request?",
        );
      }
      if (buy && quote.carrier)
        lines.push(quote.carrier + " · estimated shipping €" + quote.amount.toFixed(2));
    }
    if (action === "Instalment plan") lines.push("We’ll agree on shipping after my last payment.");
  }
  return lines.join("\r\n");
}

export function composeMessage(art, action, note, body) {
  const suffix = body ? "\r\n\r\n" + body : "";
  if (action === "Reservation request") {
    return (
      "Hi Tania,\r\n\r\nCould you please reserve “" +
      art.name +
      "” for me until " +
      (note.trim() || "…") +
      "?\r\n\r\nThank you!" +
      suffix
    );
  }
  if (action === "Buy original") return note.replace(/\r?\n/g, "\r\n") + suffix;
  return body + "\r\n\r\n" + note;
}
