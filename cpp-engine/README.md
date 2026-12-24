# ZellijeStudio — C++20 Standalone NURBS & Parametric Zellige CAD App

A native **C++20 + OpenGL 3.3 + Dear ImGui** standalone desktop application (`ZellijeStudio.exe`) that computes procedural Moroccan Zellige tessellations directly on **exact Rational NURBS surfaces**, **Degree-2 architectural conics/quadrics (Domes, Horseshoe Arches, Barrel Vaults)**, and **custom `.obj` meshes**, and exports watertight glue-free **Bambu Lab P1S `.stl` & `.obj`** solids.

---

## Architecture (Built for Reverse Engineering)

The codebase is intentionally clean, modular, and self-contained so every mathematical step can be studied and rebuilt from scratch:

1. **`src/kernel/math.hpp`** — `Vec2`, `Vec3`, `Vec4` (homogeneous NURBS coordinates), `Mat4` camera projection, `Triangle`, `MeshData`.
2. **`src/kernel/nurbs.hpp` / `.cpp`** — Full **Cox-de Boor Rational NURBS** evaluator (`findSpan`, `basisFuns`, `dersBasisFuns`), rational quotient-rule surface derivatives ($\partial S/\partial u, \partial S/\partial v$), exact surface normals $\mathbf{N}(u,v)$, and **Mean Curvature $H(u,v)$**. Includes exact Degree-2 rational builders for:
   - **Moroccan Dome (*Qubba*)** — 9-point rational circle × degree-2 meridian arc
   - **Moroccan Horseshoe Arch (*Qaws*)** — piecewise degree-2 rational conic arch
   - **Elliptical Barrel Vault (*Qantara*)**
   - **Bi-Cubic (3×3) Freeform NURBS Pavilion**
   - **Custom `.obj` Mesh UV Surface** (`CustomMeshSurface`)
3. **`src/kernel/procedural_zellige.hpp` / `.cpp`** — Parametric 2D UV tessellator (8-fold *Khatam & Salib* with continuous Hankin star ratio, 6-fold *Soudassi*, 4-fold *Sefrioui*, Triple-family *Royal Rosette*), inward miter-clamped offsetting, edge subdivision, and ear-clipping triangulation.
4. **`src/kernel/surface_mapper.hpp` / `.cpp`** — Projects every 2D UV polygon onto any `ISurface`, modulates tile thickness by local surface curvature, extrudes watertight curved tiles along $\mathbf{N}(u,v)$ with a **glue-free Bambu P1S snap-lock retention ridge**, and builds the matching curved mortar backing shell.
5. **`src/kernel/exporters.hpp` / `.cpp`** — IEEE-754 Binary `.stl` and Wavefront `.obj` exporters.
6. **`src/app/main.cpp`** — Full-canvas OpenGL 3.3 viewport with a sharp Moroccan-themed Dear ImGui control panel.

---

## Build & Run (Windows / MSVC)

```powershell
# From Visual Studio x64 Native Tools Command Prompt (or via vcvars64.bat):
cmake -S cpp-engine -B cpp-engine/build -G "Visual Studio 18 2026" -A x64
cmake --build cpp-engine/build --config Release

# Run geometry kernel tests:
.\cpp-engine\build\Release\zellije_kernel_tests.exe

# Launch standalone 3D NURBS CAD app:
.\cpp-engine\build\Release\ZellijeStudio.exe
```
