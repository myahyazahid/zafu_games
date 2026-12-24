# Armored Knight Character

[Character index](../README.md) · [How the guest enemies work](../../../docs/environment/campaign-v06.md)

Source: [Armored Knight Character](https://sketchfab.com/3d-models/armored-knight-character-8d62ef48c682471da0344c05b6845761) by muaaz.asim, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), downloaded 24 December 2026. Credit the author in every build that contains it.

| | |
| --- | --- |
| Used in | G04 as the Executioner since Campaign V10, with darker iron and a new axe: [executioner.mjs](../../../story/executioner.mjs), [executioner-art.js](../../../story/executioner-art.js). Breed `sentinel` in Campaign V06 to V09 |
| Active version | [runtime/armored-knight-v01.glb](runtime/armored-knight-v01.glb), 787,896 bytes, 19,998 triangles, 13,321 vertices, 15 bones |
| Untouched original | [hasil/armored-knight-v01.glb](hasil/armored-knight-v01.glb), 2,803,528 bytes, 48,558 triangles |
| Height in game | about 2.15 m |
| Motion | the shared [village motion bank](../village-cast/README.md), retargeted in [foe-cast.js](../../../story/foe-cast.js) |
| Entrance | An empty suit of armour that moves |
| Attacks | Shoulder break into a sweep, heavy cut, two-swing combo |

The runtime file has one skinned mesh and one material. Rebuild it with [prepare.py](../../../scripts/foe-cast/README.md).
