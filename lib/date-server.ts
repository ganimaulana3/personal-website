import { cacheLife } from "next/cache";

// cacheComponents melarang new Date() saat prerender — bungkus di "use cache"
// supaya nilai tahun di-cache, bukan dihitung ulang tiap render.
export async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
