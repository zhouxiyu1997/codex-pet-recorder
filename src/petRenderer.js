"use strict";

(async function main() {
  const canvas = document.getElementById("pet-canvas");
  const context = canvas.getContext("2d", { alpha: true });
  const data = await window.petRecorder.getData();
  const image = new Image();
  let state = data.state;

  image.onload = () => {
    draw();
  };
  image.src = data.pet.spritesheetUrl;

  window.petRecorder.onState((nextState) => {
    state = nextState;
    draw();
  });

  function actionById(id) {
    return data.actions.find((action) => action.id === id) || data.actions[0];
  }

  function draw() {
    if (!image.complete) {
      return;
    }

    const action = actionById(state.actionId);
    const frameIndex = Math.max(0, Math.min(action.frames - 1, state.frameIndex));
    const sx = frameIndex * data.cell.width;
    const sy = action.row * data.cell.height;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.drawImage(
      image,
      sx,
      sy,
      data.cell.width,
      data.cell.height,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }
})();
