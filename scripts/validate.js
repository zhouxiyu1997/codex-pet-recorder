"use strict";

const { ACTIONS, validateActionDefinitions } = require("../src/animation");
const { readPetPackage, readWebpDimensions, resolvePetDir, validatePetPackage } = require("../src/petPackage");

const petDir = resolvePetDir();
const pet = readPetPackage(petDir);
const errors = validatePetPackage(petDir).concat(validateActionDefinitions(ACTIONS));

if (errors.length > 0) {
  console.error("Mametchi recorder validation failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

const dimensions = readWebpDimensions(pet.spritesheetFile);
console.log("Codex pet recorder validation passed.");
console.log(`Pet: ${pet.displayName} (${pet.id})`);
console.log(`Pet dir: ${petDir}`);
console.log(`Spritesheet: ${pet.spritesheetFile}`);
console.log(`Dimensions: ${dimensions.width}x${dimensions.height}`);
