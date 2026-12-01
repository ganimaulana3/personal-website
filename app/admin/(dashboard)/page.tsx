import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { logout } from "../auth/actions";

export default async function AdminPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return null; // sudah di-redirect oleh proxy

  return (
    <div>
      <p>Halo, {user.name ?? user.email}</p>
    </div>
  );
}