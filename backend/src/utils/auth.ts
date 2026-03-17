import jwt from "jsonwebtoken";
import argon2 from "argon2";

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 2 ** 16, // 65536 KB
  timeCost: 3,
  parallelism: 1,
};

/**
 * Hash a password using argon2id
 * @param password - Plain text password
 * @returns Hashed password (safe to store in DB)
 */
export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, ARGON2_OPTIONS);
}

/**
 * Verify a plain password against a hash
 * @param password - Plain text password to verify
 * @param hash - Hash from database
 * @returns true if password matches hash, false otherwise
 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

/**
 * Generate a JWT token for a user
 * @param userId - User ID to encode in token
 * @returns Signed JWT token
 */
export function generateJWT(userId: number): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
  }

  const expiresInValue = process.env.JWT_EXPIRES_IN || "7d";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const options: any = {
    expiresIn: expiresInValue,
  };

  return jwt.sign({ userId }, secret, options);
}

/**
 * Verify and decode a JWT token
 * @param token - JWT token to verify
 * @returns { userId: number } if valid, null if invalid or expired
 */
export function verifyJWT(token: string): { userId: number } | null {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return null;
    }

    const decoded = jwt.verify(token, secret) as {
      userId: number;
      iat?: number;
      exp?: number;
    };
    return { userId: decoded.userId };
  } catch {
    return null;
  }
}

/**
 * Extract JWT token from Socket.IO handshake auth
 * @param socket - Socket.IO socket object
 * @returns Token string or null if not found
 */
export function extractTokenFromSocket(socket: {
  handshake?: { auth?: { token?: string } };
}): string | null {
  return socket.handshake?.auth?.token || null;
}
