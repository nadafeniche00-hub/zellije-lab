cmake_minimum_required(VERSION 3.22)
project(ZellijeStudio VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include(FetchContent)

# 1. Fetch GLFW for native windowing & OpenGL 3.3 context
set(GLFW_BUILD_DOCS OFF CACHE BOOL "" FORCE)
set(GLFW_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(GLFW_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
FetchContent_Declare(
  glfw
  GIT_REPOSITORY https://github.com/glfw/glfw.git
  GIT_TAG 3.4
)
FetchContent_MakeAvailable(glfw)

# 2. Fetch Dear ImGui for immediate-mode architectural CAD UI
FetchContent_Declare(
  imgui
  GIT_REPOSITORY https://github.com/ocornut/imgui.git
  GIT_TAG v1.91.6
)
FetchContent_MakeAvailable(imgui)

add_library(imgui_lib STATIC
  ${imgui_SOURCE_DIR}/imgui.cpp
  ${imgui_SOURCE_DIR}/imgui_draw.cpp
  ${imgui_SOURCE_DIR}/imgui_tables.cpp
  ${imgui_SOURCE_DIR}/imgui_widgets.cpp
  ${imgui_SOURCE_DIR}/backends/imgui_impl_glfw.cpp
  ${imgui_SOURCE_DIR}/backends/imgui_impl_opengl3.cpp
)
target_include_directories(imgui_lib PUBLIC
  ${imgui_SOURCE_DIR}
  ${imgui_SOURCE_DIR}/backends
)
target_link_libraries(imgui_lib PUBLIC glfw)

# 3. Pure C++20 Computational Geometry Kernel (NURBS + Degree-2 + Mesh + Procedural Zellige)
add_library(zellije_kernel STATIC
  src/kernel/nurbs.cpp
  src/kernel/procedural_zellige.cpp
  src/kernel/surface_mapper.cpp
  src/kernel/exporters.cpp
)
target_include_directories(zellije_kernel PUBLIC src)
if(MSVC)
  target_compile_options(zellije_kernel PRIVATE /W4 /O2)
else()
  target_compile_options(zellije_kernel PRIVATE -Wall -Wextra -O3)
endif()

# 4. Standalone Native Desktop App (OpenGL 3.3 + Dear ImGui)
find_package(OpenGL REQUIRED)

add_executable(ZellijeStudio
  src/app/gl_loader.cpp
  src/app/main.cpp
)
target_include_directories(ZellijeStudio PRIVATE src)
target_link_libraries(ZellijeStudio PRIVATE
  zellije_kernel
  imgui_lib
  glfw
  OpenGL::GL
)
if(MSVC)
  target_compile_options(ZellijeStudio PRIVATE /W3 /O2)
endif()

# 5. Kernel Verification Test Executable
add_executable(zellije_kernel_tests
  tests/kernel_tests.cpp
)
target_link_libraries(zellije_kernel_tests PRIVATE zellije_kernel)
if(MSVC)
  target_compile_options(zellije_kernel_tests PRIVATE /W4 /O2)
endif()
