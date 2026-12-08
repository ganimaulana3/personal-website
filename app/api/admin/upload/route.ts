import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { getCurrentUser } from "@/lib/auth/dal";

const AVATAR_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_PROJECT_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") ?? "avatar");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File tidak ditemukan" },
        { status: 400 }
      );
    }

    let ext = "";
    if (kind === "avatar") {
      ext = AVATAR_MIME_TO_EXT[file.type] ?? "";
      if (!ext) {
        return NextResponse.json(
          { error: "Format gambar harus JPG, PNG, WEBP, atau GIF" },
          { status: 400 }
        );
      }
      if (file.size > MAX_AVATAR_BYTES) {
        return NextResponse.json(
          { error: "Ukuran gambar maksimal 5MB" },
          { status: 400 }
        );
      }
    } else if (kind === "resume") {
      if (file.type !== "application/pdf") {
        return NextResponse.json(
          { error: "File resume harus berformat PDF" },
          { status: 400 }
        );
      }
      if (file.size > MAX_RESUME_BYTES) {
        return NextResponse.json(
          { error: "Ukuran PDF maksimal 10MB" },
          { status: 400 }
        );
      }
      ext = ".pdf";
    } else if (kind === "certificate") {
      if (file.type === "application/pdf") {
        ext = ".pdf";
      } else {
        ext = AVATAR_MIME_TO_EXT[file.type] ?? "";
        if (!ext) {
          return NextResponse.json(
            { error: "Format sertifikat harus JPG, PNG, WEBP, GIF, atau PDF" },
            { status: 400 }
          );
        }
      }
      if (file.size > MAX_RESUME_BYTES) {
        return NextResponse.json(
          { error: "Ukuran sertifikat maksimal 10MB" },
          { status: 400 }
        );
      }
    } else if (kind === "project-image" || kind === "asset-preview") {
      ext = AVATAR_MIME_TO_EXT[file.type] ?? "";
      if (!ext) {
        return NextResponse.json(
          { error: "Format gambar harus JPG, PNG, WEBP, atau GIF" },
          { status: 400 }
        );
      }
      if (file.size > MAX_PROJECT_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "Ukuran gambar maksimal 8MB" },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Jenis upload tidak valid" },
        { status: 400 }
      );
    }

    const folder =
      kind === "project-image"
        ? "projects"
        : kind === "asset-preview"
          ? "assets"
          : kind === "certificate"
            ? "certificates"
            : "profile";
    const filename = `${kind}-${randomUUID()}${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${folder}/${filename}`, bytes, {
        access: "public",
        contentType: file.type,
      });
      return NextResponse.json({ url: blob.url });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({
      url: `/uploads/${folder}/${filename}`,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        error: "Gagal mengunggah file",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
