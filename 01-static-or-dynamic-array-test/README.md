# Lab 01 — Static vs Dynamic Array Allocation (C++17)

[← Back to overview](../README.md)

## Task

Compare the cost of element-wise vector addition (`c[i] = a[i] + b[i]`) for arrays with
static (stack) and dynamic (`new[]`) allocation, across element types `int`/`float`/`double`;
separately, compare expression evaluation inside function calls vs an inlined loop.

## Build & Run

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j
./build/static_creation      # stack arrays, 3 element types
./build/dynamic_creation     # heap arrays, 3 element types
./build/test1                # 100k iterations of two linear combinations, via functions
./build/test2                # same math inlined in the loop body
```

## Output

One timed line per measurement, in seconds, e.g.:

```
int (static):   1.8334e-05 s
float (static): 2.08e-07 s
double (static): 1.67e-07 s
```

## Notes

- Originally this lab used `__rdtsc()`, `conio.h`, `windows.h` and an MSVC-only
  `unsigned __int64` — it compiled only on Windows. It now measures with
  `std::chrono::steady_clock` and builds with any C++17 toolchain (verified on
  macOS arm64 / clang, and in CI on ubuntu-latest).
- The historical benchmark assumed a 1.8 GHz CPU (`MY_PROCESSOR_CLOCKS_PER_SEC`);
  measuring real elapsed time removed that assumption. The old `rand() / RAND_MAX` line used
  integer division for `double` arrays (values collapsed to 0 or 1) — fixed with a cast.
- A `volatile` sink prevents the optimizer from deleting the measured work.
