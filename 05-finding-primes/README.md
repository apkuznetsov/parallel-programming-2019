# Lab 05 — Finding Primes in Parallel (Java)

[⬳ Back to overview](../README.md)

## Task

Enumerate all primes in `[1, N]` using any number of user-specified threads:

1. split `[1, N]` into `P` ranges (one per thread);
2. each thread tests candidates in its own range;
3. all threads share one buffer holding the primes found so far;
4. a candidate is tested for primality by dividing it by the primes already in the buffer;
5. synchronization: before testing `Y`, a thread must be sure the buffer already contains
   every prime below `√Y` (those divisors may still be pending in other threads).

## Build & Run

```bash
javac -d out $(find src -name '*.java')
java -cp out Main seq 1000000        # sequential baseline
java -cp out Main par 1000000 4      # parallel, 4 threads
```

Both modes print `Consumed millis: <ms>` and `count=<number of primes>`. The counts must be
equal — that is the correctness check (see the shared test in the root README and CI).
`par` requires `lastNumber >= threadsNum^2`, otherwise the range of the first thread is too
short to cover the smallest divisors and the wait could not complete.

## How it synchronizes

The buffer is a single `TreeSet<Integer>` guarded by its own monitor. Every thread publishes
its current candidate into a shared `AtomicLongArray progress[]` **before** testing it. For a
candidate `Y`, `isPrime` waits until every thread whose range starts below `√Y` has advanced
its progress beyond `√Y` (or finished) — meaning all primes `< √Y` are already in the buffer.
This is a coverage barrier, not just "wait until `last()` is big enough": a single high prime
added by one thread does not guarantee the smaller divisors exist yet.

## Notes

- `primes` below the range start (notably 2, which `primes()` seeds into the buffer) are
  handled by the seeded value plus the same coverage rule.
- This is shared-memory interaction with a monitor + condition on the collection, one of the
  models surveyed in the course.
