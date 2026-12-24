"use client";

import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton,
} from "@/components/ui";
import {
  apiDelete, apiGet, asArray, conditionLabel, formatDate, formatPrice, refName,
} from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Listing } from "@/lib/types";

export default function SellerListingsPage() {
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const listings = useApiData(async () => {
    const res = await apiGet<unknown>("/listings/my", true);
    return asArray<Listing>(res.data);
  });

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/listings/${deleteTarget._id}`);
      toast.success("Listing deleted");
      setDeleteTarget(null);
      listings.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Listings"
        subtitle="Manage the items you are selling."
        action={
          <Link href="/dashboard/seller/listings/create" className="btn btn-primary btn-sm">
            <PlusCircle className="h-4 w-4" /> Create listing
          </Link>
        }
      />

      {listings.loading ? (
        <TableSkeleton />
      ) : listings.error ? (
        <ErrorState message={listings.error} onRetry={listings.refetch} />
      ) : !listings.data?.length ? (
        <EmptyState
          title="No listings yet"
          message="Create your first listing and it will go to the admin for approval."
          action={
            <Link href="/dashboard/seller/listings/create" className="btn btn-primary btn-sm">
              Create listing
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[900px]">
            <thead>
              <tr>
                <th>Item</th><th>Category</th><th>Price</th><th>Stock</th><th>Condition</th>
                <th>Status</th><th>Views</th><th>Posted</th><th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.data.map((listing) => (
                <tr key={listing._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {listing.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={listing.images[0]} alt="" className="h-12 w-16 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-base-200 text-xs text-base-content/40">No image</span>
                      )}
                      <span className="max-w-[220px] truncate font-medium">{listing.title}</span>
                    </div>
                  </td>
                  <td>{refName(listing.categoryId ?? listing.category, "—")}</td>
                  <td className="font-semibold">{formatPrice(listing.price)}</td>
                  <td>{listing.quantity ?? 1}</td>
                  <td>{conditionLabel(listing.condition)}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge status={listing.status} />
                      {listing.isFeatured && <span className="badge badge-secondary badge-sm">Featured</span>}
                    </div>
                  </td>
                  <td>{listing.views ?? 0}</td>
                  <td className="whitespace-nowrap">{formatDate(listing.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/listings/${listing._id}`} className="btn btn-outline btn-xs" title="View">
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <Link href={`/dashboard/seller/listings/${listing._id}/edit`} className="btn btn-outline btn-xs" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        onClick={() => setDeleteTarget(listing)}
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
        open={!!deleteTarget}
        title="Delete this listing?"
        message={`“${deleteTarget?.title ?? ""}” will be permanently removed.`}
        confirmLabel="Yes, delete"
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
