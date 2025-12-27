import { AppDataSource } from "./config/data-source";
import { SaleRecord } from "./domain/entities/SaleRecord";

export async function seed() {
  const repo = AppDataSource.getRepository(SaleRecord);
  const count = await repo.count();
  if (count > 0) return;

  const perfumes = [
    { id: 1, name: "Jasmin Noir", type: "PARFEM" as const },
    { id: 2, name: "Citrus Vale", type: "KOLONJSKA" as const },
    { id: 3, name: "Rose Velvet", type: "PARFEM" as const },
  ];

  const now = Date.now();
  const rows: SaleRecord[] = [];

  for (let i = 0; i < 40; i++) {
    const p = perfumes[i % perfumes.length];
    const qty = 1 + (i % 3);
    const unitPrice = 25 + (i % 5) * 5;
    const soldAt = new Date(now - (i * 86400000) / 2); // pola dana razmak

    rows.push(
      repo.create({
        soldAt,
        saleType: i % 4 === 0 ? "VELEPRODAJA" : "MALOPRODAJA",
        paymentMethod: i % 3 === 0 ? "GOTOVINA" : i % 3 === 1 ? "KARTICA" : "UPLATA",
        perfumeId: p.id,
        perfumeName: p.name,
        perfumeType: p.type,
        ml: i % 2 === 0 ? 150 : 250,
        qty,
        unitPrice: unitPrice.toFixed(2),
        lineTotal: (unitPrice * qty).toFixed(2),
      })
    );
  }

  await repo.save(rows);
}
