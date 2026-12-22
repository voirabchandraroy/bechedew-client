"use client";

import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function UserProfilePage() {
  return (
    <div>
      <PageHeader title="My Profile" subtitle="Update your personal information." />
      <ProfileForm />
    </div>
  );
}
