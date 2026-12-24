# Minotaur Berserker

[Character index](../README.md) · [How the guest enemies work](../../../docs/environment/campaign-v06.md)

Source: [Minotaur Berserker](https://sketchfab.com/3d-models/minotaur-berserker-free-game-ready-character-42da47ae59574ed5a6b86b49734294cc) by Yury Misiyuk, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), downloaded 24 December 2026. Credit the author in every build that contains it.

| | |
| --- | --- |
| Used in | G04, breed `minotaur` in [foes.mjs](../../../story/foes.mjs) |
| Active version | [runtime/minotaur-v01.glb](runtime/minotaur-v01.glb), 491,840 bytes, 7,842 triangles, 4,646 vertices, 15 bones |
| Untouched original | [hasil/minotaur-v01.glb](hasil/minotaur-v01.glb), 4,339,676 bytes, 7,842 triangles |
| Height in game | about 2.55 m |
| Motion | the shared [village motion bank](../village-cast/README.md), retargeted in [foe-cast.js](../../../story/foe-cast.js) |
| Entrance | Charges in from the far gate |
| Attacks | Line charge that stuns itself on stone, punch into pound |

The runtime file has one skinned mesh and one material. Rebuild it with [prepare.py](../../../scripts/foe-cast/README.md).
