"use client";

import Link from "next/link";
import ListingForm from "@/components/ListingForm";
import { PageHeader, Spinner } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";

export default function CreateListingPage() {
  const { user, isPending } = useCurrentUser();
  if (isPending || !user) return <Spinner />;

  if (user.sellerStatus !== "approved") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-warning/40 bg-warning/5 p-10 text-center">
        <h1 className="text-2xl font-bold">Approval required</h1>
        <p className="mt-2 text-base-content/60">
          Your seller account is {user.sellerStatus ?? "pending"}. You can
          create listings once an admin approves your account.
        </p>
        <Link href="/dashboard/seller" className="btn btn-primary btn-sm mt-6">
          Back to overview
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Create Listing"
        subtitle="Your listing will be reviewed by an admin before it goes live."
      />
      <ListingForm />
    </div>
  );
}
