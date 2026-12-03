import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";
import path from "node:path";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
let client = globalForPrisma.prisma;

export function getPrisma() {
  if (client) return client;
  let url = process.env.DATABASE_URL ?? "file:./dev.db";
  const authToken = process.env.DATABASE_AUTH_TOKEN;
  if (process.env.VERCEL === "1" && (!url.startsWith("libsql://") || !authToken)) {
    throw new Error("Persistent database configuration is required on Vercel.");
  }
  if (url.startsWith("file:./")) {
    url = `file:${path.resolve("prisma", url.slice("file:".length))}`;
  }
  const adapter = new PrismaLibSQL({ url, authToken }, { timestampFormat: "unixepoch-ms" });
  client = new PrismaClient({ adapter });
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = client;
  return client;
}
