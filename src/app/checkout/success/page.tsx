"use client";

import { CheckCircle2, Loader2, PackageSearch } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { apiPost } from "@/lib/api";
import { useCurrentUser } from "@/lib/hooks";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") ?? params.get("sessionId");
  const { user } = useCurrentUser();
  const [state, setState] = useState<"verifying" | "done" | "failed">(
    sessionId ? "verifying" : "done",
  );
  const [message, setMessage] = useState("");
  const called = useRef(false);

  useEffect(() => {
    if (!sessionId || called.current) return;
    called.current = true;
    apiPost("/payments/verify-session", { sessionId })
      .then(() => setState("done"))
      .catch((err: unknown) => {
        setState("failed");
        setMessage(
          err instanceof Error
            ? err.message
            : "We could not verify your payment yet.",
        );
      });
  }, [sessionId]);

  const ordersHref =
    user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";

  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      {state === "verifying" ? (
        <>
          <Loader2 className="mx-auto h-14 w-14 animate-spin text-primary" />
          <h1 className="mt-5 text-2xl font-bold">Verifying your payment...</h1>
          <p className="mt-2 text-base-content/60">
            Please wait while we confirm your Stripe checkout session.
          </p>
        </>
      ) : (
        <>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-5 text-3xl font-bold">Payment successful!</h1>
          <p className="mt-2 text-base-content/60">
            Thank you for shopping on Bechedaw.com. The seller will ship your
            item soon — you can track the order from your dashboard.
          </p>
          {state === "failed" && (
            <div role="alert" className="alert alert-warning mt-5 text-left text-sm">
              Payment verification is still pending ({message}). If you were
              charged, your order will update shortly — check your orders page.
            </div>
          )}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href={ordersHref} className="btn btn-primary">
              <PackageSearch className="h-4 w-4" /> View my orders
            </Link>
            <Link href="/browse" className="btn btn-outline">Continue shopping</Link>
          </div>
        </>
      )}
    </section>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24"><span className="loading loading-spinner loading-lg" /></div>}>
      <SuccessInner />
    </Suspense>
  );
}
