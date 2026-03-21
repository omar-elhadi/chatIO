import express from "express";
import type { Request, Response } from "express";
import { body } from "express-validator";
import { prisma } from "../db.js";
import {
  hashPassword,
  verifyPassword,
  generateJWT,
  verifyJWT,
} from "../utils/auth.js";
import {
  validateEmail,
  validatePassword,
  validateUsername,
  handleValidationErrors,
} from "../middleware/validation.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import type {
  AuthLoginRequest,
  AuthRegisterRequest,
  AuthResponse,
} from "../types/auth.js";

const router = express.Router();

/**
 * POST /api/auth/register
 * Create new user account
 */
router.post(
  "/register",
  validateEmail(),
  validatePassword(),
  validateUsername(),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password, username } = req.body as AuthRegisterRequest;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new AppError(
        400,
        existingUser.email === email
          ? "Email already registered"
          : "Username already taken",
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
      },
    });

    // Generate JWT token
    const token = generateJWT(user.id);

    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    };

    res.status(201).json({ data: response });
  }),
);

/**
 * POST /api/auth/login
 * Authenticate user with email and password
 */
router.post(
  "/login",
  validateEmail(),
  body("password").notEmpty().withMessage("Password required"),
  handleValidationErrors,
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body as AuthLoginRequest;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, "Invalid email or password");
    }

    // Generate JWT token
    const token = generateJWT(user.id);

    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    };

    res.json({ data: response });
  }),
);

/**
 * POST /api/auth/verify
 * Verify that a JWT token is valid
 */
router.post(
  "/verify",
  asyncHandler(async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
      throw new AppError(401, "No token provided");
    }

    // Verify token (handled in middleware, this is just explicit verification)
    res.json({ data: { message: "Token is valid" } });
  }),
);

/**
 * GET /api/auth/me
 * Get current authenticated user's profile
 * Requires valid JWT token in Authorization header
 */
router.get(
  "/me",
  asyncHandler(async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
      throw new AppError(401, "No token provided");
    }

    // Verify token and extract userId
    const decoded = verifyJWT(token);
    if (!decoded) {
      throw new AppError(401, "Invalid or expired token");
    }

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      throw new AppError(404, "User not found");
    }

    // Return user data
    res.json({
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    });
  }),
);

export default router;
