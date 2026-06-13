"use strict";

const ATLAS = Object.freeze({
  width: 1536,
  height: 1872,
  columns: 8,
  rows: 9
});

const CELL = Object.freeze({
  width: 192,
  height: 208
});

const SCALE = Object.freeze({
  min: 0.2,
  max: 2,
  default: 2
});

const ACTIONS = Object.freeze([
  Object.freeze({
    id: "idle",
    row: 0,
    frames: 6,
    durations: Object.freeze([280, 110, 110, 140, 140, 320])
  }),
  Object.freeze({
    id: "running-right",
    row: 1,
    frames: 8,
    durations: Object.freeze([120, 120, 120, 120, 120, 120, 120, 220])
  }),
  Object.freeze({
    id: "running-left",
    row: 2,
    frames: 8,
    durations: Object.freeze([120, 120, 120, 120, 120, 120, 120, 220])
  }),
  Object.freeze({
    id: "waving",
    row: 3,
    frames: 4,
    durations: Object.freeze([140, 140, 140, 280])
  }),
  Object.freeze({
    id: "jumping",
    row: 4,
    frames: 5,
    durations: Object.freeze([140, 140, 140, 140, 280])
  }),
  Object.freeze({
    id: "failed",
    row: 5,
    frames: 8,
    durations: Object.freeze([140, 140, 140, 140, 140, 140, 140, 240])
  }),
  Object.freeze({
    id: "waiting",
    row: 6,
    frames: 6,
    durations: Object.freeze([150, 150, 150, 150, 150, 260])
  }),
  Object.freeze({
    id: "running",
    row: 7,
    frames: 6,
    durations: Object.freeze([120, 120, 120, 120, 120, 220])
  }),
  Object.freeze({
    id: "review",
    row: 8,
    frames: 6,
    durations: Object.freeze([150, 150, 150, 150, 150, 280])
  })
]);

function actionForShortcut(key) {
  const index = Number(key) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= ACTIONS.length) {
    return null;
  }
  return ACTIONS[index];
}

function actionById(id) {
  return ACTIONS.find((action) => action.id === id) || null;
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return min;
  }
  return Math.min(max, Math.max(min, number));
}

function scaledPetSize(scale) {
  const safeScale = clampNumber(scale, SCALE.min, SCALE.max);
  return {
    width: Math.round(CELL.width * safeScale),
    height: Math.round(CELL.height * safeScale)
  };
}

function validateActionDefinitions(actions) {
  const errors = [];
  const seenRows = new Set();
  const seenIds = new Set();

  if (!Array.isArray(actions) || actions.length !== ATLAS.rows) {
    errors.push(`expected ${ATLAS.rows} actions`);
    return errors;
  }

  for (const action of actions) {
    if (!action || typeof action.id !== "string" || action.id.length === 0) {
      errors.push("action is missing an id");
      continue;
    }
    if (seenIds.has(action.id)) {
      errors.push(`${action.id} id is duplicated`);
    }
    seenIds.add(action.id);
    if (!Number.isInteger(action.row) || action.row < 0 || action.row >= ATLAS.rows) {
      errors.push(`${action.id} row is outside atlas bounds`);
    }
    if (seenRows.has(action.row)) {
      errors.push(`${action.id} row ${action.row} is duplicated`);
    }
    seenRows.add(action.row);
    if (
      !Number.isInteger(action.frames) ||
      action.frames < 1 ||
      action.frames > ATLAS.columns
    ) {
      errors.push(`${action.id} frame count is outside atlas bounds`);
    }
    if (!Array.isArray(action.durations) || action.durations.length !== action.frames) {
      errors.push(`${action.id} duration count does not match frame count`);
    } else if (action.durations.some((duration) => !Number.isFinite(duration) || duration <= 0)) {
      errors.push(`${action.id} contains an invalid duration`);
    }
  }

  return errors;
}

module.exports = {
  ACTIONS,
  ATLAS,
  CELL,
  SCALE,
  actionById,
  actionForShortcut,
  clampNumber,
  scaledPetSize,
  validateActionDefinitions
};
