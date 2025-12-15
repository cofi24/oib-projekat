import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

export enum AuditType {
  INFO = "INFO",
  WARNING = "WARNING",
  ERROR = "ERROR",
}

@Entity("audit_logs")
export class AuditLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: "enum",
    enum: AuditType,
  })
  type!: AuditType;

  @Column()
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
