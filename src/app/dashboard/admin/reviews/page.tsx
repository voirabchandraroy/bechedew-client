"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, Stars, TableSkeleton,
} from "@/components/ui";
import { apiDelete, apiGet, asArray, formatDate, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Review } from "@/lib/types";

export default function AdminReviewsPage() {
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);

  const reviews = useApiData(async () => {
    const res = await apiGet<unknown>("/admin/reviews", true);
    return asArray<Review>(res.data);
  });

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await apiDelete(`/admin/reviews/${deleteTarget._id}`);
      toast.success("Review deleted");
      setDeleteTarget(null);
      reviews.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Reviews" subtitle="Moderate buyer reviews across the marketplace." />

      {reviews.loading ? (
        <TableSkeleton />
      ) : reviews.error ? (
        <ErrorState message={reviews.error} onRetry={reviews.refetch} />
      ) : !reviews.data?.length ? (
        <EmptyState title="No reviews yet" message="Buyer reviews will appear here for moderation." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[820px]">
            <thead>
              <tr>
                <th>Buyer</th><th>Seller</th><th>Rating</th><th>Comment</th>
                <th>Date</th><th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.data.map((review) => (
                <tr key={review._id}>
                  <td className="font-medium">{refName(review.buyerId ?? review.userId, "Buyer")}</td>
                  <td>{refName(review.sellerId, "Seller")}</td>
                  <td><Stars rating={review.rating} size={14} /></td>
                  <td className="max-w-[320px]">
                    <p className="line-clamp-2 text-sm text-base-content/80">
                      {review.comment || "—"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(review.createdAt)}</td>
                  <td className="text-right">
                    <button
                      onClick={() => setDeleteTarget(review)}
                      className="btn btn-error btn-outline btn-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this review?"
        message="The review will be permanently removed from the seller's profile."
        confirmLabel="Yes, delete"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
