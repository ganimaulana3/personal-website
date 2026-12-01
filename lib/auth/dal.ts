import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId as string },
    select: { id: true, email: true, name: true, role: true },
  });
  return user;
}