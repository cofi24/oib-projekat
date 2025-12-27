import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { Warehouse } from "./Warehouse";
import { PackageItem } from "./PackageItem";

export enum PackageStatus {
  PACKED = "PACKED",
  SENT = "SENT",
  IN_WAREHOUSE = "IN_WAREHOUSE",
}

@Entity("packages")
export class Package {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "enum", enum: PackageStatus })
  status!: PackageStatus;

  // Ambalaža može biti u skladištu (tada warehouse != null) ili još nije smeštena
  @ManyToOne(() => Warehouse, { nullable: true, onDelete: "SET NULL" })
  warehouse!: Warehouse | null;

  // Jedna ambalaža ima više stavki (više parfema)
  @OneToMany(() => PackageItem, (item) => item.pkg, { cascade: true })
  items!: PackageItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
