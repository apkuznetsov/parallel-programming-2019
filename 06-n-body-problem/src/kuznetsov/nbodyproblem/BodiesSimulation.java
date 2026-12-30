package kuznetsov.nbodyproblem;

import kuznetsov.physics.Body;
import kuznetsov.physics.BodyGenerator;
import kuznetsov.physics.Physics;
import kuznetsov.point.Point;
import kuznetsov.point.Points;
import kuznetsov.simulation.Simulation;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class BodiesSimulation implements Simulation {

    private final Body[] bodies;
    private final int dt;
    private final double eps;
    private final int threadsNum;
    private final ExecutorService executor;

    // Поадресные аккумуляторы сил: каждый поток пишет только в свой массив,
    // редукция — после join всех потоков, в фиксированном порядке потоков.
    // Это даёт детерминированный результат и снимает критические секции.
    private final double[][] accFx;
    private final double[][] accFy;

    public BodiesSimulation(BodyGenerator generator, int dt, double eps, int threadsNum) {
        this.bodies = generator.generateBodies();
        this.dt = dt;
        this.eps = eps;
        this.threadsNum = threadsNum;
        this.executor = Executors.newFixedThreadPool(threadsNum);
        this.accFx = new double[threadsNum][bodies.length];
        this.accFy = new double[threadsNum][bodies.length];
    }

    @Override
    public int dt() {
        return dt;
    }

    @Override
    public int n() {
        return bodies.length;
    }

    @Override
    public Point p(int index) {
        return bodies[index].p();
    }

    @Override
    public void compute() {
        computeForces();
        computeMoves();
    }

    @Override
    public void shutdown() {
        executor.shutdownNow();
    }

    private void computeForces() {
        int n = bodies.length;

        List<Callable<Void>> tasks = new ArrayList<>(threadsNum);

        for (int t = 0; t < threadsNum; t++) {
            final int left = n * t / threadsNum;
            final int right = n * (t + 1) / threadsNum;
            final double[] fx = accFx[t];
            final double[] fy = accFy[t];

            tasks.add(() -> {
                Arrays.fill(fx, 0.0);
                Arrays.fill(fy, 0.0);

                for (int i = left; i < right; i++) {
                    Body curr = bodies[i];

                    for (int j = i + 1; j < n; j++) {
                        Body other = bodies[j];

                        double distance = Points.distance(curr.p(), other.p());
                        if (distance == 0.0) {
                            continue;
                        }

                        double magnitude = (distance < eps) ? 0.0 : Physics.gravityMagnitude(curr.m(), other.m(), distance);
                        Point direction = Points.direction(curr.p(), other.p());
                        double dfx = magnitude * direction.x() / distance;
                        double dfy = magnitude * direction.y() / distance;

                        fx[i] += dfx;
                        fy[i] += dfy;
                        fx[j] -= dfx;
                        fy[j] -= dfy;
                    }
                }

                return null;
            });
        }

        awaitAll(tasks);

        for (int i = 0; i < n; i++) {
            double sumX = 0.0;
            double sumY = 0.0;

            for (int t = 0; t < threadsNum; t++) {
                sumX += accFx[t][i];
                sumY += accFy[t][i];
            }

            bodies[i].setF(sumX, sumY);
        }
    }

    private void computeMoves() {
        int n = bodies.length;

        List<Callable<Void>> tasks = new ArrayList<>(threadsNum);

        for (int t = 0; t < threadsNum; t++) {
            final int left = n * t / threadsNum;
            final int right = n * (t + 1) / threadsNum;

            tasks.add(() -> {
                for (int i = left; i < right; i++) {
                    Body body = bodies[i];

                    Point dv = Physics.dv(body, dt);
                    Point dp = Physics.dp(body, dt, dv);

                    body.setV(
                            body.v().x() + dv.x(),
                            body.v().y() + dv.y()
                    );

                    body.setP(
                            body.p().x() + dp.x(),
                            body.p().y() + dp.y()
                    );

                    body.setF(0.0, 0.0);
                }

                return null;
            });
        }

        awaitAll(tasks);
    }

    private void awaitAll(List<Callable<Void>> tasks) {
        try {
            executor.invokeAll(tasks);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

}
