"use client";

import SellerApplicationPanel from "@/components/SellerApplication";
import { PageHeader } from "@/components/ui";

export default function UserBecomeSellerPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Become a Seller"
        subtitle="Apply to sell your pre-owned goods on Bechedaw.com."
      />
      <SellerApplicationPanel />
    </div>
  );
}
