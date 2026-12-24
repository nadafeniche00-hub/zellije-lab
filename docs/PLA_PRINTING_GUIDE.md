# PLA Tolerance-Fit 3D Printing Guide

This guide explains how **Zellije Lab** engineers every exported `.stl` so that separately printed PLA tiles snap or drop cleanly into their matching mortar backing tray without sanding or force.

---

## Glue-Free Mechanical Snap-Lock (Tuned for Bambu Lab P1S)

Zellije Lab engineers every exported `.stl` so that separately printed PLA tiles **lock firmly into the mortar backing tray without any glue**, while printing 100% support-free on a **Bambu Lab P1S (256 × 256 mm)**:

1. **XY Clearance (`clearanceMm`, default `0.15 mm` per edge)**
   - Tuned for the Bambu Lab P1S CoreXY motion system's crisp dimensional accuracy.
   - Each *furmah* tile polygon is inset perpendicular to every edge by `halfMortarRib + clearanceMm`.
   - The matching pocket in the backing tray is formed by raised **mortar ribs** of width `1.20 mm` (3 wall loops on a 0.4 mm nozzle — rigid enough to stay crisp, flexible enough to snap-grip).

2. **Glue-Free Micro Snap-Lock Ridge (`snapRidgeMm`, default `0.08 mm`)**
   - A gentle, support-free micro retention bead (`+0.08 mm` over a `0.90 mm` tapered band) runs around the mid-wall of every tile.
   - When you thumb-press the tile into its pocket, the `1.2 mm` PLA mortar ribs flex elastically by `~0.08 mm` and lock around the tile—holding upside-down or wall-mounted with **zero glue**.
   - Dial `snapRidgeMm` down to `0.03 mm` for a light repeatable puzzle click, or up to `0.11 mm` for permanent press-fit wall art.

3. **Bottom Elephant-Foot Lead-In Chamfer (`elephantFootMm`, default `0.30 mm`)**
   - The bottom `0.45 mm` of every tile is beveled inward by `0.30 mm`, guiding the tile straight into the pocket even off a Textured PEI plate.

4. **Traditional Hand-Cut Top Bevel (`topBevelMm`, default `0.45 mm`)**
   - Inspired by authentic Fez *maâlem* chiseled beveling, catching raking light like glazed terracotta.

---

## Recommended Bambu Studio Settings (Bambu Lab P1S — PLA)

- **Printer / Plate:** Bambu Lab P1S · Textured PEI Plate (256 × 256 mm)
- **Preset:** `0.20mm Standard @BBL X1C` (or `0.16mm Optimal` for ultra-crisp bevels)
- **Filament:** Bambu PLA Matte (looks like *Tadelakt* & ceramic) or PLA Basic / Silk
- **Wall Loops:** `3` (ensures strong, springy `1.2 mm` mortar ribs)
- **Sparse Infill:** `15%` Gyroid
- **Top Surface Pattern:** Concentric (stunning on *Khatam* stars) or Monotonic Line
- **Elephant Foot Compensation (Bambu Studio):** Keep default `0.075–0.15 mm`
- **Supports & Brim:** **OFF** — 100% support-free, flat-bottomed geometry.
- **Multi-Color Workflow:** Print the Backing Tray in Ivory/Onyx PLA, then print each exported color plate (`tiles-fez-cobalt.stl`, `tiles-meknes-emerald.stl`, etc.) separately—**zero AMS purge waste**!

---

## 10-Minute Calibration Workflow

Before printing a full multi-color mosaic:
1. Open the **Print Lab** tab and click **Export Tolerance Test Pair (`.stl`)**.
2. Slice and print the mini 2-tile + mini-tray test piece (~10 minutes, ~4 g of PLA).
3. Drop the tiles into the pocket:
   - Too tight? Increase **XY Clearance** by `+0.05 mm`.
   - Too loose? Decrease **XY Clearance** by `-0.05 mm`.
4. Once dialed in, export **Tiles by Color** (one `.stl` per glaze color) and the **Matching Backing Tray**!
