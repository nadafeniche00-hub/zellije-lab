#pragma once

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#endif
#include <GL/gl.h>
#include <cstddef>
#include <cstdint>

using GLchar = char;
using GLsizeiptr = std::ptrdiff_t;

#ifndef GL_ARRAY_BUFFER
#define GL_ARRAY_BUFFER 0x8892
#define GL_STATIC_DRAW 0x88E4
#define GL_DYNAMIC_DRAW 0x88E8
#define GL_FRAGMENT_SHADER 0x8B30
#define GL_VERTEX_SHADER 0x8B31
#define GL_COMPILE_STATUS 0x8B81
#define GL_LINK_STATUS 0x8B82
#define GL_INFO_LOG_LENGTH 0x8B84
#endif

namespace gl33 {

bool loadFunctions();

extern void(APIENTRY* GenVertexArrays)(GLsizei, GLuint*);
extern void(APIENTRY* BindVertexArray)(GLuint);
extern void(APIENTRY* DeleteVertexArrays)(GLsizei, const GLuint*);
extern void(APIENTRY* GenBuffers)(GLsizei, GLuint*);
extern void(APIENTRY* BindBuffer)(GLenum, GLuint);
extern void(APIENTRY* BufferData)(GLenum, GLsizeiptr, const void*, GLenum);
extern void(APIENTRY* DeleteBuffers)(GLsizei, const GLuint*);
extern void(APIENTRY* EnableVertexAttribArray)(GLuint);
extern void(APIENTRY* VertexAttribPointer)(GLuint, GLint, GLenum, GLboolean, GLsizei, const void*);
extern GLuint(APIENTRY* CreateShader)(GLenum);
extern void(APIENTRY* ShaderSource)(GLuint, GLsizei, const GLchar* const*, const GLint*);
extern void(APIENTRY* CompileShader)(GLuint);
extern void(APIENTRY* GetShaderiv)(GLuint, GLenum, GLint*);
extern void(APIENTRY* DeleteShader)(GLuint);
extern GLuint(APIENTRY* CreateProgram)();
extern void(APIENTRY* AttachShader)(GLuint, GLuint);
extern void(APIENTRY* LinkProgram)(GLuint);
extern void(APIENTRY* GetProgramiv)(GLuint, GLenum, GLint*);
extern void(APIENTRY* UseProgram)(GLuint);
extern void(APIENTRY* DeleteProgram)(GLuint);
extern GLint(APIENTRY* GetUniformLocation)(GLuint, const GLchar*);
extern void(APIENTRY* UniformMatrix4fv)(GLint, GLsizei, GLboolean, const GLfloat*);
extern void(APIENTRY* Uniform3f)(GLint, GLfloat, GLfloat, GLfloat);
extern void(APIENTRY* Uniform1i)(GLint, GLint);

}  // namespace gl33
