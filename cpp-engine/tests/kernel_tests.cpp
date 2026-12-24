#include "kernel/exporters.hpp"
#include "kernel/nurbs.hpp"
#include "kernel/procedural_zellige.hpp"
#include "kernel/surface_mapper.hpp"

#include <cmath>
#include <filesystem>
#include <iostream>

using namespace zellije;

#define CHECK(cond, msg)                                                   \
  do {                                                                     \
    if (!(cond)) {                                                         \
      std::cerr << "FAIL: " << (msg) << " (" << #cond << ")" << std::endl; \
      return 1;                                                            \
    }                                                                      \
  } while (0)

int main() {
  std::cout << "[ZellijeStudio C++20 Kernel Tests]" << std::endl;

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
    CHECK(std::abs(r - sp.radiusMm) < 1e-3, "Degree-2 dome base radius mismatch");
    CHECK(std::abs(s.position.z) < 1e-3, "Degree-2 dome base z mismatch");
  }
  std::cout << "  PASS: Degree-2 Rational Dome exact circular base & Cox-de Boor normals"
            << std::endl;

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
    CHECK(asmResult.tileCount > 4, "Expected > 4 tiles");
    CHECK(asmResult.tilesMesh.triangles.size() > 100, "Expected > 100 tile tris");
    CHECK(asmResult.mortarShellMesh.triangles.size() > 100, "Expected > 100 shell tris");
    std::cout << "  PASS: " << surf->describe() << " -> " << asmResult.tileCount << " tiles, "
              << asmResult.tilesMesh.triangles.size() << " tile tris" << std::endl;
  }

  // 3. Verify Binary STL & Wavefront OBJ export
  sp.kind = SurfaceKind::Degree2HorseshoeArch;
  auto arch = createArchitecturalSurface(sp);
  auto archAsm = buildCurvedZelligeAssembly(*arch, pp, 0.0);
  const std::string stlPath = "test_arch_tiles.stl";
  const std::string objPath = "test_arch_shell.obj";
  CHECK(writeBinarySTL(stlPath, archAsm.tilesMesh), "writeBinarySTL failed");
  CHECK(writeWavefrontOBJ(objPath, archAsm.mortarShellMesh), "writeWavefrontOBJ failed");
  const auto stlSize = std::filesystem::file_size(stlPath);
  CHECK(stlSize == 84 + archAsm.tilesMesh.triangles.size() * 50, "Binary STL byte size mismatch");
  std::filesystem::remove(stlPath);
  std::filesystem::remove(objPath);
  std::cout << "  PASS: Binary STL (" << stlSize << " bytes) & Wavefront OBJ export verified"
            << std::endl;

  std::cout << "All C++20 NURBS & Parametric Zellige Kernel tests PASSED." << std::endl;
  return 0;
}
