"use strict";

const fs = require("node:fs");
const path = require("node:path");

const { ACTIONS, ATLAS, validateActionDefinitions } = require("./animation");

const APP_ROOT = path.resolve(__dirname, "..");
const DEFAULT_PET_DIR = "/Users/xiyu/.codex/pets/mametchi-local";

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function hasPetManifest(dir) {
  return fs.existsSync(path.join(dir, "pet.json"));
}

function resolvePetDir(appRoot = APP_ROOT) {
  const localSinglePetDir = path.join(appRoot, "pet");
  if (hasPetManifest(localSinglePetDir)) {
    return localSinglePetDir;
  }

  if (hasPetManifest(appRoot)) {
    return appRoot;
  }

  const localPetsDir = path.join(appRoot, "pets");
  if (fs.existsSync(localPetsDir)) {
    const petDir = fs
      .readdirSync(localPetsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(localPetsDir, entry.name))
      .filter(hasPetManifest)
      .sort()[0];

    if (petDir) {
      return petDir;
    }
  }

  return DEFAULT_PET_DIR;
}

function readPetPackage(petDir = resolvePetDir()) {
  const manifestFile = path.join(petDir, "pet.json");
  const manifest = readJsonFile(manifestFile);
  const spritesheetPath = manifest.spritesheetPath || "spritesheet.webp";

  return {
    id: manifest.id,
    displayName: manifest.displayName || manifest.id,
    description: manifest.description || "",
    spritesheetPath,
    manifestFile,
    petDir,
    spritesheetFile: path.resolve(petDir, spritesheetPath)
  };
}

function readWebpDimensions(filePath) {
  const buffer = fs.readFileSync(filePath);
  if (buffer.length < 30) {
    throw new Error("WebP file is too small");
  }
  if (
    buffer.toString("ascii", 0, 4) !== "RIFF" ||
    buffer.toString("ascii", 8, 12) !== "WEBP"
  ) {
    throw new Error("file is not a RIFF WebP image");
  }

  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkType = buffer.toString("ascii", offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;

    if (chunkStart + chunkSize > buffer.length) {
      throw new Error(`WebP ${chunkType} chunk extends past end of file`);
    }

    if (chunkType === "VP8X") {
      if (chunkSize < 10) {
        throw new Error("VP8X chunk is too small");
      }
      return {
        width:
          1 +
          buffer.readUIntLE(chunkStart + 4, 3),
        height:
          1 +
          buffer.readUIntLE(chunkStart + 7, 3)
      };
    }

    if (chunkType === "VP8L") {
      if (chunkSize < 5 || buffer[chunkStart] !== 0x2f) {
        throw new Error("VP8L chunk is malformed");
      }
      const byte1 = buffer[chunkStart + 1];
      const byte2 = buffer[chunkStart + 2];
      const byte3 = buffer[chunkStart + 3];
      const byte4 = buffer[chunkStart + 4];
      return {
        width: 1 + (((byte2 << 8) | byte1) & 0x3fff),
        height: 1 + (((byte4 & 0x0f) << 10) | (byte3 << 2) | (byte2 >> 6))
      };
    }

    if (chunkType === "VP8 ") {
      if (chunkSize < 10) {
        throw new Error("VP8 chunk is too small");
      }
      const frameHeader = chunkStart + 3;
      if (buffer[frameHeader] !== 0x9d || buffer[frameHeader + 1] !== 0x01 || buffer[frameHeader + 2] !== 0x2a) {
        throw new Error("VP8 chunk is missing the keyframe start code");
      }
      return {
        width: buffer.readUInt16LE(frameHeader + 3) & 0x3fff,
        height: buffer.readUInt16LE(frameHeader + 5) & 0x3fff
      };
    }

    offset = chunkStart + chunkSize + (chunkSize % 2);
  }

  throw new Error("could not find a supported WebP image chunk");
}

function validatePetPackage(petDir = resolvePetDir()) {
  const errors = [];
  let pet;

  try {
    pet = readPetPackage(petDir);
  } catch (error) {
    errors.push(`could not read pet.json: ${error.message}`);
    return errors;
  }

  if (!pet.id) {
    errors.push("pet.json is missing id");
  }
  if (!pet.spritesheetPath) {
    errors.push("pet.json is missing spritesheetPath");
  }
  if (!fs.existsSync(pet.spritesheetFile)) {
    errors.push(`spritesheet does not exist: ${pet.spritesheetFile}`);
    return errors;
  }

  try {
    const dimensions = readWebpDimensions(pet.spritesheetFile);
    if (dimensions.width !== ATLAS.width || dimensions.height !== ATLAS.height) {
      errors.push(
        `expected spritesheet ${ATLAS.width}x${ATLAS.height}, got ${dimensions.width}x${dimensions.height}`
      );
    }
  } catch (error) {
    errors.push(`could not read spritesheet dimensions: ${error.message}`);
  }

  return errors.concat(validateActionDefinitions(ACTIONS));
}

module.exports = {
  APP_ROOT,
  DEFAULT_PET_DIR,
  readPetPackage,
  readWebpDimensions,
  resolvePetDir,
  validatePetPackage
};
