#pragma once

#include "kernel/math.hpp"
#include "kernel/nurbs.hpp"
#include "kernel/procedural_zellige.hpp"

namespace zellije {

struct MappedAssembly {
  MeshData tilesMesh;       // Watertight curved glue-free snap-lock tiles
  MeshData mortarShellMesh; // Watertight curved backing shell + raised mortar ribs
  int tileCount = 0;
};

/**
 * Projects 2D procedural UV zellige tiles onto ANY parametric surface
 * (NURBS, Degree-2 Dome/Arch/Vault, or Custom .obj Mesh) and extrudes
 * watertight 3D solids along exact local surface normals.
 */
MappedAssembly buildCurvedZelligeAssembly(const ISurface& surface,
                                          const ProceduralParams& params,
                                          double explodeOffsetMm = 0.0);

}  // namespace zellije
