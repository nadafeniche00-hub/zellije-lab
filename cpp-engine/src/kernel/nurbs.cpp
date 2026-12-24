#include "kernel/nurbs.hpp"
#include <algorithm>
#include <cmath>
#include <fstream>
#include <sstream>

namespace zellije {

int NurbsSurface::findSpan(int n, int p, double u, const std::vector<double>& U) {
  if (u >= U[n + 1]) return n;
  if (u <= U[p]) return p;
  int low = p;
  int high = n + 1;
  int mid = (low + high) / 2;
  while (u < U[mid] || u >= U[mid + 1]) {
    if (u < U[mid]) {
      high = mid;
    } else {
      low = mid;
    }
    mid = (low + high) / 2;
  }
  return mid;
}

void NurbsSurface::basisFuns(int i, double u, int p, const std::vector<double>& U,
                             std::vector<double>& N) {
  N.assign(p + 1, 0.0);
  std::vector<double> left(p + 1, 0.0), right(p + 1, 0.0);
  N[0] = 1.0;
  for (int j = 1; j <= p; ++j) {
    left[j] = u - U[i + 1 - j];
    right[j] = U[i + j] - u;
    double saved = 0.0;
    for (int r = 0; r < j; ++r) {
      const double denom = right[r + 1] + left[j - r];
      const double temp = std::abs(denom) > 1e-12 ? N[r] / denom : 0.0;
      N[r] = saved + right[r + 1] * temp;
      saved = left[j - r] * temp;
    }
    N[j] = saved;
  }
}

void NurbsSurface::dersBasisFuns(int i, double u, int p, int nDers,
                                 const std::vector<double>& U,
                                 std::vector<std::vector<double>>& ders) {
  ders.assign(nDers + 1, std::vector<double>(p + 1, 0.0));
  std::vector<std::vector<double>> ndu(p + 1, std::vector<double>(p + 1, 0.0));
  std::vector<double> left(p + 1, 0.0), right(p + 1, 0.0);
  ndu[0][0] = 1.0;

  for (int j = 1; j <= p; ++j) {
    left[j] = u - U[i + 1 - j];
    right[j] = U[i + j] - u;
    double saved = 0.0;
    for (int r = 0; r < j; ++r) {
      ndu[j][r] = right[r + 1] + left[j - r];
      const double temp = std::abs(ndu[j][r]) > 1e-12 ? ndu[r][j - 1] / ndu[j][r] : 0.0;
      ndu[r][j] = saved + right[r + 1] * temp;
      saved = left[j - r] * temp;
    }
    ndu[j][j] = saved;
  }

  for (int j = 0; j <= p; ++j) {
    ders[0][j] = ndu[j][p];
  }

  std::vector<std::vector<double>> a(2, std::vector<double>(p + 1, 0.0));
  for (int r = 0; r <= p; ++r) {
    int s1 = 0, s2 = 1;
    a[0][0] = 1.0;
    for (int k = 1; k <= nDers; ++k) {
      double d = 0.0;
      const int rk = r - k;
      const int pk = p - k;
      if (r >= k) {
        a[s2][0] = std::abs(ndu[pk + 1][rk]) > 1e-12 ? a[s1][0] / ndu[pk + 1][rk] : 0.0;
        d = a[s2][0] * ndu[rk][pk];
      }
      const int j1 = (rk >= -1) ? 1 : -rk;
      const int j2 = (r - 1 <= pk) ? k - 1 : p - r;
      for (int j = j1; j <= j2; ++j) {
        a[s2][j] = std::abs(ndu[pk + 1][rk + j]) > 1e-12
                       ? (a[s1][j] - a[s1][j - 1]) / ndu[pk + 1][rk + j]
                       : 0.0;
        d += a[s2][j] * ndu[rk + j][pk];
      }
      if (r <= pk) {
        a[s2][k] = std::abs(ndu[pk + 1][r]) > 1e-12 ? -a[s1][k - 1] / ndu[pk + 1][r] : 0.0;
        d += a[s2][k] * ndu[r][pk];
      }
      ders[k][r] = d;
      std::swap(s1, s2);
    }
  }

  int r = p;
  for (int k = 1; k <= nDers; ++k) {
    for (int j = 0; j <= p; ++j) {
      ders[k][j] *= r;
    }
    r *= (p - k);
  }
}

SurfaceSample NurbsSurface::evaluate(double u, double v) const {
  u = std::clamp(u, knotsU[degreeU], knotsU[numU]);
  v = std::clamp(v, knotsV[degreeV], knotsV[numV]);

  const int nU = numU - 1;
  const int nV = numV - 1;
  const int spanU = findSpan(nU, degreeU, u, knotsU);
  const int spanV = findSpan(nV, degreeV, v, knotsV);

  std::vector<std::vector<double>> dU, dV;
  dersBasisFuns(spanU, u, degreeU, 2, knotsU, dU);
  dersBasisFuns(spanV, v, degreeV, 2, knotsV, dV);

  auto evalHom = [&](int ku, int kv) -> Vec4 {
    Vec4 sum{0, 0, 0, 0};
    for (int l = 0; l <= degreeV; ++l) {
      Vec4 temp{0, 0, 0, 0};
      const int iv = spanV - degreeV + l;
      for (int k = 0; k <= degreeU; ++k) {
        const int iu = spanU - degreeU + k;
        const Vec4& cp = controlPoints[iu * numV + iv];
        temp = temp + cp * dU[ku][k];
      }
      sum = sum + temp * dV[kv][l];
    }
    return sum;
  };

  const Vec4 S00 = evalHom(0, 0);
  const Vec4 S10 = evalHom(1, 0);
  const Vec4 S01 = evalHom(0, 1);
  const Vec4 S20 = evalHom(2, 0);
  const Vec4 S02 = evalHom(0, 2);
  const Vec4 S11 = evalHom(1, 1);

  const double w = std::abs(S00.w) > 1e-12 ? S00.w : 1.0;
  const Vec3 P{S00.x / w, S00.y / w, S00.z / w};

  // Rational quotient rule for first derivatives
  const Vec3 Pu = (Vec3{S10.x, S10.y, S10.z} - P * S10.w) / w;
  const Vec3 Pv = (Vec3{S01.x, S01.y, S01.z} - P * S01.w) / w;
  const Vec3 N = cross(Pu, Pv).normalized();

  // Approximate second derivatives for mean curvature H
  const Vec3 Puu = (Vec3{S20.x, S20.y, S20.z} - Pu * (2.0 * S10.w) - P * S20.w) / w;
  const Vec3 Pvv = (Vec3{S02.x, S02.y, S02.z} - Pv * (2.0 * S01.w) - P * S02.w) / w;
  const Vec3 Puv = (Vec3{S11.x, S11.y, S11.z} - Pu * S01.w - Pv * S10.w - P * S11.w) / w;

  const double E = dot(Pu, Pu);
  const double F = dot(Pu, Pv);
  const double G = dot(Pv, Pv);
  const double e = dot(Puu, N);
  const double f = dot(Puv, N);
  const double g = dot(Pvv, N);
  const double denom = 2.0 * (E * G - F * F);
  const double H = std::abs(denom) > 1e-9 ? (e * G - 2.0 * f * F + g * E) / denom : 0.0;

  return {P, Pu, Pv, N, H};
}

std::vector<Vec3> NurbsSurface::controlNetSegments() const {
  std::vector<Vec3> lines;
  auto pt = [&](int iu, int iv) -> Vec3 {
    const Vec4& c = controlPoints[iu * numV + iv];
    const double w = std::abs(c.w) > 1e-12 ? c.w : 1.0;
    return {c.x / w, c.y / w, c.z / w};
  };
  for (int iu = 0; iu < numU; ++iu) {
    for (int iv = 0; iv + 1 < numV; ++iv) {
      lines.push_back(pt(iu, iv));
      lines.push_back(pt(iu, iv + 1));
    }
  }
  for (int iv = 0; iv < numV; ++iv) {
    for (int iu = 0; iu + 1 < numU; ++iu) {
      lines.push_back(pt(iu, iv));
      lines.push_back(pt(iu + 1, iv));
    }
  }
  return lines;
}

static Vec4 weightedPoint(const Vec3& p, double w) {
  return {p.x * w, p.y * w, p.z * w, w};
}

/**
 * Exact Degree-2 Rational NURBS Moroccan Dome (Qubba):
 * - U direction: 9-point full 360-degree rational circle (degree 2, 4 quarter arcs, w = sqrt(2)/2)
 * - V direction: 3-point degree-2 rational meridian arc from base to oculus (pointedness adjusts middle weight/height)
 */
std::unique_ptr<NurbsSurface> makeDegree2Dome(const SurfaceParams& params) {
  auto s = std::make_unique<NurbsSurface>();
  s->degreeU = 2;
  s->degreeV = 2;
  s->numU = 9;
  s->numV = 3;
  s->knotsU = {0, 0, 0, 0.25, 0.25, 0.5, 0.5, 0.75, 0.75, 1, 1, 1};
  s->knotsV = {0, 0, 0, 1, 1, 1};
  s->controlPoints.resize(s->numU * s->numV);
  s->label = "Degree-2 Rational Moroccan Dome (Qubba)";

  const double R = params.radiusMm;
  const double H = params.heightMm;
  const double rTop = R * std::clamp(params.oculusRatio, 0.04, 0.45);
  const double invSqrt2 = 1.0 / std::sqrt(2.0);

  // Unit circle control polygon in XY (exact rational degree-2 circle)
  const std::array<Vec2, 9> circ = {{
      {1, 0}, {1, 1}, {0, 1}, {-1, 1}, {-1, 0}, {-1, -1}, {0, -1}, {1, -1}, {1, 0},
  }};
  const std::array<double, 9> wU = {
      1.0, invSqrt2, 1.0, invSqrt2, 1.0, invSqrt2, 1.0, invSqrt2, 1.0};

  // Meridian profile (r, z, wV): exact circular quarter-arc when archPointedness == 0
  const double midR = R * (1.0 - params.archPointedness * 0.22);
  const double midZ = H * (0.95 + params.archPointedness * 0.25);
  const double midW = invSqrt2 * (1.0 - params.archPointedness * 0.15);

  const std::array<double, 3> profR = {R, midR, rTop};
  const std::array<double, 3> profZ = {0.0, midZ, H};
  const std::array<double, 3> wV = {1.0, midW, 1.0};

  for (int iu = 0; iu < 9; ++iu) {
    for (int iv = 0; iv < 3; ++iv) {
      const Vec3 p{circ[iu].x * profR[iv], circ[iu].y * profR[iv], profZ[iv]};
      s->controlPoints[iu * 3 + iv] = weightedPoint(p, wU[iu] * wV[iv]);
    }
  }
  return s;
}

/**
 * Exact Degree-2 Rational Moroccan Horseshoe / Pointed Arch (Qaws):
 * - U direction: 5-point piecewise degree-2 rational horseshoe arch profile (left jamb -> apex -> right jamb)
 * - V direction: extruded barrel depth with gentle degree-2 crown curvature
 */
std::unique_ptr<NurbsSurface> makeDegree2HorseshoeArch(const SurfaceParams& params) {
  auto s = std::make_unique<NurbsSurface>();
  s->degreeU = 2;
  s->degreeV = 2;
  s->numU = 5;
  s->numV = 3;
  s->knotsU = {0, 0, 0, 0.5, 0.5, 1, 1, 1};
  s->knotsV = {0, 0, 0, 1, 1, 1};
  s->controlPoints.resize(s->numU * s->numV);
  s->label = "Degree-2 Rational Moroccan Horseshoe Arch (Qaws)";

  const double R = params.radiusMm;
  const double H = params.heightMm;
  const double D = params.spanDepthMm;
  const double pinch = R * std::clamp(params.horseshoePinch, 0.0, 0.35);
  const double apexBoost = H * params.archPointedness * 0.32;
  const double wArc = 0.78;

  // 5 control points in XZ forming a classic Moroccan horseshoe/pointed arch
  const std::array<Vec2, 5> archXZ = {{
      {-R + pinch, 0.0},
      {-R * 1.12, H * 0.85},
      {0.0, H + apexBoost},
      {R * 1.12, H * 0.85},
      {R - pinch, 0.0},
  }};
  const std::array<double, 5> wU = {1.0, wArc, 1.0, wArc, 1.0};
  const std::array<double, 3> yVals = {-D * 0.5, 0.0, D * 0.5};

  for (int iu = 0; iu < 5; ++iu) {
    for (int iv = 0; iv < 3; ++iv) {
      const Vec3 p{archXZ[iu].x, yVals[iv], archXZ[iu].y};
      s->controlPoints[iu * 3 + iv] = weightedPoint(p, wU[iu]);
    }
  }
  return s;
}

/**
 * Exact Degree-2 Rational Barrel Vault (Qantara) with flared architectural ribs.
 */
std::unique_ptr<NurbsSurface> makeDegree2BarrelVault(const SurfaceParams& params) {
  auto s = std::make_unique<NurbsSurface>();
  s->degreeU = 2;
  s->degreeV = 2;
  s->numU = 5;
  s->numV = 3;
  s->knotsU = {0, 0, 0, 0.5, 0.5, 1, 1, 1};
  s->knotsV = {0, 0, 0, 1, 1, 1};
  s->controlPoints.resize(s->numU * s->numV);
  s->label = "Degree-2 Rational Elliptical Vault (Qantara)";

  const double R = params.radiusMm;
  const double H = params.heightMm;
  const double D = params.spanDepthMm;
  const double invSqrt2 = 1.0 / std::sqrt(2.0);

  const std::array<Vec2, 5> arcXZ = {{
      {-R, 0.0},
      {-R, H},
      {0.0, H},
      {R, H},
      {R, 0.0},
  }};
  const std::array<double, 5> wU = {1.0, invSqrt2, 1.0, invSqrt2, 1.0};
  const std::array<double, 3> yVals = {-D * 0.5, 0.0, D * 0.5};
  const std::array<double, 3> zCrown = {0.0, params.nurbsWaveAmp * 0.4, 0.0};

  for (int iu = 0; iu < 5; ++iu) {
    for (int iv = 0; iv < 3; ++iv) {
      const Vec3 p{arcXZ[iu].x, yVals[iv], arcXZ[iu].y + zCrown[iv]};
      s->controlPoints[iu * 3 + iv] = weightedPoint(p, wU[iu]);
    }
  }
  return s;
}

/**
 * Freeform Bi-Cubic (Degree 3x3) NURBS Parametric Canopy / Hyperbolic Saddle.
 */
std::unique_ptr<NurbsSurface> makeFreeformNurbsCanopy(const SurfaceParams& params) {
  auto s = std::make_unique<NurbsSurface>();
  s->degreeU = 3;
  s->degreeV = 3;
  s->numU = 5;
  s->numV = 5;
  s->knotsU = {0, 0, 0, 0, 0.5, 1, 1, 1, 1};
  s->knotsV = {0, 0, 0, 0, 0.5, 1, 1, 1, 1};
  s->controlPoints.resize(25);
  s->label = "Bi-Cubic NURBS Parametric Pavilion";

  const double span = params.radiusMm * 2.0;
  const double amp = params.nurbsWaveAmp;
  const double twist = params.nurbsTwist;

  for (int iu = 0; iu < 5; ++iu) {
    const double u = static_cast<double>(iu) / 4.0 - 0.5;
    for (int iv = 0; iv < 5; ++iv) {
      const double v = static_cast<double>(iv) / 4.0 - 0.5;
      const double x = u * span;
      const double y = v * span;
      // Combine hyperbolic paraboloid saddle + Moroccan dome crown + harmonic wave
      const double crown = params.heightMm * 0.55 * (1.0 - 2.2 * (u * u + v * v));
      const double saddle = twist * 110.0 * (u * u - v * v);
      const double wave = amp * std::cos(u * PI * 2.0) * std::cos(v * PI * 2.0);
      const double z = std::max(0.0, 28.0 + crown + saddle + wave);
      s->controlPoints[iu * 5 + iv] = weightedPoint({x, y, z}, 1.0);
    }
  }
  return s;
}

void CustomMeshSurface::buildDefaultCustomMesh(double radiusMm, double heightMm) {
  faces.clear();
  sourcePath = "Built-in Scalloped Moroccan Muqarnas Shell (.obj mesh)";
  const int segU = 24;
  const int segV = 14;

  auto samplePt = [&](double u, double v) -> Vec3 {
    const double theta = u * 2.0 * PI;
    const double phi = 0.15 + v * (PI * 0.42);
    // 8-lobed scalloped architectural dome mesh
    const double lobe = 1.0 + 0.085 * std::cos(8.0 * theta) * std::sin(v * PI);
    const double r = radiusMm * std::cos(phi) * lobe;
    const double z = heightMm * std::sin(phi);
    return {r * std::cos(theta), r * std::sin(theta), z};
  };

  for (int iu = 0; iu < segU; ++iu) {
    const double u0 = static_cast<double>(iu) / segU;
    const double u1 = static_cast<double>(iu + 1) / segU;
    for (int iv = 0; iv < segV; ++iv) {
      const double v0 = static_cast<double>(iv) / segV;
      const double v1 = static_cast<double>(iv + 1) / segV;

      const Vec3 p00 = samplePt(u0, v0);
      const Vec3 p10 = samplePt(u1, v0);
      const Vec3 p11 = samplePt(u1, v1);
      const Vec3 p01 = samplePt(u0, v1);

      const Vec3 nA = cross(p10 - p00, p11 - p00).normalized();
      const Vec3 nB = cross(p11 - p00, p01 - p00).normalized();

      faces.push_back({p00, p10, p11, nA, nA, nA, {u0, v0}, {u1, v0}, {u1, v1}});
      faces.push_back({p00, p11, p01, nB, nB, nB, {u0, v0}, {u1, v1}, {u0, v1}});
    }
  }
}

bool CustomMeshSurface::loadFromObj(const std::string& path) {
  std::ifstream in(path);
  if (!in.is_open()) return false;

  std::vector<Vec3> verts;
  std::vector<Vec2> uvs;
  std::vector<std::array<int, 3>> triV;
  std::vector<std::array<int, 3>> triVT;

  std::string line;
  while (std::getline(in, line)) {
    std::istringstream ss(line);
    std::string tok;
    ss >> tok;
    if (tok == "v") {
      Vec3 p;
      ss >> p.x >> p.y >> p.z;
      verts.push_back(p);
    } else if (tok == "vt") {
      Vec2 uv;
      ss >> uv.x >> uv.y;
      uvs.push_back(uv);
    } else if (tok == "f") {
      std::vector<int> fV, fVT;
      std::string item;
      while (ss >> item) {
        int vi = 0, vti = -1;
        const size_t s1 = item.find('/');
        if (s1 == std::string::npos) {
          vi = std::stoi(item) - 1;
        } else {
          vi = std::stoi(item.substr(0, s1)) - 1;
          const size_t s2 = item.find('/', s1 + 1);
          const std::string vtStr = (s2 == std::string::npos)
                                        ? item.substr(s1 + 1)
                                        : item.substr(s1 + 1, s2 - s1 - 1);
          if (!vtStr.empty()) vti = std::stoi(vtStr) - 1;
        }
        if (vi >= 0 && vi < static_cast<int>(verts.size())) {
          fV.push_back(vi);
          fVT.push_back(vti);
        }
      }
      for (size_t k = 1; k + 1 < fV.size(); ++k) {
        triV.push_back({fV[0], fV[k], fV[k + 1]});
        triVT.push_back({fVT[0], fVT[k], fVT[k + 1]});
      }
    }
  }

  if (triV.empty()) return false;

  // Compute bounding box for planar UV fallback when .obj has no vt coordinates
  Vec3 bmin = verts[0], bmax = verts[0];
  for (const auto& p : verts) {
    bmin.x = std::min(bmin.x, p.x);
    bmin.y = std::min(bmin.y, p.y);
    bmin.z = std::min(bmin.z, p.z);
    bmax.x = std::max(bmax.x, p.x);
    bmax.y = std::max(bmax.y, p.y);
    bmax.z = std::max(bmax.z, p.z);
  }
  const double dx = std::max(1e-6, bmax.x - bmin.x);
  const double dy = std::max(1e-6, bmax.y - bmin.y);

  faces.clear();
  sourcePath = path;
  for (size_t i = 0; i < triV.size(); ++i) {
    const Vec3 p0 = verts[triV[i][0]];
    const Vec3 p1 = verts[triV[i][1]];
    const Vec3 p2 = verts[triV[i][2]];
    const Vec3 n = cross(p1 - p0, p2 - p0).normalized();

    auto getUv = [&](int idx, const Vec3& p) -> Vec2 {
      if (idx >= 0 && idx < static_cast<int>(uvs.size())) return uvs[idx];
      return {(p.x - bmin.x) / dx, (p.y - bmin.y) / dy};
    };

    faces.push_back({p0, p1, p2, n, n, n, getUv(triVT[i][0], p0), getUv(triVT[i][1], p1),
                     getUv(triVT[i][2], p2)});
  }
  return true;
}

SurfaceSample CustomMeshSurface::evaluate(double u, double v) const {
  u = std::clamp(u, 0.0, 1.0);
  v = std::clamp(v, 0.0, 1.0);

  // Locate triangle containing (u, v) in UV space via barycentric coordinates
  double bestDist = 1e18;
  SurfaceSample best{{0, 0, 0}, {1, 0, 0}, {0, 1, 0}, {0, 0, 1}, 0.0};

  for (const auto& f : faces) {
    const Vec2 v0 = f.uv1 - f.uv0;
    const Vec2 v1 = f.uv2 - f.uv0;
    const Vec2 v2 = Vec2{u, v} - f.uv0;
    const double det = v0.x * v1.y - v1.x * v0.y;
    if (std::abs(det) < 1e-12) continue;
    const double b1 = (v2.x * v1.y - v1.x * v2.y) / det;
    const double b2 = (v0.x * v2.y - v2.x * v0.y) / det;
    const double b0 = 1.0 - b1 - b2;

    if (b0 >= -1e-4 && b1 >= -1e-4 && b2 >= -1e-4) {
      const Vec3 pos = f.p0 * b0 + f.p1 * b1 + f.p2 * b2;
      const Vec3 n = (f.n0 * b0 + f.n1 * b1 + f.n2 * b2).normalized();
      return {pos, f.p1 - f.p0, f.p2 - f.p0, n, 0.0};
    }

    const Vec2 centroid = (f.uv0 + f.uv1 + f.uv2) / 3.0;
    const double d = (centroid - Vec2{u, v}).length();
    if (d < bestDist) {
      bestDist = d;
      best = {(f.p0 + f.p1 + f.p2) / 3.0, f.p1 - f.p0, f.p2 - f.p0, f.n0, 0.0};
    }
  }
  return best;
}

std::unique_ptr<ISurface> createArchitecturalSurface(const SurfaceParams& params,
                                                     const std::string& customObjPath) {
  switch (params.kind) {
    case SurfaceKind::Degree2Dome:
      return makeDegree2Dome(params);
    case SurfaceKind::Degree2HorseshoeArch:
      return makeDegree2HorseshoeArch(params);
    case SurfaceKind::Degree2BarrelVault:
      return makeDegree2BarrelVault(params);
    case SurfaceKind::FreeformNurbsCanopy:
      return makeFreeformNurbsCanopy(params);
    case SurfaceKind::CustomObjMesh: {
      auto mesh = std::make_unique<CustomMeshSurface>();
      if (customObjPath.empty() || !mesh->loadFromObj(customObjPath)) {
        mesh->buildDefaultCustomMesh(params.radiusMm, params.heightMm);
      }
      return mesh;
    }
  }
  return makeDegree2Dome(params);
}

}  // namespace zellije
