"use client";

import { ImagePlus, Trash2, UploadCloud, User } from "lucide-react";
import { ChangeEvent, useRef, useState } from "react";
import toast from "react-hot-toast";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const cloudinaryReady =
  !!CLOUD_NAME &&
  !!UPLOAD_PRESET &&
  !CLOUD_NAME.includes("your_") &&
  !UPLOAD_PRESET.includes("your_");

interface ProfileImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

export default function ProfileImageUpload({
  value,
  onChange,
  onUploadingChange,
}: ProfileImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const setBusy = (busy: boolean) => {
    setUploading(busy);
    onUploadingChange?.(busy);
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }
    if (!cloudinaryReady) {
      toast.error(
        "Image upload is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET, or paste an image URL.",
      );
      return;
    }

    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", UPLOAD_PRESET as string);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: form },
      );
      const data = (await res.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };
      if (!res.ok || !data.secure_url) {
        throw new Error(data.error?.message ?? "Image upload failed");
      }
      onChange(data.secure_url);
      toast.success("Profile image uploaded");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? `Image upload failed: ${err.message}`
          : "Image upload failed. Check your Cloudinary preset.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className="label-text mb-2 block font-medium">
        Profile image (optional)
      </span>
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-base-300 bg-base-200">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Profile preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-9 w-9 text-base-content/40" />
          )}
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-outline btn-sm"
          >
            {uploading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            {value ? "Change image" : "Select image"}
          </button>
          {value && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange("")}
              className="btn btn-ghost btn-sm text-error"
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
          <p className="flex items-center gap-1 text-xs text-base-content/60">
            <ImagePlus className="h-3.5 w-3.5" />
            JPG, PNG or WebP, up to 5MB
          </p>
        </div>
      </div>

      <input
        type="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input input-bordered mt-3 w-full"
        placeholder="Or paste an image URL (https://...)"
      />
    </div>
  );
}
