import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import PdfCompressTool from "@/components/tools/pdf-compress/PdfCompressTool";
import ToolSeo from "@/components/tools/pdf-compress/ToolSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.toolsPdfCompress;

function ToolFallback() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-6 pt-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  );
}

export default function PdfCompressPage() {
  return (
    <>
      <Suspense fallback={<ToolFallback />}>
        <PdfCompressTool />
      </Suspense>
      <ToolSeo />
    </>
  );
}
