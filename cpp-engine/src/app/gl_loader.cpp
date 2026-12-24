#include "app/gl_loader.hpp"
#include <GLFW/glfw3.h>

namespace gl33 {

void(APIENTRY* GenVertexArrays)(GLsizei, GLuint*) = nullptr;
void(APIENTRY* BindVertexArray)(GLuint) = nullptr;
void(APIENTRY* DeleteVertexArrays)(GLsizei, const GLuint*) = nullptr;
void(APIENTRY* GenBuffers)(GLsizei, GLuint*) = nullptr;
void(APIENTRY* BindBuffer)(GLenum, GLuint) = nullptr;
void(APIENTRY* BufferData)(GLenum, GLsizeiptr, const void*, GLenum) = nullptr;
void(APIENTRY* DeleteBuffers)(GLsizei, const GLuint*) = nullptr;
void(APIENTRY* EnableVertexAttribArray)(GLuint) = nullptr;
void(APIENTRY* VertexAttribPointer)(GLuint, GLint, GLenum, GLboolean, GLsizei, const void*) = nullptr;
GLuint(APIENTRY* CreateShader)(GLenum) = nullptr;
void(APIENTRY* ShaderSource)(GLuint, GLsizei, const GLchar* const*, const GLint*) = nullptr;
void(APIENTRY* CompileShader)(GLuint) = nullptr;
void(APIENTRY* GetShaderiv)(GLuint, GLenum, GLint*) = nullptr;
void(APIENTRY* DeleteShader)(GLuint) = nullptr;
GLuint(APIENTRY* CreateProgram)() = nullptr;
void(APIENTRY* AttachShader)(GLuint, GLuint) = nullptr;
void(APIENTRY* LinkProgram)(GLuint) = nullptr;
void(APIENTRY* GetProgramiv)(GLuint, GLenum, GLint*) = nullptr;
void(APIENTRY* UseProgram)(GLuint) = nullptr;
void(APIENTRY* DeleteProgram)(GLuint) = nullptr;
GLint(APIENTRY* GetUniformLocation)(GLuint, const GLchar*) = nullptr;
void(APIENTRY* UniformMatrix4fv)(GLint, GLsizei, GLboolean, const GLfloat*) = nullptr;
void(APIENTRY* Uniform3f)(GLint, GLfloat, GLfloat, GLfloat) = nullptr;
void(APIENTRY* Uniform1i)(GLint, GLint) = nullptr;

template <typename T>
static bool loadProc(T& fn, const char* name) {
  fn = reinterpret_cast<T>(glfwGetProcAddress(name));
  return fn != nullptr;
}

bool loadFunctions() {
  bool ok = true;
  ok &= loadProc(GenVertexArrays, "glGenVertexArrays");
  ok &= loadProc(BindVertexArray, "glBindVertexArray");
  ok &= loadProc(DeleteVertexArrays, "glDeleteVertexArrays");
  ok &= loadProc(GenBuffers, "glGenBuffers");
  ok &= loadProc(BindBuffer, "glBindBuffer");
  ok &= loadProc(BufferData, "glBufferData");
  ok &= loadProc(DeleteBuffers, "glDeleteBuffers");
  ok &= loadProc(EnableVertexAttribArray, "glEnableVertexAttribArray");
  ok &= loadProc(VertexAttribPointer, "glVertexAttribPointer");
  ok &= loadProc(CreateShader, "glCreateShader");
  ok &= loadProc(ShaderSource, "glShaderSource");
  ok &= loadProc(CompileShader, "glCompileShader");
  ok &= loadProc(GetShaderiv, "glGetShaderiv");
  ok &= loadProc(DeleteShader, "glDeleteShader");
  ok &= loadProc(CreateProgram, "glCreateProgram");
  ok &= loadProc(AttachShader, "glAttachShader");
  ok &= loadProc(LinkProgram, "glLinkProgram");
  ok &= loadProc(GetProgramiv, "glGetProgramiv");
  ok &= loadProc(UseProgram, "glUseProgram");
  ok &= loadProc(DeleteProgram, "glDeleteProgram");
  ok &= loadProc(GetUniformLocation, "glGetUniformLocation");
  ok &= loadProc(UniformMatrix4fv, "glUniformMatrix4fv");
  ok &= loadProc(Uniform3f, "glUniform3f");
  ok &= loadProc(Uniform1i, "glUniform1i");
  return ok;
}

}  // namespace gl33
