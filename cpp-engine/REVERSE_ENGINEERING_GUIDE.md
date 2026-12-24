# Reverse-Engineering Guide: ZellijeStudio C++20 NURBS & Parametric Engine

This guide is designed so you can **dissect `cpp-engine/` layer by layer and rebuild your own copy from scratch**. Every file has one clear mathematical responsibility and zero hidden CAD magic.

---

## Suggested Reading & Rebuild Order

### Layer 1 · Linear Algebra & Mesh Primitives (`src/kernel/math.hpp`)
- **What to study:** `Vec2`, `Vec3`, `Vec4` (homogeneous coordinates $(wx, wy, wz, w)$ for rational NURBS), `dot`, `cross`, `Triangle`, `Mat4::perspective` & `Mat4::lookAt`.
- **Manual rebuild exercise:** Implement `Vec3`, `Vec4`, and `cross()` from scratch; verify `cross({1,0,0}, {0,1,0}) == {0,0,1}`.

### Layer 2 · Exact Rational NURBS & Degree-2 Conics (`src/kernel/nurbs.hpp`, `nurbs.cpp`)
- **Core Algorithm 1 — Knot Span Binary Search (`findSpan`):** Given parameter $u \in [0, 1]$, finds index $i$ such that $U_i \le u < U_{i+1}$.
- **Core Algorithm 2 — Cox-de Boor Basis & Derivatives (`dersBasisFuns`):** Evaluates $N_{i,p}(u)$, $N'_{i,p}(u)$, and $N''_{i,p}(u)$ without division-by-zero instability.
- **Core Algorithm 3 — Rational Quotient Rule (`NurbsSurface::evaluate`):**
  $$S(u,v) = \frac{A(u,v)}{w(u,v)}, \qquad \frac{\partial S}{\partial u} = \frac{A_u - w_u S}{w}, \qquad \mathbf{N} = \frac{S_u \times S_v}{\|S_u \times S_v\|}$$
  Also computes **Mean Curvature $H(u,v)$** from the First & Second Fundamental Forms $(E, F, G; e, f, g)$.
- **Why Degree-2 Matters for Moroccan Architecture:**
  - A **circle** cannot be represented exactly by a non-rational polynomial, but a **Degree-2 Rational NURBS** with 9 control points and corner weights $w = \frac{\sqrt{2}}{2} = \cos(45^\circ)$ represents an **exact circle**!
  - `makeDegree2Dome` = 9-point rational circle ($U$) × 3-point rational meridian arc ($V$).
  - `makeDegree2HorseshoeArch` = 5-point piecewise degree-2 rational horseshoe arc ($U$) × vault sweep ($V$).
  - `makeFreeformNurbsCanopy` = Bi-Cubic ($3\times 3$) freeform pavilion with parametric wave & saddle twist.
  - `CustomMeshSurface` = Loads any `.obj` mesh and evaluates $(u,v)$ via triangle barycentric interpolation.

### Layer 3 · Parametric 2D Zellige Tessellator (`src/kernel/procedural_zellige.hpp`, `.cpp`)
- **What to study:**
  - `generateProceduralUvTiles`: Generates exact, zero-overlap polygons in $[0, 1]^2$ UV space (*Khatam & Salib*, *Soudassi Hex*, *Sefrioui Octagon*, *Royal Rosette*) with a continuous `starRatio` parameter.
  - `clipPolygonUnitSquare`: Sutherland-Hodgman 4-half-plane clipper so boundary tiles stay razor-sharp.
  - `insetPolygon2D`: Exact miter-clamped perpendicular edge offset (this is what creates **XY clearance**, **mortar ribs**, **snap-lock ridges**, and **top bevels**!).
  - `subdividePolygonEdges`: Splits straight UV edges into $k$ segments so polygons hug curved domes & arches smoothly.
  - `triangulateEarClip`: Triangulates arbitrary simple concave polygons (like 16-vertex *Khatam* stars and *Salib* crosses).

### Layer 4 · Surface Lifting & Glue-Free Solid Extrusion (`src/kernel/surface_mapper.hpp`, `.cpp`)
- **What to study:**
  - `evalLifted(surface, uv, normalOffset)` = $S(u,v) + \text{offset} \cdot \mathbf{N}(u,v)$.
  - Every tile is built as stacked closed loft rings: `bottom cap → snap-lock flare ring → upper wall → top bevel cap`, making every curved tile a **watertight 3D solid** ready for Bambu Studio.
  - Curvature modulation: `tileH = tileThicknessMm * (1 + curvatureRelief * |H|)`.
  - Matching curved mortar backing shell (`addCurvedBackingShell`) + curved pocket rims.

### Layer 5 · Binary STL & Wavefront OBJ Export (`src/kernel/exporters.hpp`, `.cpp`)
- **Binary STL layout:** 80-byte ASCII header + `uint32_t` triangle count + 50 bytes per triangle (`3 floats normal + 9 floats vertices + uint16_t attr`).

### Layer 6 · Full-Canvas OpenGL 3.3 + Dear ImGui App (`src/app/main.cpp`, `gl_loader.cpp`)
- **What to study:** Zero-dependency OpenGL 3.3 function loading via `glfwGetProcAddress`, simple Blinn-Phong vertex/fragment shaders, orbit camera, and a sharp Moroccan-themed Dear ImGui overlay docked inside the 100% viewport canvas.

---

## How to Verify Your Manual Copy
Run `zellije_kernel_tests.exe` after each layer you rebuild:
1. Degree-2 Dome base radius error $< 10^{-3}\text{ mm}$ at all 8 compass angles.
2. Non-empty curved tile & mortar shell meshes across all 5 surface types.
3. Exact binary STL byte length `== 84 + triCount * 50`.
