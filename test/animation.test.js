const assert = require("node:assert/strict");
const test = require("node:test");

const {
  ACTIONS,
  ATLAS,
  CELL,
  actionForShortcut,
  scaledPetSize,
  validateActionDefinitions
} = require("../src/animation");

test("defines the Codex pet atlas geometry and all nine action rows", () => {
  assert.deepEqual(ATLAS, { width: 1536, height: 1872, columns: 8, rows: 9 });
  assert.deepEqual(CELL, { width: 192, height: 208 });
  assert.deepEqual(
    ACTIONS.map((action) => action.id),
    [
      "idle",
      "running-right",
      "running-left",
      "waving",
      "jumping",
      "failed",
      "waiting",
      "running",
      "review"
    ]
  );
  assert.equal(ACTIONS[0].durations.length, 6);
  assert.equal(ACTIONS[5].durations.length, 8);
});

test("maps number shortcuts to action rows", () => {
  assert.equal(actionForShortcut("1").id, "idle");
  assert.equal(actionForShortcut("9").id, "review");
  assert.equal(actionForShortcut("0"), null);
});

test("computes stable scaled pet window sizes", () => {
  assert.deepEqual(scaledPetSize(0.2), { width: 38, height: 42 });
  assert.deepEqual(scaledPetSize(1), { width: 192, height: 208 });
  assert.deepEqual(scaledPetSize(2), { width: 384, height: 416 });
  assert.deepEqual(scaledPetSize(5), { width: 384, height: 416 });
});

test("validates row, frame, and duration integrity", () => {
  assert.deepEqual(validateActionDefinitions(ACTIONS), []);
});
