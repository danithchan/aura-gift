import {
  Request,
  Response,
} from "express";

import bcrypt from "bcryptjs";

import jwt from "jsonwebtoken";

import prisma from "../lib/prisma";

// ==========================================
// REGISTER
// ==========================================

export const register = async (
  req: Request,
  res: Response
) => {
  try {
    // ========================================
    // GET VALIDATED DATA
    // ========================================

    const {
      name,
      email,
      password,
      phone,
      address,
    } = req.body;

    // ========================================
    // NORMALIZE EMAIL
    // ========================================

    const normalizedEmail =
      email.trim().toLowerCase();

    // ========================================
    // CHECK EXISTING USER
    // ========================================

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

    if (existingUser) {
      return res.status(409).json({
        message:
          "Email already exists",
      });
    }

    // ========================================
    // HASH PASSWORD
    // ========================================

    const hashedPassword =
      await bcrypt.hash(
        password,
        12
      );

    // ========================================
    // CREATE USER
    // ========================================
    //
    // IMPORTANT:
    // We intentionally DO NOT accept
    // "role" from req.body.
    //
    // Prisma will use:
    // role = USER
    //
    // This prevents a normal user from
    // registering as ADMIN.
    //
    // ========================================

    const user =
      await prisma.user.create({
        data: {
          name,

          email:
            normalizedEmail,

          password:
            hashedPassword,

          phone:
            phone || null,

          address:
            address || null,
        },
      });

    // ========================================
    // RESPONSE
    // ========================================
    //
    // NEVER return password.
    //
    // ========================================

    return res.status(201).json({
      message:
        "User registered successfully",

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(
      "❌ Register error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to register user",
    });
  }
};

// ==========================================
// LOGIN
// ==========================================

export const login = async (
  req: Request,
  res: Response
) => {
  try {
    // ========================================
    // GET VALIDATED DATA
    // ========================================

    const {
      email,
      password,
    } = req.body;

    // ========================================
    // NORMALIZE EMAIL
    // ========================================

    const normalizedEmail =
      email.trim().toLowerCase();

    // ========================================
    // FIND USER
    // ========================================

    const user =
      await prisma.user.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

    // ========================================
    // INVALID LOGIN
    // ========================================

    if (!user) {
      return res.status(401).json({
        message:
          "Invalid email or password",
      });
    }

    // ========================================
    // COMPARE PASSWORD
    // ========================================

    const isPasswordValid =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isPasswordValid) {
      return res.status(401).json({
        message:
          "Invalid email or password",
      });
    }

    // ========================================
    // JWT SECRET
    // ========================================

    const JWT_SECRET =
      process.env.JWT_SECRET;

    if (!JWT_SECRET) {
      console.error(
        "❌ JWT_SECRET is not defined"
      );

      return res.status(500).json({
        message:
          "Server authentication configuration is missing.",
      });
    }

    // ========================================
    // CREATE JWT
    // ========================================

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },

      JWT_SECRET,

      {
        expiresIn: "7d",

        algorithm: "HS256",
      }
    );

    // ========================================
    // RESPONSE
    // ========================================
    //
    // NEVER return password.
    //
    // ========================================

    return res.status(200).json({
      message:
        "Login successful",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(
      "❌ Login error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to login",
    });
  }
};
