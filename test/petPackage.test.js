const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const {
  DEFAULT_PET_DIR,
  readPetPackage,
  readWebpDimensions,
  resolvePetDir,
  validatePetPackage
} = require("../src/petPackage");

test("reads the local Mametchi pet manifest and resolves its spritesheet", () => {
  const pet = readPetPackage(DEFAULT_PET_DIR);

  assert.equal(pet.id, "mametchi-local");
  assert.equal(pet.spritesheetPath, "spritesheet.webp");
  assert.equal(
    pet.spritesheetFile,
    path.join(DEFAULT_PET_DIR, "spritesheet.webp")
  );
});

test("reads VP8L WebP dimensions from the Mametchi spritesheet", () => {
  assert.deepEqual(
    readWebpDimensions(path.join(DEFAULT_PET_DIR, "spritesheet.webp")),
    { width: 1536, height: 1872 }
  );
});

test("validates the fixed Mametchi package", () => {
  assert.deepEqual(validatePetPackage(DEFAULT_PET_DIR), []);
});

test("prefers a program-local pet folder over the fallback Mametchi package", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pet-recorder-"));
  const localPetDir = path.join(root, "pet");
  fs.mkdirSync(localPetDir);
  fs.writeFileSync(
    path.join(localPetDir, "pet.json"),
    JSON.stringify({ id: "custom-local", spritesheetPath: "spritesheet.webp" })
  );

  assert.equal(resolvePetDir(root), localPetDir);
});

test("accepts arbitrary custom pet ids in local packages", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pet-recorder-"));
  const localPetDir = path.join(root, "pet");
  fs.mkdirSync(localPetDir);
  fs.symlinkSync(
    path.join(DEFAULT_PET_DIR, "spritesheet.webp"),
    path.join(localPetDir, "spritesheet.webp")
  );
  fs.writeFileSync(
    path.join(localPetDir, "pet.json"),
    JSON.stringify({
      id: "my-own-pet",
      displayName: "My Own Pet",
      spritesheetPath: "spritesheet.webp"
    })
  );

  assert.deepEqual(validatePetPackage(localPetDir), []);
});
