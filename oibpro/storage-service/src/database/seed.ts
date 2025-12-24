import { AppDataSource } from "./data-source";
import { Warehouse } from "../modules/storage/entities/Warehouse";

export async function seedStorage() {
  const repo = AppDataSource.getRepository(Warehouse);

  const count = await repo.count();
  if (count > 0) {
    console.log("[seed] Warehouses already exist, skipping seed.");
    return;
  }

  const w1 = repo.create({
    name: "Central Warehouse",
    location: "Paris",
    maxPackages: 100,
  });

  const w2 = repo.create({
    name: "Outlet Warehouse",
    location: "Paris - Outlet",
    maxPackages: 50,
  });

  await repo.save([w1, w2]);

  console.log("[seed] Seeded 2 warehouses.");
}
