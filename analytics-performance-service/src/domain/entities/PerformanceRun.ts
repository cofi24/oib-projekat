import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("performance_runs")
export class PerformanceRun {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn({ type: "datetime" })
  createdAt!: Date;

  @Index()
  @Column({ type: "varchar", length: 40 })
  algorithm!: string;

  @Column({ type: "int" })
  deliveries!: number;

  @Column({ type: "longtext" })
  inputJson!: string;

  @Column({ type: "longtext" })
  resultJson!: string;

  @Column({ type: "text" })
  conclusion!: string;
}
