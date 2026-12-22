"use client";

import { BadgeCheck, Clock, Store, XCircle } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { apiGet, apiPost, formatDate } from "@/lib/api";
import { useApiData, useCurrentUser } from "@/lib/hooks";
import type { SellerApplication as Application } from "@/lib/types";
import { Spinner } from "./ui";

export default function SellerApplicationPanel() {
  const { user, isPending } = useCurrentUser();
  const [submitting, setSubmitting] = useState(false);

  const application = useApiData(
    async () => {
      try {
        const res = await apiGet<Application | { application: Application }>(
          "/seller-applications/me",
          true,
        );
        const data = res.data as Application & { application?: Application };
        return data?.application ?? data ?? null;
      } catch {
        return null;
      }
    },
    [user?.id],
    !!user,
  );

  if (isPending) return <Spinner />;
  if (!user) {
    return (
      <div className="rounded-2xl border border-base-300 bg-base-100 p-8 text-center">
        <Store className="mx-auto h-10 w-10 text-primary" />
        <h2 className="mt-3 text-xl font-bold">Login to apply as a seller</h2>
        <p className="mt-1 text-sm text-base-content/60">
          You need an account before applying. Registration is free.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/login" className="btn btn-primary btn-sm">Login</Link>
          <Link href="/register" className="btn btn-outline btn-sm">Register</Link>
        </div>
      </div>
    );
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="rounded-2xl border border-success/40 bg-success/5 p-8 text-center">
        <BadgeCheck className="mx-auto h-10 w-10 text-success" />
        <h2 className="mt-3 text-xl font-bold">You are an approved seller</h2>
        <p className="mt-1 text-sm text-base-content/60">
          Start listing your pre-owned goods from your seller dashboard.
        </p>
        <Link href="/dashboard/seller/listings/create" className="btn btn-primary btn-sm mt-5">
          Create a listing
        </Link>
      </div>
    );
  }

  if (application.loading) return <Spinner label="Checking application status..." />;

  const app = application.data;
  const status = (app?.status ?? "").toLowerCase();

  if (app && status === "pending") {
    return (
      <div className="rounded-2xl border border-warning/40 bg-warning/5 p-8 text-center">
        <Clock className="mx-auto h-10 w-10 text-warning" />
        <h2 className="mt-3 text-xl font-bold">Application under review</h2>
        <p className="mt-1 text-sm text-base-content/60">
          Your seller application{app.businessName ? ` for “${app.businessName}”` : ""}
          {app.createdAt ? ` (submitted ${formatDate(app.createdAt)})` : ""} is waiting
          for admin approval. We will notify you once it is reviewed.
        </p>
      </div>
    );
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSubmitting(true);
    try {
      await apiPost("/seller-applications", {
        businessName: String(form.get("businessName") ?? "").trim(),
        businessDescription: String(form.get("businessDescription") ?? "").trim(),
        phone: String(form.get("phone") ?? "").trim(),
        address: String(form.get("address") ?? "").trim(),
      });
      toast.success("Seller application submitted for admin review");
      application.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Application failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm lg:p-8">
      {app && status === "rejected" && (
        <div role="alert" className="alert alert-error mb-5 text-sm">
          <XCircle className="h-5 w-5" />
          Your previous application was rejected. You can update your details and apply again.
        </div>
      )}
      <h2 className="text-xl font-bold">Seller application</h2>
      <p className="mt-1 text-sm text-base-content/60">
        Tell us about your shop. An admin will review and approve your seller account.
      </p>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="form-control">
          <span className="label-text mb-1 font-medium">Business / shop name</span>
          <input
            name="businessName"
            required
            defaultValue={user.businessName ?? ""}
            className="input input-bordered w-full"
            placeholder="Your shop name"
          />
        </label>
        <label className="form-control">
          <span className="label-text mb-1 font-medium">Business description</span>
          <textarea
            name="businessDescription"
            rows={3}
            defaultValue={user.businessDescription ?? ""}
            className="textarea textarea-bordered w-full"
            placeholder="What do you plan to sell?"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Phone</span>
            <input
              name="phone"
              required
              defaultValue={user.phone ?? ""}
              className="input input-bordered w-full"
              placeholder="01XXXXXXXXX"
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Address</span>
            <input
              name="address"
              defaultValue={user.address ?? ""}
              className="input input-bordered w-full"
              placeholder="Area, city"
            />
          </label>
        </div>
        <button type="submit" disabled={submitting} className="btn btn-primary w-full sm:w-auto">
          {submitting ? <span className="loading loading-spinner loading-sm" /> : "Submit application"}
        </button>
      </form>
    </div>
  );
}
