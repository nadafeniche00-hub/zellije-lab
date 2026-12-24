#pragma once

#include "kernel/math.hpp"
#include <array>
#include <vector>

namespace zellije {

enum class ProceduralPattern {
  KhatamSalib = 0,     // 8-fold parametric star & cross (Hankin contact-angle morph)
  SoudassiHex = 1,     // 6-fold star & hexagon
  SefriouiOctagon = 2, // 4-fold parametric octagon & diamond
  RoyalRosette = 3     // 8-fold triple-family star + Bettana petals + jewel
};

struct ProceduralParams {
  ProceduralPattern pattern = ProceduralPattern::KhatamSalib;
  int tilesU = 6;
  int tilesV = 3;
  // Parametric star contact angle (degrees): morphs classic 45 deg into sharp/broad rosettes
  double starRatio = 0.50;      // Controls inner notch radius / Hankin angle [0.28 .. 0.72]
  double clearanceUv = 0.008;   // UV-space XY clearance gap between tile and mortar rib
  double mortarRibUv = 0.014;   // UV-space half-width of raised mortar rib
  double topBevelUv = 0.009;    // UV-space top hand-cut maâlem bevel inset
  double snapRidgeUv = 0.003;   // Glue-free Bambu P1S mid-wall retention ridge flare
  double tileThicknessMm = 4.2; // Base extrusion height along surface normal
  double curvatureRelief = 0.0; // Modulates tile thickness by local surface mean curvature
  double shellThicknessMm = 2.4;// Curved backing shell floor thickness
  double pocketDepthMm = 2.6;   // Raised curved mortar rib height
  int edgeSubdivisions = 2;     // Subdivide polygon edges so tiles hug curved NURBS cleanly
};

struct UvTile {
  std::vector<Vec2> polygon; // CCW vertices in [0, 1] x [0, 1] UV space
  int roleId = 0;            // 0=Star, 1=Cross/Hex/Diamond, 2=Petal, 3=Jewel
};

double signedArea2D(const std::vector<Vec2>& poly);
std::vector<Vec2> ensureCCW(const std::vector<Vec2>& poly);
std::vector<Vec2> clipPolygonUnitSquare(const std::vector<Vec2>& poly);
std::vector<Vec2> insetPolygon2D(const std::vector<Vec2>& poly, double inset);
std::vector<Vec2> subdividePolygonEdges(const std::vector<Vec2>& poly, int subdivisions);
std::vector<std::array<int, 3>> triangulateEarClip(const std::vector<Vec2>& poly);

std::vector<UvTile> generateProceduralUvTiles(const ProceduralParams& params);

}  // namespace zellije
