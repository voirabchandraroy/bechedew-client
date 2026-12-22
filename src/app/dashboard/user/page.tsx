"use client";

import { Heart, ListOrdered, MessageSquareHeart, Wallet } from "lucide-react";
import OverviewPanel from "@/components/OverviewPanel";

export default function UserOverviewPage() {
  return (
    <OverviewPanel
      title="My Overview"
      analyticsPath="/analytics/user"
      recentOrdersHref="/dashboard/user/orders"
      stats={[
        { label: "Total orders", keys: ["totalOrders", "orders", "orderCount"], icon: <ListOrdered className="h-5 w-5" /> },
        { label: "Total spent", keys: ["totalSpent", "spent", "totalAmount", "revenue"], icon: <Wallet className="h-5 w-5" />, money: true },
        { label: "Wishlist items", keys: ["wishlistCount", "wishlist", "totalWishlist"], icon: <Heart className="h-5 w-5" /> },
        { label: "Reviews given", keys: ["totalReviews", "reviews", "reviewCount"], icon: <MessageSquareHeart className="h-5 w-5" /> },
      ]}
    />
  );
}
