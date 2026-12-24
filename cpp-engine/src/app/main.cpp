#include "app/gl_loader.hpp"
#include "kernel/exporters.hpp"
#include "kernel/nurbs.hpp"
#include "kernel/procedural_zellige.hpp"
#include "kernel/surface_mapper.hpp"

#include <GLFW/glfw3.h>
#include <imgui.h>
#include <imgui_impl_glfw.h>
#include <imgui_impl_opengl3.h>

#include <array>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <iostream>
#include <string>
#include <vector>

using namespace zellije;

struct GpuVertex {
  float px, py, pz;
  float nx, ny, nz;
  float r, g, b;
};

static const char* kVertShader = R"(
#version 330 core
layout (location = 0) in vec3 aPos;
layout (location = 1) in vec3 aNorm;
layout (location = 2) in vec3 aCol;

uniform mat4 uView;
uniform mat4 uProj;

out vec3 vNormal;
out vec3 vFragPos;
out vec3 vColor;

void main() {
  vFragPos = aPos;
  vNormal = normalize(aNorm);
  vColor = aCol;
  gl_Position = uProj * uView * vec4(aPos, 1.0);
}
)";

static const char* kFragShader = R"(
#version 330 core
in vec3 vNormal;
in vec3 vFragPos;
in vec3 vColor;

uniform vec3 uCamPos;
uniform int uFlatLine;

out vec4 FragColor;

void main() {
  if (uFlatLine == 1) {
    FragColor = vec4(vColor, 1.0);
    return;
  }
  vec3 N = normalize(vNormal);
  vec3 L1 = normalize(vec3(140.0, -110.0, 220.0));
  vec3 L2 = normalize(vec3(-120.0, 140.0, 90.0));
  vec3 V = normalize(uCamPos - vFragPos);

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0) * 0.35;
  vec3 H = normalize(L1 + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0) * 0.28;

  vec3 ambient = vColor * 0.32;
  vec3 color = ambient + vColor * (diff1 * 0.72 + diff2) + vec3(1.0, 0.95, 0.85) * spec;
  FragColor = vec4(color, 1.0);
}
)";

static GLuint compileProgram() {
  auto compile = [](GLenum type, const char* src) {
    GLuint s = gl33::CreateShader(type);
    gl33::ShaderSource(s, 1, &src, nullptr);
    gl33::CompileShader(s);
    return s;
  };
  GLuint vs = compile(GL_VERTEX_SHADER, kVertShader);
  GLuint fs = compile(GL_FRAGMENT_SHADER, kFragShader);
  GLuint prog = gl33::CreateProgram();
  gl33::AttachShader(prog, vs);
  gl33::AttachShader(prog, fs);
  gl33::LinkProgram(prog);
  gl33::DeleteShader(vs);
  gl33::DeleteShader(fs);
  return prog;
}

static std::array<float, 3> groupColor(int groupId) {
  switch (groupId) {
    case 0: return {0.106f, 0.302f, 0.494f}; // Fez Cobalt
    case 1: return {0.110f, 0.420f, 0.325f}; // Meknes Emerald
    case 2: return {0.945f, 0.910f, 0.840f}; // Tadelakt Ivory
    case 3: return {0.788f, 0.576f, 0.196f}; // Saffron Gold
    default: return {0.820f, 0.760f, 0.655f}; // Mortar Shell Limestone
  }
}

static void appendMeshToGpu(std::vector<GpuVertex>& out, const MeshData& mesh) {
  for (const auto& t : mesh.triangles) {
    const Vec3 n = cross(t.b - t.a, t.c - t.a).normalized();
    const auto col = groupColor(t.groupId);
    auto push = [&](const Vec3& p) {
      out.push_back({static_cast<float>(p.x), static_cast<float>(p.y), static_cast<float>(p.z),
                     static_cast<float>(n.x), static_cast<float>(n.y), static_cast<float>(n.z),
                     col[0], col[1], col[2]});
    };
    push(t.a);
    push(t.b);
    push(t.c);
  }
}

