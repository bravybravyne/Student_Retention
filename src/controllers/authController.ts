import { Request, Response } from "express";
import { User } from "../entities/user";
import { Role } from "../entities/roles";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/helpers/generateTokens";
import { AppDataSource } from "../DBconfig/data-source";
import jwt from "jsonwebtoken";
import { UserReq } from "../utils/types/user";

// Repositories
const userRepository = AppDataSource.getRepository(User);
const roleRepository = AppDataSource.getRepository(Role);

// -------------------- REGISTER --------------------
export const register = async (req: Request, res: Response) => {
  const { fullName, email, password, regNo, roleName } = req.body;

  try {
    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Find role from its name
    const role = await roleRepository.findOne({ where: { roleName } });
    if (!role) {
      return res.status(400).json({ error: "Invalid role name" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user with roleId
    const user = userRepository.create({
      fullName,
      email,
      password: hashedPassword,
      regNo,
      role: role, // attach role entity
    });

    await userRepository.save(user);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        regNo: user.regNo,
        roleId: role.roleId,
        roleName: role.roleName,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// -------------------- LOGIN --------------------
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await userRepository.findOne({ where: { email }, relations: ["role"] });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const { accessToken, refreshToken } = generateToken(res, user.id, user.role.roleId);

    res.json({
      message: "Login successful",
      token: accessToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        regNo: user.regNo,
        roleId: user.role.roleId,
        roleName: user.role.roleName,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// -------------------- LOGOUT --------------------
export const logout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV !== "development",
      sameSite: "strict",
    });

    res.clearCookie("refresh_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV !== "development",
      sameSite: "strict",
    });

    res.status(200).json({ message: "Successfully logged out" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Something went wrong during logout" });
  }
};

export const getMe = async (req: UserReq, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const userRepo = AppDataSource.getRepository(User);
    const user = await userRepo.findOne({
      where: { id: req.user.id },
      relations: ["role"],
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      regNo: user.regNo,
      roleId: user.role?.roleId,
      roleName: user.role?.roleName,
    });
  } catch (err) {
    console.error("getMe error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
