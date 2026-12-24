"use client";

import { ImagePlus, Link2, Trash2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { apiGet, apiPatch, apiPost, asArray, CONDITIONS, refId } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Category, Listing } from "@/lib/types";
import QuantitySelector from "./QuantitySelector";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const cloudinaryReady =
  !!CLOUD_NAME && !!UPLOAD_PRESET &&
  !CLOUD_NAME.includes("your_") && !UPLOAD_PRESET.includes("your_");

async function uploadToCloudinary(file: File): Promise<string> {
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
  return data.secure_url;
}

export default function ListingForm({ existing }: { existing?: Listing }) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quantity, setQuantity] = useState(existing?.quantity ?? 1);

  const categories = useApiData(async () => {
    const res = await apiGet<unknown>("/categories");
    return asArray<Category>(res.data);
  });

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        urls.push(await uploadToCloudinary(file));
      }
      setImages((prev) => [...prev, ...urls]);
      toast.success(`${urls.length} image(s) uploaded`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setImageUrl("");
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!images.length) {
      toast.error("Please add at least one image");
      return;
    }
    const form = new FormData(e.currentTarget);
    const body = {
      title: String(form.get("title") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      price: Number(form.get("price") ?? 0),
      quantity,
      categoryId: String(form.get("categoryId") ?? ""),
      condition: String(form.get("condition") ?? "used"),
      location: String(form.get("location") ?? "").trim(),
      images,
    };
    if (!body.categoryId) {
      toast.error("Please choose a category");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < (existing ? 0 : 1) || quantity > 999) {
      toast.error(existing ? "Quantity must be between 0 and 999" : "Quantity must be between 1 and 999");
      return;
    }
    setSaving(true);
    try {
      if (existing) {
        await apiPatch(`/listings/${existing._id}`, body);
        toast.success("Listing updated successfully");
      } else {
        await apiPost("/listings", body);
        toast.success("Listing submitted for admin approval");
      }
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save listing");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"
    >
      <label className="form-control">
        <span className="label-text mb-1 font-medium">Title</span>
        <input
          name="title"
          required
          defaultValue={existing?.title ?? ""}
          placeholder="e.g. iPhone 12, 128GB, battery health 86%"
          className="input input-bordered w-full"
        />
      </label>

      <label className="form-control">
        <span className="label-text mb-1 font-medium">Description</span>
        <textarea
          name="description"
          required
          rows={5}
          defaultValue={existing?.description ?? ""}
          placeholder="Condition details, what's included, reason for selling..."
          className="textarea textarea-bordered w-full"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <label className="form-control">
          <span className="label-text mb-1 font-medium">Price (৳)</span>
          <input
            name="price"
            type="number"
            min={1}
            required
            defaultValue={existing?.price ?? ""}
            placeholder="28500"
            className="input input-bordered w-full"
          />
        </label>
        <QuantitySelector
          label="Quantity (stock)"
          value={quantity}
          onChange={setQuantity}
          min={existing ? 0 : 1}
          max={999}
          helperText={existing ? "Available stock. Set 0 if sold out." : "How many pieces are available?"}
        />
        <label className="form-control">
          <span className="label-text mb-1 font-medium">Category</span>
          <select
            name="categoryId"
            required
            defaultValue={refId(existing?.categoryId ?? existing?.category)}
            className="select select-bordered w-full"
          >
            <option value="" disabled>Choose category</option>
            {(categories.data ?? []).map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text mb-1 font-medium">Condition</span>
          <select
            name="condition"
            defaultValue={existing?.condition ?? "used"}
            className="select select-bordered w-full"
          >
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text mb-1 font-medium">Location</span>
          <input
            name="location"
            required
            defaultValue={existing?.location ?? ""}
            placeholder="Mirpur, Dhaka"
            className="input input-bordered w-full"
          />
        </label>
      </div>

      <div>
        <span className="label-text mb-2 block font-medium">Images</span>
        {images.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-3">
            {images.map((src, i) => (
              <div key={`${src}-${i}`} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Listing image ${i + 1}`} className="h-24 w-32 rounded-xl object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  className="btn btn-error btn-circle btn-xs absolute -right-2 -top-2"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {cloudinaryReady ? (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-base-300 bg-base-200/50 px-6 py-8 text-center transition hover:border-primary">
            {uploading ? (
              <span className="loading loading-spinner loading-md text-primary" />
            ) : (
              <UploadCloud className="h-8 w-8 text-primary" />
            )}
            <span className="mt-2 font-medium">
              {uploading ? "Uploading..." : "Click to upload images"}
            </span>
            <span className="text-sm text-base-content/50">
              Multiple images supported · stored on Cloudinary
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => void handleFiles(e.target.files)}
            />
          </label>
        ) : (
          <div className="rounded-2xl border border-dashed border-base-300 bg-base-200/50 p-4">
            <p className="flex items-center gap-2 text-sm text-base-content/60">
              <ImagePlus className="h-4 w-4" />
              Cloudinary is not configured — paste image URLs instead.
            </p>
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <label className="input input-bordered flex w-full items-center gap-2">
            <Link2 className="h-4 w-4 opacity-50" />
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or paste an image URL"
              className="grow"
              type="url"
            />
          </label>
          <button type="button" onClick={addImageUrl} className="btn btn-outline shrink-0">
            Add image
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving || uploading} className="btn btn-primary">
          {saving ? (
            <span className="loading loading-spinner loading-sm" />
          ) : existing ? (
            "Save changes"
          ) : (
            "Submit listing for approval"
          )}
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard/seller/listings")}
          className="btn btn-ghost"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
