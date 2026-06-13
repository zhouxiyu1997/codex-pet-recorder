"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");

const { app, BrowserWindow, ipcMain, screen } = require("electron");

const { ACTIONS, CELL, SCALE, ATLAS, actionById, scaledPetSize } = require("./animation");
const { readPetPackage, validatePetPackage, resolvePetDir } = require("./petPackage");
const { DEFAULT_STATE, applyControlCommand } = require("./state");

let petWindow = null;
let controlWindow = null;
let playbackTimer = null;
let appState = { ...DEFAULT_STATE };
let petPackage = null;
let activePetDir = null;

function appData() {
  return {
    actions: ACTIONS,
    atlas: ATLAS,
    cell: CELL,
    pet: {
      id: petPackage.id,
      displayName: petPackage.displayName,
      description: petPackage.description,
      sourceDir: activePetDir,
      spritesheetUrl: pathToFileURL(petPackage.spritesheetFile).href
    },
    state: appState
  };
}

function broadcastState() {
  for (const win of [petWindow, controlWindow]) {
    if (win && !win.isDestroyed()) {
      win.webContents.send("recorder:state", appState);
    }
  }
}

function resizePetWindow() {
  if (!petWindow || petWindow.isDestroyed()) {
    return;
  }
  const size = scaledPetSize(appState.scale);
  petWindow.setSize(size.width, size.height, false);
}

function applyClickThrough() {
  if (!petWindow || petWindow.isDestroyed()) {
    return;
  }
  petWindow.setIgnoreMouseEvents(appState.clickThrough, { forward: true });
}

function schedulePlayback() {
  if (playbackTimer) {
    clearTimeout(playbackTimer);
    playbackTimer = null;
  }
  if (!appState.playing) {
    return;
  }

  const action = actionById(appState.actionId);
  if (!action) {
    return;
  }
  const delay = Math.max(16, action.durations[appState.frameIndex] / appState.speed);
  playbackTimer = setTimeout(() => {
    const currentAction = actionById(appState.actionId);
    if (!currentAction || !appState.playing) {
      return;
    }

    if (appState.frameIndex >= currentAction.frames - 1) {
      appState = appState.loop
        ? { ...appState, frameIndex: 0 }
        : { ...appState, playing: false };
    } else {
      appState = { ...appState, frameIndex: appState.frameIndex + 1 };
    }

    broadcastState();
    schedulePlayback();
  }, delay);
}

function applyCommand(command) {
  const previousState = appState;
  appState = applyControlCommand(appState, command);
  if (appState !== previousState) {
    resizePetWindow();
    applyClickThrough();
    broadcastState();
    schedulePlayback();
  }
}

function movePetWindow(preset) {
  if (!petWindow || petWindow.isDestroyed()) {
    return;
  }

  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const bounds = display.workArea;
  const [width, height] = petWindow.getSize();
  const margin = 28;
  let x = Math.round(bounds.x + (bounds.width - width) / 2);
  let y = Math.round(bounds.y + (bounds.height - height) / 2);

  if (preset === "bottom-left") {
    x = bounds.x + margin;
    y = bounds.y + bounds.height - height - margin;
  } else if (preset === "bottom-right") {
    x = bounds.x + bounds.width - width - margin;
    y = bounds.y + bounds.height - height - margin;
  } else if (preset === "near-mouse") {
    const point = screen.getCursorScreenPoint();
    x = Math.min(bounds.x + bounds.width - width - margin, Math.max(bounds.x + margin, point.x + 24));
    y = Math.min(bounds.y + bounds.height - height - margin, Math.max(bounds.y + margin, point.y + 24));
  }

  petWindow.setPosition(Math.round(x), Math.round(y), false);
}

function createPetWindow() {
  const size = scaledPetSize(appState.scale);
  const minSize = scaledPetSize(SCALE.min);
  petWindow = new BrowserWindow({
    width: size.width,
    height: size.height,
    minWidth: minSize.width,
    minHeight: minSize.height,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    show: false,
    alwaysOnTop: true,
    hasShadow: false,
    skipTaskbar: true,
    backgroundColor: "#00000000",
    title: "Codex Pet Recorder Pet",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  petWindow.setAlwaysOnTop(true, "screen-saver");
  petWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  petWindow.loadFile(path.join(__dirname, "pet.html"));
  petWindow.once("ready-to-show", () => {
    movePetWindow("center");
    applyClickThrough();
    petWindow.showInactive();
  });
}

function createControlWindow() {
  controlWindow = new BrowserWindow({
    width: 480,
    height: 650,
    minWidth: 420,
    minHeight: 560,
    show: false,
    title: "Codex Pet Recorder Director",
    backgroundColor: "#f7f4ed",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  controlWindow.loadFile(path.join(__dirname, "control.html"));
  controlWindow.once("ready-to-show", () => {
    controlWindow.show();
  });
  controlWindow.on("closed", () => {
    controlWindow = null;
    app.quit();
  });
}

function registerIpc() {
  ipcMain.handle("recorder:get-data", () => appData());
  ipcMain.on("recorder:command", (_event, command) => {
    applyCommand(command);
  });
  ipcMain.on("recorder:position", (_event, preset) => {
    movePetWindow(preset);
  });
}

function bootstrap() {
  activePetDir = resolvePetDir();
  const errors = validatePetPackage(activePetDir);
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  petPackage = readPetPackage(activePetDir);
  registerIpc();
  createPetWindow();
  createControlWindow();
  schedulePlayback();
}

app.whenReady().then(bootstrap).catch((error) => {
  console.error(error);
  app.quit();
});

app.on("window-all-closed", () => {
  app.quit();
});

app.on("before-quit", () => {
  if (playbackTimer) {
    clearTimeout(playbackTimer);
    playbackTimer = null;
  }
});
