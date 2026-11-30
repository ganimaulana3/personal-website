import "dotenv/config";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@gmail.com",
      password: hashPassword("password123"), // ganti!
      name: "Admin",
      role: "admin",
    },
  });
  console.log("User ready:", user.email);
}

main().finally(() => prisma.$disconnect());