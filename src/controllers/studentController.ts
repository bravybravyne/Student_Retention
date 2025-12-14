import { Response } from "express";
import { UserReq } from "../utils/types/user";
import { AppDataSource } from "../DBconfig/data-source";
import { User } from "../entities/user";
import { Role } from "../entities/roles";
import { flaskClient } from "../utils/helpers/flaskClient";
import { StudentPrediction } from "../entities/predictionData";
import axios from "axios";

export const getAllStudents = async (req: UserReq, res: Response) => {
  try {
    // ✔ Ensure logged in
    if (!req.user) {
      return res.status(401).json({
        message: "You must be logged in to access this resource",
      });
    }

    const userRepo = AppDataSource.getRepository(User);
    const roleRepo = AppDataSource.getRepository(Role);

    // ✔ Get role ID for "student"
    const studentRole = await roleRepo.findOne({
      where: { roleName: "Student" },
    });

    if (!studentRole) {
      return res.status(404).json({
        message: "Student role not found",
      });
    }

    // ✔ Query all users with that roleId
    const students = await userRepo.find({
      where: { role: { roleId: studentRole.roleId} },
      relations: ["role"],
      select: {
        id: true,
        fullName: true,
        email: true,
        regNo:true,
        createdAt: true,
        role: {
          roleName: true,
        },
      },
    });

    return res.json(students);
  } catch (err) {
    console.error("Error fetching students:", err);
    return res.status(500).json({ message: "Server Error" });
  }
};



export const createPrediction = async (req: UserReq, res: Response) => {
  const {
    GPA,
    Attendance_Rate,
    Study_Hours_per_Week,
    Courses_Failed,
    Current_Semester_Performance,
    Gender,
    Socioeconomic_Status,
    userId,
  } = req.body;

  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const userRepo = AppDataSource.getRepository(User);

    // 🔍 Check if student exists
    const student = await userRepo.findOne({ where: { id: userId } });
    if (!student) return res.status(404).json({ message: "Student not found" });

    // 🔧 Prepare input for Flask model
    const modelInputs = {
      GPA,
      Attendance_Rate,
      Study_Hours_per_Week,
      Courses_Failed,
      Current_Semester_Performance,
      Gender,
      Socioeconomic_Status,
    };

    // 🔮 Get prediction from Flask model
    const flaskRes = await axios.post("http://localhost:3000/predict", modelInputs);
    const { prediction, probability } = flaskRes.data;

    // 📌 Get prediction repository
    const predictionRepo = AppDataSource.getRepository(StudentPrediction);

    // 🔎 Check if prediction already exists for this student (ONE ENTRY POLICY)
    let existingPrediction = await predictionRepo.findOne({
      where: { userId },
    });

    if (existingPrediction) {
      // 🟡 UPDATE instead of creating new
      existingPrediction.GPA = GPA;
      existingPrediction.Attendance_Rate = Attendance_Rate;
      existingPrediction.Study_Hours_per_Week = Study_Hours_per_Week;
      existingPrediction.Courses_Failed = Courses_Failed;
      existingPrediction.Current_Semester_Performance = Current_Semester_Performance;
      existingPrediction.Gender = Gender;
      existingPrediction.Socioeconomic_Status = Socioeconomic_Status;
      existingPrediction.prediction = prediction;
      existingPrediction.probabilities = probability ?? null;

      await predictionRepo.save(existingPrediction);

      return res.status(200).json({
        status: "updated",
        message: "Prediction updated successfully",
        prediction,
        probabilities: probability ?? null,
      });
    }

    // 🟢 CREATE NEW ENTRY (if not found)
    const newPrediction = predictionRepo.create({
      ...modelInputs,
      prediction,
      probabilities: probability ?? null,
      student,
      userId: student.id,
    });

    await predictionRepo.save(newPrediction);

    return res.status(201).json({
      status: "created",
      message: "Prediction created successfully",
      prediction,
      probabilities: probability ?? null,
    });

  } catch (error: any) {
    console.error("Error creating/updating prediction:", error.message || error);
    return res.status(500).json({
      status: "error",
      message: "Server error",
    });
  }
};



//get prediction for a specific student.

export const getStudentPrediction = async (req: UserReq, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const predictionRepo = AppDataSource.getRepository(StudentPrediction);

    // Fetch prediction for logged-in student
    const prediction = await predictionRepo.findOne({
      where: { userId: req.user.id },
      relations: ["student"],
    });

    if (!prediction) {
      return res.status(404).json({
        message: "No prediction found for this student",
      });
    }

    // Convert probabilities (0–1) → percent (0–100)
    const convertToPercent = (value: number | null) =>
      value !== null ? (value * 100).toFixed(2) : null;

    const probabilityPercentages = prediction.probabilities
      ? Object.fromEntries(
          Object.entries(prediction.probabilities).map(([k, v]) => [
            k,
            convertToPercent(v as number),
          ])
        )
      : null;

    // --------------------------
    // Generate recommendations
    // --------------------------
    const recommendations: string[] = [];

    // GPA
    if (prediction.GPA < 2.0) {
      recommendations.push("Your GPA is low. Consider seeking tutoring support and attending revision sessions.");
    } else {
      recommendations.push("Your GPA is stable. Keep up consistent study habits.");
    }

    // Attendance
    if (prediction.Attendance_Rate < 70) {
      recommendations.push("Your attendance rate is low. Improve class attendance to enhance performance.");
    } else {
      recommendations.push("Your attendance rate is good. Maintain this effort.");
    }

    // Study Hours
    if (prediction.Study_Hours_per_Week < 10) {
      recommendations.push("Increase your study hours to at least 10–15 hours weekly for better understanding.");
    } else {
      recommendations.push("Your study hours are adequate. Continue with your schedule.");
    }

    // Failed Courses
    if (prediction.Courses_Failed > 0) {
      recommendations.push("You have failed some courses. Seek academic support and consider remedial classes.");
    } else {
      recommendations.push("Good job! You have not failed any courses.");
    }

    // Semester Performance
    if (prediction.Current_Semester_Performance < 50) {
      recommendations.push("Current semester performance is low. Review weak areas and consult your lecturers.");
    } else {
      recommendations.push("Semester performance is improving. Keep up the effort.");
    }

    // Overall recommendation
    // Convert numeric prediction to label
const predictionLabel =
  prediction.prediction === 1 ? "Likely to Drop Out" : "Not Likely to Drop Out";

// Overall recommendation
if (prediction.prediction === 1) {
  recommendations.push(
    "⚠️ You are at risk of dropping out. Please seek academic advising and increase engagement immediately."
  );
} else {
  recommendations.push(
    "✅ You are currently not at risk. Continue maintaining good performance and engagement."
  );
}


    //----------------------------
    // Return data to frontend
    //----------------------------
    return res.json({
      status: "success",
      student: {
        id: prediction.student.id,
        fullName: prediction.student.fullName,
        email: prediction.student.email,
      },
      prediction: prediction.prediction,
      probabilities: probabilityPercentages,
      details: {
        GPA: prediction.GPA,
        Attendance_Rate: prediction.Attendance_Rate,
        Study_Hours_per_Week: prediction.Study_Hours_per_Week,
        Courses_Failed: prediction.Courses_Failed,
        Current_Semester_Performance: prediction.Current_Semester_Performance,
        Gender: prediction.Gender,
        Socioeconomic_Status: prediction.Socioeconomic_Status,
      },
      recommendations,
    });
  } catch (error: any) {
    console.error("Error fetching student prediction:", error.message || error);
    return res.status(500).json({ status: "error", message: "Server error" });
  }
};
