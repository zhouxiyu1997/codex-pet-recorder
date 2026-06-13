"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("petRecorder", {
  getData: () => ipcRenderer.invoke("recorder:get-data"),
  sendCommand: (command) => ipcRenderer.send("recorder:command", command),
  sendPosition: (preset) => ipcRenderer.send("recorder:position", preset),
  onState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on("recorder:state", listener);
    return () => ipcRenderer.removeListener("recorder:state", listener);
  }
});