static void applyMoroccanArchitecturalTheme() {
  ImGuiStyle& s = ImGui::GetStyle();
  // Crisp sharp architectural styling — ZERO bubbly rounded corners
  s.WindowRounding = 0.0f;
  s.FrameRounding = 0.0f;
  s.ChildRounding = 0.0f;
  s.PopupRounding = 0.0f;
  s.GrabRounding = 0.0f;
  s.TabRounding = 0.0f;
  s.WindowBorderSize = 1.5f;
  s.FrameBorderSize = 1.0f;
  s.WindowPadding = ImVec2(14, 12);
  s.ItemSpacing = ImVec2(8, 7);

  ImVec4* c = s.Colors;
  c[ImGuiCol_WindowBg] = ImVec4(0.065f, 0.135f, 0.205f, 0.92f); // Atlas Indigo
  c[ImGuiCol_Border] = ImVec4(0.773f, 0.576f, 0.227f, 0.78f);   // Burnished Brass
  c[ImGuiCol_TitleBg] = ImVec4(0.05f, 0.10f, 0.16f, 0.98f);
  c[ImGuiCol_TitleBgActive] = ImVec4(0.09f, 0.20f, 0.31f, 0.98f);
  c[ImGuiCol_FrameBg] = ImVec4(0.04f, 0.09f, 0.14f, 0.90f);
  c[ImGuiCol_FrameBgHovered] = ImVec4(0.11f, 0.24f, 0.37f, 0.95f);
  c[ImGuiCol_SliderGrab] = ImVec4(0.773f, 0.576f, 0.227f, 1.0f);
  c[ImGuiCol_SliderGrabActive] = ImVec4(0.90f, 0.74f, 0.42f, 1.0f);
  c[ImGuiCol_Button] = ImVec4(0.11f, 0.30f, 0.49f, 0.95f);
  c[ImGuiCol_ButtonHovered] = ImVec4(0.16f, 0.42f, 0.65f, 1.0f);
  c[ImGuiCol_ButtonActive] = ImVec4(0.773f, 0.576f, 0.227f, 1.0f);
  c[ImGuiCol_Header] = ImVec4(0.10f, 0.38f, 0.29f, 0.78f); // Meknes Emerald
  c[ImGuiCol_HeaderHovered] = ImVec4(0.13f, 0.48f, 0.36f, 0.92f);
  c[ImGuiCol_Text] = ImVec4(0.97f, 0.95f, 0.90f, 1.0f);
}

struct OrbitState {
  float theta = 0.75f;
  float phi = 1.02f;
  float dist = 250.0f;
  bool dragging = false;
  double lastX = 0.0, lastY = 0.0;
};

static OrbitState gOrbit;

static void scrollCallback(GLFWwindow*, double, double yoff) {
  if (ImGui::GetIO().WantCaptureMouse) return;
  gOrbit.dist = std::clamp(gOrbit.dist - static_cast<float>(yoff) * 18.0f, 65.0f, 680.0f);
}

