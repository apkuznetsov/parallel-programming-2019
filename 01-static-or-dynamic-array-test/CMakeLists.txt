cmake_minimum_required(VERSION 3.16)
project(parallel_lab_01 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(static_creation static_creation.cpp)
add_executable(dynamic_creation dynamic_creation.cpp)
add_executable(test1 test1.cpp)
add_executable(test2 test2.cpp)
