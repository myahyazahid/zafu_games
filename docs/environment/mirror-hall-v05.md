# Mirror Hall V05

[Offline game](../../output/builds/mirror-hall-v05.html) / [Frame review](../../output/previews/mirror-hall-v05.html)

Only the large caged wolf in the memory changes. The white companion and the playable combat remain separate. The V04 mask grip stays in place. Use the Mirror Hall checkpoint and walk forward. Watch seconds 6 to 19 of the film without skipping.

## Art and motion

- [Midium Poly Wolf Animal 3D Model Free](https://sketchfab.com/3d-models/midium-poly-wolf-animal-3d-model-free-fdf0a7577fbf4d91b12f820b81f375ec) by iRahulRajput, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Remeshed from 335,259 to 44,476 triangles. Baked a 1024 px coat, aligned the head, fitted 21 joints, smoothed four influences per vertex and shaded charcoal fur and ember eyes. The neutral rig is in assets/characters/wolf/runtime/midium-rig-v05.glb.
- [Soresa Free Stylized Creatures](https://soresa-assets.itch.io/free-stylized-creatures), Dire Wolf. Idle, taunt, walking, running and lunging attack are imported animation clips. No mocap provenance claimed. Local license in tmp/5b1/StylizedCreatures_FreeSampler/LICENSE.txt allows use in games and prohibits redistribution of the standalone animations. Keep the animated intermediate private.
- Fit world rotation deltas to the new bind pose at 30 Hz. Adjust floor height from the weighted sole vertices offline. Film time controls clip blending, forward travel, camera cuts and door release. No runtime IK. Review ground contact during blends separately from sampled poses.
- [V03 dependencies and audio restrictions](mirror-hall-v03.md) still apply. Private review only.

## Rebuild from the repository root

Keep the original Sketchfab ZIP in Downloads under midium-poly-wolf-animal-3d-model-free.zip. Keep the existing Soresa sampler and G05 local build inputs. Requires Pillow, NumPy, SciPy, Blender 5.2 and the prototype Node dependencies.

```powershell
python story/prepare-memory-wolf.py
blender -b --factory-startup --python-exit-code 1 --python story/reduce-memory-wolf.py
python story/rig-memory-wolf.py
node story/build-mirror-hall.cjs
node story/test-mirror-grip.cjs
node story/test-mirror-route.mjs
node story/check-mirror-hall.cjs 16
node story/bench-mirror-hall.cjs 16
node story/play-mirror-hall.cjs 16
```

Run browser checks sequentially because they share a test page. Grip, route, retry, offline reload and the simulated playthrough to Sanctuary passed. The standalone HTML grew from 17,687,727 bytes to 19,161,623 bytes.

## Intel UHD, Chrome D3D11, 1280 × 720

| Scene | V04 FPS | V05 run 1 FPS | V05 run 2 FPS | V05 run 2 p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Memory | 73.4 | 68.6 | 69.9 | 20.9 |
| Captain | 61.1 | 54.5 | 56.6 | 27.5 |
| Pair | 74.9 | 67.7 | 69.9 | 20.9 |

Memory draw calls fell from 82 to 78. Captain is below sustained 60 FPS in these short samples. The wolf is hidden during combat. These measurements do not isolate the cause of the difference.
