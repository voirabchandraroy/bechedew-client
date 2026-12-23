"use client";

import { CheckCircle2, CreditCard, Printer, Star } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { orderAmount, orderListing, orderQuantity } from "./OrdersPanel";
import { ConfirmModal, ErrorState, PageHeader, Spinner, StatusBadge } from "./ui";
import {
  apiGet, apiPatch, apiPost, formatDate, formatPrice, refName,
} from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Order } from "@/lib/types";

const TIMELINE = ["pending", "paid", "shipped", "delivered"];

function timelineIndex(order: Order): number {
  const status = (order.status ?? "").toLowerCase();
  if (status === "delivered" || status === "completed") return 3;
  if (status === "shipped") return 2;
  if ((order.paymentStatus ?? "").toLowerCase() === "paid" || status === "processing") return 1;
  return 0;
}

export default function OrderDetail({
  orderId,
  backHref,
}: {
  orderId: string;
  backHref: string;
}) {
  const [busy, setBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewed, setReviewed] = useState(false);

  const order = useApiData(async () => {
    const res = await apiGet<Order | { order: Order }>(`/orders/${orderId}`, true);
    const data = res.data as Order & { order?: Order };
    return data?.order ?? data;
  }, [orderId]);

  if (order.loading) return <Spinner label="Loading order..." />;
  if (order.error || !order.data) {
    return <ErrorState message={order.error ?? "Order not found"} onRetry={order.refetch} />;
  }

  const data = order.data;
  const listing = orderListing(data);
  const status = (data.status ?? "").toLowerCase();
  const cancelled = ["cancelled", "canceled", "refunded"].includes(status);
  const delivered = ["delivered", "completed"].includes(status);
  const unpaid = (data.paymentStatus ?? "").toLowerCase() !== "paid";
  const step = timelineIndex(data);

  const act = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(success);
      order.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const payNow = async () => {
    setBusy(true);
    try {
      const res = await apiPost<{ checkoutUrl?: string }>(`/orders/${orderId}/checkout`);
      if (res.data?.checkoutUrl) window.location.assign(res.data.checkoutUrl);
      else toast.error("Checkout link was not returned by the server");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await apiPost("/reviews", {
        orderId,
        rating,
        comment: String(form.get("comment") ?? "").trim(),
      });
      toast.success("Thanks for your review!");
      setReviewed(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Order Details"
        subtitle={`Order #${data._id.slice(-8)} · placed ${formatDate(data.createdAt)}`}
        action={
          <div className="flex gap-2 print:hidden">
            <Link href={backHref} className="btn btn-outline btn-sm">Back to orders</Link>
            <button onClick={() => window.print()} className="btn btn-primary btn-sm">
              <Printer className="h-4 w-4" /> Print receipt
            </button>
          </div>
        }
      />

      <div className="print-area rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-base-300 pb-4">
          <div>
            <p className="text-xl font-bold">
              Bechedaw<span className="text-primary">.com</span> receipt
            </p>
            <p className="text-sm text-base-content/60">Order #{data._id}</p>
          </div>
          <div className="flex gap-2">
            <StatusBadge status={data.status} />
            <StatusBadge status={data.paymentStatus ?? "unpaid"} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {listing?.images?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={listing.images[0]} alt={listing.title} className="h-28 w-36 rounded-xl object-cover" />
          ) : (
            <span className="flex h-28 w-36 items-center justify-center rounded-xl bg-base-200 text-sm text-base-content/40">No image</span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold">{listing?.title ?? "Listing"}</h2>
            <p className="mt-1 text-sm text-base-content/60">
              Seller: {refName(data.sellerId, "Bechedaw seller")}
            </p>
            <p className="mt-1 text-sm text-base-content/60">
              Quantity: {orderQuantity(data)}
              {listing?.price !== undefined &&
                ` × ${formatPrice(listing.price)}`}
            </p>
            {data.shippingAddress && (
              <p className="mt-1 text-sm text-base-content/60">
                Ship to: {data.shippingAddress}
              </p>
            )}
          </div>
          <p className="text-2xl font-bold text-primary">{formatPrice(orderAmount(data))}</p>
        </div>

        {/* Timeline */}
        {!cancelled ? (
          <ul className="steps steps-horizontal mt-8 w-full">
            {TIMELINE.map((label, i) => (
              <li key={label} className={`step capitalize ${i <= step ? "step-primary" : ""}`}>
                {label}
              </li>
            ))}
          </ul>
        ) : (
          <div role="alert" className="alert alert-error mt-8 text-sm">
            This order was {status}. {status === "refunded" ? "The payment has been refunded." : ""}
          </div>
        )}

        <dl className="mt-8 grid gap-3 border-t border-base-300 pt-5 text-sm sm:grid-cols-2">
          <div className="flex justify-between"><dt className="text-base-content/60">Order date</dt><dd className="font-medium">{formatDate(data.createdAt)}</dd></div>
          <div className="flex justify-between"><dt className="text-base-content/60">Last updated</dt><dd className="font-medium">{formatDate(data.updatedAt)}</dd></div>
          <div className="flex justify-between"><dt className="text-base-content/60">Quantity</dt><dd className="font-medium">{orderQuantity(data)}</dd></div>
          <div className="flex justify-between"><dt className="text-base-content/60">Payment status</dt><dd className="font-medium capitalize">{data.paymentStatus ?? "unpaid"}</dd></div>
          <div className="flex justify-between"><dt className="text-base-content/60">Total paid</dt><dd className="font-bold">{formatPrice(orderAmount(data))}</dd></div>
        </dl>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        {unpaid && !cancelled && (
          <button onClick={payNow} disabled={busy} className="btn btn-primary">
            {busy ? <span className="loading loading-spinner loading-sm" /> : <><CreditCard className="h-4 w-4" /> Pay now</>}
          </button>
        )}
        {status === "shipped" && (
          <button
            onClick={() => act(() => apiPatch(`/orders/${orderId}/delivered`), "Marked as delivered")}
            disabled={busy}
            className="btn btn-success"
          >
            <CheckCircle2 className="h-4 w-4" /> Mark as delivered
          </button>
        )}
        {["pending", "processing"].includes(status) && (
          <button onClick={() => setCancelOpen(true)} disabled={busy} className="btn btn-error btn-outline">
            Cancel order
          </button>
        )}
      </div>

      {/* Review form */}
      {delivered && !reviewed && (
        <form
          onSubmit={submitReview}
          className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-6 print:hidden"
        >
          <h2 className="text-lg font-bold">Rate your seller</h2>
          <p className="mt-1 text-sm text-base-content/60">
            Your review helps other buyers shop with confidence.
          </p>
          <div className="mt-4 flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`${value} stars`}
                className="btn btn-ghost btn-sm btn-square"
              >
                <Star className={`h-6 w-6 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-base-300"}`} />
              </button>
            ))}
          </div>
          <textarea
            name="comment"
            rows={3}
            placeholder="How was the item and the seller?"
            className="textarea textarea-bordered mt-3 w-full"
          />
          <button type="submit" disabled={busy} className="btn btn-primary mt-4">
            {busy ? <span className="loading loading-spinner loading-sm" /> : "Submit review"}
          </button>
        </form>
      )}
      {reviewed && (
        <div role="alert" className="alert alert-success mt-6 print:hidden">
          <CheckCircle2 className="h-5 w-5" /> Review submitted. Thank you!
        </div>
      )}

      <ConfirmModal
        open={cancelOpen}
        title="Cancel this order?"
        message="The order will be cancelled and the item will become available again."
        confirmLabel="Yes, cancel order"
        loading={busy}
        onConfirm={async () => {
          await act(() => apiPatch(`/orders/${orderId}/cancel`), "Order cancelled");
          setCancelOpen(false);
        }}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
}
