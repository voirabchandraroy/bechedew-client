"use client";

import { Suspense, use } from "react";
import OrderDetail from "@/components/OrderDetail";
import { Spinner } from "@/components/ui";

function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <OrderDetail orderId={id} backHref={`/dashboard/user/orders/${id}`} />;
}

export default function OrderReceiptPage({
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
