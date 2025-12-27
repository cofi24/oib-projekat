import { AppDataSource } from "./data-source";
import { Perfume } from "../modules/sales/entities/Perfume";

export async function seedSales() {
  const repo = AppDataSource.getRepository(Perfume);
  const count = await repo.count();
  if (count > 0) {
    console.log("[seed] perfumes already exist, skipping seed.");
    return;
  }

  await repo.save([
    repo.create({ name: "Rosa Mistica", type: "PARFEM", ml: 150, price: 12500 }),
    repo.create({ name: "Lavender Noir", type: "PARFEM", ml: 150, price: 8500 }),
    repo.create({ name: "Bergamot Blanc", type: "KOLONJSKA_VODA", ml: 250, price: 13200 }),
    repo.create({ name: "Jasmin De Nuit", type: "PARFEM", ml: 150, price: 9500 }),
  ]);

  console.log("[seed] sales perfumes seeded.");
}
