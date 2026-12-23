"use client";

import Link from "next/link";
import { EmptyState, ErrorState, PageHeader, Stars, TableSkeleton } from "@/components/ui";
import { apiGet, asArray, formatDate, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Review } from "@/lib/types";

export default function UserReviewsPage() {
  const reviews = useApiData(async () => {
    const res = await apiGet<unknown>("/reviews/my", true);
    return asArray<Review>(res.data);
  });

  return (
    <div>
      <PageHeader title="My Reviews" subtitle="Reviews you have written for sellers." />
      {reviews.loading ? (
        <TableSkeleton />
      ) : reviews.error ? (
        <ErrorState message={reviews.error} onRetry={reviews.refetch} />
      ) : !reviews.data?.length ? (
        <EmptyState
          title="No reviews yet"
          message="After an order is delivered, you can review the seller from the order details page."
          action={<Link href="/dashboard/user/orders" className="btn btn-primary btn-sm">View my orders</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.data.map((review) => (
            <article key={review._id} className="rounded-2xl border border-base-300 bg-base-100 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">
                  {refName(review.sellerId, "Seller")}
                </p>
                <span className="text-xs text-base-content/50">{formatDate(review.createdAt)}</span>
              </div>
              <div className="mt-2"><Stars rating={review.rating} /></div>
              {review.comment && (
                <p className="mt-2 text-sm leading-relaxed text-base-content/80">{review.comment}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
