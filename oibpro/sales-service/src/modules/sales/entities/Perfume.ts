import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

export type PerfumeType = "PARFEM" | "KOLONJSKA_VODA";

@Entity({ name: "perfumes" })
export class Perfume {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  name!: string;

  @Column({ type: "enum", enum: ["PARFEM", "KOLONJSKA_VODA"] })
  type!: PerfumeType;

  @Column({ type: "int" })
  ml!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price!: number;
}
