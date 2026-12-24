#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>

namespace zellije {

constexpr double PI = 3.14159265358979323846;

struct Vec2 {
  double x = 0.0;
  double y = 0.0;

  Vec2 operator+(const Vec2& o) const { return {x + o.x, y + o.y}; }
  Vec2 operator-(const Vec2& o) const { return {x - o.x, y - o.y}; }
  Vec2 operator*(double s) const { return {x * s, y * s}; }
  Vec2 operator/(double s) const { return {x / s, y / s}; }
  double length() const { return std::hypot(x, y); }
};

struct Vec3 {
  double x = 0.0;
  double y = 0.0;
  double z = 0.0;

  Vec3 operator+(const Vec3& o) const { return {x + o.x, y + o.y, z + o.z}; }
  Vec3 operator-(const Vec3& o) const { return {x - o.x, y - o.y, z - o.z}; }
  Vec3 operator*(double s) const { return {x * s, y * s, z * s}; }
  Vec3 operator/(double s) const { return {x / s, y / s, z / s}; }
  Vec3& operator+=(const Vec3& o) {
    x += o.x;
    y += o.y;
    z += o.z;
    return *this;
  }

  double lengthSq() const { return x * x + y * y + z * z; }
  double length() const { return std::sqrt(lengthSq()); }
  Vec3 normalized() const {
    const double l = length();
    return l > 1e-12 ? (*this / l) : Vec3{0.0, 0.0, 1.0};
  }
};

struct Vec4 {
  double x = 0.0;
  double y = 0.0;
  double z = 0.0;
  double w = 1.0;

  Vec4 operator+(const Vec4& o) const { return {x + o.x, y + o.y, z + o.z, w + o.w}; }
  Vec4 operator*(double s) const { return {x * s, y * s, z * s, w * s}; }
};

inline double dot(const Vec3& a, const Vec3& b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

inline Vec3 cross(const Vec3& a, const Vec3& b) {
  return {
      a.y * b.z - a.z * b.y,
      a.z * b.x - a.x * b.z,
      a.x * b.y - a.y * b.x,
  };
}

struct Triangle {
  Vec3 a;
  Vec3 b;
  Vec3 c;
  int groupId = 0;  // Color / glaze role ID
};

struct SurfaceSample {
  Vec3 position;
  Vec3 du;
  Vec3 dv;
  Vec3 normal;
  double meanCurvature = 0.0;
};

struct MeshData {
  std::vector<Triangle> triangles;
  std::vector<Vec3> controlNetLines;  // Pairs of vertices for NURBS control polygon display

  void append(const MeshData& other) {
    triangles.insert(triangles.end(), other.triangles.begin(), other.triangles.end());
  }
};

struct Mat4 {
  std::array<float, 16> m{};

  static Mat4 identity() {
    Mat4 r{};
    r.m[0] = r.m[5] = r.m[10] = r.m[15] = 1.0f;
    return r;
  }

  static Mat4 perspective(float fovRad, float aspect, float zNear, float zFar) {
    Mat4 r{};
    const float f = 1.0f / std::tan(fovRad * 0.5f);
    r.m[0] = f / aspect;
    r.m[5] = f;
    r.m[10] = (zFar + zNear) / (zNear - zFar);
    r.m[11] = -1.0f;
    r.m[14] = (2.0f * zFar * zNear) / (zNear - zFar);
    return r;
  }

  static Mat4 lookAt(const Vec3& eye, const Vec3& target, const Vec3& up) {
    const Vec3 f = (target - eye).normalized();
    const Vec3 s = cross(f, up).normalized();
    const Vec3 u = cross(s, f);
    Mat4 r = identity();
    r.m[0] = static_cast<float>(s.x);
    r.m[4] = static_cast<float>(s.y);
    r.m[8] = static_cast<float>(s.z);
    r.m[1] = static_cast<float>(u.x);
    r.m[5] = static_cast<float>(u.y);
    r.m[9] = static_cast<float>(u.z);
    r.m[2] = static_cast<float>(-f.x);
    r.m[6] = static_cast<float>(-f.y);
    r.m[10] = static_cast<float>(-f.z);
    r.m[12] = static_cast<float>(-dot(s, eye));
    r.m[13] = static_cast<float>(-dot(u, eye));
    r.m[14] = static_cast<float>(dot(f, eye));
    return r;
  }
};

}  // namespace zellije
