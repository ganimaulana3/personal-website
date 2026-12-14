import "dotenv/config";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
  }
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password: hashPassword(password),
      name: "Admin",
      role: "admin",
    },
  });
  console.log("User ready:", user.email);
}

main().finally(() => prisma.$disconnect());