"use strict";

const { SCALE, actionById, clampNumber } = require("./animation");

const DEFAULT_STATE = Object.freeze({
  actionId: "idle",
  frameIndex: 0,
  scale: SCALE.default,
  speed: 1,
  loop: true,
  playing: true,
  clickThrough: false
});

function framesForState(state) {
  const action = actionById(state.actionId) || actionById(DEFAULT_STATE.actionId);
  return action.frames;
}

function nextFrameIndex(state) {
  return (state.frameIndex + 1) % framesForState(state);
}

function previousFrameIndex(state) {
  return (state.frameIndex - 1 + framesForState(state)) % framesForState(state);
}

function applyControlCommand(state, command) {
  const current = state || DEFAULT_STATE;
  if (!command || typeof command.type !== "string") {
    return current;
  }

  switch (command.type) {
    case "set-action": {
      if (!actionById(command.actionId)) {
        return current;
      }
      return {
        ...current,
        actionId: command.actionId,
        frameIndex: 0,
        playing: true
      };
    }
    case "set-frame":
      return {
        ...current,
        frameIndex: Math.max(0, Math.min(framesForState(current) - 1, Number(command.frameIndex) || 0)),
        playing: false
      };
    case "next-frame":
      return {
        ...current,
        frameIndex: nextFrameIndex(current),
        playing: false
      };
    case "previous-frame":
      return {
        ...current,
        frameIndex: previousFrameIndex(current),
        playing: false
      };
    case "replay":
      return {
        ...current,
        frameIndex: 0,
        playing: true
      };
    case "set-speed":
      return {
        ...current,
        speed: clampNumber(command.speed, 0.25, 4)
      };
    case "set-scale":
      return {
        ...current,
        scale: clampNumber(command.scale, SCALE.min, SCALE.max)
      };
    case "set-loop":
      return {
        ...current,
        loop: Boolean(command.loop)
      };
    case "toggle-loop":
      return {
        ...current,
        loop: !current.loop
      };
    case "set-playing":
      return {
        ...current,
        playing: Boolean(command.playing)
      };
    case "toggle-playing":
      return {
        ...current,
        playing: !current.playing
      };
    case "set-click-through":
      return {
        ...current,
        clickThrough: Boolean(command.clickThrough)
      };
    case "toggle-click-through":
      return {
        ...current,
        clickThrough: !current.clickThrough
      };
    default:
      return current;
  }
}

module.exports = {
  DEFAULT_STATE,
  applyControlCommand,
  nextFrameIndex,
  previousFrameIndex
};
