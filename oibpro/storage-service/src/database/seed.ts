import { AppDataSource } from "./data-source";
import { Warehouse } from "../modules/storage/entities/Warehouse";
import { Package, PackageStatus } from "../modules/storage/entities/Package";
import { PackageItem } from "../modules/storage/entities/PackageItem";


export async function seedStorage() {
  const warehouseRepo = AppDataSource.getRepository(Warehouse);

  const count = await warehouseRepo.count();
  if (count > 0) {
    console.log("[seed] Warehouses already exist, skipping seed.");
    return;
  }

  // 1️⃣ skladista
  const w1 = warehouseRepo.create({
    name: "Central Warehouse",
    location: "Paris",
    maxPackages: 100,
  });

  const w2 = warehouseRepo.create({
    name: "Outlet Warehouse",
    location: "Paris - Outlet",
    maxPackages: 50,
  });

  await warehouseRepo.save([w1, w2]);

  // 2️⃣ ambalaza
  const pkgRepo = AppDataSource.getRepository(Package);

  const central = await warehouseRepo.findOneByOrFail({
    name: "Central Warehouse",
  });

  const pkg = pkgRepo.create({
    status: PackageStatus.IN_WAREHOUSE,
    warehouse: central,
    items: [
      { perfumeId: 101 },
      { perfumeId: 102 },
    ],
  });

  await pkgRepo.save(pkg);

  console.log("[seed] Seeded warehouses and 1 package.");
}

