import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

export type Role = "ADMIN" | "SALES_MANAGER" | "SELLER";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index({ unique: true })
  @Column({ length: 50 })
  username!: string;

  @Column({ name: "password_hash", length: 255 })
  passwordHash!: string;

  @Index({ unique: true })
  @Column({ length: 100 })
  email!: string;

  @Column({ name: "first_name", length: 50 })
  firstName!: string;

  @Column({ name: "last_name", length: 50 })
  lastName!: string;

  @Column({ name: "profile_image", type: "longtext", nullable: true })
  profileImage!: string | null;

  @Column({ type: "enum", enum: ["ADMIN", "SALES_MANAGER", "SELLER"] })
  role!: Role;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
