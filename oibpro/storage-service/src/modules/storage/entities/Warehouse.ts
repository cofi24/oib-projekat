import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("warehouses")
export class Warehouse {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  name!: string;

  @Column()
  location!: string;

  @Column({ type: "int" })
  maxPackages!: number;
}