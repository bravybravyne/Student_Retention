import { Router } from "express";
import { getMe, login, logout, register } from "../controllers/authController";
import { protect } from "../middlewares/protectRoutes";

const router = Router();

// ✅ Register a new user
// Body: { fullName, email, password, regNo (optional), roleId }
router.post("/register", register);

// ✅ Login
// Body: { email, password }
router.post("/login", login);

// ✅ Logout
router.post("/logout",logout);
router.get("/me", protect, getMe);



export default router;
