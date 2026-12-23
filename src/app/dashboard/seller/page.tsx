"use client";

import { Clock, ListOrdered, Package, Wallet, XCircle } from "lucide-react";
import Link from "next/link";
import OverviewPanel from "@/components/OverviewPanel";
import { Spinner } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";

export default function SellerOverviewPage() {
  const { user, isPending } = useCurrentUser();
  if (isPending || !user) return <Spinner />;

  if (user.sellerStatus === "pending") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-warning/40 bg-warning/5 p-10 text-center">
        <Clock className="mx-auto h-12 w-12 text-warning" />
        <h1 className="mt-4 text-2xl font-bold">Seller approval pending</h1>
        <p className="mt-2 text-base-content/60">
          Your seller account is waiting for admin approval. Once approved,
          you will be able to create listings and start selling. Meanwhile,
          you can keep shopping as a buyer.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/browse" className="btn btn-primary btn-sm">Browse listings</Link>
          <Link href="/dashboard/seller/purchases" className="btn btn-outline btn-sm">My purchases</Link>
        </div>
      </div>
    );
  }

  if (user.sellerStatus === "rejected") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-error/40 bg-error/5 p-10 text-center">
        <XCircle className="mx-auto h-12 w-12 text-error" />
        <h1 className="mt-4 text-2xl font-bold">Seller application rejected</h1>
        <p className="mt-2 text-base-content/60">
          Unfortunately your seller application was not approved. Please
          contact support if you believe this was a mistake, or update your
          business details and reach out to the admin team.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn btn-primary btn-sm">Contact support</Link>
          <Link href="/dashboard/seller/profile" className="btn btn-outline btn-sm">Update profile</Link>
        </div>
      </div>
    );
  }

  return (
    <OverviewPanel
      title="Seller Overview"
      analyticsPath="/analytics/seller"
      recentOrdersHref="/dashboard/seller/sales"
      stats={[
        { label: "Total listings", keys: ["totalListings", "listings", "listingCount"], icon: <Package className="h-5 w-5" /> },
        { label: "Total sales", keys: ["totalSales", "sales", "orderCount", "totalOrders"], icon: <ListOrdered className="h-5 w-5" /> },
        { label: "Total revenue", keys: ["totalRevenue", "revenue", "earnings", "totalAmount"], icon: <Wallet className="h-5 w-5" />, money: true },
        { label: "Pending orders", keys: ["pendingOrders", "pending", "pendingCount"], icon: <Clock className="h-5 w-5" /> },
      ]}
    />
  );
}
