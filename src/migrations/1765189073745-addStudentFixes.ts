import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStudentFixes1765189073745 implements MigrationInterface {
    name = 'AddStudentFixes1765189073745'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "student_predictions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "GPA" double precision NOT NULL, "Attendance_Rate" double precision NOT NULL, "Study_Hours_per_Week" double precision NOT NULL, "Courses_Failed" integer NOT NULL, "Current_Semester_Performance" double precision NOT NULL, "Gender" character varying(20) NOT NULL, "Socioeconomic_Status" character varying(20) NOT NULL, "prediction" integer NOT NULL, "probabilities" double precision array, "userId" uuid NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1c38d027c36d8bfd2340934532b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "student_predictions" ADD CONSTRAINT "FK_dafa9725d915c87cd44e988ea69" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "student_predictions" DROP CONSTRAINT "FK_dafa9725d915c87cd44e988ea69"`);
        await queryRunner.query(`DROP TABLE "student_predictions"`);
    }

}
