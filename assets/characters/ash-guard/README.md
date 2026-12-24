# Ash Sentinels · 5B.2

[Play the trial](../../../output/builds/spirit-blade-v07.html) · [Review the encounter](../../../output/previews/ash-sentinels-v07.mp4)

The sword and shield fighter closes head-on, the axe raider circles to jump into reach, and the hooded marksman steps back for a clear crossbow shot. The Cursed Hunt uses the sword fighter and marksman in its ambush. Guardian and wolf rigs stay separate.

## Attribution and rebuild

[KayKit Character Pack — Skeletons 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/tree/15b62b9bad122f72926c10fb14d622c73819fa54), Kay Lousberg, [CC0](LICENSE.txt). The Warrior, Minion and Rogue share 17 animation clips. Weapons, quiver and arrow use the same atlas. The trial adjusts proportions and tint, merges skinned parts and changes playback timing.

Run `python story/prepare-guard.py --fetch` at the repository root to populate `tmp/5b2/` and rebuild the nine GLBs. Omit the flag when the source cache is available. The runtime files are self-contained except for the shared animation bank stored in warrior-v01.glb. The compiler compresses these assets into the standalone HTML. Follow the [wolf cache instructions](../../../story/README.md#wolf-motion) before building from a clean clone.
