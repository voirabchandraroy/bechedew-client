"use client";

import { Suspense, use } from "react";
import ListingForm from "@/components/ListingForm";
import { ErrorState, PageHeader, Spinner } from "@/components/ui";
import { apiGet } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Listing } from "@/lib/types";

function EditListingInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const listing = useApiData(async () => {
    const res = await apiGet<Listing | { listing: Listing }>(`/listings/${id}`);
    const data = res.data as Listing & { listing?: Listing };
    return data?.listing ?? data;
  }, [id]);

  if (listing.loading) return <Spinner label="Loading listing..." />;
  if (listing.error || !listing.data) {
    return <ErrorState message={listing.error ?? "Listing not found"} onRetry={listing.refetch} />;
  }

  return (
    <div className="max-w-4xl">
      <PageHeader title="Edit Listing" subtitle={listing.data.title} />
      <ListingForm existing={listing.data} />
    </div>
  );
}

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Spinner label="Loading listing..." />}>
      <EditListingInner params={params} />
    </Suspense>
  );
}
