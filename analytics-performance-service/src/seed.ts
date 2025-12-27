import { AppDataSource } from "./config/data-source";
import { PerformanceRun } from "./domain/entities/PerformanceRun";

export async function seed() {
  const repo = AppDataSource.getRepository(PerformanceRun);
  const count = await repo.count();
  if (count > 0) return;

  // samo par “prethodnih izvestaja”
  const rows = [
    repo.create({
      algorithm: "BATCH_3_FAST",
      deliveries: 10,
      inputJson: JSON.stringify({ algorithm: "BATCH_3_FAST", deliveries: 10 }),
      resultJson: JSON.stringify({ deliveries: 10, batches: 4, totalTimeSeconds: 2, avgPerDeliverySeconds: 0.2, throughputPerMinute: 300 }),
      conclusion: "Visoka efikasnost: mali prosecan trosak po isporuci.",
    }),
  ];

  await repo.save(rows);
}
