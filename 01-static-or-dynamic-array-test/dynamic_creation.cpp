#include <chrono>
#include <cstdlib>
#include <iostream>

static double elapsed_sec(const std::chrono::steady_clock::time_point& start) {
    return std::chrono::duration<double>(std::chrono::steady_clock::now() - start).count();
}

static void test_dynamic_int() {
    const int ARR_SIZE = 40000;

    int* a = new int[ARR_SIZE];
    int* b = new int[ARR_SIZE];
    int* c = new int[ARR_SIZE];

    for (int i = 0; i < ARR_SIZE; i++)
        a[i] = rand();

    for (int i = 0; i < ARR_SIZE; i++)
        b[i] = rand();

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < ARR_SIZE; i++)
        c[i] = a[i] + b[i];

    std::cout << "int (dynamic):   " << elapsed_sec(start) << " s" << std::endl;

    delete[] a;
    delete[] b;
    delete[] c;
}

static void test_dynamic_float() {
    const int ARR_SIZE = 40000;

    float* a = new float[ARR_SIZE];
    float* b = new float[ARR_SIZE];
    float* c = new float[ARR_SIZE];

    for (int i = 0; i < ARR_SIZE; i++)
        a[i] = static_cast<float>(rand()) / static_cast<float>(RAND_MAX);

    for (int i = 0; i < ARR_SIZE; i++)
        b[i] = static_cast<float>(rand()) / static_cast<float>(RAND_MAX);

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < ARR_SIZE; i++)
        c[i] = a[i] + b[i];

    std::cout << "float (dynamic): " << elapsed_sec(start) << " s" << std::endl;

    delete[] a;
    delete[] b;
    delete[] c;
}

static void test_dynamic_double() {
    const int ARR_SIZE = 40000;

    double* a = new double[ARR_SIZE];
    double* b = new double[ARR_SIZE];
    double* c = new double[ARR_SIZE];

    for (int i = 0; i < ARR_SIZE; i++)
        a[i] = static_cast<double>(rand()) / RAND_MAX;

    for (int i = 0; i < ARR_SIZE; i++)
        b[i] = static_cast<double>(rand()) / RAND_MAX;

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < ARR_SIZE; i++)
        c[i] = a[i] + b[i];

    std::cout << "double (dynamic): " << elapsed_sec(start) << " s" << std::endl;

    delete[] a;
    delete[] b;
    delete[] c;
}

int main() {
    test_dynamic_int();
    test_dynamic_float();
    test_dynamic_double();
    return 0;
}
