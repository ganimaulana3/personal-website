import ChatContent from "@/components/chat/ChatContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.chat;

export default function Chat() {
  return <ChatContent />;
}
