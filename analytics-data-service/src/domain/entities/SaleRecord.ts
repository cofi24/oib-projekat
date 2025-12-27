import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";
import type { SaleType, PaymentMethod, PerfumeType } from "../types";

@Entity("sale_records")
export class SaleRecord {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: "datetime" })
  soldAt!: Date;

  @Column({ type: "varchar", length: 20 })
  saleType!: SaleType;

  @Column({ type: "varchar", length: 20 })
  paymentMethod!: PaymentMethod;

  @Index()
  @Column({ type: "int" })
  perfumeId!: number;

  @Column({ type: "varchar", length: 120 })
  perfumeName!: string;

  @Column({ type: "varchar", length: 20 })
  perfumeType!: PerfumeType;

  @Column({ type: "int" })
  ml!: number; // 150 / 250

  @Column({ type: "int" })
  qty!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  unitPrice!: string; // TypeORM vraća decimal kao string

  @Column({ type: "decimal", precision: 10, scale: 2 })
  lineTotal!: string;
}
