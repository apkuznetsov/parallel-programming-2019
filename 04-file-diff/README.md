# Lab 04 — Line-by-Line File Diff (Java)

[⬳ Back to overview](../README.md)

## Task

Compare two text files line by line (like `diff`), printing the number and content of every
differing line, and every extra line if one file is longer. Three threads: one reader per
file, one comparer. Readers may fetch their next line concurrently; the comparer waits until
both lines with the same number are available, and readers wait while a comparison is pending.

## Build & Run

```bash
javac -d out $(find src -name '*.java')
java -cp out Main
```

Run in a scratch directory: `Main` generates two sample files (`file1-10x10.txt`,
`file2-10x10.txt`), compares them, and deletes them afterwards.

## Output

The header (settings), each differing line pair as `#<n>: file 1 line = … / file 2 line = …`,
and `Consumed millis: <ms>`. On the generated sample the last line differs (`b` vs `c`).

## How it synchronizes

`FileReaderThread` holds a `ReentrantLock` with two conditions — `readingNextLine` (the
comparer grants each reader a turn) and `readingNextLineIsFinished` (the reader announces
the fetched line). `currLine()` blocks until its read is done. `Main.SHOULD_IT_WORK_IN_PARALLEL`
switches between the three-thread pipeline and the sequential single-thread comparator for
comparison.

## Notes

- `&` was used where `&&` belongs in the end-of-both-files test; end-of-file is detected
  when both current lines are `null`, and only then should the loop stop.
- The two comparator classes share most of their body; they are kept separate because the
  assignment asks for both an explicit parallel and an explicit sequential program.
