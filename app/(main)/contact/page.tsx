import { ContactContent } from "@/components/contact/ContactContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.contact;

export default function Contact() {
    return <ContactContent />;
}
