import { PrismaClient } from "../../src/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const adapter = new PrismaPg({
  Client: pg.Client,
  connectionString: process.env.DATABASE_URL,
});

export const prisma: PrismaClient =
  (global.prisma as PrismaClient | undefined) ||
  new PrismaClient({
    adapter,
    log: ["query", "info", "warn", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  (global as typeof globalThis).prisma = prisma;
}

export default prisma;
