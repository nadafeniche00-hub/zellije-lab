# Architectural Benchmark: Hassan II Mosque (Casablanca) — Parsed Zellige & Ornamental Styles

Completed in **1993** by architect Michel Pinseau alongside over **6,000 Moroccan *maâlems*** from Fez, Meknes, Marrakesh, and Tetouan, the **Hassan II Mosque (مسجد الحسن الثاني)** is the definitive modern-traditional benchmark of Moroccan architectural geometry.

This document parses its ornamental systems into **computational parameters** usable in both the **Zellije Lab Web Studio** and the **C++20 NURBS & Parametric Engine (`cpp-engine/`)**.

---

## 1. Parsed Style Taxonomy

| Architectural Zone | Traditional Medium | Geometric Family | Symmetry & Order | Chromatic Palette | Parametric Mapping in Zellije Lab |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Grand Prayer Hall Pillars & Dadoes** | Hand-cut Fez *Zellige* | *Khatam*, *Atna'shari* (12-fold), *Sitta'shari* (16-fold) & 32-fold radiating stars | 8, 12, 16, 32-fold dihedral ($D_n$) | Atlantic Cobalt (`#1B4D7E`), Turquoise (`#258990`), Tadelakt Ivory (`#F2E9D8`), Emerald (`#1C6B53`) | `RoyalRosette` / `KhatamSalib` · High UV density (`6×4` to `12×6`) · `starRatio = 0.48–0.56` |
| **210 m Minaret Facades** | Glazed Emerald & Turquoise *Zellige* + Carved Stone | Interlacing *Sebka* diamond lattice + recessed blind horseshoe arches | 4-fold translational frieze + mirror symmetry | Meknes Emerald (`#1C6B53`), Chefchaouen Teal (`#258990`), Sandstone (`#C28A68`) | `Degree2HorseshoeArch` + `SefriouiOctagon` / `KhatamSalib` |
| **Ablution Hall (*Salle d'Ablutions*)** | Sculpted Marble + Wrapped *Zellige* | Lotus-shaped double-curved fountain basins & fluted columns | Radial revolution ($SO(2)$ + 8/12-fold discrete) | Warm Ivory, Saffron Ochre (`#C99332`), Deep Cobalt | `Degree2Dome` / `CustomObjMesh` (8-lobed scalloped shell) + Curvature Relief Modulation |
| **Upper Archways & Spandrels** | Carved *Gebs* Plaster Stucco | *Tawriq* floral arabesque + *Kufic* & *Maghribi* epigraphy | Continuous interlacing strapwork | Chalk White / Tadelakt Limestone (`#FAF5EB`) | `Degree2HorseshoeArch` (`horseshoePinch = 0.24`, `archPointedness = 0.30`) |
| **Retractable Roof & Galleries** | Painted & Carved Cedarwood (*Zouak*) | Geometric star coffers + *Muqarnas* stalactite corbels | 8-fold & 16-fold coffered vaults | Middle Atlas Cedar (`#6E4730`), Burnished Gold (`#D4AF37`), Crimson (`#9E2A2B`) | `Degree2BarrelVault` / `FreeformNurbsCanopy` + Cedar Frame |
| **Oceanfront Portal Doors** | Titanium & Cast Brass | Pierced geometric star grilles (*Mashrabiya*) | 8-fold & 12-fold periodic lattice | Burnished Palace Brass (`#9E7630`), Atlas Onyx (`#1F262E`) | `KhatamSalib` with increased `clearanceUv` (openwork lattice) |

---

## 2. Key Computational Takeaways for Procedural Modeling

1. **Vertical Stratification Law (Shared with Medersa Marinid Salé, 1341 CE):**
   Moroccan architecture stacks materials by structural weight and optical density:
   - **Lower Zone (0 – 2.2 m):** Glazed ceramic *Zellige* (cool, waterproof, sharp geometric contrast)
   - **Middle Zone (2.2 – 5.0 m):** Carved *Gebs* stucco & *Maghribi* calligraphy bands (matte white, fine relief)
   - **Upper Zone (5.0 m+):** Carved *Zouak* cedarwood & *Muqarnas* vaults (warm, deep shadow)
2. **Atlantic Palette Shift:**
   Compared to inland Marrakesh (terracotta-heavy) or Fez (cobalt/ochre), Hassan II Mosque elevates **Atlantic Cobalt + Turquoise + Emerald + Ivory** to mirror the ocean horizon.
3. **Curved-Surface Transition (C++20 NURBS Target):**
   In the Ablution Hall and arched portals, planar 2D tessellations transition smoothly onto **Degree-2 surfaces of revolution** (domes, columns, scalloped lotus fountains) and **pointed horseshoe arches**. Our C++20 `surface_mapper.cpp` models this directly via exact Cox-de Boor NURBS evaluation and normal-aligned glue-free PLA extrusion.
