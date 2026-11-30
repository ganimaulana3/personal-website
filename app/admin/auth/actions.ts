"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/session";

export async function login(
  _prevState: { error: string } | null,
  formData: FormData,
) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user ? verifyPassword(password, user.password) : false;

  if (!user || !valid) {
    return { error: "Email atau password salah" };
  }

  await createSession({ userId: user.id, role: user.role });
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/auth");
}