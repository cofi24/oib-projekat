export type Algorithm = "BATCH_3_FAST" | "SINGLE_SLOW" | "MIXED";

export function simulate(algorithm: Algorithm, deliveries: number) {
  if (!Number.isInteger(deliveries) || deliveries <= 0) {
    throw new Error("deliveries must be a positive integer");
  }

  // Inspired by spec:
  // - distributivni: 3 po slanju, 0.5s
  // - magacin: 1 po slanju, 2.5s

  if (algorithm === "MIXED") {
    const fastDeliveries = Math.min(deliveries, 6);
    const slowDeliveries = deliveries - fastDeliveries;

    const fastBatches = Math.ceil(fastDeliveries / 3);
    const slowBatches = slowDeliveries;

    const totalTimeSeconds = fastBatches * 0.5 + slowBatches * 2.5;
    const avg = totalTimeSeconds / deliveries;
    const throughput = (deliveries / totalTimeSeconds) * 60;

    return {
      deliveries,
      batches: fastBatches + slowBatches,
      totalTimeSeconds: Number(totalTimeSeconds.toFixed(2)),
      avgPerDeliverySeconds: Number(avg.toFixed(2)),
      throughputPerMinute: Number(throughput.toFixed(2)),
    };
  }

  const batchSize = algorithm === "BATCH_3_FAST" ? 3 : 1;
  const batchTime = algorithm === "BATCH_3_FAST" ? 0.5 : 2.5;

  const batches = Math.ceil(deliveries / batchSize);
  const totalTimeSeconds = batches * batchTime;
  const avg = totalTimeSeconds / deliveries;
  const throughput = (deliveries / totalTimeSeconds) * 60;

  return {
    deliveries,
    batches,
    totalTimeSeconds: Number(totalTimeSeconds.toFixed(2)),
    avgPerDeliverySeconds: Number(avg.toFixed(2)),
    throughputPerMinute: Number(throughput.toFixed(2)),
  };
}

export function conclusionFrom(result: { avgPerDeliverySeconds: number; throughputPerMinute: number }) {
  if (result.avgPerDeliverySeconds < 0.6) return "Visoka efikasnost: mali prosecan trosak po isporuci.";
  if (result.avgPerDeliverySeconds < 1.6) return "Srednja efikasnost: balansirano, ali ima prostora za optimizaciju.";
  return "Niska efikasnost: sporo izvrsavanje, preporuceno je batch slanje.";
}
