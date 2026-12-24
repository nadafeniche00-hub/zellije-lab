#pragma once

#include "kernel/math.hpp"
#include <memory>
#include <string>
#include <vector>

namespace zellije {

enum class SurfaceKind {
  Degree2Dome = 0,          // Moroccan Qubba (Degree-2 Rational Surface of Revolution)
  Degree2HorseshoeArch = 1, // Moroccan Qaws (Degree-2 Rational Conic Arch Vault)
  Degree2BarrelVault = 2,   // Qantara (Degree-2 Rational Elliptical Vault)
  FreeformNurbsCanopy = 3,  // Bi-Cubic NURBS Parametric Pavilion / Saddle
  CustomObjMesh = 4         // User-imported custom Wavefront .obj mesh
};

struct SurfaceParams {
  SurfaceKind kind = SurfaceKind::Degree2Dome;
  double radiusMm = 85.0;
  double heightMm = 75.0;
  double spanDepthMm = 110.0;
  double oculusRatio = 0.12;   // Top opening ratio on domes (prevents pole pinching)
  double horseshoePinch = 0.22;// Inward pinch at base of Moroccan horseshoe arch
  double nurbsWaveAmp = 22.0;  // Sculpted control-point wave amplitude
  double nurbsTwist = 0.35;    // Parametric saddle/twist factor
  double archPointedness = 0.25; // 0 = circular dome/arch, >0 = pointed Moroccan profile
};

/**
 * Abstract parametric surface interface supporting NURBS, exact degree-2 conics,
 * and custom imported triangle meshes via UV parameterization.
 */
class ISurface {
 public:
  virtual ~ISurface() = default;
  virtual SurfaceSample evaluate(double u, double v) const = 0;
  virtual std::vector<Vec3> controlNetSegments() const { return {}; }
  virtual std::string describe() const = 0;
};

/**
 * Exact Rational NURBS Surface S(u, v) = sum_i sum_j N_{i,p}(u) N_{j,q}(v) w_{ij} P_{ij}
 *                                       / sum_i sum_j N_{i,p}(u) N_{j,q}(v) w_{ij}
 * Supports arbitrary degrees (degree-2 exact conics/quadrics, degree-3 freeform surfaces).
 */
class NurbsSurface : public ISurface {
 public:
  int degreeU = 2;
  int degreeV = 2;
  std::vector<double> knotsU;
  std::vector<double> knotsV;
  int numU = 0;
  int numV = 0;
  // Control points in homogeneous form: (w*x, w*y, w*z, w), indexed [iu * numV + iv]
  std::vector<Vec4> controlPoints;
  std::string label = "NURBS Surface";

  SurfaceSample evaluate(double u, double v) const override;
  std::vector<Vec3> controlNetSegments() const override;
  std::string describe() const override { return label; }

  static int findSpan(int n, int p, double u, const std::vector<double>& U);
  static void basisFuns(int i, double u, int p, const std::vector<double>& U,
                        std::vector<double>& N);
  static void dersBasisFuns(int i, double u, int p, int nDers,
                            const std::vector<double>& U,
                            std::vector<std::vector<double>>& ders);
};

/**
 * Custom Mesh Surface wrapper: loads a Wavefront .obj mesh, computes UV coordinates
 * (using existing UVs or cylindrical/planar projection fallback), and evaluates
 * smooth positions & normals in [0,1]x[0,1] UV space.
 */
class CustomMeshSurface : public ISurface {
 public:
  struct TriUV {
    Vec3 p0, p1, p2;
    Vec3 n0, n1, n2;
    Vec2 uv0, uv1, uv2;
  };

  std::vector<TriUV> faces;
  std::string sourcePath = "Procedural Torus-Patch Fallback";

  bool loadFromObj(const std::string& path);
  void buildDefaultCustomMesh(double radiusMm, double heightMm);

  SurfaceSample evaluate(double u, double v) const override;
  std::string describe() const override { return "Custom Mesh: " + sourcePath; }
};

std::unique_ptr<NurbsSurface> makeDegree2Dome(const SurfaceParams& params);
std::unique_ptr<NurbsSurface> makeDegree2HorseshoeArch(const SurfaceParams& params);
std::unique_ptr<NurbsSurface> makeDegree2BarrelVault(const SurfaceParams& params);
std::unique_ptr<NurbsSurface> makeFreeformNurbsCanopy(const SurfaceParams& params);
std::unique_ptr<ISurface> createArchitecturalSurface(const SurfaceParams& params,
                                                     const std::string& customObjPath = "");

}  // namespace zellije
