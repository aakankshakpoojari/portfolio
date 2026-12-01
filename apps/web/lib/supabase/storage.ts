import { createClient } from "./client";

export type AssetFolder = "profile" | "projects" | "skills" | "resume";

const BUCKET_NAME = "portfolio-assets";

export async function uploadPortfolioAsset(
  file: File,
  folder: AssetFolder
): Promise<string> {
  const supabase = createClient();

  const sanitizedName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const filePath = `${folder}/${Date.now()}-${sanitizedName || "asset"}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message || "Failed to upload file to storage");
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  return data.publicUrl;
}
