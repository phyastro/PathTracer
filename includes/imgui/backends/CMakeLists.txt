add_library(imgui_backends STATIC
    imgui_impl_vulkan.cpp
    imgui_impl_glfw.cpp
)

target_include_directories(imgui_backends PRIVATE ${PROJECT_SOURCE_DIR}/includes)
target_include_directories(imgui_backends PUBLIC ${CMAKE_CURRENT_SOURCE_DIR})

add_library(vulkan SHARED IMPORTED)
set_property(TARGET vulkan PROPERTY IMPORTED_IMPLIB ${CMAKE_BINARY_DIR}/libvulkan-1.dll.a)

add_library(glfw SHARED IMPORTED)
set_property(TARGET glfw PROPERTY IMPORTED_IMPLIB ${CMAKE_BINARY_DIR}/libglfw3dll.a)

target_link_libraries(imgui_backends PUBLIC imgui vulkan glfw)
