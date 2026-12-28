import test from "node:test";
import assert from "node:assert/strict";
import { matchingBarcode, matchesLibraryQuery, normalizeSession } from "../src/lib/library-search.js";

const item = {
  code: "P76193A",
  paper: { name: "Pure Mathematics P1", qualification: "IAL", subject: "Maths", unit: "WMA11/01", session: "Jan 2025" },
};

test("library search matches full or spaced barcodes and retains page metadata", () => {
  assert.ok(matchesLibraryQuery(item, "P76193A03232"));
  assert.ok(matchesLibraryQuery(item, "*p76193a 03232*"));
  assert.deepEqual(matchingBarcode("P76193A03232", item.code), { code: item.code, page: 32, total: 32 });
  assert.equal(matchingBarcode("P76193A03332", item.code), null);
  assert.equal(matchesLibraryQuery(item, "P76193A03332"), false);
  assert.equal(matchesLibraryQuery(item, "P76194A03232"), false);
});

test("session spelling aliases share a label without merging distinct sessions", () => {
  assert.equal(normalizeSession("Jan 2025"), normalizeSession("January 2025"));
  assert.equal(normalizeSession("Oct 2024"), normalizeSession("October 2024"));
  assert.equal(normalizeSession("Nov 2024"), normalizeSession("November 2024"));
  assert.equal(normalizeSession("MAY 2025"), normalizeSession("May 2025"));
  assert.equal(normalizeSession("MayJune 2025"), "May/June 2025");
  assert.notEqual(normalizeSession("May 2025"), normalizeSession("June 2025"));
});

test("library search supports combined metadata and normalized session spelling", () => {
  assert.ok(matchesLibraryQuery(item, "Maths P1 January 2025"));
  assert.ok(matchesLibraryQuery(item, "WMA11/01"));
  assert.ok(matchesLibraryQuery(item, "Jan 2025"));
  assert.equal(matchesLibraryQuery(item, "Maths P1 June 2025"), false);
  assert.ok(matchesLibraryQuery({ code: item.code, barcode: "P76193A03232" }, "P76193A03232"));
});

test("a separate year filters sessions without setting a barcode page", () => {
  assert.equal(matchingBarcode("P76193A 2025", item.code), null);
  assert.ok(matchesLibraryQuery(item, "P76193A 2025"));
  assert.equal(matchesLibraryQuery({ ...item, barcode: "P76193A2024" }, "P76193A 2024"), false);
  assert.deepEqual(matchingBarcode("P76193A2025", item.code), { code: item.code, page: 20, total: 25 });
});
