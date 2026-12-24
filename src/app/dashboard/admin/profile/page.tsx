"use client";

import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function AdminProfilePage() {
  return (
    <div>
      <PageHeader title="Admin Profile" subtitle="Update your personal information." />
      <ProfileForm />
    </div>
  );
}
