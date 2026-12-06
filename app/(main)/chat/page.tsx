import type { Metadata } from "next";
import ChatContent from "@/components/chat/ChatContent";

export const metadata: Metadata = {
  title: "Asisten AI",
  description:
    "Tanya asisten AI untuk mengenal profil, keahlian, dan proyek Gani Maulana.",
};

export default function Chat() {
  return <ChatContent />;
}
