import { getCurrentUser } from "@/lib/auth/dal";
import { logout } from "./auth/actions";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) return null; // sudah di-redirect oleh proxy

  return (
    <div>
      <p>Halo, {user.name ?? user.email}</p>
      <form action={logout}>
        <button type="submit">Logout</button>
      </form>
    </div>
  );
}