# Parallel Programming: Six Labs in C++, C# and Java

[![CI](https://github.com/apkuznetsov/parallel-programming-2019/actions/workflows/ci.yml/badge.svg)](https://github.com/apkuznetsov/parallel-programming-2019/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C?logo=cplusplus&logoColor=white)](01-static-or-dynamic-array-test/README.md) [![.NET 8](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet&logoColor=white)](02-block-matrix-multiplication/README.md) [![Java 16+](https://img.shields.io/badge/Java-16%2B-orange?logo=openjdk&logoColor=white)](#requirements)
[![Live demo](https://img.shields.io/badge/Live%20demo-N--body%20on%20GitHub%20Pages-blue?logo=githubpages&logoColor=white)](https://apkuznetsov.github.io/parallel-programming-2019/)

[Русская версия](README-ru.md)

Course lab assignments (2020–2024): hands-on study of parallel-process interaction models —
shared memory, locks and conditions, task portfolios — plus cache-aware
algorithms and thread-pool engineering in a real-time simulation.

| # | Lab | Stack | What it demonstrates | Details |
|---|-----|-------|----------------------|---------|
| 01 | Static vs dynamic arrays | C++17 | allocation locality and function-call overhead (microbenchmarks) | [README](01-static-or-dynamic-array-test/README.md) |
| 02 | Block matrix multiplication | C# / .NET 8 | recursive block division, transpose-multiply, generic `INumber<T>` kernels | [README](02-block-matrix-multiplication/README.md) |
| 03 | Producer–consumer | Java | `ReentrantLock` with two conditions, array copy through a ring buffer | [README](03-producer-and-consumer/README.md) |
| 04 | File diff | Java | three-thread read/compare pipeline | [README](04-file-diff/README.md) |
| 05 | Finding primes | Java | shared sorted buffer, cross-thread coverage synchronization | [README](05-finding-primes/README.md) |
| 06 | N-body problem | Java / Swing | per-thread force accumulators, deterministic reduction, fixed pool | [README](06-n-body-problem/README.md) |

## Demo (lab 06)

🌐 **[Interactive browser version](https://apkuznetsov.github.io/parallel-programming-2019/#demo)** —
the same lab as a JavaScript twin on Canvas + Web Workers: fixed thread pool, per-thread force
accumulators, deterministic reduction, with a live thread-scaling benchmark.

Sequential run:

![](about/n-body-problem-sequential.gif)

Parallel run (`threadsNum` from `settings.xml`):

![](about/n-body-problem-parallel.gif)

Simulation settings (window size, bodies, step, threads) are read from `settings.xml`;
`durationSeconds` counts simulated time, not wall clock:

![](about/n-body-problem-settings.png)

### N-body gallery

The first five scenes were rendered with the same lab-06 engine; the cloud is rendered by its
JavaScript twin from the live browser demo (identical physics, bit-for-bit deterministic
reduction). Every initial velocity is analytic or virialized
(circular Keplerian speed, virialized dispersion, Chencin–Montgomery choreography):

| Differentially rotating dust disk — spiral winding | Counter-rotating rings around a core |
|---|---|
| ![](about/gallery/nbody-disk.gif) | ![](about/gallery/nbody-rings.gif) |
| **Equal-mass binary + circumbinary disk** | **Collision of two star clusters (tidal tails)** |
| ![](about/gallery/nbody-binary.gif) | ![](about/gallery/nbody-collide.gif) |
| **Figure-eight: three-body choreography** | **Random cloud: collapse and bounce (JS twin)** |
| ![](about/gallery/nbody-eight.gif) | ![](about/gallery/nbody-cloud.gif) |

## Requirements

- JDK 16+ (for records); the CI matrix covers 17 and 21
- .NET 8 SDK (lab 02 was migrated from the EOL `netcoreapp3.1`)
- CMake 3.16+ and a C++17 compiler (lab 01 was ported from MSVC/Windows-only code)

## Build & Run

Every lab is self-contained in its directory (no third-party dependencies anywhere).

```bash
# 01 — C++ microbenchmarks (four executables)
cmake -S 01-static-or-dynamic-array-test -B build01 -DCMAKE_BUILD_TYPE=Release
cmake --build build01 -j
./build01/static_creation && ./build01/dynamic_creation && ./build01/test1 && ./build01/test2

# 02 — C# matrix multiplication benchmarks
dotnet build 02-block-matrix-multiplication/lab.csproj -c Release
dotnet run --project 02-block-matrix-multiplication   # slow: matrix sizes go up to 2048×2048

# 03 — producer/consumer (sizes in elements; defaults 5M / 2.5M)
javac -d out03 $(find 03-producer-and-consumer/src -name '*.java')
java -cp out03 Main 5000000 2500000
java -cp out03 SequentialMain 5000000 2500000
# historical lab sizes (500M elements, ~5 GB heap):
java -Xmx6g -cp out03 Main 500000000 250000000

# 04 — file diff (creates and removes two sample files in the current directory)
javac -d out04 $(find 04-file-diff/src -name '*.java')
java -cp out04 Main

# 05 — primes: seq|par [lastNumber [threadsNum]]
javac -d out05 $(find 05-finding-primes/src -name '*.java')
java -cp out05 Main seq 1000000
java -cp out05 Main par 1000000 4      # both print the same count=

# 06 — N-body GUI (reads settings.xml from the current directory)
javac -d out06 $(find 06-n-body-problem/src -name '*.java')
cd 06-n-body-problem && java -cp ../out06 kuznetsov.nbodyproblemgui.Main
```

## Repository layout

```
01-static-or-dynamic-array-test/  C++17, CMake
02-block-matrix-multiplication/   C#, .NET 8
03-producer-and-consumer/         Java
04-file-diff/                     Java
05-finding-primes/                Java
06-n-body-problem/                Java + Swing (main lab)
about/                            demo GIFs, gallery, settings screenshot
docs/                             GitHub Pages source: showcase site + the browser demo
```

## License

Released under the [Apache-2.0](LICENSE) license.
