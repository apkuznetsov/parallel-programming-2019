# Параллельное программирование: шесть лабораторных на C++, C# и Java

[English version](README.md)

Лабораторные работы курса (2020–2024): модели взаимодействия параллельных процессов —
общая память, лока и условия, портфель задач — плюс кэш-ориентированные алгоритмы и
работа с пулом потоков в симуляции реального времени.

| # | Лабораторная | Стек | Что демонстрирует | Подробнее |
|---|--------------|------|-------------------|-----------|
| 01 | Статические и динамические массивы | C++17 | локальность размещения, оверхед вызовов функций | [README](01-static-or-dynamic-array-test/README.md) |
| 02 | Блочное умножение матриц | C# / .NET 8 | рекурсивная блочная декомпозиция, умножение с транспонированием, обобщённый `INumber<T>` | [README](02-block-matrix-multiplication/README.md) |
| 03 | Производитель–потребитель | Java | `ReentrantLock` с двумя условиями, кольцевой буфер | [README](03-producer-and-consumer/README.md) |
| 04 | Построчное сравнение файлов | Java | трёхпоточный конвейер чтения и сравнения | [README](04-file-diff/README.md) |
| 05 | Нахождение простых чисел | Java | общий упорядоченный буфер, межпоточная синхронизация покрытия | [README](05-finding-primes/README.md) |
| 06 | Задача N тел | Java / Swing | поадресные аккумуляторы сил, детерминированная редукция, фиксированный пул | [README](06-n-body-problem/README.md) |

## Демо (лабораторная 06)

Последовательный прогон:

![](about/n-body-problem-sequential.gif)

Параллельный прогон (`threadsNum` из `settings.xml`):

![](about/n-body-problem-parallel.gif)

Настройки симуляции (размер окна, число тел, шаг, потоки) читаются из `settings.xml`;
`durationSeconds` считает модельное время, а не реальное:

![](about/n-body-problem-settings.png)

### Галерея N-body

Сцены отрендерены тем же движком лабораторной 06; все начальные скорости аналитические
(круговая кеплеровская, вириализованный разброс, хореография Шарена–Монгомери):

| Пылевой диск с дифференциальным вращением — закручивание спиралей | Встречные кольца вокруг ядра |
|---|---|
| ![](about/gallery/nbody-disk.gif) | ![](about/gallery/nbody-rings.gif) |
| **Двойная равномассная + околодвойной диск** | **Столкновение двух скоплений (приливные хвосты)** |
| ![](about/gallery/nbody-binary.gif) | ![](about/gallery/nbody-collide.gif) |
| **Восьмёрка: трёхтельная хореография** | |
| ![](about/gallery/nbody-eight.gif) | |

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

# 02 — бенчмарки умножения матриц (долго: размеры до 2048x2048)
dotnet build 02-block-matrix-multiplication/lab.csproj -c Release
dotnet run --project 02-block-matrix-multiplication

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
java -cp out05 Main par 1000000 4      # count= обязан совпасть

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
about/                            демо-GIF и скриншот настроек
```

## Лицензия

[Apache-2.0](LICENSE).
