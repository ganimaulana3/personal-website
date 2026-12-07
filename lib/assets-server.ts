import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { toAssetData, type AssetData } from "@/lib/assets";

// Query sisi server untuk halaman /assets — locale tidak di-resolve di sini;
// AssetsContent memilih translasi sesuai locale aktif di client.
// Hanya aset aktif yang tampil; filtering type/category dilakukan client-side.

export type { AssetData };

export async function getAssets(): Promise<AssetData[]> {
    "use cache";
    cacheLife("days");
    cacheTag("assets");

    const assets = await prisma.asset.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: { translations: true },
    });

    return assets.map(toAssetData);
}

