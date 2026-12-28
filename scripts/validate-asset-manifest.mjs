#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "public/models/asset-manifest.json");
const commercialMode = process.argv.includes("--commercial");
const errors = [];
const warnings = [];
let manifest;


const courseDataPath = join(root, "app/data/db.ts");

function validateCourseImageReferences() {
  if (!existsSync(courseDataPath)) {
    fail("Course catalogue source is missing: app/data/db.ts");
    return;
  }

  const source = readFileSync(courseDataPath, "utf8");
  const imageReferences = [...source.matchAll(/\bimage\s*:\s*(["'])(.*?)\1/g)];

  if (imageReferences.length === 0) {
    warnings.push("No static course image references were found in app/data/db.ts");
    return;
  }

  for (const match of imageReferences) {
    const imagePath = match[2];
    if (/^https?:\/\//i.test(imagePath)) {
      warnings.push("External course image is not checked locally: " + imagePath);
      continue;
    }

    const relativeImagePath = imagePath.replace(/^\/+/, "");
    safeRepositoryPath("public/" + relativeImagePath, "course image " + imagePath);
  }
}

const licences = {
  "CC-BY-4.0": { commercialUse: true, shareAlike: false },
  "CC-BY-NC-4.0": { commercialUse: false, shareAlike: false },
  "CC-BY-NC-SA-4.0": { commercialUse: false, shareAlike: true },
};

function fail(message) {
  errors.push(message);
}

function safeRepositoryPath(value, label) {
  if (typeof value !== "string" || value.length === 0) {
    fail(`${label}: path is missing or invalid`);
    return null;
  }

  if (value.startsWith("/") || value.split(/[\\/]/).includes("..")) {
    fail(`${label}: path must be repository-relative and cannot traverse directories: ${value}`);
    return null;
  }

  const absolute = resolve(root, value);
  if (absolute !== root && !absolute.startsWith(root + sep)) {
    fail(`${label}: path escapes the repository root: ${value}`);
    return null;
  }

  if (!existsSync(absolute) || !statSync(absolute).isFile()) {
    fail(`${label}: referenced file does not exist: ${value}`);
    return null;
  }

  return absolute;
}

function walkFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    return entry.isDirectory()
      ? walkFiles(fullPath)
      : [relative(root, fullPath).split(sep).join("/")];
  });
}

validateCourseImageReferences();

if (!existsSync(manifestPath)) {
  fail("Asset manifest is missing: public/models/asset-manifest.json");
} else {
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    fail(`Asset manifest is not valid JSON: ${error.message}`);
  }

  if (manifest) {
    if (manifest.schemaVersion !== 1) {
      fail(`Unsupported manifest schemaVersion: ${manifest.schemaVersion}`);
    }
    if (!Array.isArray(manifest.models) || !Array.isArray(manifest.videos)) {
      fail("Manifest must contain models and videos arrays");
    } else {
      const ids = new Set();
      const referencedModelFiles = new Set();

      for (const model of manifest.models) {
        const label = `model ${model?.id ?? "<missing id>"}`;
        if (!model || typeof model !== "object") {
          fail("Manifest contains an invalid model entry");
          continue;
        }

        if (!model.id || ids.has(model.id)) {
          fail(`${label}: id is missing or duplicated`);
        }
        ids.add(model.id);

        if (!model.title || !model.author?.name || !model.author?.url) {
          fail(`${label}: title, author name and author URL are required`);
        }
        if (!model.source || !model.attribution) {
          fail(`${label}: source URL and attribution text are required`);
        }

        const licence = licences[model.license?.id];
        if (!licence) {
          fail(`${label}: unsupported or missing licence identifier`);
        } else {
          if (model.commercialUse !== licence.commercialUse) {
            fail(`${label}: commercialUse contradicts licence ${model.license.id}`);
          }
          if (model.shareAlike !== licence.shareAlike) {
            fail(`${label}: shareAlike contradicts licence ${model.license.id}`);
          }
        }

        if (!Array.isArray(model.files) || model.files.length === 0) {
          fail(`${label}: at least one model file path is required`);
        } else {
          for (const file of model.files) {
            safeRepositoryPath(file, label);
            referencedModelFiles.add(file);
          }
        }

        if (model.physicalMetadata?.status !== "not-verified") {
          warnings.push(`${label}: physical dimensions/units status should remain explicit until measured`);
        }
        const bounds = model.geometryBounds;
        if (
          !bounds ||
          !["min", "max", "size"].every(
            (key) =>
              Array.isArray(bounds[key]) &&
              bounds[key].length === 3 &&
              bounds[key].every((value) => Number.isFinite(value))
          )
        ) {
          fail(`${label}: computed geometry bounds must contain numeric min, max and size vectors`);
        } else {
          for (let axis = 0; axis < 3; axis += 1) {
            if (bounds.max[axis] < bounds.min[axis]) {
              fail(`${label}: geometry bound max is below min on axis ${axis}`);
            }
            const expectedSize = bounds.max[axis] - bounds.min[axis];
            if (Math.abs(expectedSize - bounds.size[axis]) > 0.00001) {
              fail(`${label}: geometry size does not match max - min on axis ${axis}`);
            }
          }
          if (!bounds.unit || !bounds.method || !bounds.status) {
            fail(`${label}: geometry bounds require unit, method and status metadata`);
          }
        }

        if (commercialMode && model.commercialUse !== true) {
          fail(`${label}: ${model.license?.id ?? "unknown licence"} is not cleared for commercial use`);
        } else if (model.commercialUse !== true) {
          warnings.push(`${label}: non-commercial licence; exclude from commercial distribution`);
        }
      }

      const discoveredModelFiles = walkFiles(join(root, "public/models")).filter(
        (file) => file.endsWith(".glb") || file.endsWith("/scene.gltf")
      );
      for (const file of discoveredModelFiles) {
        if (!referencedModelFiles.has(file)) {
          fail(`Model file is missing from the asset manifest: ${file}`);
        }
      }
      for (const file of referencedModelFiles) {
        if (!discoveredModelFiles.includes(file)) {
          fail(`Manifest model path is not a recognised GLB/scene.gltf entry point: ${file}`);
        }
      }

      const videoIds = new Set();
      for (const video of manifest.videos) {
        const label = `video ${video?.id ?? "<missing id>"}`;
        if (!video || typeof video !== "object") {
          fail("Manifest contains an invalid video entry");
          continue;
        }
        if (!video.id || videoIds.has(video.id)) {
          fail(`${label}: id is missing or duplicated`);
        }
        videoIds.add(video.id);

        const absolute = safeRepositoryPath(video.path, label);
        if (absolute && statSync(absolute).size !== video.sizeBytes) {
          fail(`${label}: sizeBytes does not match the repository file`);
        }

        if (video.provenanceStatus !== "verified") {
          warnings.push(`${label}: source/licence provenance is not verified`);
        }
        if (commercialMode && (video.commercialUse !== true || !video.license)) {
          fail(`${label}: unknown or unverified video rights block commercial release`);
        }
      }
    }
  }
}

for (const warning of warnings) {
  console.warn(`WARN: ${warning}`);
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`ERROR: ${error}`);
  }
  console.error(`Asset validation failed with ${errors.length} error(s).`);
  process.exitCode = 1;
} else {
  console.log(
    `Asset manifest valid: ${manifest.models.length} models and ${manifest.videos.length} videos checked.`
  );
  if (commercialMode) {
    console.log("Commercial release rights check passed.");
  } else {
    console.log("Run with --commercial to enforce commercial-use clearance.");
  }
}
