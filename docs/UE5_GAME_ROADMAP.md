# Unreal Engine 5 Roadmap — *ZELLIJE // THE GOLDEN FURMAH*

A phased, solo-dev-realistic production roadmap for turning **Zellije Lab** into an *Assassin's Creed*–inspired Moroccan Cyberpunk × Historical 3D game in **Unreal Engine 5**, using the exact toolchain already on your machine (**UE5 + C++20 `cpp-engine/` + Adobe XD + Blender + Bambu Lab P1S**).

---

## Core Architecture Principle
**Do not build an open world first.** Build a **playable 15-minute Vertical Slice** (one 2026 Medina alley + one historical courtyard + one Corsair harbor cipher + one boss Zellige terminal), then scale out by adding acts.

---

## Visual Art Direction — CS2 `de_dust2` / `de_mirage` Sunlit Moroccan Style
- **Core Look:** High-readability **stylized-realism** inspired by Counter-Strike 2's North African / Moroccan maps (`Dust 2`, `Mirage`)—sun-baked plaster & sandstone geometry with crisp shadows, calm architectural wall planes, and high-contrast focal accents.
- **Lighting Recipe (UE5 Lumen):**
  - **Sun (`DirectionalLight`):** Crisp, bright North African afternoon sun (`~40–50°` elevation, warm `5200K`, sharp shadow edges).
  - **Sky Bounce (`SkyLight`):** Cool Mediterranean azure sky (`#5C8EC9`) so recessed Medina alleys fill with rich cool-blue shadows contrasting against warm sunlit walls.
  - **Atmosphere:** Light, clean warm dust haze (`ExponentialHeightFog`, low density) — never muddy or overly dark.
- **Material Hierarchy (`Quixel Bridge` + Procedural Zellige):**
  - **70% Calm Neutral Massing:** Sun-bleached sandstone, warm *Tadelakt* plaster (`#D9C5A3`), clean stone cobbles (low visual noise for instant spatial readability).
  - **20% Architectural Structure:** Dark Atlas cedar doors/beams, wrought-iron grilles, canvas market awnings, subtle 2026 solar cables/antennas.
  - **10% Hero Focal Accents:** High-gloss, sharp-beveled **C++20 Procedural Zellige** panels (Fez Cobalt, Meknes Emerald, Saffron Gold) that catch crisp specular highlights against matte plaster.

---

## Phase 0 · Foundation & Reverse-Engineering (Weeks 1–2)
**Goal:** Own the math and prove the physical + 2D loop before opening Unreal Engine.
1. **Reverse-engineer `cpp-engine/`** using `cpp-engine/REVERSE_ENGINEERING_GUIDE.md` (Cox-de Boor NURBS, Degree-2 Moroccan domes & horseshoe arches, procedural Zellige mapper).
2. **Physical Calibration (Bambu Lab P1S):** Print the 10-minute snap-fit test pair from v1 to lock real-world bevels, mortar thickness, and tile proportions (these exact real-world dimensions become your UE5 asset scale!).
3. **Lock 2D Vertical Slice Narrative (`v2-saga`):** Finalize the character names, dialogue tone (grounded, unsacralized), and the 4 core mineral alchemy formulas (*Lime Flux*, *Cobalt Elixir*, *Verdigris Tincture*, *Saffron Antimony*).

---

## Phase 1 · UE5 C++ Geometry Plugin & "Lattice Visor" Shader (Weeks 3–5)
**Goal:** Bring your C++20 NURBS & Zellige engine directly into Unreal Engine 5.
1. **Create a UE5.4+ C++ Project** (Third-Person template, Lumen + Nanite enabled).
2. **Wrap `cpp-engine/src/kernel/` as a UE5 Plugin (`ZellijeKernel`):**
   - Expose `nurbs.cpp`, `procedural_zellige.cpp`, and `surface_mapper.cpp` to Blueprints via `UProceduralMeshComponent` or `UDynamicMeshComponent`.
   - Result: Any arch, dome, or wall in UE5 can generate **real 3D beveled zellige geometry procedurally at runtime**!
3. **Build the "Animus / Lattice Visor" Post-Process Material:**
   - One button (`Tab` / `V`) transitions the world between **photorealistic sunlit Tadelakt/clay** and **glowing Cyberpunk NURBS wireframe + Attractor Field heatmap** (highlighting hidden primer materials, weak mortar walls, and Corsair star-ciphers).

---

## Phase 2 · Diegetic Moroccan UI in Adobe XD → UE5 UMG (Weeks 6–7)
**Goal:** Zero generic RPG HUDs—sharp, architectural Moroccan interface.
1. **Design in Adobe XD:**
   - Double-ruled brass frames, sharp chamfered corners, **Maghribi Assile** calligraphy titles, radial *Khatam* 8-point compass wheel, and a clean mineral-oxide alchemy satchel.
