import { Router } from "express";
import { createPrediction, getAllStudents, getStudentPrediction } from "../controllers/studentController";
import { protect } from "../middlewares/protectRoutes";

const router = Router();
router.get("/", protect, getAllStudents);
router.post("/", protect, createPrediction);
router.get("/details", protect, getStudentPrediction)


export default router;
