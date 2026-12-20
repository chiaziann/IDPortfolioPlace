import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export const PORTFOLIO_BUCKET = "portfolio-images";
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const STORAGE_PUBLIC_MARKER = `/storage/v1/object/public/${PORTFOLIO_BUCKET}/`;

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return `"${file.name}" is not a valid image file.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 10MB size limit.`;
  }
  return null;
}

export async function uploadPortfolioImage(
  supabase: SupabaseClient<Database>,
  file: File,
  folder: "covers" | "gallery"
): Promise<{ publicUrl: string; path: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    : "";
  const baseName = sanitizeFilename(
    ext ? file.name.slice(0, file.name.lastIndexOf(".")) : file.name
  );
  const uniqueId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  const path = `${folder}/${Date.now()}-${uniqueId}-${baseName || "image"}${ext}`;

  const { error } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    throw new Error(`Failed to upload "${file.name}": ${error.message}`);
  }

  const { data } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(path);
  return { publicUrl: data.publicUrl, path };
}

export function extractStoragePathFromUrl(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const idx = url.indexOf(STORAGE_PUBLIC_MARKER);
  if (idx === -1) return null;
  const path = url.slice(idx + STORAGE_PUBLIC_MARKER.length).split("?")[0];
  return path ? decodeURIComponent(path) : null;
}

export async function removePortfolioImagesByUrls(
  supabase: SupabaseClient<Database>,
  urls: (string | null | undefined)[]
): Promise<void> {
  const paths = urls
    .map(extractStoragePathFromUrl)
    .filter((p): p is string => Boolean(p));

  if (paths.length === 0) return;

  const { error } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .remove(paths);

  if (error) {
    // Log without blocking DB operation if a file was already removed externally.
    console.warn("Could not remove some storage objects:", error.message);
  }
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
