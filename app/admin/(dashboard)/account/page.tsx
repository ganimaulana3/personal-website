import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { AccountSecurityForm } from "@/components/admin/account/AccountSecurityForm";

export default async function AccountPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/admin/auth");

  return <AccountSecurityForm currentEmail={user.email} />;
}
