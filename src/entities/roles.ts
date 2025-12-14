import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { User } from "./user";

@Entity("roles")
export class Role {
  @PrimaryGeneratedColumn()
  roleId!: number;

  @Column({ unique: true })
  roleName!: string;

  @Column({ nullable: true })
  description?: string;

  @OneToMany(() => User, (user) => user.role)
  users!: User[];
}
