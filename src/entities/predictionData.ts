import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { User } from "./user";

@Entity("student_predictions")
export class StudentPrediction {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // ---------------------------
  //  INPUT DATA FROM FORM
  // ---------------------------

  @Column("float")
  GPA!: number;

  @Column("float")
  Attendance_Rate!: number;

  @Column("float")
  Study_Hours_per_Week!: number;

  @Column("int")
  Courses_Failed!: number;

  @Column("float")
  Current_Semester_Performance!: number;

  @Column({ type: "varchar", length: 20 })
  Gender!: string;

  @Column({ type: "varchar", length: 20 })
  Socioeconomic_Status!: string;

  // ---------------------------
  //  MODEL OUTPUT
  // ---------------------------

  @Column("int") // 0 = stays, 1 = dropout
  prediction!: number;

  @Column("float", { array: true, nullable: true })
  probabilities!: number[];

  // ---------------------------
  //  RELATION - attach to student
  // ---------------------------

  @ManyToOne(() => User, (user) => user.id, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  student!: User;

  @Column()
  userId!: string;

  // ---------------------------
  // 📌 Time of prediction
  // ---------------------------

  @CreateDateColumn()
  createdAt!: Date;
}
