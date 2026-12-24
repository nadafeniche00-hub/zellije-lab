#include "kernel/procedural_zellige.hpp"
#include <algorithm>
#include <cmath>

namespace zellije {

static constexpr double EPS = 1e-8;

double signedArea2D(const std::vector<Vec2>& poly) {
  double a = 0.0;
  const size_t n = poly.size();
  for (size_t i = 0; i < n; ++i) {
    const Vec2& p0 = poly[i];
    const Vec2& p1 = poly[(i + 1) % n];
    a += p0.x * p1.y - p1.x * p0.y;
  }
  return 0.5 * a;
}

static std::vector<Vec2> cleanVertices(const std::vector<Vec2>& poly, double tol = 1e-5) {
  std::vector<Vec2> out;
  for (const auto& p : poly) {
    if (out.empty() || (p - out.back()).length() > tol) {
      out.push_back(p);
    }
  }
  if (out.size() > 1 && (out.front() - out.back()).length() <= tol) {
    out.pop_back();
  }
  return out;
}

std::vector<Vec2> ensureCCW(const std::vector<Vec2>& poly) {
  auto c = cleanVertices(poly);
  if (c.size() < 3) return c;
  if (signedArea2D(c) < 0.0) std::reverse(c.begin(), c.end());
  return c;
}

std::vector<Vec2> clipPolygonUnitSquare(const std::vector<Vec2>& poly) {
  std::vector<Vec2> out = poly;

  auto clipHalf = [&](auto isInside, auto intersect) {
    std::vector<Vec2> next;
    const size_t n = out.size();
    if (n == 0) return;
    for (size_t i = 0; i < n; ++i) {
      const Vec2& curr = out[i];
      const Vec2& prev = out[(i + n - 1) % n];
      const bool currIn = isInside(curr);
      const bool prevIn = isInside(prev);
      if (currIn) {
        if (!prevIn) next.push_back(intersect(prev, curr));
        next.push_back(curr);
      } else if (prevIn) {
        next.push_back(intersect(prev, curr));
      }
    }
    out = std::move(next);
  };

  clipHalf([](const Vec2& p) { return p.x >= -EPS; },
           [](const Vec2& a, const Vec2& b) -> Vec2 {
             double t = (0.0 - a.x) / (b.x - a.x);
             return {0.0, a.y + t * (b.y - a.y)};
           });
  clipHalf([](const Vec2& p) { return p.x <= 1.0 + EPS; },
           [](const Vec2& a, const Vec2& b) -> Vec2 {
             double t = (1.0 - a.x) / (b.x - a.x);
             return {1.0, a.y + t * (b.y - a.y)};
           });
  clipHalf([](const Vec2& p) { return p.y >= -EPS; },
           [](const Vec2& a, const Vec2& b) -> Vec2 {
             double t = (0.0 - a.y) / (b.y - a.y);
             return {a.x + t * (b.x - a.x), 0.0};
           });
  clipHalf([](const Vec2& p) { return p.y <= 1.0 + EPS; },
           [](const Vec2& a, const Vec2& b) -> Vec2 {
             double t = (1.0 - a.y) / (b.y - a.y);
             return {a.x + t * (b.x - a.x), 1.0};
           });

  return ensureCCW(out);
}

std::vector<Vec2> insetPolygon2D(const std::vector<Vec2>& rawPoly, double inset) {
  auto poly = ensureCCW(rawPoly);
  const size_t n = poly.size();
  if (n < 3) return {};
  if (inset <= 1e-7) return poly;

  const double area = std::abs(signedArea2D(poly));
  double perim = 0.0;
  for (size_t i = 0; i < n; ++i) {
    perim += (poly[(i + 1) % n] - poly[i]).length();
  }
  if (perim < EPS || area / perim < inset * 0.5) return {};

  std::vector<Vec2> out;
  out.reserve(n);
  const double miterLimit = 2.8;

  for (size_t i = 0; i < n; ++i) {
    const Vec2& prev = poly[(i + n - 1) % n];
    const Vec2& curr = poly[i];
    const Vec2& next = poly[(i + 1) % n];

    const Vec2 e1 = curr - prev;
    const Vec2 e2 = next - curr;
    const double l1 = e1.length();
    const double l2 = e2.length();
    if (l1 < EPS || l2 < EPS) continue;

    const Vec2 d1 = e1 / l1;
    const Vec2 d2 = e2 / l2;
    const Vec2 n1{-d1.y, d1.x};
    const Vec2 n2{-d2.y, d2.x};

    const double det = d1.x * d2.y - d1.y * d2.x;
    Vec2 pt;
    if (std::abs(det) < 1e-6) {
      pt = curr + n1 * inset;
    } else {
      const Vec2 r = (n2 - n1) * inset;
      const double t = (r.x * d2.y - r.y * d2.x) / det;
      pt = curr + n1 * inset + d1 * t;
      const double dist = (pt - curr).length();
      if (dist > inset * miterLimit) {
        pt = curr + (pt - curr) * ((inset * miterLimit) / dist);
      }
    }
    out.push_back(pt);
  }

  if (out.size() < 3 || signedArea2D(out) <= 1e-7) return {};
  return out;
}

std::vector<Vec2> subdividePolygonEdges(const std::vector<Vec2>& poly, int subdivisions) {
  if (subdivisions <= 1 || poly.size() < 3) return poly;
  std::vector<Vec2> res;
  res.reserve(poly.size() * subdivisions);
  const size_t n = poly.size();
  for (size_t i = 0; i < n; ++i) {
    const Vec2& a = poly[i];
    const Vec2& b = poly[(i + 1) % n];
    for (int s = 0; s < subdivisions; ++s) {
      const double t = static_cast<double>(s) / subdivisions;
      res.push_back(a + (b - a) * t);
    }
  }
  return res;
}

static double cross2(const Vec2& a, const Vec2& b, const Vec2& c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

static bool pointInTri2(const Vec2& p, const Vec2& a, const Vec2& b, const Vec2& c) {
  return cross2(a, b, p) >= -EPS && cross2(b, c, p) >= -EPS && cross2(c, a, p) >= -EPS;
}

std::vector<std::array<int, 3>> triangulateEarClip(const std::vector<Vec2>& poly) {
  std::vector<std::array<int, 3>> tris;
  const int n = static_cast<int>(poly.size());
  if (n < 3) return tris;
  if (n == 3) {
    tris.push_back({0, 1, 2});
    return tris;
  }

  std::vector<int> idx(n);
  for (int i = 0; i < n; ++i) idx[i] = i;

  int guard = n * n * 2;
  while (idx.size() > 3 && guard-- > 0) {
    const int m = static_cast<int>(idx.size());
    bool found = false;
    for (int i = 0; i < m; ++i) {
      const int iPrev = idx[(i + m - 1) % m];
      const int iCurr = idx[i];
      const int iNext = idx[(i + 1) % m];
      const Vec2& a = poly[iPrev];
      const Vec2& b = poly[iCurr];
      const Vec2& c = poly[iNext];
      if (cross2(a, b, c) <= EPS) continue;

      bool inside = false;
      for (int j = 0; j < m; ++j) {
        const int k = idx[j];
        if (k == iPrev || k == iCurr || k == iNext) continue;
        if (pointInTri2(poly[k], a, b, c)) {
          inside = true;
          break;
        }
      }
      if (!inside) {
        tris.push_back({iPrev, iCurr, iNext});
        idx.erase(idx.begin() + i);
        found = true;
        break;
      }
    }
    if (!found) {
      tris.push_back({idx[0], idx[1], idx[2]});
      idx.erase(idx.begin() + 1);
    }
  }
  if (idx.size() == 3) tris.push_back({idx[0], idx[1], idx[2]});
  return tris;
}

std::vector<UvTile> generateProceduralUvTiles(const ProceduralParams& params) {
  std::vector<UvTile> tiles;
  const int cols = std::max(1, params.tilesU);
  const int rows = std::max(1, params.tilesV);
  const double su = 1.0 / cols;
  const double sv = 1.0 / rows;
  const double ratio = std::clamp(params.starRatio, 0.28, 0.72);

  auto pushClipped = [&](const std::vector<Vec2>& raw, int roleId) {
    auto clipped = clipPolygonUnitSquare(raw);
    if (clipped.size() >= 3 && std::abs(signedArea2D(clipped)) > 1e-5) {
      tiles.push_back({std::move(clipped), roleId});
    }
  };

  if (params.pattern == ProceduralPattern::KhatamSalib ||
      params.pattern == ProceduralPattern::RoyalRosette) {
    // Parametric 8-fold star-and-cross where `ratio` morphs the star notch depth continuously
    const double half = 0.5;
    const double h = 0.25 + ratio * 0.2071; // At ratio=0.5 -> 0.35355 (exact Rub el Hizb!)
    const double k = half - h;

    auto makeStar = [&](double cx, double cy) {
      const std::array<Vec2, 16> pts = {{
          {half, 0}, {h, k}, {h, h}, {k, h},
          {0, half}, {-k, h}, {-h, h}, {-h, k},
          {-half, 0}, {-h, -k}, {-h, -h}, {-k, -h},
          {0, -half}, {k, -h}, {h, -h}, {h, -k},
      }};
      std::vector<Vec2> out;
      out.reserve(16);
      for (const auto& p : pts) out.push_back({cx + p.x * su, cy + p.y * sv});
      return out;
    };

    auto makeCross = [&](double cx, double cy) {
      const std::array<Vec2, 16> pts = {{
          {half, 0}, {h, k}, {k, k}, {k, h},
          {0, half}, {-k, h}, {-k, k}, {-h, k},
          {-half, 0}, {-h, -k}, {-k, -k}, {-k, -h},
          {0, -half}, {k, -h}, {k, -k}, {h, -k},
      }};
      std::vector<Vec2> out;
      out.reserve(16);
      for (const auto& p : pts) out.push_back({cx + p.x * su, cy + p.y * sv});
      return out;
    };

    for (int j = 0; j < rows; ++j) {
      for (int i = 0; i < cols; ++i) {
        pushClipped(makeStar((i + 0.5) * su, (j + 0.5) * sv), (i + j) % 2 == 0 ? 0 : 1);
      }
    }

    for (int j = 0; j <= rows; ++j) {
      for (int i = 0; i <= cols; ++i) {
        const double cx = i * su;
        const double cy = j * sv;
        if (params.pattern == ProceduralPattern::KhatamSalib) {
          pushClipped(makeCross(cx, cy), 2);
        } else {
          // Royal Rosette: subdivide cross into Qalb jewel + 4 Bettana petals
          pushClipped({{cx - k * su, cy - k * sv},
                       {cx + k * su, cy - k * sv},
                       {cx + k * su, cy + k * sv},
                       {cx - k * su, cy + k * sv}},
                      3);
          const std::array<std::vector<Vec2>, 4> petals = {{
              {{k, -k}, {h, -k}, {half, 0}, {h, k}, {k, k}},
              {{k, k}, {k, h}, {0, half}, {-k, h}, {-k, k}},
              {{-k, k}, {-h, k}, {-half, 0}, {-h, -k}, {-k, -k}},
              {{-k, -k}, {-k, -h}, {0, -half}, {k, -h}, {k, -k}},
          }};
          for (const auto& pet : petals) {
            std::vector<Vec2> scaled;
            for (const auto& p : pet) scaled.push_back({cx + p.x * su, cy + p.y * sv});
            pushClipped(scaled, 2);
          }
        }
      }
    }
  } else if (params.pattern == ProceduralPattern::SefriouiOctagon) {
    const double half = 0.5;
    const double a = half * (0.25 + ratio * 0.33);
    const double d = half - a;

    for (int j = 0; j < rows; ++j) {
      for (int i = 0; i < cols; ++i) {
        const double cx = (i + 0.5) * su;
        const double cy = (j + 0.5) * sv;
        const std::array<Vec2, 8> oct = {{
            {half, -a}, {half, a}, {a, half}, {-a, half},
            {-half, a}, {-half, -a}, {-a, -half}, {a, -half},
        }};
        std::vector<Vec2> out;
        for (const auto& p : oct) out.push_back({cx + p.x * su, cy + p.y * sv});
        pushClipped(out, (i + j) % 2 == 0 ? 2 : 3);
      }
    }

    for (int j = 0; j <= rows; ++j) {
      for (int i = 0; i <= cols; ++i) {
        const double cx = i * su;
        const double cy = j * sv;
        pushClipped({{cx + d * su, cy},
                     {cx, cy + d * sv},
                     {cx - d * su, cy},
                     {cx, cy - d * sv}},
                    (i + j) % 2 == 0 ? 0 : 1);
      }
    }
  } else {
    // 6-fold Soudassi Star + Hexagon tiling
    const double sqrt3 = std::sqrt(3.0);
    const double rOuter = 0.5;
    const double rInner = rOuter / sqrt3 * (0.75 + ratio * 0.5);

    auto makeHexStar = [&](double cx, double cy) {
      std::vector<Vec2> pts;
      pts.reserve(12);
      for (int k = 0; k < 12; ++k) {
        const double ang = k * PI / 6.0;
        const double r = (k % 2 == 0) ? rOuter : rInner;
        pts.push_back({cx + r * std::cos(ang) * su, cy + r * std::sin(ang) * sv});
      }
      return pts;
    };

    auto makeHex = [&](double cx, double cy) {
      std::vector<Vec2> pts;
      pts.reserve(6);
      for (int k = 0; k < 6; ++k) {
        const double ang = k * PI / 3.0 + PI / 6.0;
        pts.push_back({cx + (rOuter / sqrt3) * std::cos(ang) * su,
                       cy + (rOuter / sqrt3) * std::sin(ang) * sv});
      }
      return pts;
    };

    for (int j = -1; j <= rows + 1; ++j) {
      for (int i = -2; i <= cols + 2; ++i) {
        const double cx = (i + j * 0.5) * su;
        const double cy = (j * sqrt3 * 0.5) * sv;
        pushClipped(makeHexStar(cx, cy), std::abs(i + j) % 2 == 0 ? 0 : 1);
        pushClipped(makeHex(cx + 0.5 * su, cy + (sqrt3 / 6.0) * sv), 2);
        pushClipped(makeHex(cx + 1.0 * su, cy + (sqrt3 / 3.0) * sv), 3);
      }
    }
  }

  return tiles;
}

}  // namespace zellije
