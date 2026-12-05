"use client";

import * as React from "react";

export async function uploadProjectImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", "project-image");

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    const detail = data.details ? ` (${data.details})` : "";
    throw new Error(`${data.error ?? "Upload gagal"}${detail}`);
  }
  return data.url as string;
}

export function useImageUploads() {
  const [uploadingCount, setUploadingCount] = React.useState(0);

  const upload = React.useCallback(async (file: File) => {
    setUploadingCount((c) => c + 1);
    try {
      return await uploadProjectImage(file);
    } finally {
      setUploadingCount((c) => c - 1);
    }
  }, []);

  return { upload, uploadingCount };
}
