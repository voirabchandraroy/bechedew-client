"use client";

import { ListOrdered, Package, Store, Users, Wallet } from "lucide-react";
import OverviewPanel from "@/components/OverviewPanel";

export default function AdminOverviewPage() {
  return (
    <OverviewPanel
      title="Admin Overview"
      analyticsPath="/analytics/admin"
      recentOrdersHref="/dashboard/admin/orders"
      showCategories
      stats={[
        { label: "Total users", keys: ["totalUsers", "users", "userCount"], icon: <Users className="h-5 w-5" /> },
        { label: "Total sellers", keys: ["totalSellers", "sellers", "sellerCount"], icon: <Store className="h-5 w-5" /> },
        { label: "Total listings", keys: ["totalListings", "listings", "listingCount"], icon: <Package className="h-5 w-5" /> },
        { label: "Total orders", keys: ["totalOrders", "orders", "orderCount"], icon: <ListOrdered className="h-5 w-5" /> },
        { label: "Total revenue", keys: ["totalRevenue", "revenue", "totalAmount"], icon: <Wallet className="h-5 w-5" />, money: true },
      ]}
    />
  );
}
