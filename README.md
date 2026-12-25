# PrintFit 3D
A lightweight browser-native parametric assembly inspector for 3D printing. No
account, server, analytics, API credentials, paid rendering service or external
dependency is required. This initial release has a Turkish interface.

## Run
Serve this directory from a standard static HTTP server, then open index.html.
A recent Chromium-based browser is recommended (3MF DEFLATE import uses the
browser's DecompressionStream API).

## Features
- Edit the original demonstration picture-frame dimensions; the mesh coordinates
  and exported 3MF change, not just the labels.
- Rotate, zoom, choose orthographic views, hide or isolate individual parts,
  explode a frame/cover/photo assembly and animate its return.
- Compute nominal wall/edge clearance, pocket depth and axial gap for the
  parametric frame, and compare individual part envelopes with a 260 mm cube.
- Basic STL (binary and ASCII) and 3MF core geometry import, preserving build
  transforms. Imported files support proportional scaling and individual parts;
  advanced extensions and proprietary slicer metadata are not preserved.
- Export assembly or individual printable meshes as 3MF; the visual-only paper
  insert is excluded.

## Limitations
This tool is a geometric workbench, not a CAD solver, structural simulator, slicer,
or a certification tool. Imported assemblies do not have automatic collision
or tolerance checks. The parametric demo tests nominal rectangular fit only.
The 260 mm cube is a configurable-in-code machine envelope check, not a full
printer profile, toolhead collision or placed-plate validation. The example cover
does not have a latch. A real tolerance coupon, slicer and physical prototype
are necessary for actual functional fit. Exports omit original slicer settings,
advanced 3MF extensions, and non-core materials.

## Checks
Run `node tests/geometry.test.cjs` and
`python3 tests/verify_3mf.py` from the repository root.
The Python test checks ZIP CRC, required package parts, model units, geometry
index range, and build item IDs.
