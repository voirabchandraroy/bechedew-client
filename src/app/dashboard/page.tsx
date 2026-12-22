"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Spinner } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";

export default function DashboardRedirectPage() {
  const { user, isPending, profileLoading } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (profileLoading) return;
    router.replace(`/dashboard/${user.role}`);
  }, [isPending, user, profileLoading, router]);

  return <Spinner label="Opening your dashboard..." />;
}
