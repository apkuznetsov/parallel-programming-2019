#include <chrono>
#include <cstdlib>
#include <iostream>

static double elapsed_sec(const std::chrono::steady_clock::time_point& start) {
    return std::chrono::duration<double>(std::chrono::steady_clock::now() - start).count();
}

static void test_int() {
    const int ARR_SIZE = 40000;

    int a[ARR_SIZE], b[ARR_SIZE], c[ARR_SIZE];

    for (int i = 0; i < ARR_SIZE; i++)
        a[i] = rand();

    for (int i = 0; i < ARR_SIZE; i++)
        b[i] = rand();

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < ARR_SIZE; i++)
        c[i] = a[i] + b[i];

    std::cout << "int (static):   " << elapsed_sec(start) << " s" << std::endl;
}

static void test_float() {
    const int ARR_SIZE = 40000;

    float a[ARR_SIZE], b[ARR_SIZE], c[ARR_SIZE];

    for (int i = 0; i < ARR_SIZE; i++)
        a[i] = static_cast<float>(rand()) / static_cast<float>(RAND_MAX);

    for (int i = 0; i < ARR_SIZE; i++)
        b[i] = static_cast<float>(rand()) / static_cast<float>(RAND_MAX);

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < ARR_SIZE; i++)
        c[i] = a[i] + b[i];

    std::cout << "float (static): " << elapsed_sec(start) << " s" << std::endl;
}

static void test_double() {
    const int ARR_SIZE = 40000;

    double a[ARR_SIZE], b[ARR_SIZE], c[ARR_SIZE];

    for (int i = 0; i < ARR_SIZE; i++)
        a[i] = static_cast<double>(rand()) / RAND_MAX;

    for (int i = 0; i < ARR_SIZE; i++)
        b[i] = static_cast<double>(rand()) / RAND_MAX;

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < ARR_SIZE; i++)
        c[i] = a[i] + b[i];

    std::cout << "double (static): " << elapsed_sec(start) << " s" << std::endl;
}

int main() {
    test_int();
    test_float();
    test_double();
    return 0;
}
