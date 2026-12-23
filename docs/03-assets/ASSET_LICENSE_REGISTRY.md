# 3D Asset Licence Registry

**Status:** Partial inventory. This document records the licence information present in the repository's model-level `license.txt` files. It is not a declaration that every asset is cleared for redistribution.

## Licence summary

| Licence | Count in folder-level records | Use classification | Conditions |
|---|---:|---|---|
| CC-BY-4.0 | 9 | Commercial use permitted | Credit the original author and source; retain licence attribution. |
| CC-BY-NC-4.0 | 1 | Non-commercial only | Credit the author and source. Do not use commercially without separate permission. |
| CC-BY-NC-SA-4.0 | 2 | Non-commercial only | Credit the author and source; adaptations must use the same licence. |

A licence permitting commercial use does not remove the obligation to provide attribution. This registry must be consulted before assets are copied into a paid catalogue, redistributed, or bundled into a commercial release.

## Folder-level model records

| Repository path | Model title | Author | Source | Licence | Use |
|---|---|---|---|---|---|
| `public/models/atom/` | Atom | [LucasPresoto](https://sketchfab.com/LucasPresoto) | [Sketchfab](https://sketchfab.com/3d-models/atom-8ea2315dc6ae40a4b7c1d2eb75305d2c) | CC-BY-4.0 | Commercial with attribution |
| `public/models/car1/` | Sci - Fi Buggy | [TiyaMakes](https://sketchfab.com/tiyamakes) | [Sketchfab](https://sketchfab.com/3d-models/sci-fi-buggy-085bd97876a64eacbc041299ac945e9c) | CC-BY-4.0 | Commercial with attribution |
| `public/models/digestive1/` | Sistem Pencernaan ismail smpn1baleendah | [ismailfadlurrohman](https://sketchfab.com/ismailfadlurrohman665) | [Sketchfab](https://sketchfab.com/3d-models/sistem-pencernaan-ismail-smpn1baleendah-940ecd6ac06347ef9cb645bf3e41200e) | CC-BY-4.0 | Commercial with attribution |
| `public/models/dna/` | DNA | LucasPresoto | [Sketchfab](https://sketchfab.com/3d-models/dna-547d42f6c0184232a945051b6952a39e) | CC-BY-4.0 | Commercial with attribution |
| `public/models/dna2/` | Dna | [DFS studio](https://sketchfab.com/DFS_studio) | [Sketchfab](https://sketchfab.com/3d-models/dna-9e7146afeb414e5893bfec6401831141) | CC-BY-4.0 | Commercial with attribution |
| `public/models/dna3/` | B-DNA ribbon (backbone) + sticks (bases) | [gvsuchem](https://sketchfab.com/gvsu-chem) | [Sketchfab](https://sketchfab.com/3d-models/b-dna-ribbon-backbone-sticks-bases-84919dbce27b46309e71e75ad9c64c90) | CC-BY-4.0 | Commercial with attribution |
| `public/models/engine1/` | 3d Printable Radial Pneumatic Engine | [Slava Z.](https://sketchfab.com/slava) | [Sketchfab](https://sketchfab.com/3d-models/3d-printable-radial-pneumatic-engine-3cbddbecd6c5462391e9936a3ccd7d32) | CC-BY-4.0 | Commercial with attribution |
| `public/models/engine3/` | Blown 454 cid V8 | [Jorma Rysky](https://sketchfab.com/Rysky) | [Sketchfab](https://sketchfab.com/3d-models/blown-454-cid-v8-b7a63eeaa12d4c1d93324a4c09fc79c7) | CC-BY-4.0 | Commercial with attribution |
| `public/models/enginev8/` | V8 Engine | [little.bucket](https://sketchfab.com/little.bucket) | [Sketchfab](https://sketchfab.com/3d-models/v8-engine-90c115119767433fbf6f33dda1302893) | CC-BY-NC-4.0 | **Non-commercial only** |
| `public/models/m1/` | Maquette fleur de vignes | [Tavernier Amaury](https://sketchfab.com/svtavernier) | [Sketchfab](https://sketchfab.com/3d-models/maquette-fleur-de-vignes-3307683570e74d11983fd2aaf5e244cd) | CC-BY-NC-SA-4.0 | **Non-commercial only; share-alike** |
| `public/models/molecule1/` | Cortisol Hormone Molecule | [S.Duce](https://sketchfab.com/sduce) | [Sketchfab](https://sketchfab.com/3d-models/cortisol-hormone-molecule-0c5b17a0d8334b1b8ae8230cca143cbb) | CC-BY-4.0 | Commercial with attribution |
| `public/models/molecule2/` | Modèle cœur | Tavernier Amaury | [Sketchfab](https://sketchfab.com/3d-models/modele-cur-a10478aec11d46bdabeb63b0c602b955) | CC-BY-NC-SA-4.0 | **Non-commercial only; share-alike** |

### Attribution records

The source `license.txt` files contain the attribution statements required by their respective authors. Retain those files alongside the model assets. For display in an in-app credits page, use the model title, author, source link and exact licence identifier from the table above. Do not replace the original attribution with a generic 3DInsights credit.

## Root-level GLB metadata

The seven top-level GLB files were parsed from their glTF `asset.extras` metadata and cross-checked against the folder-level licence records. Six are alternate file representations of already-recorded sources; one is an additional source model.

| Root file | Embedded model title | Author | Licence | Source relationship |
|---|---|---|---|---|
| `public/models/dna.glb` | Dna | [DFS studio](https://sketchfab.com/DFS_studio) | CC-BY-4.0 | Same source as `dna2/`; alternate representation |
| `public/models/dna3.glb` | B-DNA ribbon (backbone) + sticks (bases) | [gvsuchem](https://sketchfab.com/gvsu-chem) | CC-BY-4.0 | Same source as `dna3/`; alternate representation |
| `public/models/m2.glb` | Maquette fleur de vignes | [Tavernier Amaury](https://sketchfab.com/svtavernier) | CC-BY-NC-SA-4.0 | Same source as `m1/`; alternate representation; non-commercial |
| `public/models/m3.glb` | Sistem Pencernaan ismail smpn1baleendah | [ismailfadlurrohman](https://sketchfab.com/ismailfadlurrohman665) | CC-BY-4.0 | Same source as `digestive1/`; alternate representation |
| `public/models/molecule4.glb` | Modèle cœur | [Tavernier Amaury](https://sketchfab.com/svtavernier) | CC-BY-NC-SA-4.0 | Same source as `molecule2/`; alternate representation; non-commercial |
| `public/models/molecule5.glb` | Stylized simply visualization of DNA | [Leon_dp](https://sketchfab.com/leondp) | CC-BY-4.0 | Additional root-only model; no matching folder-level record found |
| `public/models/molecule6.glb` | Cortisol Hormone Molecule | [S.Duce](https://sketchfab.com/sduce) | CC-BY-4.0 | Same source as `molecule1/`; alternate representation |

Embedded source URLs were checked against the original folder-level `license.txt` records where a match exists. The root-only `molecule5.glb` record has its source, author and licence embedded in the GLB metadata; retain that metadata and include it in the eventual machine-readable manifest.

### Attribution statement format

The original licence records use the following credit structure. Populate it with the exact model title, source URL, author profile, and licence for each model; preserve the original wording when reproducing the credit in the product:

> This work is based on "[model title]" ([model source URL]) by [author] ([author profile URL]) licensed under [licence identifier] ([licence URL]).

Licence URLs:
- [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)
- [CC-BY-NC-4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- [CC-BY-NC-SA-4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)

## Restricted assets

The following source models must be excluded from commercial distribution, paid catalogue access, paid exports and commercial marketing unless separate written permission is obtained:

- **V8 Engine** — `enginev8/` — CC-BY-NC-4.0.
- **Maquette fleur de vignes** — `m1/` and associated alternate file(s) — CC-BY-NC-SA-4.0.
- **Modèle cœur** — `molecule2/` and associated alternate file(s) — CC-BY-NC-SA-4.0.

The repository audit has identified root-level alternate GLB files associated with some of these model sources. Their exact file-to-source mapping must be verified from the embedded glTF `asset.extras` metadata before any packaging or deduplication. Do not assume an alternate filename changes the underlying licence.

## Computed glTF scene bounds

The 12 folder-level glTF scenes and the root-only `molecule5.glb` were inspected using POSITION accessor min/max values transformed through the active scene node hierarchy. Six root-level alternate GLBs have matching bounds to their folder-level source records.

These values are **geometric extents in glTF scene units**, not independently verified real-world dimensions. glTF uses a metre convention, but the exported source scales are highly inconsistent; do not use these numbers for engineering measurements, manufacturing or physical simulation without scale validation.

| Model | X extent | Y extent | Z extent | Mesh instances |
|---|---:|---:|---:|---:|
| Atom | 272.290385 | 410.382587 | 403.268094 | 1 |
| Sci-Fi Buggy | 17.030631 | 16.229308 | 27.561337 | 42 |
| Digestive system | 1.576807 | 2.913246 | 0.816088 | 1 |
| DNA (LucasPresoto) | 3875.560244 | 2284.858150 | 618.900522 | 1 |
| DNA (DFS studio) | 6.625697 | 9.191798 | 2.470680 | 85 |
| B-DNA | 1.009391 | 2.411747 | 1.097780 | 12 |
| Radial pneumatic engine | 64.029102 | 51.020523 | 65.821047 | 60 |
| Blown 454 V8 | 4.389520 | 1.382877 | 1.017004 | 54 |
| V8 Engine | 0.479587 | 0.361178 | 0.488155 | 128 |
| Maquette fleur de vignes | 0.169630 | 0.336590 | 0.193260 | 2 |
| Cortisol hormone molecule | 14.184889 | 6.659600 | 6.053138 | 15 |
| Modèle cœur | 0.169310 | 0.242690 | 0.142280 | 2 |
| Stylized DNA visualization | 2543.938405 | 1808.941265 | 4016.458885 | 1 |

The largest and smallest assets differ by several orders of magnitude. This explains why the viewer's previous fixed camera distance was unreliable and motivates automatic camera framing. The machine-readable values are stored in `public/models/asset-manifest.json` under each model's `geometryBounds` record. Physical scale remains unverified.

## Video inventory

The four MP4 files under `public/videos/` were inspected at the container/metadata level. Their source, creator and licence are still unknown.

| File | Size (bytes) | Duration | Video dimensions | Encoding metadata | Application reference |
|---|---:|---:|---:|---|---|
| `lmsv1.mp4` | 249,048 | 1.813 s | 1280 × 1280 | MP4 / H.264; Lavf 58.20.100; x264 core 157 | Referenced as "Course Overview" in `app/data/courseData.ts` |
| `lmsv2.mp4` | 245,778 | 1.813 s | 1280 × 1280 | MP4 / H.264; Lavf 58.20.100; x264 core 157 | No reference found in the scanned course data |
| `lmsv3.mp4` | 255,923 | 1.813 s | 1280 × 1280 | MP4 / H.264; Lavf 58.20.100; x264 core 157 | No reference found in the scanned course data |
| `lmsv4.mp4` | 266,598 | 1.813 s | 1280 × 1280 | MP4 / H.264; Lavf 58.20.100; x264 core 157 | No reference found in the scanned course data |

**Combined size:** 1,017,347 bytes (approximately 0.97 MiB). The encoder strings identify encoding software, not the original creator or rights holder. Treat all four videos as **provenance unknown** and do not redistribute them until their source and licence are established.

## Unresolved asset records

- The seven top-level GLB metadata records have now been extracted and cross-checked. Six map to folder-level source records; `molecule5.glb` is an additional root-only CC-BY-4.0 model.
- Video source, author and licence records remain unresolved for all four MP4 files.
- Physical dimensions, units, coordinate frames, file sizes, external dependencies, mesh integrity and visual equivalence have not yet been verified for every model.
- Six root-level GLBs are alternate representations of folder-level sources. Do not delete or deduplicate them until application references, file differences and rendered equivalence have been checked.

## Release rules

1. A model without a verified source and licence is not cleared for redistribution.
2. A model with an NC licence must not enter a commercial catalogue, paid feature, export bundle or commercial release without separate written permission.
3. CC-BY assets require visible attribution in the product experience and retained licence records in the distributed asset package.
4. CC-BY-NC-SA adaptations must preserve the required share-alike terms; do not create proprietary derivative assets from them.
5. Do not infer model scale or physical units from visual appearance. Mark dimensions and units as unknown until measured or obtained from authoritative source metadata.
6. Keep the original `license.txt` files. This Markdown registry is an index, not a replacement for the source licence records.

## Follow-up work

- Generate a machine-readable manifest from verified source metadata and licence files.
- Add CI validation that flags missing provenance and blocks NC assets from commercial release bundles.
- Verify all seven root-level GLB metadata records and map alternate files to their source assets.
- Resolve provenance for the four MP4 files.
- Complete physical dimensions, units, dependencies, geometry integrity and duplicate checks.
