"use client";

import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function SellerProfilePage() {
  return (
    <div>
      <PageHeader title="Seller Profile" subtitle="Update your personal and business information." />
      <ProfileForm business />
    </div>
  );
}
