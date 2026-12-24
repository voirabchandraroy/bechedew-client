"use client";

import { Truck } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { orderAmount, orderListing, orderQuantity } from "@/components/OrdersPanel";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton,
} from "@/components/ui";
import { apiGet, apiPatch, asArray, formatDate, formatPrice, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Order } from "@/lib/types";

export default function SellerSalesPage() {
  const [shipTarget, setShipTarget] = useState<Order | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const sales = useApiData(async () => {
    const res = await apiGet<unknown>("/orders/sales", true);
    return asArray<Order>(res.data);
  });

  const act = async (path: string, success: string) => {
    setBusy(true);
    try {
      await apiPatch(path);
      toast.success(success);
      setShipTarget(null);
      setCancelTarget(null);
      sales.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Sales" subtitle="Orders buyers placed for your listings." />

      {sales.loading ? (
        <TableSkeleton />
      ) : sales.error ? (
        <ErrorState message={sales.error} onRetry={sales.refetch} />
      ) : !sales.data?.length ? (
        <EmptyState
          title="No sales yet"
          message="When buyers order your listings, the orders will appear here for shipping."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[920px]">
            <thead>
              <tr>
                <th>Item</th><th>Buyer</th><th>Qty</th><th>Amount</th><th>Status</th>
                <th>Payment</th><th>Ship to</th><th>Date</th><th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.data.map((order) => {
                const listing = orderListing(order);
                const status = (order.status ?? "").toLowerCase();
                const paid = (order.paymentStatus ?? "").toLowerCase() === "paid";
                const canShip =
                  paid && ["confirmed", "processing"].includes(status);
                const canCancel = ["pending", "processing", "confirmed"].includes(status);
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
                        <span className="max-w-[200px] truncate font-medium">{listing?.title ?? "Listing"}</span>
                      </div>
                    </td>
                    <td>{refName(order.buyerId, "Buyer")}</td>
                    <td>{orderQuantity(order)}</td>
                    <td className="font-semibold">{formatPrice(orderAmount(order))}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td><StatusBadge status={order.paymentStatus ?? "unpaid"} /></td>
                    <td className="max-w-[180px] truncate" title={order.shippingAddress}>
                      {order.shippingAddress ?? "—"}
                    </td>
                    <td className="whitespace-nowrap">{formatDate(order.createdAt)}</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {canShip && (
                          <button onClick={() => setShipTarget(order)} className="btn btn-primary btn-xs">
                            <Truck className="h-3.5 w-3.5" /> Ship
                          </button>
                        )}
                        {canCancel && (
                          <button onClick={() => setCancelTarget(order)} className="btn btn-error btn-outline btn-xs">
                            Cancel
                          </button>
                        )}
                        {!canShip && !canCancel && (
                          <span className="text-xs text-base-content/40">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!shipTarget}
        title="Mark as shipped?"
        message="The buyer will be notified that their order is on the way."
        confirmLabel="Yes, ship it"
        loading={busy}
        onConfirm={() => shipTarget && act(`/orders/${shipTarget._id}/ship`, "Order marked as shipped")}
        onCancel={() => setShipTarget(null)}
      />
      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel this order?"
        message="The order will be cancelled and the buyer notified."
        confirmLabel="Yes, cancel order"
        loading={busy}
        onConfirm={() => cancelTarget && act(`/orders/${cancelTarget._id}/cancel`, "Order cancelled")}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
