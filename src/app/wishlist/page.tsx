"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import WishlistPanel from "@/components/WishlistPanel";
import { PageHeader, Spinner } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";

export default function WishlistPage() {
  const { user, isPending } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !user) router.push("/login");
  }, [isPending, user, router]);

  if (isPending || !user) return <Spinner />;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <PageHeader title="My Wishlist" subtitle="Items you saved for later." />
      <WishlistPanel />
    </section>
  );
}
