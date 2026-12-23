"use client";

import WishlistPanel from "@/components/WishlistPanel";
import { PageHeader } from "@/components/ui";

export default function UserWishlistPage() {
  return (
    <div>
      <PageHeader title="My Wishlist" subtitle="Items you saved for later." />
      <WishlistPanel />
    </div>
  );
}
