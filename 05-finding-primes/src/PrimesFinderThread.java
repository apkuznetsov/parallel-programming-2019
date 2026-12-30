import java.util.Iterator;
import java.util.SortedSet;
import java.util.concurrent.atomic.AtomicLongArray;

public class PrimesFinderThread extends Thread {

    // Опрос ожидания покрытия раз в 10 мс: заодно страхует от потерянных пробуждений.
    private static final int COVERAGE_POLL_MS = 10;

    private final SortedSet<Integer> primes;
    private final int leftBound;
    private final int rightBound;
    private final int index;
    private final int[] leftBounds;
    private final AtomicLongArray progress;

    public PrimesFinderThread(SortedSet<Integer> primes, int leftBound, int rightBound, int index,
                              int[] leftBounds, AtomicLongArray progress) {

        if (leftBound > rightBound) {
            throw new IllegalArgumentException();
        }

        this.primes = primes;
        this.leftBound = leftBound;
        this.rightBound = rightBound;
        this.index = index;
        this.leftBounds = leftBounds;
        this.progress = progress;
    }

    @Override
    public void run() {

        try {
            int startNumber = (leftBound % 2 == 0) ? leftBound + 1 : leftBound;

            for (int i = startNumber; i <= rightBound; i += 2) {
                // кандидат i проверяется, значит всё ниже i уже покрыто этим потоком;
                // покрываемые числа публикуем до входа в монитор — ожидающие видят прогресс:
                progress.set(index, i);

                if (isPrime(i)) {
                    synchronized (primes) {
                        primes.add(i);
                        primes.notifyAll();
                    }
                }
            }
        } finally {
            progress.set(index, Long.MAX_VALUE);
            synchronized (primes) {
                primes.notifyAll();
            }
        }

        System.out.println(Thread.currentThread().getName() + " finished " + "[" + leftBound + "; " + rightBound + "]");
    }

    private boolean isPrime(int number) {

        /* если проверяемое число состоит хотя бы из двух множителей,
         * то ни одно из них не может превышать квадратный корень: */
        double sqrtedNumber = Math.sqrt(number);

        // делители могут быть только простыми числами < coverageBound;
        // ждём, пока каждый поток, чей диапазон пересекается с [2, coverageBound),
        // не проверит все кандидаты ниже coverageBound:
        awaitCoverage((int) sqrtedNumber + 1);

        synchronized (primes) {
            Iterator<Integer> itor = primes.iterator();
            while (itor.hasNext()) {
                int currNum = itor.next();
                if (currNum > sqrtedNumber) {
                    return true;
                }

                if (number % currNum == 0) {
                    return false;
                }
            }
        }

        return true;
    }

    private void awaitCoverage(int coverageBound) {
        while (!coveredBelow(coverageBound)) {
            synchronized (primes) {
                try {
                    primes.wait(COVERAGE_POLL_MS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }
    }

    private boolean coveredBelow(int coverageBound) {
        for (int t = 0; t < progress.length(); t++) {
            if (t == index) {
                continue;
            }

            // поток важен, только если его диапазон начинается ниже границы покрытия;
            // завершившие потоки имеют progress = Long.MAX_VALUE:
            if (leftBounds[t] < coverageBound && progress.get(t) < coverageBound) {
                return false;
            }
        }

        return true;
    }

}
