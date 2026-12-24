# Guest enemy models

Turns the downloaded models in `assets/characters/<id>/hasil/` into the game files in `runtime/`.

- `prepare.py` adds the skeleton and weights, packs the textures into one atlas, simplifies the mesh and writes the GLB. Needs Python with NumPy, SciPy and Pillow, and Node with `meshoptimizer`.
- `models.py` holds the joints, sizes and fixes of each model.
- `simplify.mjs` reduces triangles. `source.py` reads GLB files.
- `pack.cjs` lists which enemy belongs to which chapter and packs them for the offline builds.

Run `MESHOPT=<folder with meshoptimizer>/package.json python3 prepare.py <id>` from this folder.