int main() {
  if (!glfwInit()) {
    std::cerr << "Failed to initialize GLFW\n";
    return 1;
  }

  glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR, 3);
  glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR, 3);
  glfwWindowHint(GLFW_OPENGL_PROFILE, GLFW_OPENGL_CORE_PROFILE);
  glfwWindowHint(GLFW_SAMPLES, 4);

  GLFWwindow* window =
      glfwCreateWindow(1440, 900, "ZellijeStudio C++20 — NURBS & Parametric Zellige CAD", nullptr, nullptr);
  if (!window) {
    glfwTerminate();
    return 1;
  }
  glfwMakeContextCurrent(window);
  glfwSwapInterval(1);
  glfwSetScrollCallback(window, scrollCallback);

  if (!gl33::loadFunctions()) {
    std::cerr << "Failed to load OpenGL 3.3 functions\n";
    return 1;
  }

  IMGUI_CHECKVERSION();
  ImGui::CreateContext();
  applyMoroccanArchitecturalTheme();
  ImGui_ImplGlfw_InitForOpenGL(window, true);
  ImGui_ImplOpenGL3_Init("#version 330");

  GLuint program = compileProgram();
  GLuint vao = 0, vbo = 0, lineVao = 0, lineVbo = 0;
  gl33::GenVertexArrays(1, &vao);
  gl33::GenBuffers(1, &vbo);
  gl33::GenVertexArrays(1, &lineVao);
  gl33::GenBuffers(1, &lineVbo);

  SurfaceParams surfParams;
  ProceduralParams procParams;
  float explodeMm = 2.0f;
  bool showShell = true;
  bool showControlNet = true;
  bool wireframe = false;
  char customObjPath[260] = "";
  std::string statusMsg = "Ready — Drag viewport to orbit, scroll to zoom.";

  MappedAssembly assembly;
  std::vector<GpuVertex> gpuVerts;
  std::vector<GpuVertex> lineVerts;
  std::string activeSurfaceDesc;
  bool dirty = true;

  auto rebuild = [&]() {
    auto surface = createArchitecturalSurface(surfParams, customObjPath);
    activeSurfaceDesc = surface->describe();
    assembly = buildCurvedZelligeAssembly(*surface, procParams, explodeMm);

    gpuVerts.clear();
    appendMeshToGpu(gpuVerts, assembly.tilesMesh);
    if (showShell) appendMeshToGpu(gpuVerts, assembly.mortarShellMesh);

    gl33::BindVertexArray(vao);
    gl33::BindBuffer(GL_ARRAY_BUFFER, vbo);
    gl33::BufferData(GL_ARRAY_BUFFER, gpuVerts.size() * sizeof(GpuVertex), gpuVerts.data(),
                     GL_DYNAMIC_DRAW);
    gl33::EnableVertexAttribArray(0);
    gl33::VertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, sizeof(GpuVertex), reinterpret_cast<void*>(0));
    gl33::EnableVertexAttribArray(1);
    gl33::VertexAttribPointer(1, 3, GL_FLOAT, GL_FALSE, sizeof(GpuVertex),
                              reinterpret_cast<void*>(3 * sizeof(float)));
    gl33::EnableVertexAttribArray(2);
    gl33::VertexAttribPointer(2, 3, GL_FLOAT, GL_FALSE, sizeof(GpuVertex),
                              reinterpret_cast<void*>(6 * sizeof(float)));

    lineVerts.clear();
    for (const auto& p : assembly.mortarShellMesh.controlNetLines) {
      lineVerts.push_back({static_cast<float>(p.x), static_cast<float>(p.y), static_cast<float>(p.z),
                           0, 0, 1, 0.89f, 0.76f, 0.45f});
    }
    gl33::BindVertexArray(lineVao);
    gl33::BindBuffer(GL_ARRAY_BUFFER, lineVbo);
    gl33::BufferData(GL_ARRAY_BUFFER, lineVerts.size() * sizeof(GpuVertex), lineVerts.data(),
                     GL_DYNAMIC_DRAW);
    gl33::EnableVertexAttribArray(0);
    gl33::VertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, sizeof(GpuVertex), reinterpret_cast<void*>(0));
    gl33::EnableVertexAttribArray(1);
    gl33::VertexAttribPointer(1, 3, GL_FLOAT, GL_FALSE, sizeof(GpuVertex),
                              reinterpret_cast<void*>(3 * sizeof(float)));
    gl33::EnableVertexAttribArray(2);
    gl33::VertexAttribPointer(2, 3, GL_FLOAT, GL_FALSE, sizeof(GpuVertex),
                              reinterpret_cast<void*>(6 * sizeof(float)));
    dirty = false;
  };

  while (!glfwWindowShouldClose(window)) {
    glfwPollEvents();

    // Mouse orbit handling when not interacting with ImGui
    if (!ImGui::GetIO().WantCaptureMouse) {
      if (glfwGetMouseButton(window, GLFW_MOUSE_BUTTON_LEFT) == GLFW_PRESS) {
        double mx, my;
        glfwGetCursorPos(window, &mx, &my);
        if (!gOrbit.dragging) {
          gOrbit.dragging = true;
          gOrbit.lastX = mx;
          gOrbit.lastY = my;
        } else {
          gOrbit.theta -= static_cast<float>(mx - gOrbit.lastX) * 0.008f;
          gOrbit.phi =
              std::clamp(gOrbit.phi - static_cast<float>(my - gOrbit.lastY) * 0.008f, 0.12f, 2.95f);
          gOrbit.lastX = mx;
          gOrbit.lastY = my;
        }
      } else {
        gOrbit.dragging = false;
      }
    }

    if (dirty) rebuild();

    int fbW, fbH;
    glfwGetFramebufferSize(window, &fbW, &fbH);
    glViewport(0, 0, fbW, fbH);
    glEnable(GL_DEPTH_TEST);
    glClearColor(0.92f, 0.88f, 0.80f, 1.0f); // Warm Moroccan Tadelakt canvas
    glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);

    // Full-canvas 3D OpenGL rendering
    const Vec3 target{0.0, 0.0, surfParams.heightMm * 0.42};
    const Vec3 eye{
        gOrbit.dist * std::sin(gOrbit.phi) * std::cos(gOrbit.theta),
        gOrbit.dist * std::sin(gOrbit.phi) * std::sin(gOrbit.theta),
        target.z + gOrbit.dist * std::cos(gOrbit.phi),
    };
    const Mat4 view = Mat4::lookAt(eye, target, {0.0, 0.0, 1.0});
    const Mat4 proj = Mat4::perspective(42.0f * static_cast<float>(PI) / 180.0f,
                                        fbH > 0 ? static_cast<float>(fbW) / fbH : 1.6f, 1.0f, 2500.0f);

    gl33::UseProgram(program);
    gl33::UniformMatrix4fv(gl33::GetUniformLocation(program, "uView"), 1, GL_FALSE, view.m.data());
    gl33::UniformMatrix4fv(gl33::GetUniformLocation(program, "uProj"), 1, GL_FALSE, proj.m.data());
    gl33::Uniform3f(gl33::GetUniformLocation(program, "uCamPos"), static_cast<float>(eye.x),
                    static_cast<float>(eye.y), static_cast<float>(eye.z));

    gl33::Uniform1i(gl33::GetUniformLocation(program, "uFlatLine"), 0);
    glPolygonMode(GL_FRONT_AND_BACK, wireframe ? GL_LINE : GL_FILL);
    gl33::BindVertexArray(vao);
    glDrawArrays(GL_TRIANGLES, 0, static_cast<GLsizei>(gpuVerts.size()));
    glPolygonMode(GL_FRONT_AND_BACK, GL_FILL);

    if (showControlNet && !lineVerts.empty()) {
      gl33::Uniform1i(gl33::GetUniformLocation(program, "uFlatLine"), 1);
      gl33::BindVertexArray(lineVao);
      glDrawArrays(GL_LINES, 0, static_cast<GLsizei>(lineVerts.size()));
    }

    // Canvas-docked ImGui Architectural Overlay Panel
    ImGui_ImplOpenGL3_NewFrame();
    ImGui_ImplGlfw_NewFrame();
    ImGui::NewFrame();

    ImGui::SetNextWindowPos(ImVec2(14, 14), ImGuiCond_FirstUseEver);
    ImGui::SetNextWindowSize(ImVec2(345, static_cast<float>(fbH) - 28.0f), ImGuiCond_FirstUseEver);
    if (ImGui::Begin("ZELLIJE STUDIO · C++20 NURBS KERNEL")) {
      ImGui::TextColored(ImVec4(0.90f, 0.78f, 0.53f, 1.0f), "%s", activeSurfaceDesc.c_str());
      ImGui::Text("Curved Furmah Tiles: %d | Triangles: %zu", assembly.tileCount,
                  assembly.tilesMesh.triangles.size() + assembly.mortarShellMesh.triangles.size());
      ImGui::Separator();

      if (ImGui::CollapsingHeader("1. ARCHITECTURAL SURFACE (DEGREE-2 / NURBS)", ImGuiTreeNodeFlags_DefaultOpen)) {
        const char* surfItems[] = {
            "Degree-2 Moroccan Dome (Qubba)",
            "Degree-2 Horseshoe Arch (Qaws)",
            "Degree-2 Barrel Vault (Qantara)",
            "Freeform Bi-Cubic NURBS Canopy",
            "Custom Mesh (.obj UV Surface)",
        };
        int kindIdx = static_cast<int>(surfParams.kind);
        if (ImGui::Combo("Surface", &kindIdx, surfItems, 5)) {
          surfParams.kind = static_cast<SurfaceKind>(kindIdx);
          dirty = true;
        }

        float r = static_cast<float>(surfParams.radiusMm);
        if (ImGui::SliderFloat("Radius / Span (mm)", &r, 40.0f, 130.0f)) {
          surfParams.radiusMm = r;
          dirty = true;
        }
        float h = static_cast<float>(surfParams.heightMm);
        if (ImGui::SliderFloat("Height (mm)", &h, 25.0f, 130.0f)) {
          surfParams.heightMm = h;
          dirty = true;
        }
        float pt = static_cast<float>(surfParams.archPointedness);
        if (ImGui::SliderFloat("Pointed Profile", &pt, 0.0f, 0.75f)) {
          surfParams.archPointedness = pt;
          dirty = true;
        }
        if (surfParams.kind == SurfaceKind::Degree2Dome) {
          float oc = static_cast<float>(surfParams.oculusRatio);
          if (ImGui::SliderFloat("Oculus Opening", &oc, 0.06f, 0.40f)) {
            surfParams.oculusRatio = oc;
            dirty = true;
          }
        }
        if (surfParams.kind == SurfaceKind::Degree2HorseshoeArch) {
          float pinch = static_cast<float>(surfParams.horseshoePinch);
          if (ImGui::SliderFloat("Horseshoe Pinch", &pinch, 0.0f, 0.32f)) {
            surfParams.horseshoePinch = pinch;
            dirty = true;
          }
        }
        if (surfParams.kind == SurfaceKind::FreeformNurbsCanopy) {
          float wave = static_cast<float>(surfParams.nurbsWaveAmp);
          float twist = static_cast<float>(surfParams.nurbsTwist);
          if (ImGui::SliderFloat("NURBS Wave Amp", &wave, 0.0f, 45.0f)) {
            surfParams.nurbsWaveAmp = wave;
            dirty = true;
          }
          if (ImGui::SliderFloat("NURBS Saddle Twist", &twist, -0.8f, 0.8f)) {
            surfParams.nurbsTwist = twist;
            dirty = true;
          }
        }
        if (surfParams.kind == SurfaceKind::CustomObjMesh) {
          ImGui::InputText(".obj Path", customObjPath, sizeof(customObjPath));
          if (ImGui::Button("Reload Custom .OBJ")) dirty = true;
        }
      }

      if (ImGui::CollapsingHeader("2. PROCEDURAL PARAMETRIC ZELLIGE", ImGuiTreeNodeFlags_DefaultOpen)) {
        const char* patItems[] = {
            "Khatam & Salib (8-Fold)",
            "Soudassi Hex-Star (6-Fold)",
            "Sefrioui Octagon (4-Fold)",
            "Royal Khatam Rosette (Triple)",
        };
        int patIdx = static_cast<int>(procParams.pattern);
        if (ImGui::Combo("Tessellation", &patIdx, patItems, 4)) {
          procParams.pattern = static_cast<ProceduralPattern>(patIdx);
          dirty = true;
        }
        if (ImGui::SliderInt("U Density", &procParams.tilesU, 2, 12)) dirty = true;
        if (ImGui::SliderInt("V Density", &procParams.tilesV, 2, 8)) dirty = true;

        float ratio = static_cast<float>(procParams.starRatio);
        if (ImGui::SliderFloat("Hankin Star Ratio", &ratio, 0.30f, 0.70f)) {
          procParams.starRatio = ratio;
          dirty = true;
        }
        float relief = static_cast<float>(procParams.curvatureRelief);
        if (ImGui::SliderFloat("Curvature Relief Mod", &relief, 0.0f, 1.5f)) {
          procParams.curvatureRelief = relief;
          dirty = true;
        }
        if (ImGui::SliderInt("Curved Edge Subdiv", &procParams.edgeSubdivisions, 1, 4)) dirty = true;
      }

      if (ImGui::CollapsingHeader("3. BAMBU P1S GLUE-FREE PLA & EXPORT", ImGuiTreeNodeFlags_DefaultOpen)) {
        float thick = static_cast<float>(procParams.tileThicknessMm);
        if (ImGui::SliderFloat("Tile Thickness (mm)", &thick, 2.0f, 8.0f)) {
          procParams.tileThicknessMm = thick;
          dirty = true;
        }
        float snap = static_cast<float>(procParams.snapRidgeUv * 1000.0);
        if (ImGui::SliderFloat("Snap-Lock Ridge", &snap, 0.0f, 6.0f)) {
          procParams.snapRidgeUv = snap / 1000.0;
          dirty = true;
        }
        if (ImGui::SliderFloat("Explode Preview (mm)", &explodeMm, 0.0f, 22.0f)) dirty = true;

        if (ImGui::Checkbox("Show Mortar Shell", &showShell)) dirty = true;
        ImGui::SameLine();
        ImGui::Checkbox("NURBS Net", &showControlNet);
        ImGui::SameLine();
        ImGui::Checkbox("Wireframe", &wireframe);

        ImGui::Spacing();
        if (ImGui::Button("Export Curved Tiles (.STL)", ImVec2(-1, 30))) {
          const bool ok = writeBinarySTL("zellije_curved_tiles.stl", assembly.tilesMesh);
          statusMsg = ok ? "Saved zellije_curved_tiles.stl" : "Failed to write tiles STL";
        }
        if (ImGui::Button("Export Mortar Backing Shell (.STL)", ImVec2(-1, 30))) {
          const bool ok = writeBinarySTL("zellije_mortar_shell.stl", assembly.mortarShellMesh);
          statusMsg = ok ? "Saved zellije_mortar_shell.stl" : "Failed to write shell STL";
        }
        if (ImGui::Button("Export Full Parametric Assembly (.OBJ)", ImVec2(-1, 30))) {
          MeshData combined = assembly.tilesMesh;
          combined.append(assembly.mortarShellMesh);
          const bool ok = writeWavefrontOBJ("zellije_full_assembly.obj", combined);
          statusMsg = ok ? "Saved zellije_full_assembly.obj" : "Failed to write OBJ";
        }
      }

      ImGui::Separator();
      ImGui::TextWrapped("%s", statusMsg.c_str());
    }
    ImGui::End();

    ImGui::Render();
    ImGui_ImplOpenGL3_RenderDrawData(ImGui::GetDrawData());
    glfwSwapBuffers(window);
  }

  ImGui_ImplOpenGL3_Shutdown();
  ImGui_ImplGlfw_Shutdown();
  ImGui::DestroyContext();
  gl33::DeleteProgram(program);
  gl33::DeleteVertexArrays(1, &vao);
  gl33::DeleteBuffers(1, &vbo);
  gl33::DeleteVertexArrays(1, &lineVao);
  gl33::DeleteBuffers(1, &lineVbo);
  glfwDestroyWindow(window);
  glfwTerminate();
  return 0;
}
