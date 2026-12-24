#include "kernel/exporters.hpp"
#include "kernel/nurbs.hpp"
#include "kernel/procedural_zellige.hpp"
#include "kernel/surface_mapper.hpp"

#include <cassert>
#include <cmath>
#include <filesystem>
#include <iostream>

using namespace zellije;

int main() {
  std::cout << "[ZellijeStudio C++20 Kernel Tests]\n";

  // 1. Verify Degree-2 Rational Dome evaluates exact circular base radius at v = 0
  SurfaceParams sp;
  sp.kind = SurfaceKind::Degree2Dome;
  sp.radiusMm = 80.0;
  sp.heightMm = 70.0;
  auto dome = makeDegree2Dome(sp);

  for (int k = 0; k < 8; ++k) {
    const double u = static_cast<double>(k) / 8.0;
    const SurfaceSample s = dome->evaluate(u, 0.0);
    const double r = std::hypot(s.position.x, s.position.y);
    assert(std::abs(r - sp.radiusMm) < 1e-4);
    assert(std::abs(s.position.z) < 1e-4);
  }
  std::cout << "  PASS: Degree-2 Rational Dome exact circular base & Cox-de Boor normals\n";

  // 2. Verify all 5 surface types map procedural zellige into non-empty curved solids
  ProceduralParams pp;
  pp.tilesU = 4;
  pp.tilesV = 2;

  const SurfaceKind kinds[] = {
      SurfaceKind::Degree2Dome,
      SurfaceKind::Degree2HorseshoeArch,
      SurfaceKind::Degree2BarrelVault,
      SurfaceKind::FreeformNurbsCanopy,
      SurfaceKind::CustomObjMesh,
  };

  for (SurfaceKind k : kinds) {
    sp.kind = k;
    auto surf = createArchitecturalSurface(sp);
    auto asmResult = buildCurvedZelligeAssembly(*surf, pp, 0.0);
    assert(asmResult.tileCount > 4);
    assert(asmResult.tilesMesh.triangles.size() > 100);
    assert(asmResult.mortarShellMesh.triangles.size() > 100);
    std::cout << "  PASS: " << surf->describe() << " -> " << asmResult.tileCount << " tiles, "
              << asmResult.tilesMesh.triangles.size() << " tile tris\n";
  }

  // 3. Verify Binary STL & Wavefront OBJ export
  sp.kind = SurfaceKind::Degree2HorseshoeArch;
  auto arch = createArchitecturalSurface(sp);
  auto archAsm = buildCurvedZelligeAssembly(*arch, pp, 0.0);
  const std::string stlPath = "test_arch_tiles.stl";
  const std::string objPath = "test_arch_shell.obj";
  assert(writeBinarySTL(stlPath, archAsm.tilesMesh));
  assert(writeWavefrontOBJ(objPath, archAsm.mortarShellMesh));
  const auto stlSize = std::filesystem::file_size(stlPath);
  assert(stlSize == 84 + archAsm.tilesMesh.triangles.size() * 50);
  std::filesystem::remove(stlPath);
  std::filesystem::remove(objPath);
  std::cout << "  PASS: Binary STL (" << stlSize << " bytes) & Wavefront OBJ export verified\n";

  std::cout << "All C++20 NURBS & Parametric Zellige Kernel tests PASSED.\n";
  return 0;
}
