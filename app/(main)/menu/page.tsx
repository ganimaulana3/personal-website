import type { Metadata } from "next";
import Menu from "@/components/global/Menu";

export const metadata: Metadata = {
  title: "Menu",
  description: "Navigasi halaman portofolio Gani Maulana.",
};

export default function MenuPage() {
    return (
        <Menu />
    );
}