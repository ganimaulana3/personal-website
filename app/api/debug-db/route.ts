import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// TODO: diagnostik sementara untuk debug error revalidasi cache di Vercel.
// Hapus file ini setelah masalah ditemukan.
export async function GET() {
  const hasUrl = Boolean(process.env.DATABASE_URL);
  try {
    const start = Date.now();
    const count = await prisma.profile.count();
    return NextResponse.json({
      ok: true,
      databaseUrlSet: hasUrl,
      count,
      ms: Date.now() - start,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        databaseUrlSet: hasUrl,
        name: error instanceof Error ? error.name : typeof error,
        message: error instanceof Error ? error.message : String(error),
        cause:
          error instanceof Error && error.cause instanceof Error
            ? error.cause.message
            : undefined,
      },
      { status: 500 }
    );
  }
}
