import type { Metadata } from "next";
import { ContactContent } from "@/components/contact/ContactContent";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi Gani Maulana untuk kolaborasi proyek web, mobile, atau pertanyaan lainnya.",
};

export default function Contact() {
    return <ContactContent />;
}
