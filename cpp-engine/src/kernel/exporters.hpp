#pragma once

#include "kernel/math.hpp"
#include <string>

namespace zellije {

bool writeBinarySTL(const std::string& path, const MeshData& mesh,
                    const std::string& headerText = "ZellijeStudio C++20 NURBS PLA Export");

bool writeWavefrontOBJ(const std::string& path, const MeshData& mesh,
                       const std::string& objectName = "ZellijeAssembly");

}  // namespace zellije
