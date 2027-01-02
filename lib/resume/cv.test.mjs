// Run: node --test lib/resume/cv.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { BLOCK_SHAPES, CV_BLANKS, findBlock, insertBlock, makeBlock, moveBlock, normalizeCv, stepBlock } from "./cv.ts";

const text = (id) => ({ id, type: "text", heading: id, text: "" });
const tree = () => normalizeCv({ blocks: [text("a"), { id: "c", type: "columns", split: "1:2", left: [text("l")], right: [] }, text("b")] }).blocks;
const shape = (blocks) => blocks.map((b) => (b.type === "columns" ? { l: shape(b.left), r: shape(b.right) } : b.id));

test("only CVs pass, and bad values are repaired", () => {
  for (const bad of [null, "x", [], {}, { blocks: "x" }]) assert.equal(normalizeCv(bad), null);
  const cv = normalizeCv({
    style: { accent: "red;}", font: "Comic", textSize: 9999 },
    blocks: [{ type: "nope" }, { type: "constructor" }, { id: "x", type: "levels", hack: 1, levels: [{ label: "Go", level: 99 }] }, { ...text("x"), align: 1 }],
  });
  assert.deepEqual([cv.style.accent, cv.style.font, cv.style.textSize], ["#365fa9", "Arial", 125]);
  assert.equal(cv.blocks.length, 2);
  assert.deepEqual(cv.blocks[0].levels, [{ label: "Go", level: 5 }]);
  assert.equal("hack" in cv.blocks[0], false);
  assert.notEqual(cv.blocks[0].id, cv.blocks[1].id);
});

test("every block can be made and every list has a blank item", () => {
  for (const [type, fields] of Object.entries(BLOCK_SHAPES)) {
    assert.equal(makeBlock(type).type, type);
    for (const [key, value] of Object.entries(fields)) if (Array.isArray(value) && type !== "columns") assert.ok(key in CV_BLANKS, key);
  }
});

test("blocks move within a list, into a column and back out", () => {
  assert.deepEqual(shape(moveBlock(tree(), "a", { container: "root", index: 3 })), [{ l: ["l"], r: [] }, "b", "a"]);
  assert.deepEqual(shape(moveBlock(tree(), "b", { container: "root", index: 0 })), ["b", "a", { l: ["l"], r: [] }]);
  assert.deepEqual(shape(moveBlock(tree(), "a", { container: "c:right", index: 0 })), [{ l: ["l"], r: ["a"] }, "b"]);
  assert.deepEqual(shape(moveBlock(tree(), "l", { container: "root", index: 0 })), ["l", "a", { l: [], r: [] }, "b"]);
  const same = tree();
  assert.equal(moveBlock(same, "a", { container: "root", index: 1 }), same);
});

test("columns never go inside columns", () => {
  const blocks = tree();
  assert.equal(moveBlock(blocks, "c", { container: "c:left", index: 0 }), blocks);
  assert.equal(insertBlock(blocks, makeBlock("columns"), { container: "c:left", index: 0 }), blocks);
  assert.equal(normalizeCv({ blocks: [{ type: "columns", left: [{ type: "columns" }, text("z")], right: [] }] }).blocks[0].left.length, 1);
});

test("arrow keys walk through the columns and stop at the ends", () => {
  let blocks = tree();
  const seen = [];
  for (let i = 0; i < 9; i++) {
    blocks = stepBlock(blocks, "a", 1);
    const at = findBlock(blocks, "a");
    seen.push(`${at.container}/${at.index}`);
  }
  assert.deepEqual(seen.slice(0, 6), ["c:left/0", "c:left/1", "c:right/0", "root/1", "root/2", "root/2"]);
  for (let i = 0; i < 9; i++) blocks = stepBlock(blocks, "a", -1);
  assert.deepEqual(shape(blocks), shape(tree()));
});
