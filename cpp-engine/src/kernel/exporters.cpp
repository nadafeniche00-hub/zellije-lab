#include "kernel/exporters.hpp"
#include <cstdint>
#include <cstring>
#include <fstream>
#include <iomanip>

namespace zellije {

bool writeBinarySTL(const std::string& path, const MeshData& mesh, const std::string& headerText) {
  std::ofstream out(path, std::ios::binary);
  if (!out.is_open()) return false;

  char header[80];
  std::memset(header, ' ', sizeof(header));
  const size_t len = std::min<size_t>(headerText.size(), 80);
  std::memcpy(header, headerText.data(), len);
  out.write(header, 80);

  const uint32_t triCount = static_cast<uint32_t>(mesh.triangles.size());
  out.write(reinterpret_cast<const char*>(&triCount), sizeof(uint32_t));

  for (const auto& t : mesh.triangles) {
    const Vec3 n = cross(t.b - t.a, t.c - t.a).normalized();
    float data[12] = {
        static_cast<float>(n.x),   static_cast<float>(n.y),   static_cast<float>(n.z),
        static_cast<float>(t.a.x), static_cast<float>(t.a.y), static_cast<float>(t.a.z),
        static_cast<float>(t.b.x), static_cast<float>(t.b.y), static_cast<float>(t.b.z),
        static_cast<float>(t.c.x), static_cast<float>(t.c.y), static_cast<float>(t.c.z),
    };
    out.write(reinterpret_cast<const char*>(data), sizeof(data));
    const uint16_t attr = 0;
    out.write(reinterpret_cast<const char*>(&attr), sizeof(uint16_t));
  }

  return out.good();
}

bool writeWavefrontOBJ(const std::string& path, const MeshData& mesh,
                       const std::string& objectName) {
  std::ofstream out(path);
  if (!out.is_open()) return false;

  out << "# ZellijeStudio C++20 Parametric NURBS Export\n";
  out << "o " << objectName << "\n";
  out << std::fixed << std::setprecision(5);

  size_t vIdx = 1;
  int lastGroup = -999;
  for (const auto& t : mesh.triangles) {
    if (t.groupId != lastGroup) {
      out << "g glaze_group_" << t.groupId << "\n";
      lastGroup = t.groupId;
    }
    out << "v " << t.a.x << " " << t.a.y << " " << t.a.z << "\n";
    out << "v " << t.b.x << " " << t.b.y << " " << t.b.z << "\n";
    out << "v " << t.c.x << " " << t.c.y << " " << t.c.z << "\n";
    out << "f " << vIdx << " " << (vIdx + 1) << " " << (vIdx + 2) << "\n";
    vIdx += 3;
  }

  return out.good();
}

}  // namespace zellije
