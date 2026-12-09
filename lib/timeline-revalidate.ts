import { revalidatePath, updateTag } from "next/cache";

export function revalidateTimelinePaths() {
  updateTag("timeline");
  revalidatePath("/admin/timeline");
  revalidatePath("/about/journey");
  revalidatePath("/about/journey/detail");
  revalidatePath("/about");
  revalidatePath("/");
}
