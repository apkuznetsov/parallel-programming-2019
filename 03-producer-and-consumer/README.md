# Lab 03 — Producer / Consumer with a Ring Buffer (Java)

[⬳ Back to overview](../README.md)

## Task

Copy data from array `A` to array `B` through a fixed-size circular buffer, one element
at a time, with two threads: a producer writes `A` into the buffer, a consumer drains the
buffer into `B`. Study how synchronization affects throughput.

## Build & Run

```bash
javac -d out $(find src -name '*.java')
java -cp out Main [arrSize [bufSize]]           # parallel producer/consumer
java -cp out SequentialMain [arrSize [bufSize]] # sequential block-copy baseline
# defaults: arrSize=5_000_000, bufSize=2_500_000
```

The original lab sizes (500M / 250M ints ≈ 5 GB of arrays) need `java -Xmx6g`.

## Output

Both mains print `Time: <ms>`.

## How it synchronizes

`Buffer` is a ring buffer guarded by a `ReentrantLock` with two conditions:

- `write()` waits on `bufferNotFull` while the buffer is full (classic `while`-guard,
  not `if`, to survive spurious/intercepted wakeups), then signals `bufferNotEmpty`;
- `read()` waits on `bufferNotEmpty` while the buffer is empty, then signals `bufferNotFull`;
- occupancy is tracked with a single item counter plus read/write indices.

## Notes

- The sequential baseline copies in whole chunks via `System.arraycopy` — that is the
  "alternative approach" mentioned in the assignment; per-element synchronization in the
  threaded version is exactly what makes it slower on large arrays, which is the point.
- A previous version of `SequentialMain` looped forever on the tail chunk (negative
  remaining length was skipped by an `if`, so the loop condition stayed true). Fixed.
