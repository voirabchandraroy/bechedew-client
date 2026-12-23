"use client";

import { CreditCard, Eye } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { ConfirmModal, EmptyState, ErrorState, StatusBadge, TableSkeleton } from "./ui";
import { apiGet, apiPatch, apiPost, asArray, formatDate, formatPrice, refId, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Listing, Order } from "@/lib/types";

export function orderListing(order: Order): Listing | null {
  const ref = order.listingId ?? order.listing;
  return ref && typeof ref === "object" ? (ref as Listing) : null;
}

export function orderQuantity(order: Order): number {
  return order.quantity ?? 1;
}

export function orderAmount(order: Order): number {
  return order.amount ?? order.totalAmount ?? order.price ?? orderListing(order)?.price ?? 0;
}

/** Buyer orders list — reused by user orders and seller purchases. */
export default function OrdersPanel({ detailBase }: { detailBase: string }) {
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const orders = useApiData(async () => {
    const res = await apiGet<unknown>("/orders/my", true);
    return asArray<Order>(res.data);
  });

  const payNow = async (order: Order) => {
    setBusyId(order._id);
    try {
      const res = await apiPost<{ checkoutUrl?: string }>(`/orders/${order._id}/checkout`);
      if (res.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
        return;
      }
      toast.error("Checkout link was not returned by the server");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusyId(null);
    }
  };

  const cancelOrder = async () => {
    if (!cancelTarget) return;
    setBusyId(cancelTarget._id);
    try {
      await apiPatch(`/orders/${cancelTarget._id}/cancel`);
      toast.success("Order cancelled");
      setCancelTarget(null);
      orders.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setBusyId(null);
    }
  };

  if (orders.loading) return <TableSkeleton />;
  if (orders.error) return <ErrorState message={orders.error} onRetry={orders.refetch} />;
  if (!orders.data?.length) {
    return (
      <EmptyState
        title="No orders yet"
        message="When you buy something on Bechedaw, your orders will appear here."
        action={<Link href="/browse" className="btn btn-primary btn-sm">Browse listings</Link>}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
        <table className="table min-w-[720px]">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Amount</th>
              <th>Order status</th>
              <th>Payment</th>
              <th>Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.data.map((order) => {
              const listing = orderListing(order);
              const status = (order.status ?? "").toLowerCase();
              const unpaid = (order.paymentStatus ?? "").toLowerCase() !== "paid";
              const cancellable = ["pending", "processing"].includes(status);
              return (
                <tr key={order._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {listing?.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={listing.images[0]} alt="" className="h-12 w-16 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-base-200 text-xs text-base-content/40">No image</span>
                      )}
                      <div className="min-w-0">
                        <p className="max-w-[220px] truncate font-medium">
                          {listing?.title ?? refName(order.listingId, "Listing")}
                        </p>
                        <p className="text-xs text-base-content/50">#{order._id.slice(-8)}</p>
                      </div>
                    </div>
                  </td>
                  <td>{orderQuantity(order)}</td>
                  <td className="font-semibold">{formatPrice(orderAmount(order))}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td><StatusBadge status={order.paymentStatus ?? "unpaid"} /></td>
                  <td className="whitespace-nowrap">{formatDate(order.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {unpaid && status !== "cancelled" && (
                        <button
                          onClick={() => payNow(order)}
                          disabled={busyId === order._id}
                          className="btn btn-primary btn-xs"
                        >
                          {busyId === order._id ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <><CreditCard className="h-3.5 w-3.5" /> Pay now</>
                          )}
                        </button>
                      )}
                      <Link href={`${detailBase}/${order._id}`} className="btn btn-outline btn-xs">
                        <Eye className="h-3.5 w-3.5" /> Details
                      </Link>
                      {cancellable && (
                        <button
                          onClick={() => setCancelTarget(order)}
                          className="btn btn-error btn-outline btn-xs"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel this order?"
        message="The order will be cancelled and the item will become available again. This cannot be undone."
        confirmLabel="Yes, cancel order"
        loading={busyId === cancelTarget?._id}
        onConfirm={cancelOrder}
        onCancel={() => setCancelTarget(null)}
      />
    </>
  );
}

export { refId };
