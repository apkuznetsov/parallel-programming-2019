# Lab 02 — Block Matrix Multiplication (C# / .NET 8)

[← Back to overview](../README.md)

## Task

1. Multiply `C = A · B` using a transposed `B` (row-by-row dot products instead of
   strided column access).
2. Multiply matrices recursively by block quadrants for several block sizes and element
   types (`int`, `float`, `double`).

## Build & Run

```bash
dotnet build lab.csproj -c Release
dotnet run --project .        # full benchmark: sizes up to 2048×2048 — takes a long time
```

Timings are printed per measurement size (`измерение N … длительность расчёта = … сек.`).

## Structure

- `Program.cs` — benchmark driver (classic, transpose, int/double/float block runs)
- `Arrays.cs` — random arrays, classic multiply, `MultByTransposeMethod`
- `Block/BlockArrays.cs` — `BlockArrays<T> where T : INumber<T>`: recursive quadrant
  divide-and-conquer (`MultByBlockMethod`) over block-classic multiplications
- `Tests/` — measurement harnesses (not unit tests; they time the algorithms)

## Notes

- Target framework migrated from the EOL `netcoreapp3.1` to `net8.0` (LTS).
- The old "transpose" benchmark transposed `B` and then multiplied the matrices as-is,
  silently computing `A · Bᵀ`; it now performs the real transpose-based algorithm (verified
  equal to the classic product element-for-element).
- Three copy-pasted `Int/Double/FloatBlockArrays.cs` files became one generic class.
- `double`/`float` matrices are filled with `NextDouble()` (the old `rand.Next()` made
  them integer-valued).
- Console pauses only on interactive stdin, so the benchmark can run headless.
