#include <chrono>
#include <cmath>
#include <cstdlib>
#include <iostream>

static double generate_a() {
    return static_cast<double>(rand()) / RAND_MAX * 6.28;
}

static double generate_x() {
    return rand() % 100;
}

// sink защищает вычисления от мёртвого кода (DCE) при -O2:
static void calc_expressions(volatile double& sink) {
    double a = generate_a();
    double x = generate_x();
    double y = generate_x();
    double sin_a = sin(a);
    double cos_a = cos(a);

    double t1 = sin_a * x + cos_a * y;
    double t2 = -cos_a * x + sin_a * y;

    sink += t1 + t2;
}

int main() {
    const int REPEAT_TIMES = 100000;
    volatile double sink = 0.0;

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < REPEAT_TIMES; i++)
        calc_expressions(sink);

    double time = std::chrono::duration<double>(std::chrono::steady_clock::now() - start).count();

    std::cout << "time (functions) = " << time << " s" << std::endl;

    return sink == 42.0; // никогда не истино; sink использован, предупреждения нет
}
