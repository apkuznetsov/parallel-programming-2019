public class SequentialMain {

    public static void main(String[] args) {

        final int arrSize = args.length > 0 ? Integer.parseInt(args[0]) : Main.DEFAULT_ARR_SIZE;
        final int bufSize = args.length > 1 ? Integer.parseInt(args[1]) : Main.DEFAULT_BUF_SIZE;

        final int[] arrayA = new int[arrSize];
        final int[] arrayB = new int[arrSize];
        final int[] buffer = new int[bufSize];

        for (int i = 0; i < arrayA.length; i++) {
            arrayA[i] = i;
        }

        final long start = System.currentTimeMillis();

        int leftIndex = 0;
        while (leftIndex < arrayA.length) {
            final int chunk = Math.min(buffer.length, arrayA.length - leftIndex);

            // запись в буфер:
            System.arraycopy(arrayA, leftIndex, buffer, 0, chunk);

            // перезапись из буфера в массив B:
            System.arraycopy(buffer, 0, arrayB, leftIndex, chunk);

            leftIndex += chunk;
        }

        final long finish = System.currentTimeMillis();

        final long timeConsumedMillis = finish - start;
        System.out.println("Time: " + timeConsumedMillis);
    }
}
