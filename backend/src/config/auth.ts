import argon2 from "argon2";

export const authConfig = {
  JWT_SECRET: process.env.JWT_SECRET || "dev-secret-key-needs-32-chars",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  ARGON2_OPTIONS: {
    type: argon2.argon2id,
    memoryCost: 2 ** 16,
    timeCost: 3,
    parallelism: 1,
  },
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REGEX: /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/,
};
