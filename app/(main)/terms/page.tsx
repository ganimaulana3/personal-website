import TermsContent from "@/components/legal/TermsContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.terms;

export default function TermsPage() {
    return <TermsContent />;
}