2. **Export SVGs/Textures → UE5 UMG Widgets:**
   - Minimal diegetic HUD (compass bar at top, subtle Lattice Integrity bar, interactive 3D workbench overlay when solving a Zellige wall).

---

## Phase 3 · Digital-Twin Medina, Photogrammetry & Vertical Slice (Weeks 8–12)
**Goal:** A complete, atmospheric 15-minute *Assassin's Creed*–style vertical slice built on **real Moroccan Medina Digital Twins** rather than generic game kitbashes.

1. **Geospatial Virtual Map (`QGIS` → `UE5`):**
   - Build the interactive **Virtual Map of Morocco** and extract real Medina urban footprints/topography (Fez El-Bali, Salé Medina & Bou Regreg estuary, Volubilis, Casablanca coastline) to drive both the in-game map screen and accurate street-scale blockouts.
2. **Medina Digital Twin & Open-Source Photogrammetry (`RealityScan` + `Blender` → `UE5 Nanite`):**
   - Import your generated **Medina Digital Twin** meshes alongside high-resolution open-source photogrammetric heritage assets (arches, fountains, masonry, carved doors, Roman *spolia* ruins).
   - Clean/decimate collision proxies in **Blender** and enable **UE5 Nanite + Lumen** for film-grade architectural lighting.
   - **Procedural C++20 Overlay:** Use `ZellijeKernel` (`CustomMeshSurface` / `Degree2HorseshoeArch` / `Degree2Dome`) to project live, interactive, tolerance-fit Zellige directly onto your photogrammetric Medina walls & fountains!
3. **Surface Realism (`Quixel Bridge`):**
   - Ground the digital twin with **Quixel Bridge** PBR materials (*Tadelakt* lime plaster, weathered limestone, carved Atlas cedarwood, oxidized copper/brass, wet courtyard marble) + subtle vertex-painted grime and 2026 cyberpunk relays/cables.
4. **3 Connected Vertical-Slice Spaces:**
   - **Space A · 2026 Medina Digital Twin Alley:** Sunlit photogrammetric alley wired with cyberpunk solar *fanous* relays & LiDAR demolition scan trigger.
   - **Space B · Volubilis / Early Fez Kiln:** Roman *spolia* photogrammetry, primer mineral extraction, and the first interactive 3D Zellige terminal.
   - **Space C · Salé Harbor (1630s Corsair Flashback):** Digital-twin wall fountain beside **Medersa Marinid of Salé** with a rotating brass *Khatam* wind-rose cipher.
5. **Core Gameplay Systems (UE5 Blueprints + C++):**
   - **Traversal & Exploration:** Third-person movement, rooftop ledge-mantling across Medina terraces, wall inspection, and seamless **Lattice Visor** toggling (photorealistic Digital Twin ↔ glowing point-cloud/NURBS wireframe).
   - **In-World 3D Zellige Puzzles & Tactical Alchemy:** Crack pattern codes on real digital-twin walls, brew secret mineral-oxide potions (*Lime Flux*, *Cobalt Elixir*, *Verdigris Tincture*, *Saffron Antimony*), and defeat rival guards/corsairs.

---

## Phase 4 · Physical-Digital Bridge & Polish (Weeks 13–14)
**Goal:** Make the demo unforgettable.
1. **Export-to-PLA Button Inside UE5:** Call `writeBinarySTL()` from your `ZellijeKernel` plugin so completing the Golden Furmah in UE5 drops a real glue-free `.stl` onto the player's Desktop ready for their **Bambu Lab P1S**.
2. **Audio & Atmosphere:** Ceramic tile clinks, Fez courtyard water acoustics, subtle Moroccan *Oud* + analog cyberpunk synth stem switching when toggling the Lattice Visor.
3. **Trailer & Portfolio Release:** Capture a 90-second UE5 Sequencer trailer showing the 2026 Medina → Lattice glitch → Salé Corsair transition → live NURBS Zellige assembly.

---

## Phase 5 · Full Saga Expansion (Post-Vertical Slice)
Only after Phase 4 is playable and tested:
- **Act III:** Full **Medersa Marinid of Salé (1341)** vertical stratification puzzles (Zellige → *Gebs* stucco → Cedar *Muqarnas*).
- **Act IV:** **Bou Regreg Corsair** coastal navigation & pigment smuggling.
- **Act V:** **Hassan II Mosque (1993) ↔ 2026 Casablanca** monumental 16/32-fold NURBS dome finale & assembling the **Golden Furmah**.
