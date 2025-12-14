import "reflect-metadata";
import { AppDataSource } from "./DBconfig/data-source";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import authenticateRoutes from "./routes/authenticateRoutes";
import bcrypt from "bcrypt";
import studentPredict from "./routes/studentPredict";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ CORS configuration
app.use(cors({
  origin: ["http://localhost:5173"], // frontend URL
  credentials: true,                  // allow cookies
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], // allowed methods
  allowedHeaders: ["Content-Type", "Authorization"],             // headers frontend can send
}));

app.use(express.json());
app.use(cookieParser());
// Routes
app.use("/api/v1/auth", authenticateRoutes);
app.use("/api/v1/student", studentPredict)

app.get("/", (req, res) => {
  res.send("Backend is working 🚀");
});



// Initialize DB and start server
AppDataSource.initialize()
  .then(() => {
    console.log("Database connected ✅");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => { 
    console.error("Database connection error ❌", err);
  });
