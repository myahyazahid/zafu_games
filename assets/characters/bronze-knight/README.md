# knight

[Character index](../README.md) · [How the guest enemies work](../../../docs/environment/campaign-v06.md)

Source: [knight](https://sketchfab.com/3d-models/knight-813570fc19a84e479789d179c3e59fa1) by nel_artcept, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), downloaded 24 December 2026. Credit the author in every build that contains it.

| | |
| --- | --- |
| Used in | G05, breed `bronze` in [foes.mjs](../../../story/foes.mjs) |
| Active version | [runtime/bronze-knight-v01.glb](runtime/bronze-knight-v01.glb), 1,241,608 bytes, 19,999 triangles, 20,176 vertices, 16 bones |
| Untouched original | [hasil/bronze-knight-v01.glb](hasil/bronze-knight-v01.glb), 8,563,736 bytes, 26,931 triangles |
| Height in game | about 2.15 m |
| Motion | the shared [village motion bank](../village-cast/README.md), retargeted in [foe-cast.js](../../../story/foe-cast.js) |
| Entrance | Walks out of a mirror |
| Attacks | Shoulder break into a sweep, delayed chop, two-swing combo |

The download has no weapon. `prepare.py` adds the Magma-Forged Hook Sword by nodgerty (CC BY 4.0), already in the repository.

The runtime file has one skinned mesh and one material. Rebuild it with [prepare.py](../../../scripts/foe-cast/README.md).
