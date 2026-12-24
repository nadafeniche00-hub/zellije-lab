#include "kernel/surface_mapper.hpp"
#include <algorithm>
#include <cmath>

namespace zellije {

static Vec3 evalLifted(const ISurface& surface, const Vec2& uv, double normalOffset) {
  const SurfaceSample s = surface.evaluate(uv.x, uv.y);
  return s.position + s.normal * normalOffset;
}

static void addLoftBand(std::vector<Triangle>& tris, const std::vector<Vec3>& lower,
                        const std::vector<Vec3>& upper, int groupId) {
  const size_t n = lower.size();
  if (upper.size() != n) return;
  for (size_t i = 0; i < n; ++i) {
    const size_t j = (i + 1) % n;
    tris.push_back({lower[i], lower[j], upper[j], groupId});
    tris.push_back({lower[i], upper[j], upper[i], groupId});
  }
}

static void addCap(std::vector<Triangle>& tris, const std::vector<Vec3>& ring,
                   const std::vector<std::array<int, 3>>& triIdx, bool facingOut, int groupId) {
  for (const auto& t : triIdx) {
    if (facingOut) {
      tris.push_back({ring[t[0]], ring[t[1]], ring[t[2]], groupId});
    } else {
      tris.push_back({ring[t[0]], ring[t[2]], ring[t[1]], groupId});
    }
  }
}

/**
 * Build a smooth watertight curved backing shell covering [0,1]x[0,1]
 * from normal offset -shellThicknessMm to 0.0.
 */
static void addCurvedBackingShell(MeshData& out, const ISurface& surface, double shellThicknessMm,
                                  int resU, int resV) {
  std::vector<Vec3> bot((resU + 1) * (resV + 1));
  std::vector<Vec3> top((resU + 1) * (resV + 1));

  for (int iu = 0; iu <= resU; ++iu) {
    const double u = static_cast<double>(iu) / resU;
    for (int iv = 0; iv <= resV; ++iv) {
      const double v = static_cast<double>(iv) / resV;
      const SurfaceSample s = surface.evaluate(u, v);
      const int idx = iu * (resV + 1) + iv;
      top[idx] = s.position;
      bot[idx] = s.position - s.normal * shellThicknessMm;
    }
  }

  auto id = [&](int iu, int iv) { return iu * (resV + 1) + iv; };
  constexpr int SHELL_GROUP = 10;

  for (int iu = 0; iu < resU; ++iu) {
    for (int iv = 0; iv < resV; ++iv) {
      // Top surface
      out.triangles.push_back({top[id(iu, iv)], top[id(iu + 1, iv)], top[id(iu + 1, iv + 1)], SHELL_GROUP});
      out.triangles.push_back({top[id(iu, iv)], top[id(iu + 1, iv + 1)], top[id(iu, iv + 1)], SHELL_GROUP});
      // Bottom surface (reversed winding)
      out.triangles.push_back({bot[id(iu, iv)], bot[id(iu + 1, iv + 1)], bot[id(iu + 1, iv)], SHELL_GROUP});
      out.triangles.push_back({bot[id(iu, iv)], bot[id(iu, iv + 1)], bot[id(iu + 1, iv + 1)], SHELL_GROUP});
    }
  }

  // Seal the 4 perimeter boundary edges of the curved shell
  for (int iu = 0; iu < resU; ++iu) {
    // v = 0 edge
    out.triangles.push_back({bot[id(iu, 0)], bot[id(iu + 1, 0)], top[id(iu + 1, 0)], SHELL_GROUP});
    out.triangles.push_back({bot[id(iu, 0)], top[id(iu + 1, 0)], top[id(iu, 0)], SHELL_GROUP});
    // v = 1 edge
    out.triangles.push_back({bot[id(iu + 1, resV)], bot[id(iu, resV)], top[id(iu, resV)], SHELL_GROUP});
    out.triangles.push_back({bot[id(iu + 1, resV)], top[id(iu, resV)], top[id(iu + 1, resV)], SHELL_GROUP});
  }
  for (int iv = 0; iv < resV; ++iv) {
    // u = 0 edge
    out.triangles.push_back({bot[id(0, iv + 1)], bot[id(0, iv)], top[id(0, iv)], SHELL_GROUP});
    out.triangles.push_back({bot[id(0, iv + 1)], top[id(0, iv)], top[id(0, iv + 1)], SHELL_GROUP});
    // u = 1 edge
    out.triangles.push_back({bot[id(resU, iv)], bot[id(resU, iv + 1)], top[id(resU, iv + 1)], SHELL_GROUP});
    out.triangles.push_back({bot[id(resU, iv)], top[id(resU, iv + 1)], top[id(resU, iv)], SHELL_GROUP});
  }
}

MappedAssembly buildCurvedZelligeAssembly(const ISurface& surface, const ProceduralParams& params,
                                          double explodeOffsetMm) {
  MappedAssembly assembly;
  const auto uvTiles = generateProceduralUvTiles(params);

  // 1. Curved backing shell
  const int shellResU = std::max(24, params.tilesU * 6);
  const int shellResV = std::max(16, params.tilesV * 6);
  addCurvedBackingShell(assembly.mortarShellMesh, surface, params.shellThicknessMm, shellResU,
                        shellResV);
  assembly.mortarShellMesh.controlNetLines = surface.controlNetSegments();

  // 2. Lift each procedural furmah tile & its matching curved mortar rib onto the surface
  for (const auto& tile : uvTiles) {
    const auto pocketUv = insetPolygon2D(tile.polygon, params.mortarRibUv * 0.5);
    const auto mainUv = insetPolygon2D(tile.polygon, params.mortarRibUv * 0.5 + params.clearanceUv);
    if (mainUv.size() < 3) continue;

    // Sample local curvature at tile centroid to optionally modulate tile relief
    Vec2 centroid{0, 0};
    for (const auto& p : mainUv) centroid = centroid + p;
    centroid = centroid / static_cast<double>(mainUv.size());
    const SurfaceSample centerSample = surface.evaluate(centroid.x, centroid.y);
    const double curvMod =
        1.0 + params.curvatureRelief * std::clamp(std::abs(centerSample.meanCurvature) * 40.0, 0.0, 1.2);
    const double tileH = std::max(1.5, params.tileThicknessMm * curvMod);

    // Subdivide edges so tiles curve smoothly across domes & NURBS
    const auto subMain = subdividePolygonEdges(mainUv, params.edgeSubdivisions);
    const auto topBevelUv = insetPolygon2D(mainUv, params.topBevelUv);
    const auto snapUv = insetPolygon2D(
        tile.polygon,
        std::max(params.mortarRibUv * 0.5 + 0.001,
                 params.mortarRibUv * 0.5 + params.clearanceUv - params.snapRidgeUv));

    const bool useBevel = (topBevelUv.size() == mainUv.size());
    const bool useSnap = (params.snapRidgeUv > 1e-5 && snapUv.size() == mainUv.size());

    const auto subTop =
        useBevel ? subdividePolygonEdges(topBevelUv, params.edgeSubdivisions) : subMain;
    const auto subSnap =
        useSnap ? subdividePolygonEdges(snapUv, params.edgeSubdivisions) : subMain;

    const auto capTris = triangulateEarClip(subMain);
    if (capTris.empty()) continue;

    auto liftRing = [&](const std::vector<Vec2>& ring, double zOff) {
      std::vector<Vec3> pts;
      pts.reserve(ring.size());
      for (const auto& p : ring) pts.push_back(evalLifted(surface, p, zOff + explodeOffsetMm));
      return pts;
    };

    const double z0 = 0.0;
    const double zSnap0 = tileH * 0.25;
    const double zSnapPeak = tileH * 0.42;
    const double zSnap1 = tileH * 0.58;
    const double zWallTop = tileH * 0.84;
    const double zTop = tileH;

    const auto ringBot = liftRing(subMain, z0);
    addCap(assembly.tilesMesh.triangles, ringBot, capTris, false, tile.roleId);

    auto prevRing = ringBot;
    if (useSnap) {
      const auto rS0 = liftRing(subMain, zSnap0);
      const auto rSP = liftRing(subSnap, zSnapPeak);
      const auto rS1 = liftRing(subMain, zSnap1);
      addLoftBand(assembly.tilesMesh.triangles, prevRing, rS0, tile.roleId);
      addLoftBand(assembly.tilesMesh.triangles, rS0, rSP, tile.roleId);
      addLoftBand(assembly.tilesMesh.triangles, rSP, rS1, tile.roleId);
      prevRing = rS1;
    }

    const auto ringWallTop = liftRing(subMain, zWallTop);
    addLoftBand(assembly.tilesMesh.triangles, prevRing, ringWallTop, tile.roleId);

    const auto ringTop = liftRing(subTop, zTop);
    addLoftBand(assembly.tilesMesh.triangles, ringWallTop, ringTop, tile.roleId);
    addCap(assembly.tilesMesh.triangles, ringTop, capTris, true, tile.roleId);

    assembly.tileCount++;

    // 3. Matching raised curved mortar rib around this tile pocket
    if (pocketUv.size() == tile.polygon.size()) {
      const auto subOuter = subdividePolygonEdges(tile.polygon, params.edgeSubdivisions);
      const auto subInner = subdividePolygonEdges(pocketUv, params.edgeSubdivisions);
      const size_t n = subOuter.size();
      if (subInner.size() == n) {
        std::vector<Vec3> oBot(n), oTop(n), iBot(n), iTop(n);
        for (size_t k = 0; k < n; ++k) {
          oBot[k] = evalLifted(surface, subOuter[k], -0.05);
          oTop[k] = evalLifted(surface, subOuter[k], params.pocketDepthMm);
          iBot[k] = evalLifted(surface, subInner[k], -0.05);
          iTop[k] = evalLifted(surface, subInner[k], params.pocketDepthMm);
        }
        constexpr int RIB_GROUP = 10;
        addLoftBand(assembly.mortarShellMesh.triangles, oBot, oTop, RIB_GROUP);
        std::vector<Vec3> iBotRev(iBot.rbegin(), iBot.rend());
        std::vector<Vec3> iTopRev(iTop.rbegin(), iTop.rend());
        addLoftBand(assembly.mortarShellMesh.triangles, iBotRev, iTopRev, RIB_GROUP);

        // Top annular rib face
        for (size_t k = 0; k < n; ++k) {
          const size_t kn = (k + 1) % n;
          assembly.mortarShellMesh.triangles.push_back({oTop[k], oTop[kn], iTop[kn], RIB_GROUP});
          assembly.mortarShellMesh.triangles.push_back({oTop[k], iTop[kn], iTop[k], RIB_GROUP});
        }
      }
    }
  }

  return assembly;
}

}  // namespace zellije
