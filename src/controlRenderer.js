"use strict";

(async function main() {
  const data = await window.petRecorder.getData();
  let state = data.state;

  const actionGrid = document.getElementById("action-grid");
  const currentAction = document.getElementById("current-action");
  const playbackStatus = document.getElementById("playback-status");
  const petDescription = document.getElementById("pet-description");
  const togglePlaying = document.getElementById("toggle-playing");
  const previousFrame = document.getElementById("previous-frame");
  const nextFrame = document.getElementById("next-frame");
  const replay = document.getElementById("replay");
  const loop = document.getElementById("loop");
  const clickThrough = document.getElementById("click-through");
  const speed = document.getElementById("speed");
  const speedOutput = document.getElementById("speed-output");
  const scale = document.getElementById("scale");
  const scaleOutput = document.getElementById("scale-output");

  petDescription.textContent = data.pet.description || data.pet.displayName;

  for (const [index, action] of data.actions.entries()) {
    const button = document.createElement("button");
    button.className = "action-button";
    button.type = "button";
    button.dataset.actionId = action.id;
    button.textContent = `${index + 1}. ${action.id}`;
    button.addEventListener("click", () => {
      send({ type: "set-action", actionId: action.id });
    });
    actionGrid.appendChild(button);
  }

  togglePlaying.addEventListener("click", () => send({ type: "toggle-playing" }));
  previousFrame.addEventListener("click", () => send({ type: "previous-frame" }));
  nextFrame.addEventListener("click", () => send({ type: "next-frame" }));
  replay.addEventListener("click", () => send({ type: "replay" }));
  loop.addEventListener("change", () => send({ type: "set-loop", loop: loop.checked }));
  clickThrough.addEventListener("change", () =>
    send({ type: "set-click-through", clickThrough: clickThrough.checked })
  );
  speed.addEventListener("input", () => send({ type: "set-speed", speed: Number(speed.value) }));
  scale.addEventListener("input", () => send({ type: "set-scale", scale: Number(scale.value) }));

  for (const button of document.querySelectorAll("[data-position]")) {
    button.addEventListener("click", () => {
      window.petRecorder.sendPosition(button.dataset.position);
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.type === "range") {
      return;
    }

    const numericAction = data.actions[Number(event.key) - 1];
    if (numericAction) {
      event.preventDefault();
      send({ type: "set-action", actionId: numericAction.id });
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      send({ type: "toggle-playing" });
    } else if (event.key === "[") {
      event.preventDefault();
      send({ type: "previous-frame" });
    } else if (event.key === "]") {
      event.preventDefault();
      send({ type: "next-frame" });
    } else if (event.key.toLowerCase() === "c") {
      event.preventDefault();
      send({ type: "toggle-click-through" });
    }
  });

  window.petRecorder.onState((nextState) => {
    state = nextState;
    render();
  });

  render();

  function send(command) {
    window.petRecorder.sendCommand(command);
  }

  function render() {
    currentAction.textContent = `${state.actionId} / frame ${state.frameIndex + 1}`;
    playbackStatus.textContent = state.playing ? "Playing" : "Paused";
    playbackStatus.classList.toggle("paused", !state.playing);
    togglePlaying.textContent = state.playing ? "暂停" : "播放";
    loop.checked = state.loop;
    clickThrough.checked = state.clickThrough;
    speed.value = String(state.speed);
    scale.value = String(state.scale);
    speedOutput.textContent = `${state.speed.toFixed(2)}x`;
    scaleOutput.textContent = `${state.scale.toFixed(2)}x`;

    for (const button of actionGrid.querySelectorAll(".action-button")) {
      button.classList.toggle("active", button.dataset.actionId === state.actionId);
    }
  }
})();
