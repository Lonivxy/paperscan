import { parseBarcode } from "./barcode.js";

const months = {
  jan: "January", january: "January", feb: "February", february: "February",
  mar: "March", march: "March", apr: "April", april: "April", may: "May",
  jun: "June", june: "June", jul: "July", july: "July", aug: "August", august: "August",
  sep: "September", september: "September", oct: "October", october: "October",
  nov: "November", november: "November", dec: "December", december: "December",
  mayjune: "May/June", mayjunenov: "May/June/November",
};

export function normalizeSession(value) {
  const match = String(value ?? "").trim().match(/^([a-z/]+)\s+(\d{4})$/i);
  if (!match) return value ?? "";
  const month = months[match[1].toLowerCase().replaceAll("/", "")];
  return month ? `${month} ${match[2]}` : value;
}

export function matchingBarcode(query, code) {
  const parsed = parseBarcode(query);
  return parsed?.code === code ? parsed : null;
}

export function matchesLibraryQuery(item, query) {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  if (matchingBarcode(query, item.code)) return true;
  const paper = item.paper;
  const values = [
    item.code, item.barcode, paper?.name, paper?.qualification, paper?.subject,
    paper?.unit, paper?.session, paper?.session && normalizeSession(paper.session),
  ].filter(Boolean).map((value) => value.toLowerCase());
  // Search words independently so "Maths P1 January 2025" also works.
  return term.split(/\s+/).every((word) => values.some((value) => value.includes(word)));
}
