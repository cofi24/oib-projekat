import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";
import type { ReportPeriod } from "../types";

@Entity("sales_reports")
export class SalesReport {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn({ type: "datetime" })
  createdAt!: Date;

  @Column({ type: "varchar", length: 10 })
  period!: ReportPeriod;

  @Index()
  @Column({ type: "date", nullable: true })
  from!: string | null;

  @Index()
  @Column({ type: "date", nullable: true })
  to!: string | null;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  totalsRevenue!: string;

  @Column({ type: "int" })
  totalsUnits!: number;

  @Column({ type: "int" })
  totalsOrders!: number;

  @Column({ type: "longtext" })
  trendJson!: string;

  @Column({ type: "longtext" })
  top10Json!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  pdfPath!: string | null;
}
 