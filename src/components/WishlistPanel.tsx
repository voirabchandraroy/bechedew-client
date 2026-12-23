"use client";

import Link from "next/link";
import ListingCard from "./ListingCard";
import { CardGridSkeleton, EmptyState, ErrorState } from "./ui";
import { apiGet, asArray } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Listing } from "@/lib/types";

export default function WishlistPanel() {
  const wishlist = useApiData(async () => {
    const res = await apiGet<unknown>("/users/me/wishlist", true);
    return asArray<Listing>(res.data).filter(
      (item) => item && typeof item === "object" && "title" in item,
    );
  });

  if (wishlist.loading) return <CardGridSkeleton count={6} />;
  if (wishlist.error)
    return <ErrorState message={wishlist.error} onRetry={wishlist.refetch} />;
  if (!wishlist.data?.length) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        message="Tap the heart icon on any listing to save it here for later."
        action={<Link href="/browse" className="btn btn-primary btn-sm">Browse listings</Link>}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {wishlist.data.map((listing) => (
        <ListingCard
          key={listing._id}
          listing={listing}
          wishlisted
          onWishlistChange={(_id, stillWishlisted) => {
            if (!stillWishlisted) wishlist.refetch();
          }}
        />
      ))}
    </div>
  );
}
