import { prisma } from "../db.js";
import { AppError } from "../middleware/errorHandler.js";
import { hashPassword } from "../utils/auth.js";

export class UserService {
  /**
   * Find a user by ID
   * @param userId - User ID
   * @returns User object or null if not found
   */
  static async findById(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) throw new AppError(404, "User not found");
      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error finding user by ID");
    }
  }

  /**
   * Find a user by email
   * @param email - User email
   * @returns User object or null if not found
   */
  static async findByEmail(email: string) {
    if (!email || typeof email !== "string") {
      throw new AppError(400, "Email is required");
    }

    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      return user;
    } catch (error) {
      throw new AppError(500, "Error finding user by email");
    }
  }

  /**
   * Create a new user
   * @param email - User email
   * @param password - Plain text password
   * @param username - User username
   * @returns Created user object
   */
  static async create(
    email: string,
    password: string,
    username: string,
  ) {
    if (!email || !password || !username) {
      throw new AppError(400, "Email, password, and username are required");
    }

    try {
      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email }, { username }],
        },
      });

      if (existingUser) {
        throw new AppError(409, "User with this email or username already exists");
      }

      const hashedPassword = await hashPassword(password);

      const user = await prisma.user.create({
        data: {
          email,
          passwordHash: hashedPassword,
          username,
        },
      });

      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error creating user");
    }
  }

  /**
   * Update user data
   * @param userId - User ID
   * @param data - Partial user data to update
   * @returns Updated user object
   */
  static async update(userId: number, data: Record<string, unknown>) {
    if (!userId) throw new AppError(400, "User ID required");
    if (!data || Object.keys(data).length === 0) {
      throw new AppError(400, "No data to update");
    }

    try {
      // Ensure user exists
      await this.findById(userId);

      const user = await prisma.user.update({
        where: { id: userId },
        data,
      });

      return user;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error updating user");
    }
  }

  /**
   * Delete a user
   * @param userId - User ID
   */
  static async delete(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      // Ensure user exists
      await this.findById(userId);

      await prisma.user.delete({
        where: { id: userId },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error deleting user");
    }
  }

  /**
   * Get user profile with statistics
   * @param userId - User ID
   * @returns User profile with room and message counts
   */
  static async getProfile(userId: number) {
    if (!userId) throw new AppError(400, "User ID required");

    try {
      const user = await this.findById(userId);

      const roomCount = await prisma.userRoom.count({
        where: { userId },
      });

      const messageCount = await prisma.message.count({
        where: { userId },
      });

      return {
        user,
        roomCount,
        messageCount,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, "Error fetching user profile");
    }
  }
}
