import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  description: "Panel admin portofolio Gani Maulana.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}