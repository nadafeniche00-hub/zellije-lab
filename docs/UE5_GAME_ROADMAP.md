# Unreal Engine 5 Roadmap — *ZELLIJE // THE GOLDEN FURMAH*

A phased, solo-dev-realistic production roadmap for turning **Zellije Lab** into an *Assassin's Creed*–inspired Moroccan Cyberpunk × Historical 3D game in **Unreal Engine 5**, using the exact toolchain already on your machine (**UE5 + C++20 `cpp-engine/` + Adobe XD + Blender + Bambu Lab P1S**).

---

## Core Architecture Principle
**Do not build an open world first.** Build a **playable 15-minute Vertical Slice** (one 2026 Medina alley + one historical courtyard + one Corsair harbor cipher + one boss Zellige terminal), then scale out by adding acts.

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

## Phase 3 · Vertical Slice Playable Build — 3 Connected Spaces (Weeks 8–12)
**Goal:** A complete, atmospheric 15-minute *Assassin's Creed*–style slice you can record, pitch, or publish as a demo.
1. **Environment Kitbash (Blender + Quixel Megascans / Fab + Procedural Zellige):**
   - **Space A · Medina 2026 Alley:** Tadelakt plaster walls, hanging fiber-optic cables, solar *fanous* relays, demolition wall with LiDAR scan trigger.
   - **Space B · Volubilis / Early Fez Courtyard:** Roman *spolia* stone blocks, clay pit, kiln firelight, interactive Zellige wall terminal.
   - **Space C · Salé Harbor (1630s Corsair Flashback):** Stone quay beside **Medersa Marinid of Salé**, wall fountain with a rotating brass *Khatam* wind-rose cipher.
2. **Core Gameplay Systems (UE5 Blueprints + C++):**
   - **Traversal & Exploration:** Third-person movement, rooftop ledge-mantling (light *Assassin's Creed* parkour across Medina terraces), wall inspection.
   - **Material Extraction:** Harvest limestone, Atlas clay, cobalt oxide, and copper slag.
   - **In-World 3D Zellige Puzzles:** Walk up to a wall/fountain → camera zooms seamlessly into the real-time `ZellijeKernel` workbench → drag-and-place *furmah* pieces or shift attractors to unlock doors, decode Corsair coordinates, or break an enemy's shield.
   - **Tactical Alchemy Encounters:** Confront the *Kiln Syndicate Enforcer* or *Rival Corsair* using cracked geometric pattern strikes + brewed mineral-oxide potions.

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
