import Menu from "@/components/global/Menu";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.menu;

export default function MenuPage() {
    return (
        <Menu />
    );
}