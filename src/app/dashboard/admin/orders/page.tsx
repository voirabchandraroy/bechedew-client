"use client";

import { Undo2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { orderAmount, orderListing, orderQuantity } from "@/components/OrdersPanel";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton,
} from "@/components/ui";
import { apiGet, apiPatch, asArray, formatDate, formatPrice, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Order } from "@/lib/types";

export default function AdminOrdersPage() {
  const [filter, setFilter] = useState("");
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const orders = useApiData(async () => {
    const res = await apiGet<unknown>("/admin/orders", true);
    return asArray<Order>(res.data);
  });

  const visible = (orders.data ?? []).filter(
    (o) => !filter || (o.status ?? "").toLowerCase() === filter,
  );

  const refund = async () => {
    if (!refundTarget) return;
    setBusy(true);
    try {
      await apiPatch(`/admin/orders/${refundTarget._id}/refund`);
      toast.success("Order refunded");
      setRefundTarget(null);
      orders.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Refund failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="All Orders"
        subtitle="Monitor every order and issue refunds when needed."
        action={
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="select select-bordered select-sm bg-base-100"
            aria-label="Filter by order status"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        }
      />

      {orders.loading ? (
        <TableSkeleton />
      ) : orders.error ? (
        <ErrorState message={orders.error} onRetry={orders.refetch} />
      ) : !visible.length ? (
        <EmptyState title="No orders found" message="No orders match this status filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[900px]">
            <thead>
              <tr>
                <th>Item</th><th>Buyer</th><th>Seller</th><th>Qty</th><th>Amount</th>
                <th>Status</th><th>Payment</th><th>Date</th><th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((order) => {
                const listing = orderListing(order);
                const paid = (order.paymentStatus ?? "").toLowerCase() === "paid";
                const refunded = (order.status ?? "").toLowerCase() === "refunded";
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
                        <div>
                          <p className="max-w-[200px] truncate font-medium">{listing?.title ?? "Listing"}</p>
                          <p className="text-xs text-base-content/50">#{order._id.slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td>{refName(order.buyerId, "Buyer")}</td>
                    <td>{refName(order.sellerId, "Seller")}</td>
                    <td>{orderQuantity(order)}</td>
                    <td className="font-semibold">{formatPrice(orderAmount(order))}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td><StatusBadge status={order.paymentStatus ?? "unpaid"} /></td>
                    <td className="whitespace-nowrap">{formatDate(order.createdAt)}</td>
                    <td className="text-right">
                      {paid && !refunded ? (
                        <button
                          onClick={() => setRefundTarget(order)}
                          className="btn btn-error btn-outline btn-xs"
                        >
                          <Undo2 className="h-3.5 w-3.5" /> Refund
                        </button>
                      ) : (
                        <span className="text-xs text-base-content/40">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!refundTarget}
        title="Refund this order?"
        message={`The buyer will be refunded ${formatPrice(refundTarget ? orderAmount(refundTarget) : 0)} to their original payment method.`}
        confirmLabel="Yes, refund"
        loading={busy}
        onConfirm={refund}
        onCancel={() => setRefundTarget(null)}
      />
    </div>
  );
}
