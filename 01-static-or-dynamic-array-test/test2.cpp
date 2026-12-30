#include <chrono>
#include <cmath>
#include <cstdlib>
#include <iostream>

int main() {
    const int REPEAT_TIMES = 100000;

    double a = 0;
    double x = 0;
    double y = 0;
    double sin_a = 0;
    double cos_a = 0;

    double t1 = 0;
    double t2 = 0;

    volatile double sink = 0.0;

    auto start = std::chrono::steady_clock::now();

    for (int i = 0; i < REPEAT_TIMES; i++) {
        a = static_cast<double>(rand()) / RAND_MAX * 6.28;
        x = rand() % 100;
        y = rand() % 100;
        sin_a = sin(a);
        cos_a = cos(a);

        t1 = sin_a * x + cos_a * y;
        t2 = -cos_a * x + sin_a * y;

        sink += t1 + t2;
    }

    double time = std::chrono::duration<double>(std::chrono::steady_clock::now() - start).count();

    std::cout << "time (inlined) = " << time << " s" << std::endl;

    return sink == 42.0; // никогда не истино; sink использован, предупреждения нет
}
