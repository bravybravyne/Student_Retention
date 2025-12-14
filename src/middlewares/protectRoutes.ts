// protect.ts
import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler";
import { UserReq } from "../utils/types/user";
import { AppDataSource } from "../DBconfig/data-source";
import { User } from "../entities/user";

export const protect = asyncHandler(async (req: UserReq, res: Response, next: NextFunction) => {
  let token: string | undefined;

  // 1️⃣ Check Authorization header
  const authHeader = req.headers["authorization"];
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  // 2️⃣ Check cookie (must match the generated name)
  if (!token && req.cookies?.access_token) {
    token = req.cookies.access_token;
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not defined");

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as { userId: string };

    const userRepo = AppDataSource.getRepository(User);
    const user = await userRepo.findOne({
      where: { id: decoded.userId },
      relations: ["role"],
    });

    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      regNo: user.regNo,
      role: user.role
        ? {
            roleId: user.role.roleId,
            roleName: user.role.roleName,
            description: user.role.description,
          }
        : undefined,
    };

    next();
  } catch (err) {
    console.error("❌ JWT verification failed:", err);
    return res.status(401).json({ message: "Not authorized, invalid or expired token" });
  }
});
