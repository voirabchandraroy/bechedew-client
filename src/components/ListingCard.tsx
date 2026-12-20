"use client";

import { ArrowRight, Heart, MapPin, PackageCheck, Tag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { apiPost, conditionLabel, formatPrice, refName } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { Listing } from "@/lib/types";

export default function ListingCard({
  listing,
  wishlisted: initialWishlisted,
  onWishlistChange,
}: {
  listing: Listing;
  wishlisted?: boolean;
  onWishlistChange?: (listingId: string, wishlisted: boolean) => void;
}) {
  const { data: session } = useSession();
  const [wishlisted, setWishlisted] = useState(initialWishlisted ?? false);
  const [busy, setBusy] = useState(false);

  const image = listing.images?.[0];
  const categoryName = refName(listing.categoryId ?? listing.category);
  const stock = listing.quantity ?? 1;

  const toggleWishlist = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await apiPost(`/users/me/wishlist/${listing._id}`);
      const next = !wishlisted;
      setWishlisted(next);
      onWishlistChange?.(listing._id, next);
      toast.success(next ? "Added to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Wishlist update failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="surface-card surface-card-hover group flex h-full flex-col overflow-hidden rounded-[1.35rem]">
      <div className="relative aspect-[4/3] bg-base-200">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-base-content/40">
            No image
          </div>
        )}
        <span className="badge absolute left-3 top-3 border-none bg-amber-100 font-medium text-amber-800">
          {conditionLabel(listing.condition)}
        </span>
        {listing.isFeatured && (
          <span className="badge badge-secondary absolute bottom-3 left-3">Featured</span>
        )}
        {stock <= 0 && (
          <span className="badge badge-neutral absolute bottom-3 right-3">Sold Out</span>
        )}
        {session && (
          <button
            onClick={toggleWishlist}
            disabled={busy}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="btn btn-circle btn-sm absolute right-3 top-3 border-none bg-white/90 shadow hover:bg-white"
          >
            <Heart
              className={`h-4 w-4 ${wishlisted ? "fill-red-500 text-red-500" : "text-base-content/60"}`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 min-h-12 text-[1.05rem] font-bold leading-snug tracking-tight">{listing.title}</h3>
        <p className="mt-2 text-2xl font-extrabold tracking-tight text-primary">{formatPrice(listing.price)}</p>
        <div className="mt-2 space-y-1 text-sm text-base-content/60">
          {categoryName && (<p className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5 text-secondary" /> {categoryName}</p>)}
          {listing.location && (
            <p className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {listing.location}
            </p>
          )}
          <p className={`flex items-center gap-1.5 font-medium ${stock > 0 ? "text-secondary" : "text-error"}`}><PackageCheck className="h-3.5 w-3.5" /> {stock > 0 ? `${stock} available` : "Out of stock"}</p>
        </div>
        <div className="flex-1" />
        <Link
          href={`/listings/${listing._id}`}
          className="btn btn-primary btn-sm mt-5 w-full rounded-full shadow-md shadow-orange-900/15"
        >
          View Details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
