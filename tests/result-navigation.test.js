import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const script = await readFile(new URL("../public/result.js", import.meta.url), "utf8");

// Run the shipped result script with a tiny document stub; an invalid barcode
// avoids fetching the index while still exercising its real navigation setup.
function navigation(query) {
  const elements = Object.fromEntries(
    [".back-button", ".secondary-action", ".next-action"].map((key) => [key, {}])
  );
  const document = {
    querySelector: (key) => elements[key],
    getElementById: () => ({ replaceChildren() {} }),
    createElement: () => ({ append() {} }),
    addEventListener() {},
  };
  const window = { PaperScanStore: { parseBarcode: () => null }, addEventListener() {} };
  const location = new URL("https://example.com/paperscan/result.html?" + query);
  vm.runInNewContext(script, { document, window, location, URL, URLSearchParams });
  return {
    back: new URL(elements[".back-button"].href),
    bottomBack: elements[".secondary-action"].href,
    next: new URL(elements[".next-action"].href),
    nextText: elements[".next-action"].textContent,
    backText: elements[".back-button"].textContent,
  };
}

test("code-entry result returns to the previous code and Next starts a new code", () => {
  const {back, bottomBack, next, nextText} = navigation("from=input&barcode=P76193A03232");
  assert.equal(back.pathname, "/paperscan/");
  assert.equal(back.searchParams.get("mode"), "input");
  assert.equal(back.searchParams.get("code"), "P76193A03232");
  assert.equal(bottomBack, back.href);
  assert.equal(next.searchParams.get("mode"), "input");
  assert.equal(next.searchParams.has("code"), false);
  assert.equal(nextText, "Next code");
});

test("library result preserves filters, and does not accept arbitrary return URLs", () => {
  const {back, next, backText} = navigation("from=library&tab=recent&q=Pure+Maths&qualification=IAL&subject=Maths&session=January+2025&redirect=https://example.net");
  assert.deepEqual(Object.fromEntries(back.searchParams), {
    view: "library", tab: "recent", q: "Pure Maths", qualification: "IAL", subject: "Maths", session: "January 2025",
  });
  assert.equal(back.origin, "https://example.com");
  assert.equal(backText, "← Back to library");
  assert.equal(next.searchParams.get("scan"), "1");
});

test("photo returns to photo; legacy links retain scanner behavior", () => {
  const photo = navigation("from=photo&barcode=P76193A");
  assert.equal(photo.back.searchParams.get("mode"), "photo");
  assert.equal(photo.next.searchParams.get("mode"), "photo");
  const legacy = navigation("barcode=P76193A");
  assert.equal(legacy.back.href, "https://example.com/paperscan/");
  assert.equal(legacy.next.searchParams.get("scan"), "1");
});
