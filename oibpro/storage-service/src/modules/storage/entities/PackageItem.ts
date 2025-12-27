import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Package } from "./Package";

@Entity("package_items")
export class PackageItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  perfumeId!: number;

  @ManyToOne(() => Package, (p) => p.items, { onDelete: "CASCADE" })
  pkg!: Package;
}
