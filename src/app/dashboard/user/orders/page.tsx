"use client";

import OrdersPanel from "@/components/OrdersPanel";
import { PageHeader } from "@/components/ui";

export default function UserOrdersPage() {
  return (
    <div>
      <PageHeader title="My Orders" subtitle="Track, pay for and review your purchases." />
      <OrdersPanel detailBase="/dashboard/user/orders" />
    </div>
  );
}
