# Architecture & Geometry Engine

## Overview

Zellije Lab is a client-side TypeScript + React + Three.js application with zero backend dependencies. All tessellation math, polygon offsetting, 3D solid extrusion, and binary STL serialization happen instantaneously in the browser.

## Module Layout

- `src/geometry/types.ts` — Core data structures for 2D points, *furmah* tiles, patterns, glaze palettes, and PLA print parameters.
- `src/geometry/polygonOps.ts` — Pure computational geometry utilities: signed area, CCW winding normalization, exact miter-clamped inward polygon offsetting (for XY tolerance & bevels), ear-clipping triangulation for arbitrary simple concave/star polygons, and bounding box transforms.
- `src/geometry/patterns.ts` — Parametric generators for 5 traditional Moroccan tessellations (`khatam-salib`, `sefrioui-octagon`, `tafriza-hex`, `qandil-diamond`, `khatam-rosette`). Each generator produces exact edge-sharing polygons clipped cleanly to a rectangular mosaic frame.
- `src/geometry/stlBuilder.ts` — Watertight 3D solid mesh builder and IEEE-754 binary `.stl` serializer:
  - `buildTileSolid()` — Extrudes a polygon with bottom elephant-foot chamfer, vertical wall, and top *maâlem* bevel into a closed, outward-oriented triangle mesh.
  - `buildBackingTraySolid()` — Constructs a watertight backing tray with a solid floor, outer perimeter frame wall, and raised mortar ribs between every tile pocket (computed via exact polygon subtraction/rib extrusion around each pocket).
  - `encodeBinarySTL()` — Serializes triangle lists into standard 84-byte-header binary `.stl` `ArrayBuffer`s with outward face normals.
- `src/components/Canvas2D.tsx` — High-DPI interactive SVG/Canvas mosaic board supporting Atelier painting (single, radial symmetry, mirror symmetry, tile-type flood) and Maâlem Challenge drag/click puzzle placement.
- `src/components/Preview3D.tsx` — Real-time Three.js turntable rendering the exact generated tile & tray meshes with an interactive exploded-assembly slider.
- `src/components/PrintLab.tsx` — PLA tolerance presets, live SVG cross-section clearance diagram, print weight/time/bed-fit estimator, and one-click `.stl` exporters.
- `src/components/CodexModal.tsx` — In-app illustrated Moroccan Zellige & PLA documentation viewer.
