import java.util.SortedSet;

public class Main {

    private static final int DEFAULT_LAST_NUMBER = 200_000_000;
    private static final int DEFAULT_THREADS_NUM = 56;

    public static void main(String[] args) {

        final String mode = args.length > 0 ? args[0] : "seq";
        final int lastNumber = args.length > 1 ? Integer.parseInt(args[1]) : DEFAULT_LAST_NUMBER;
        final int threadsNum = args.length > 2 ? Integer.parseInt(args[2]) : DEFAULT_THREADS_NUM;

        final int count;

        switch (mode) {
            case "seq" -> count = SequentialFindingPrimes.primes(lastNumber).size();
            case "par" -> count = ParallelFindingPrimes.primes(lastNumber, threadsNum).size();
            default -> {
                System.out.println("usage: Main seq|par [lastNumber] [threadsNum]");
                return;
            }
        }

        System.out.println("count=" + count);
    }
}
