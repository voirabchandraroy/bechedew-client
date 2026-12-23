"use client";

import { Suspense, use } from "react";
import OrderDetail from "@/components/OrderDetail";
import { Spinner } from "@/components/ui";

function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <OrderDetail orderId={id} backHref="/dashboard/seller/purchases" />;
}

export default function SellerPurchaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Spinner label="Loading order..." />}>
      <Inner params={params} />
    </Suspense>
  );
}
