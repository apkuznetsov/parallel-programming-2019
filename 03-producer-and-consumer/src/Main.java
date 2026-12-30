public class Main {

    public static final int DEFAULT_ARR_SIZE = 5_000_000;
    public static final int DEFAULT_BUF_SIZE = 2_500_000;

    // Исторический размер лабораторной работы — 500_000_000 элементов (~5 ГБ хипа);
    // для него запускать так: java -Xmx6g Main 500000000 250000000

    public static void main(String[] args) throws InterruptedException {

        final int arrSize = args.length > 0 ? Integer.parseInt(args[0]) : DEFAULT_ARR_SIZE;
        final int bufSize = args.length > 1 ? Integer.parseInt(args[1]) : DEFAULT_BUF_SIZE;

        if (arrSize <= 0 || bufSize <= 0 || bufSize > arrSize) {
            throw new IllegalArgumentException("usage: Main [arrSize [bufSize]], 0 < bufSize <= arrSize");
        }

        final int[] arrayA = new int[arrSize];
        final int[] arrayB = new int[arrSize];
        final Buffer buffer = new Buffer(bufSize);

        for (int i = 0; i < arrayA.length; i++) {
            arrayA[i] = i;
        }

        final Producer producer = new Producer(arrayA, buffer);
        final Consumer consumer = new Consumer(arrayB, buffer);

        final long start = System.currentTimeMillis();

        producer.start();
        consumer.start();

        producer.join();
        consumer.join();

        final long finish = System.currentTimeMillis();
        System.out.println("Time: " + (finish - start));
    }
}
