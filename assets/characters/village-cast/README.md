# The Silent Village · Character sources

## Window neighbor V01

[Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) supplies the head, parted hair and beard. The peasant tunic comes from [Quaternius Modular Character Outfits Fantasy via Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-assets/tree/main/CC0-packs/Quaternius/Modular%20Character%20Outfits%20-%20Fantasy%5BStandard%5D). Both packs are CC0. The [source subset](hasil/neighbor-v01/) retains the model data, base colors and license files needed by [prepare-neighbor.py](../../../story/prepare-neighbor.py). Run with Python, Pillow, NumPy and SciPy to rebuild the [window-only upper body](runtime/neighbor-v01.glb) with lowered arms, darker hair and a movable neck. Unused texture maps are omitted.

[Playable chapter](../../../output/builds/silent-village-v02.html) · [Motion study](../../../output/previews/village-cast-v01.mp4) · [Implementation](../../../story/village-cast.js)

The four original GLBs in `hasil/` were downloaded using Sketchfab's GLB option. Attribution and derivative details follow. Their model pages list [Creative Commons Attribution](https://creativecommons.org/licenses/by/4.0/).

| Role | Model and author | Original file | Runtime |
| --- | --- | --- | --- |
| Shield soldier | [Rigged Fantasy Knight Character · Michael Fry](https://sketchfab.com/3d-models/free-model-rigged-fantasy-knight-character-674a92bf33724d42888be228fa856392) | [free_model_-_rigged_fantasy_knight_character.glb](hasil/eclipse-soldier-v01.glb) | [GLB](runtime/eclipse-soldier-v01.glb) |
| Elite swordsman | [Fantasy Hero · achrefrhm9](https://sketchfab.com/3d-models/fantasy-hero-e2980f83dd674e789bc4c780b859c62f) | [fantasy_hero.glb](hasil/eclipse-elite-v01.glb) | [GLB](runtime/eclipse-elite-v01.glb) |
| Corrupted man | [Male Character #2 · BELAZ](https://sketchfab.com/3d-models/male-character-2-c3e4135e26ed4593a4eb260f35a7fdc3) | [male_character_2.glb](hasil/village-man-v01.glb) | [GLB](runtime/village-man-v01.glb) |
| Corrupted woman | [Medieval Witch Girl · BELAZ](https://sketchfab.com/3d-models/medieval-witch-girl-5db519588d9946b2b8d1214a9b281a1f) | [medieval_witch_girl.glb](hasil/village-witch-v01.glb) | [GLB](runtime/village-witch-v01.glb) |

The original knight has stylized proportions and a featureless luminous face. The elite GLB arrived as one unskinned object, including the cloak and sword. The preparation script adds a 16-joint skeleton with coordinate-based weights for this exact mesh. The grip drives the whole blade. The cloak uses one secondary bone and can intersect the armor under extreme rotations. Three other skeletons retain their native bind poses. Both villagers are nonlethal. The shutter bystander is a separate civilian.

Rebuild with `python story/prepare-village-cast.py` (Python 3, NumPy, Pillow), then `node story/build-silent-village.cjs`. Preparation trims unused channels and tracks, converts diffuse maps to WebP, replaces metal and roughness maps with scalar values, and rounds vertex attributes. The game compresses GLBs at build time. [KayKit](../ash-guard/README.md) supplies the shield and sword.

## V3 motion

Run `python story/bake-village.py` before building to regenerate [the animation bank](animations/village-motion-v01.bin) with NumPy and SciPy. Use the 5A.1 local inputs in `tmp/5a1/`. Quaternius Universal Animation Library 1 and 2 (`ual1.glb` and `ual2.glb`) provide the locomotion, reactions, unarmed strikes and sword combos. Mixamo Great Sword Jump Attack and Great Sword Slash use the local GLB conversions from `story/convert-blade.py`. Keep the source downloads private. The runtime samples compressed rotation deltas at 30 Hz, interpolates between frames, aligns the target limbs, adjusts sole height and blends clip changes. The blade and shield follow the wrist tracks.

Run `node story/review-village-cast.cjs` to capture 336 frames in `tmp/5d/cast-motion/`. The [silent preview](../../../output/previews/village-cast-v02.mp4) cuts between four isolated encounters at a fixed 30 fps. Use `node story/bench-silent-village.cjs` for real frame intervals.
