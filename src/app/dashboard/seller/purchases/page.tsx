"use client";

import OrdersPanel from "@/components/OrdersPanel";
import { PageHeader } from "@/components/ui";

export default function SellerPurchasesPage() {
  return (
    <div>
      <PageHeader title="My Purchases" subtitle="Items you bought from other sellers." />
      <OrdersPanel detailBase="/dashboard/seller/purchases" />
    </div>
  );
}
