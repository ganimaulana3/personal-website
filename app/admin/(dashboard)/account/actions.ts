"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/dal";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export type AccountActionState = {
  ok: boolean;
  error?: string;
  message?: string;
} | null;

async function getAuthenticatedUser() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) return null;
  return prisma.user.findUnique({ where: { id: sessionUser.id } });
}

export async function updateEmailAction(
  _prevState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const newEmail = String(formData.get("newEmail") ?? "").trim();
  const currentPassword = String(formData.get("currentPassword") ?? "");

  if (!newEmail) {
    return { ok: false, error: "Email baru wajib diisi." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newEmail)) {
    return { ok: false, error: "Format email tidak valid." };
  }

  if (!verifyPassword(currentPassword, user.password)) {
    return { ok: false, error: "Password saat ini salah." };
  }

  if (newEmail !== user.email) {
    const existing = await prisma.user.findUnique({ where: { email: newEmail } });
    if (existing) {
      return { ok: false, error: "Email tersebut sudah digunakan." };
    }
  }

  if (newEmail === user.email) {
    return { ok: true, message: "Email tidak berubah." };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { email: newEmail },
    });
    revalidatePath("/admin/account");
    return { ok: true, message: "Email berhasil diperbarui." };
  } catch {
    return { ok: false, error: "Terjadi kesalahan saat memperbarui email." };
  }
}

export async function updatePasswordAction(
  _prevState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!verifyPassword(currentPassword, user.password)) {
    return { ok: false, error: "Password saat ini salah." };
  }

  if (newPassword.length < 8) {
    return { ok: false, error: "Password baru minimal 8 karakter." };
  }

  if (newPassword !== confirmPassword) {
    return { ok: false, error: "Konfirmasi password tidak cocok." };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashPassword(newPassword) },
    });
    revalidatePath("/admin/account");
    return { ok: true, message: "Password berhasil diperbarui." };
  } catch {
    return { ok: false, error: "Terjadi kesalahan saat memperbarui password." };
  }
}
