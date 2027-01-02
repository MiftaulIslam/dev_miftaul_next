// Run: node --test lib/blog/doc.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { cleanDoc, docFromText, headingsOf, isOwnImage, isSafeLink, nodeText, youtubeId } from "./doc.ts";

const doc = (...content) => ({ type: "doc", content });
const p = (text, marks) => ({ type: "paragraph", content: [{ type: "text", text, marks }] });

test("unknown nodes, scripts and outside images are dropped", () => {
  const out = cleanDoc(doc(p("ok"), { type: "script", content: [p("x")] }, { type: "image", attrs: { src: "https://evil.test/a.png" } }, { type: "image", attrs: { src: "/a.png", onerror: "x", size: "huge" } }));
  assert.equal(out.content.length, 2);
  assert.deepEqual(out.content[1].attrs, { src: "/a.png", alt: "", caption: "", size: "normal", width: 0, height: 0 });
});

test("unsafe links lose the link and keep the text", () => {
  const out = cleanDoc(doc(p("a", [{ type: "link", attrs: { href: "javascript:alert(1)" } }, { type: "bold" }]), p("b", [{ type: "link", attrs: { href: "https://x.test", class: "y" } }])));
  assert.deepEqual(out.content[0].content[0].marks, [{ type: "bold" }]);
  assert.deepEqual(out.content[1].content[0].marks, [{ type: "link", attrs: { href: "https://x.test" } }]);
  for (const bad of ["//evil.test", "/\\evil.test", " javascript:x", "data:text/html,x", 4, null]) assert.equal(isSafeLink(bad), false, String(bad));
  for (const bad of ["//evil.test/a.png", "https://a.public.blob.vercel-storage.com.evil.test/uploads/a.png", ""]) assert.equal(isOwnImage(bad), false, bad);
});

test("malformed bodies become empty documents", () => {
  for (const bad of [null, undefined, "x", 3, [], { content: "x" }, doc(null, 3, { type: "text" })]) assert.deepEqual(cleanDoc(bad), doc());
});

test("youtube ids come out of every address form and nothing else", () => {
  for (const url of ["https://youtu.be/dQw4w9WgXcQ", "https://www.youtube.com/watch?t=3&v=dQw4w9WgXcQ", "https://www.youtube.com/shorts/dQw4w9WgXcQ"]) assert.equal(youtubeId(url), "dQw4w9WgXcQ");
  assert.equal(youtubeId("https://vimeo.com/12345678901"), "");
});

test("headings get unique ids, and text keeps word breaks", () => {
  const h = (text) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
  assert.deepEqual(headingsOf(cleanDoc(doc(h("The fix"), h("The fix!"), h("বাংলা")))).map((x) => x.id), ["the-fix", "the-fix-2", "বাংলা"]);
  assert.equal(nodeText(docFromText("one\n\ntwo words")), "one\ntwo words");
});
