// Run: node --test lib/site-content.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { BLANK_ITEMS, DEFAULT_CONTENT, normalizeContent } from "./site-content.ts";

test("missing or malformed documents fall back to the defaults", () => {
  for (const bad of [undefined, null, "x", 4, []]) assert.deepEqual(normalizeContent(bad), DEFAULT_CONTENT);
});

test("saved values win, unknown keys drop, wrong types fall back", () => {
  const out = normalizeContent({ footerWord: "Hi", hack: 1, about: { line1: 5 }, recommendations: { visible: true } });
  assert.equal(out.footerWord, "Hi");
  assert.equal("hack" in out, false);
  assert.equal(out.about.line1, DEFAULT_CONTENT.about.line1);
  assert.equal(out.recommendations.visible, true);
});

test("an emptied list stays empty and entries are completed", () => {
  const out = normalizeContent({ services: { offerings: [] }, travel: { items: [{ title: "Sylhet" }, null] } });
  assert.deepEqual(out.services.offerings, []);
  assert.deepEqual(out.travel.items, [{ ...BLANK_ITEMS.items, title: "Sylhet" }, BLANK_ITEMS.items]);
});

test("every list has a blank item", () => {
  const walk = (key, v) => {
    if (Array.isArray(v)) { assert.ok(key in BLANK_ITEMS, key); v.forEach((x) => walk("", x)); }
    else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => walk(k, x));
  };
  walk("", DEFAULT_CONTENT);
  Object.entries(BLANK_ITEMS).forEach(([k, x]) => walk(k, x));
});
