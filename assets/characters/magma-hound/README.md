# Infernal Magma Hound

[Character index](../README.md) · [How the guest enemies work](../../../docs/environment/campaign-v06.md)

Source: [Infernal Magma Hound](https://sketchfab.com/3d-models/infernal-magma-hound-free-lava-creature-asset-bd8290074df34eb99f174edb176fcc46) by Yury Misiyuk, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), downloaded 24 December 2026. Credit the author in every build that contains it.

| | |
| --- | --- |
| Used in | G07, breed `hound` in [foes.mjs](../../../story/foes.mjs) |
| Active version | [runtime/magma-hound-v01.glb](runtime/magma-hound-v01.glb), 822,624 bytes, 12,538 triangles, 7,804 vertices, 22 bones |
| Untouched original | [hasil/magma-hound-v01.glb](hasil/magma-hound-v01.glb), 7,196,516 bytes, 12,538 triangles |
| Height in game | about 1.3 m |
| Motion | [wolf-motion.js](../../../story/wolf-motion.js), shared with the wolves |
| Entrance | Breaks out of the bridge |
| Attacks | The shadow wolf patterns: bite, pounce, charge |

The runtime file has one skinned mesh and one material. Rebuild it with [prepare.py](../../../scripts/foe-cast/README.md).
