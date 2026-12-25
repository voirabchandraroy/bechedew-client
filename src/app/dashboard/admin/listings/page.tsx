"use client";

import { Check, Eye, Star, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton,
} from "@/components/ui";
import {
  apiDelete, apiGet, apiPatch, asArray, formatDate, formatPrice, refName,
} from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Listing } from "@/lib/types";

type ConfirmState =
  | { kind: "status"; listing: Listing; status: "approved" | "rejected" }
  | { kind: "delete"; listing: Listing }
  | null;

export default function AdminListingsPage() {
  const [filter, setFilter] = useState("");
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const listings = useApiData(async () => {
    const res = await apiGet<unknown>("/admin/listings", true);
    return asArray<Listing>(res.data);
  });

  const visible = (listings.data ?? []).filter(
    (l) => !filter || (l.status ?? "").toLowerCase() === filter,
  );

  const toggleFeature = async (listing: Listing) => {
    setBusyId(listing._id);
    try {
      await apiPatch(`/admin/listings/${listing._id}/feature`);
      toast.success(
        listing.isFeatured ? "Removed from featured" : "Marked as featured",
      );
      listings.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  const run = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.kind === "status") {
        await apiPatch(`/admin/listings/${confirm.listing._id}/status`, {
          status: confirm.status,
        });
        toast.success(`Listing ${confirm.status}`);
      } else {
        await apiDelete(`/admin/listings/${confirm.listing._id}`);
        toast.success("Listing deleted");
      }
      setConfirm(null);
      listings.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Manage Listings"
        subtitle="Approve, reject, feature or delete marketplace listings."
        action={
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="select select-bordered select-sm bg-base-100"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
        }
      />

      {listings.loading ? (
        <TableSkeleton />
      ) : listings.error ? (
        <ErrorState message={listings.error} onRetry={listings.refetch} />
      ) : !visible.length ? (
        <EmptyState title="No listings found" message="No listings match this status filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[920px]">
            <thead>
              <tr>
                <th>Item</th><th>Seller</th><th>Category</th><th>Price</th><th>Stock</th>
                <th>Status</th><th>Posted</th><th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((listing) => (
                <tr key={listing._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {listing.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={listing.images[0]} alt="" className="h-12 w-16 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-base-200 text-xs text-base-content/40">No image</span>
                      )}
                      <span className="max-w-[210px] truncate font-medium">{listing.title}</span>
                    </div>
                  </td>
                  <td>{refName(listing.sellerId ?? listing.seller, "Seller")}</td>
                  <td>{refName(listing.categoryId ?? listing.category, "—")}</td>
                  <td className="font-semibold">{formatPrice(listing.price)}</td>
                  <td>{listing.quantity ?? 1}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge status={listing.status} />
                      {listing.isFeatured && (
                        <span className="badge badge-secondary badge-sm">Featured</span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(listing.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/listings/${listing._id}`} className="btn btn-outline btn-xs" title="View">
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      {(listing.status ?? "").toLowerCase() !== "approved" && (
                        <button
                          onClick={() => setConfirm({ kind: "status", listing, status: "approved" })}
                          className="btn btn-success btn-xs"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}
                      {(listing.status ?? "").toLowerCase() !== "rejected" && (
                        <button
                          onClick={() => setConfirm({ kind: "status", listing, status: "rejected" })}
                          className="btn btn-error btn-outline btn-xs"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}
                      <button
                        onClick={() => toggleFeature(listing)}
                        disabled={busyId === listing._id}
                        className={`btn btn-xs ${listing.isFeatured ? "btn-secondary" : "btn-outline"}`}
                        title={listing.isFeatured ? "Remove from featured" : "Mark as featured"}
                      >
                        {busyId === listing._id ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <Star className={`h-3.5 w-3.5 ${listing.isFeatured ? "fill-current" : ""}`} />
                        )}
                      </button>
                      <button
                        onClick={() => setConfirm({ kind: "delete", listing })}
                        className="btn btn-error btn-outline btn-xs"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!confirm}
        title={
          confirm?.kind === "delete"
            ? "Delete this listing?"
            : confirm
              ? `${confirm.status === "approved" ? "Approve" : "Reject"} this listing?`
              : ""
        }
        message={
          confirm?.kind === "delete"
            ? `“${confirm.listing.title}” will be permanently removed.`
            : "The seller will be notified of this decision."
        }
        confirmLabel="Yes, continue"
        loading={busy}
        onConfirm={run}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
