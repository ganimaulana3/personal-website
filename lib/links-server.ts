import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { toLinkItemData, type LinkItemData } from "@/lib/links";

// Query sisi server untuk halaman /links — locale tidak di-resolve di sini;
// LinksContent memilih translasi sesuai locale aktif di client.

export type { LinkItemData };

export async function getLinkItems(): Promise<LinkItemData[]> {
    "use cache";
    cacheLife("days");
    cacheTag("link-items");

    const items = await prisma.linkItem.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: { translations: true },
    });

    return items.map(toLinkItemData);
}
