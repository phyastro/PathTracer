cmake_minimum_required(VERSION 3.10.0)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

project(PathTracer)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(PathTracer src/pathtracer.cpp)

target_include_directories(PathTracer PRIVATE "${PROJECT_SOURCE_DIR}/includes")

add_subdirectory(${PROJECT_SOURCE_DIR}/includes/imgui)
add_subdirectory(${PROJECT_SOURCE_DIR}/includes/imgui/backends)

add_library(glslang SHARED IMPORTED)
set_property(TARGET glslang PROPERTY IMPORTED_IMPLIB ${CMAKE_BINARY_DIR}/libglslang.dll.a)

add_library(glslang-default-resource-limits SHARED IMPORTED)
set_property(TARGET glslang-default-resource-limits PROPERTY IMPORTED_IMPLIB ${CMAKE_BINARY_DIR}/libglslang-default-resource-limits.dll.a)

target_link_libraries(PathTracer PRIVATE imgui_backends glslang glslang-default-resource-limits)
