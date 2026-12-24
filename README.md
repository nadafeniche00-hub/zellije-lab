# Zellije Lab (دار الزليج)

**v1 (`main` branch):** Focused **Moroccan Zellige Architecture & Glue-Free Bambu Lab P1S Digital Fabrication Studio** (100% pure code-based procedural geometry, `EN / FR / ES / مغربي` with bundled **Maghribi Assile** calligraphy, Computational Attractor Field, and a native **C++20 NURBS & Degree-2 CAD App** in `cpp-engine/`).

**v2 (`v2-saga` branch):** Experimental **Morocco Map Story RPG** (*2026 Medina Architect ↔ 1630s Salé Corsair*, Crack Pattern Codes, Secret Mineral Potions, Enemy Encounters, Achievements, and Souk Store) — preserved separately so `main` stays calm and fabrication-focused.

Design traditional Moroccan tessellations inspired by the *Maâlem* (master artisan) craft of Fez, Marrakesh, Meknes, and Chefchaouen—play the **Maâlem Challenge** puzzle mode to master symmetry and glazing, preview your mosaic in real-time 3D with an exploded drop-in assembly view, and export **watertight, tolerance-fit `.stl` files** ready for FDM PLA printing.

---

## Features

- **Authentic Moroccan Visual Identity** — Styled after *Tadelakt* lime plaster, Fez Cobalt, Meknes Emerald, Marrakesh Terracotta, and Saffron Brass, with geometric *Sebka* and *Khatam* motifs and bilingual artisan terminology.
- **5 Mathematically Exact Tessellations** — Zero-overlap, edge-sharing geometric tilings:
  1. **Khatam & Salib (Fez Classic)** — 8-pointed star (*Khatam*) and interlocking Moroccan cross (*Salib*).
  2. **Sefrioui Octagon (Meknes Courtyard)** — Regular octagons and 4-pointed diamond stars (*M'thammen*).
  3. **Tafriza Hex-Star (Chefchaouen)** — 6-pointed star (*Soudassi*), hexagons, and triangles.
  4. **Qandil Diamond Lattice (Marrakesh Riad)** — Interlocking lanterns (*Qandil*) and rotated squares.
  5. **Khatam Rosette (Royal Alhambra)** — 8-fold central star, radiating petals (*Bettana*), and corner stars.
- **Two Interactive Modes**:
  - **Atelier Mode** — Free design with 8 mineral glazes, radial/mirror symmetry brushes, and tile-family flood glazing.
  - **Maâlem Challenge (Game Mode)** — Timed & scored puzzle where you reconstruct a traditional Moroccan blueprint by matching *furmah* pieces and glazes to earn combos and climb *Maâlem* ranks.
- **Interactive 3D Assembly Preview** — Orbitable Three.js viewport showing your exact chamfered PLA tiles seated inside the matching backing tray, with an **Exploded Fit Slider** to inspect clearances.
- **Tolerance-Fit PLA Print Lab (`.stl` Export)**:
  - **Individual Tiles by Glaze Color (`.stl`)** — Print each color separately on single-extruder printers and assemble like a real mosaic.
  - **Full Tile Plate (`.stl`)** — All tiles laid out cleanly with configurable part spacing.
  - **Matching Backing Tray / Mortar Frame (`.stl`)** — Solid baseplate + raised mortar lattice ribs + framed perimeter so every tile drops/snaps cleanly into its pocket.
  - **10-Minute Tolerance Test Pair (`.stl`)** — Mini 2-tile + pocket calibration sample to dial in your printer's XY clearance before a full print.
  - Built-in **XY clearance (`0.10–0.50 mm`)**, **hand-cut top bevel**, and **elephant-foot bottom chamfer (`0.20–0.40 mm`)**.

---

## Quick Start

```bash
npm install
npm run dev
```

Run tests (geometry & watertight binary STL verification):

```bash
npm test
```

Build for production:

```bash
npm run build
```

---

## Documentation

- [Moroccan Zellige Craft & Geometry Guide](docs/MOROCCAN_ZELLIGE_GUIDE.md)
- [PLA Tolerance-Fit 3D Printing Guide](docs/PLA_PRINTING_GUIDE.md)
- [Architecture & Geometry Engine](docs/ARCHITECTURE.md)
