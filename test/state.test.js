const assert = require("node:assert/strict");
const test = require("node:test");

const {
  DEFAULT_STATE,
  applyControlCommand,
  nextFrameIndex,
  previousFrameIndex
} = require("../src/state");

test("starts in idle with recording-friendly defaults", () => {
  assert.equal(DEFAULT_STATE.actionId, "idle");
  assert.equal(DEFAULT_STATE.scale, 2);
  assert.equal(DEFAULT_STATE.speed, 1);
  assert.equal(DEFAULT_STATE.loop, true);
  assert.equal(DEFAULT_STATE.playing, true);
  assert.equal(DEFAULT_STATE.clickThrough, false);
});

test("applies action, playback, speed, scale, and click-through commands", () => {
  let state = applyControlCommand(DEFAULT_STATE, { type: "set-action", actionId: "review" });
  assert.equal(state.actionId, "review");
  assert.equal(state.frameIndex, 0);
  assert.equal(state.playing, true);

  state = applyControlCommand(state, { type: "set-speed", speed: 9 });
  assert.equal(state.speed, 4);

  state = applyControlCommand(state, { type: "set-scale", scale: 0.25 });
  assert.equal(state.scale, 0.25);

  state = applyControlCommand(state, { type: "set-scale", scale: 9 });
  assert.equal(state.scale, 2);

  state = applyControlCommand(state, { type: "toggle-click-through" });
  assert.equal(state.clickThrough, true);

  state = applyControlCommand(state, { type: "toggle-loop" });
  assert.equal(state.loop, false);

  state = applyControlCommand(state, { type: "toggle-playing" });
  assert.equal(state.playing, false);
});

test("steps frames within the current action", () => {
  const state = { ...DEFAULT_STATE, actionId: "waving", frameIndex: 0 };

  assert.equal(nextFrameIndex(state), 1);
  assert.equal(previousFrameIndex(state), 3);
  assert.equal(
    applyControlCommand({ ...state, frameIndex: 3 }, { type: "next-frame" }).frameIndex,
    0
  );
  assert.equal(
    applyControlCommand(state, { type: "previous-frame" }).frameIndex,
    3
  );
});

test("ignores unknown actions and commands", () => {
  const state = applyControlCommand(DEFAULT_STATE, {
    type: "set-action",
    actionId: "missing"
  });
  assert.deepEqual(state, DEFAULT_STATE);
  assert.deepEqual(applyControlCommand(DEFAULT_STATE, { type: "unknown" }), DEFAULT_STATE);
});
