import PrivacyContent from "@/components/legal/PrivacyContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.privacy;

export default function PrivacyPage() {
    return <PrivacyContent />;
}
