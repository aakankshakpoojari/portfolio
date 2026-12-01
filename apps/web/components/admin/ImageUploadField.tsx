"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, Loader2, X } from "lucide-react";
import { uploadPortfolioAsset, type AssetFolder } from "@/lib/supabase/storage";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: AssetFolder;
  accept?: string;
  isDocument?: boolean;
  onError?: (msg: string) => void;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  accept = "image/*",
  isDocument = false,
  onError,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const publicUrl = await uploadPortfolioAsset(file, folder);
      onChange(publicUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      onError?.(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {!isDocument && value && (
          <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-emerald-500/30 bg-[#03140b] shrink-0">
            <Image
              src={value}
              alt={label}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}

        <div className="flex-1 w-full flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste URL or upload a file..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
          />

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Clear"
              className="p-2 rounded-xl border border-white/15 text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}
