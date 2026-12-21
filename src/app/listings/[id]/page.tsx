"use client";

import {
  BadgeCheck, CalendarDays, Eye, Heart, MapPin, ShoppingCart, Tag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, Suspense, use, useEffect, useState } from "react";
import toast from "react-hot-toast";
import QuantitySelector from "@/components/QuantitySelector";
import { EmptyState, ErrorState, Spinner, Stars } from "@/components/ui";
import {
  apiGet, apiPost, conditionLabel, formatDate, formatPrice, refId, refName,
} from "@/lib/api";
import { useApiData, useCurrentUser } from "@/lib/hooks";
import type { Listing, Order, Review, UserProfile } from "@/lib/types";

function ListingDetailsInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isPending } = useCurrentUser();
  const [activeImage, setActiveImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const [buying, setBuying] = useState(false);
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState(1);

  const listing = useApiData(async () => {
    const res = await apiGet<Listing | { listing: Listing }>(`/listings/${id}`);
    const data = res.data as Listing & { listing?: Listing };
    return data?.listing ?? data;
  }, [id]);

  useEffect(() => {
    if (!user) return;
    apiGet<unknown>("/users/me/wishlist", true)
      .then((res) => {
        const items = Array.isArray(res.data) ? res.data : [];
        setWishlisted(
          items.some((item) =>
            typeof item === "string" ? item === id : refId(item) === id,
          ),
        );
      })
      .catch(() => undefined);
  }, [user?.id, id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (listing.loading) return <Spinner label="Loading listing..." />;
  if (listing.error || !listing.data) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14">
        <ErrorState
          message={listing.error ?? "Listing not found"}
          onRetry={listing.refetch}
        />
        <div className="mt-6 text-center">
          <Link href="/browse" className="btn btn-primary btn-sm">Back to browse</Link>
        </div>
      </section>
    );
  }

  const item = listing.data;
  const seller =
    item.sellerId && typeof item.sellerId === "object"
      ? (item.sellerId as UserProfile)
      : item.seller && typeof item.seller === "object"
        ? (item.seller as UserProfile)
        : null;
  const sellerId = refId(item.sellerId ?? item.seller);
  const isOwn = !!user && (user.id === sellerId || user._id === sellerId);
  const categoryName = refName(item.categoryId ?? item.category);
  const images = item.images?.length ? item.images : [];
  const reviews: Review[] = item.reviews ?? [];
  const availableStock = item.quantity ?? 1;
  const sold =
    ["sold", "completed"].includes((item.status ?? "").toLowerCase()) ||
    availableStock <= 0;
  const selectedQuantity = Math.min(Math.max(quantity, 1), Math.max(availableStock, 1));
  const totalPrice = item.price * selectedQuantity;

  const toggleWishlist = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      await apiPost(`/users/me/wishlist/${id}`);
      setWishlisted((w) => !w);
      toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Wishlist update failed");
    }
  };

  const startBuy = () => {
    if (!user) {
      toast.error("Please login to buy this item");
      router.push("/login");
      return;
    }
    if (!address && user.address) setAddress(user.address);
    setBuyOpen(true);
  };

  const confirmBuy = async (e: FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.error("Please enter a shipping address");
      return;
    }
    setBuying(true);
    try {
      const res = await apiPost<{ order?: Order; checkoutUrl?: string }>(
        "/orders",
        { listingId: id, quantity: selectedQuantity, shippingAddress: address.trim() },
      );
      const checkoutUrl = res.data?.checkoutUrl;
      if (checkoutUrl) {
        toast.success("Redirecting to secure checkout...");
        window.location.assign(checkoutUrl);
        return;
      }
      toast.success("Order placed successfully");
      setBuyOpen(false);
      router.push(
        user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order");
    } finally {
      setBuying(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <nav className="breadcrumbs mb-6 text-sm">
        <ul>
          <li><Link href="/">Home</Link></li>
          <li><Link href="/browse">Browse</Link></li>
          <li className="max-w-[240px] truncate">{item.title}</li>
        </ul>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-base-300 bg-base-200">
            {images[activeImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[activeImage]} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-base-content/40">No image available</div>
            )}
            <span className="badge absolute left-4 top-4 border-none bg-amber-100 font-medium text-amber-800">
              {conditionLabel(item.condition)}
            </span>
            {sold && <span className="badge badge-neutral absolute right-4 top-4">Sold</span>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${i === activeImage ? "border-primary" : "border-transparent"}`}
                  aria-label={`View image ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl font-bold leading-tight">{item.title}</h1>
          <p className="mt-3 text-3xl font-bold text-primary">{formatPrice(item.price)}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {categoryName && (
              <p className="flex items-center gap-2 rounded-xl bg-base-100 border border-base-300 px-3 py-2.5">
                <Tag className="h-4 w-4 text-primary" /> {categoryName}
              </p>
            )}
            {item.location && (
              <p className="flex items-center gap-2 rounded-xl bg-base-100 border border-base-300 px-3 py-2.5">
                <MapPin className="h-4 w-4 text-primary" /> {item.location}
              </p>
            )}
            <p className="flex items-center gap-2 rounded-xl bg-base-100 border border-base-300 px-3 py-2.5">
              <CalendarDays className="h-4 w-4 text-primary" /> Posted {formatDate(item.createdAt)}
            </p>
            {item.views !== undefined && (
              <p className="flex items-center gap-2 rounded-xl bg-base-100 border border-base-300 px-3 py-2.5">
                <Eye className="h-4 w-4 text-primary" /> {item.views} views
              </p>
            )}
            <p className="flex items-center gap-2 rounded-xl bg-base-100 border border-base-300 px-3 py-2.5">
              <ShoppingCart className="h-4 w-4 text-primary" />
              {availableStock > 0 ? `${availableStock} available in stock` : "Out of stock"}
            </p>
          </div>

          {!sold && (
            <div className="mt-6 flex flex-wrap items-end gap-5 rounded-2xl border border-base-300 bg-base-100 p-4">
              <QuantitySelector
                label="Quantity"
                value={selectedQuantity}
                onChange={setQuantity}
                min={1}
                max={availableStock}
                helperText={`${availableStock} available`}
              />
              <div>
                <p className="text-sm text-base-content/60">
                  {formatPrice(item.price)} × {selectedQuantity}
                </p>
                <p className="text-2xl font-bold text-primary">
                  Total: {formatPrice(totalPrice)}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={startBuy}
              disabled={isOwn || sold || isPending}
              className="btn btn-primary btn-lg flex-1"
            >
              <ShoppingCart className="h-5 w-5" />
              {sold ? "Sold Out" : isOwn ? "This is your listing" : "Buy Now"}
            </button>
            <button onClick={toggleWishlist} className="btn btn-outline btn-lg" aria-label="Toggle wishlist">
              <Heart className={`h-5 w-5 ${wishlisted ? "fill-red-500 text-red-500" : ""}`} />
              {wishlisted ? "Wishlisted" : "Wishlist"}
            </button>
          </div>

          {/* Seller card */}
          <div className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5">
            <h2 className="mb-3 font-semibold">Seller</h2>
            <div className="flex items-center gap-4">
              <div className="avatar placeholder">
                <div className="w-14 rounded-full bg-secondary text-secondary-content">
                  {seller?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={seller.image} alt={seller.name} />
                  ) : (
                    <span className="text-xl font-bold">
                      {(seller?.businessName ?? seller?.name ?? "S").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold">
                  {seller?.businessName ?? seller?.name ?? "Bechedaw seller"}
                  <BadgeCheck className="h-4 w-4 text-secondary" />
                </p>
                {item.sellerRating !== undefined ? (
                  <p className="mt-1 flex items-center gap-2 text-sm text-base-content/60">
                    <Stars rating={item.sellerRating} />
                    {item.sellerRating.toFixed(1)}
                    {item.reviewCount !== undefined && ` (${item.reviewCount} reviews)`}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-base-content/60">Verified seller</p>
                )}
                {seller?.businessDescription && (
                  <p className="mt-1 text-sm text-base-content/60">{seller.businessDescription}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mt-10 rounded-2xl border border-base-300 bg-base-100 p-6">
        <h2 className="mb-3 text-xl font-bold">Description</h2>
        <p className="whitespace-pre-wrap leading-relaxed text-base-content/80">
          {item.description || "The seller has not added a description for this item."}
        </p>
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold">
          Seller Reviews{item.reviewCount !== undefined && ` (${item.reviewCount})`}
        </h2>
        {reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            message="This seller has not received any reviews yet. Reviews appear after buyers receive their orders."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article key={review._id} className="rounded-2xl border border-base-300 bg-base-100 p-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{refName(review.buyerId ?? review.userId, "Buyer")}</p>
                  <span className="text-xs text-base-content/50">{formatDate(review.createdAt)}</span>
                </div>
                <div className="mt-2"><Stars rating={review.rating} /></div>
                {review.comment && (
                  <p className="mt-2 text-sm leading-relaxed text-base-content/80">{review.comment}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Buy modal */}
      {buyOpen && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Confirm your order</h3>
            <p className="mt-1 text-sm text-base-content/60">
              {item.title} — {formatPrice(item.price)} × {selectedQuantity} ={" "}
              <span className="font-bold text-primary">{formatPrice(totalPrice)}</span>
            </p>
            <form onSubmit={confirmBuy} className="mt-4 space-y-4">
              <QuantitySelector
                label="Quantity"
                value={selectedQuantity}
                onChange={setQuantity}
                min={1}
                max={availableStock}
                helperText={`${availableStock} available in stock`}
              />
              <label className="form-control">
                <span className="label-text mb-1 font-medium">Shipping address</span>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  rows={3}
                  placeholder="House, road, area, city, postal code"
                  className="textarea textarea-bordered w-full"
                />
              </label>
              <div className="modal-action">
                <button type="button" className="btn btn-ghost" onClick={() => setBuyOpen(false)} disabled={buying}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={buying}>
                  {buying ? <span className="loading loading-spinner loading-sm" /> : "Proceed to Payment"}
                </button>
              </div>
            </form>
          </div>
          <button className="modal-backdrop" onClick={() => setBuyOpen(false)} aria-label="Close" />
        </div>
      )}
    </section>
  );
}

export default function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Spinner label="Loading listing..." />}>
      <ListingDetailsInner params={params} />
    </Suspense>
  );
}
