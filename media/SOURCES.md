# Where the seal's media comes from

Every file in `media/seal/` and the seal pictures in `img/` are rebuilt from this repository by three scripts, one of them run in Blender, so a file can be swapped by replacing it and the manifest stays the same.

| File | Made by | Source and licence |
|---|---|---|
| `media/seal/seal.glb` | `blender -b --factory-startup -P scripts/seal/seal.py` (Blender 5.2.2) | A turned steel disc modelled in Blender: the body is a lathe turned from a filleted profile, the rim carries a knurl of real teeth, and the engraving is the type itself cut 0.3 mm into the face by an exact boolean, so its walls and floor are geometry at any distance. The ambient occlusion of the cuts, the knurl and the grooves is baked with Cycles; the specular light stays live (`.bake-allow`). Compressed with EXT_meshopt_compression. Entry 1's text and hash come from the gate's own signed record (`npm run pages` writes `media/seal/record.json`). |
| `media/seal/chain.glb` | `scripts/seal/seal.py` | Seals for entries 2 to 4 and the rewritten face of entry 3, from the same record. |
| `media/seal/env.hdr` | `node scripts/seal/build-seal.mjs` | Poly Haven, *studio_small_09*, 1K HDR, CC0: https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr, downloaded 2026-12-02 and kept at `build/assets/studio_small_09_1k.hdr`. The script warms it toward the lamp in the mat photograph and halves it. |
| `media/seal/stage.json` | by hand | The scene manifest: camera, objects, lights and mood keyed to scroll progress. |
| `img/plate-3600.webp` | `scripts/seal/build-seal.mjs` | Our own overhead photograph of a green cutting mat on a walnut desk in window light, drafted with Gemini (goog image) and finished at 4K (goog finish), kept at `build/assets/plate/plate-4k-b.jpg`. The script lifts the deepest shade along a toe and softens the frame edges away from the seal. Measured after the build step: 5th percentile 16, 95th 245. |
| `img/desk-room.webp` | `scripts/seal/build-seal.mjs` | The walnut strip above the mat in that photograph, stretched, thrown out of focus and dimmed, with a warm pool: the room the seal lifts into. |
| `img/seal-*.webp` | `node scripts/seal/posters.mjs` | Frames of the running scene, so the poster a reader sees without WebGL is the scene's own first frame. |
| `img/desk-*.webp`, `video/mat-loop.mp4` | generated for this site | Our own generated photograph and loop of the cutting mat. |

The engraving is set in Cascadia Mono (SIL Open Font License), which ships with Windows; scripts/seal/seal.py reads it from C:/Windows/Fonts to cut the face. The page sets its type in Schibsted Grotesk and IBM Plex Mono, both under the same licence and self-hosted in `fonts/`.
