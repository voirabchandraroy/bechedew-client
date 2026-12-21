"use client";

import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { Spinner } from "./ui";
import { apiPatch } from "@/lib/api";
import { useCurrentUser } from "@/lib/hooks";
import ProfileImageUpload from "./ProfileImageUpload";

export default function ProfileForm({ business = false }: { business?: boolean }) {
  const { user, isPending, refetchProfile } = useCurrentUser();
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  if (isPending || !user) return <Spinner />;

  const currentImage = profileImage ?? user.image ?? "";

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body: Record<string, string> = {
      name: String(form.get("name") ?? "").trim(),
      image: currentImage.trim(),
      phone: String(form.get("phone") ?? "").trim(),
      address: String(form.get("address") ?? "").trim(),
    };
    if (business) {
      body.businessName = String(form.get("businessName") ?? "").trim();
      body.businessDescription = String(form.get("businessDescription") ?? "").trim();
    }
    setSaving(true);
    try {
      await apiPatch("/users/me", body);
      toast.success("Profile updated successfully");
      await refetchProfile();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div className="h-fit rounded-2xl border border-base-300 bg-base-100 p-6 text-center">
        <div className="avatar placeholder">
          <div className="flex w-24 items-center justify-center rounded-full bg-primary text-primary-content">
            {currentImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentImage} alt={user.name} />
            ) : (
              <span className="text-3xl font-bold">{user.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
        </div>
        <h2 className="mt-4 font-bold">{user.name}</h2>
        <p className="text-sm text-base-content/60">{user.email}</p>
        <span className="badge badge-secondary mt-3 capitalize">{user.role}</span>
        {user.role === "seller" && (
          <span className="badge badge-warning ml-2 capitalize">{user.sellerStatus ?? "pending"}</span>
        )}
      </div>

      <form
        onSubmit={submit}
        className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Full name</span>
            <input name="name" required defaultValue={user.name} className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Email (cannot change)</span>
            <input value={user.email} disabled className="input input-bordered w-full" />
          </label>
        </div>
        <ProfileImageUpload
          value={currentImage}
          onChange={setProfileImage}
          onUploadingChange={setUploadingImage}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Phone</span>
            <input name="phone" defaultValue={user.phone ?? ""} placeholder="01XXXXXXXXX" className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Address</span>
            <input name="address" defaultValue={user.address ?? ""} placeholder="Area, city" className="input input-bordered w-full" />
          </label>
        </div>
        {business && (
          <>
            <label className="form-control">
              <span className="label-text mb-1 font-medium">Business / shop name</span>
              <input name="businessName" defaultValue={user.businessName ?? ""} className="input input-bordered w-full" />
            </label>
            <label className="form-control">
              <span className="label-text mb-1 font-medium">Business description</span>
              <textarea
                name="businessDescription"
                rows={3}
                defaultValue={user.businessDescription ?? ""}
                className="textarea textarea-bordered w-full"
              />
            </label>
          </>
        )}
        <button
          type="submit"
          disabled={saving || uploadingImage}
          className="btn btn-primary"
        >
          {saving || uploadingImage ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            "Save changes"
          )}
        </button>
      </form>
    </div>
  );
}
