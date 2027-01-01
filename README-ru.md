# Параллельное программирование: шесть лабораторных на C++, C# и Java

[![CI](https://github.com/apkuznetsov/parallel-programming-2019/actions/workflows/ci.yml/badge.svg)](https://github.com/apkuznetsov/parallel-programming-2019/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C?logo=cplusplus&logoColor=white)](01-static-or-dynamic-array-test/README.md) [![.NET 8](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet&logoColor=white)](02-block-matrix-multiplication/README.md) [![Java 16+](https://img.shields.io/badge/Java-16%2B-orange?logo=openjdk&logoColor=white)](#требования)
[![Live demo](https://img.shields.io/badge/Live%20demo-N--body%20on%20GitHub%20Pages-blue?logo=githubpages&logoColor=white)](https://apkuznetsov.github.io/parallel-programming-2019/)

[English version](README.md)

Лабораторные работы курса (2020–2024): модели взаимодействия параллельных процессов —
общая память, локи и условия, портфель задач — плюс кэш-ориентированные алгоритмы и
работа с пулом потоков в симуляции реального времени.

| # | Лабораторная | Стек | Что демонстрирует | Подробнее |
|---|--------------|------|-------------------|-----------|
| 01 | Статические и динамические массивы | C++17 | локальность размещения и накладные расходы вызовов функций (микрозамеры) | [README](01-static-or-dynamic-array-test/README.md) |
| 02 | Блочное умножение матриц | C# / .NET 8 | рекурсивная блочная декомпозиция, умножение с транспонированием, обобщённые ядра `INumber<T>` | [README](02-block-matrix-multiplication/README.md) |
| 03 | Производитель–потребитель | Java | `ReentrantLock` с двумя условиями, копирование через кольцевой буфер | [README](03-producer-and-consumer/README.md) |
| 04 | Построчное сравнение файлов | Java | трёхпоточный конвейер чтения и сравнения | [README](04-file-diff/README.md) |
| 05 | Нахождение простых чисел | Java | общий упорядоченный буфер, межпоточная синхронизация покрытия | [README](05-finding-primes/README.md) |
| 06 | Задача N тел | Java / Swing | аккумуляторы сил по потокам, детерминированная редукция, фиксированный пул | [README](06-n-body-problem/README.md) |

## Демо (лабораторная 06)

🌐 **[Интерактивная браузерная версия](https://apkuznetsov.github.io/parallel-programming-2019/#demo)** —
та же лаба в виде JavaScript-близнеца: Canvas + Web Workers, фиксированный пул потоков,
перепоточные аккумуляторы сил, детерминированная редукция и живой бенчмарк масштабирования.

Последовательный прогон:

![](about/n-body-problem-sequential.gif)

Параллельный прогон (`threadsNum` из `settings.xml`):

![](about/n-body-problem-parallel.gif)

Настройки симуляции (размер окна, число тел, шаг, потоки) читаются из `settings.xml`;
`durationSeconds` считает модельное время, а не реальное:

![](about/n-body-problem-settings.png)

### Галерея N-body

Первые пять сцен отрисованы тем же движком лабораторной 06; облако отрисовано его
JavaScript-близнецом из браузерного демо — та же физика и детерминированная до бита
редукция. Каждая начальная скорость аналитическая или вириализованная
(круговая кеплеровская, вириализованный разброс, хореография Шарена–Монгомери):

| Пылевой диск с дифференциальным вращением — закручивание спиралей | Встречные кольца вокруг ядра |
|---|---|
| ![](about/gallery/nbody-disk.gif) | ![](about/gallery/nbody-rings.gif) |
| **Равномассная двойная + околодвойной диск** | **Столкновение двух скоплений (приливные хвосты)** |
| ![](about/gallery/nbody-binary.gif) | ![](about/gallery/nbody-collide.gif) |
| **Восьмёрка: хореография трёх тел** | **Случайное облако: коллапс и отскок (JS-близнец)** |
| ![](about/gallery/nbody-eight.gif) | ![](about/gallery/nbody-cloud.gif) |

## Требования

- JDK 16+ (записи/records); матрица CI — 17 и 21
- .NET 8 SDK (лабораторная 02 перенесена с EOL `netcoreapp3.1`)
- CMake 3.16+ и компилятор C++17 (лабораторная 01 перенесена с MSVC/Windows)

## Сборка и запуск

Каждая лабораторная самодостаточна в своём каталоге; сторонних зависимостей нет нигде.

```bash
# 01 — микрозамеры C++ (четыре исполняемых файла)
cmake -S 01-static-or-dynamic-array-test -B build01 -DCMAKE_BUILD_TYPE=Release
cmake --build build01 -j
./build01/static_creation && ./build01/dynamic_creation && ./build01/test1 && ./build01/test2

# 02 — бенчмарки умножения матриц
dotnet build 02-block-matrix-multiplication/lab.csproj -c Release
dotnet run --project 02-block-matrix-multiplication   # медленно: размеры матриц доходят до 2048×2048

# 03 — производитель/потребитель (размеры в элементах; по умолчанию 5M / 2,5M)
javac -d out03 $(find 03-producer-and-consumer/src -name '*.java')
java -cp out03 Main 5000000 2500000
java -cp out03 SequentialMain 5000000 2500000
# исторические размеры лабораторной (500M элементов, ~5 ГБ хипа):
java -Xmx6g -cp out03 Main 500000000 250000000

# 04 — сравнение файлов (создаёт и удаляет два файла в текущем каталоге)
javac -d out04 $(find 04-file-diff/src -name '*.java')
java -cp out04 Main

# 05 — простые числа: seq|par [lastNumber [threadsNum]]
javac -d out05 $(find 05-finding-primes/src -name '*.java')
java -cp out05 Main seq 1000000
java -cp out05 Main par 1000000 4      # оба режима печатают одинаковый count=

# 06 — GUI N-body (settings.xml читается из текущего каталога)
javac -d out06 $(find 06-n-body-problem/src -name '*.java')
cd 06-n-body-problem && java -cp ../out06 kuznetsov.nbodyproblemgui.Main
```

## Структура репозитория

```
01-static-or-dynamic-array-test/  C++17, CMake
02-block-matrix-multiplication/   C#, .NET 8
03-producer-and-consumer/         Java
04-file-diff/                     Java
05-finding-primes/                Java
06-n-body-problem/                Java + Swing (основная работа)
about/                            демо-GIF, галерея, скриншот настроек
docs/                             исходники сайта GitHub Pages: витрина + браузерное демо
```

## Лицензия

[Apache-2.0](LICENSE).
