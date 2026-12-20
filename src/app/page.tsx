"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck, Bot, CreditCard, LayoutGrid, MessageSquareHeart,
  PackageCheck, Search, ShieldCheck, ShoppingBag, Store, UserPlus,
} from "lucide-react";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import { CardGridSkeleton, EmptyState, Stars } from "@/components/ui";
import { apiGet, asArray, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Category, Listing, Review } from "@/lib/types";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
} as const;

const STEPS = [
  { icon: UserPlus, title: "Create an account", text: "Register as a buyer, or apply to become a verified seller in minutes." },
  { icon: Search, title: "Find or list items", text: "Browse moderated listings near you, or post your pre-owned goods with photos." },
  { icon: CreditCard, title: "Pay securely", text: "Checkout safely through Stripe. Your payment is protected until delivery." },
  { icon: PackageCheck, title: "Receive & review", text: "Get your item delivered, confirm receipt and rate your seller." },
];

const WHY = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Every seller is reviewed and approved by our admin team before listing." },
  { icon: ShieldCheck, title: "Moderated listings", text: "Listings go through approval, so what you see is real and fairly described." },
  { icon: CreditCard, title: "Secure payments", text: "Stripe-powered checkout keeps your card details safe and payments traceable." },
  { icon: MessageSquareHeart, title: "Honest reviews", text: "Buyers rate sellers after delivery, building trust in the community." },
  { icon: Bot, title: "AI shopping assistant", text: "Describe what you need and our assistant finds matching listings for you." },
];

export default function HomePage() {
  const featured = useApiData(async () => {
    const res = await apiGet<unknown>("/listings/featured");
    return asArray<Listing>(res.data);
  });
  const categories = useApiData(async () => {
    const res = await apiGet<unknown>("/categories");
    return asArray<Category>(res.data);
  });
  const testimonials = useApiData(async () => {
    const res = await apiGet<unknown>("/reviews/testimonials");
    return asArray<Review>(res.data);
  });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-orange-900/10 bg-gradient-to-b from-orange-100/90 via-[#fff7ed] to-base-200">
        <div className="hero-pattern pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 text-center lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl"
          >
            <span className="section-kicker mb-5 shadow-sm">
              Verified sellers · Moderated listings · Secure payment
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Your community marketplace for{" "}
              <span className="bg-gradient-to-r from-primary via-orange-600 to-amber-600 bg-clip-text text-transparent">pre-owned goods</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-base-content/70">
              Sell what you no longer need and discover affordable second-hand
              products from trusted people in your area.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/become-seller" className="btn btn-primary btn-lg rounded-full px-7 shadow-xl shadow-orange-900/20">
                <Store className="h-5 w-5" /> Start Selling
              </Link>
              <Link href="/browse" className="btn btn-outline btn-lg rounded-full border-orange-900/20 bg-white/85 px-7 shadow-sm backdrop-blur hover:border-primary hover:bg-white hover:text-primary">
                <ShoppingBag className="h-5 w-5" /> Explore Listings
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-2 text-sm font-medium text-base-content/70">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-white/75 px-4 py-2 shadow-sm backdrop-blur">
                <ShieldCheck className="h-4 w-4 text-secondary" /> Admin-reviewed sellers
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-900/10 bg-white/75 px-4 py-2 shadow-sm backdrop-blur">
                <BadgeCheck className="h-4 w-4 text-primary" /> Moderated listings
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-900/10 bg-white/75 px-4 py-2 shadow-sm backdrop-blur">
                <CreditCard className="h-4 w-4 text-primary" /> Secure Stripe payment
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <motion.div {...fadeUp} className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Fresh picks</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight">Featured Listings</h2>
            <p className="mt-1 text-base-content/60">Hand-picked deals from verified sellers.</p>
          </div>
          <Link href="/browse" className="btn btn-outline btn-sm rounded-full border-orange-900/20 bg-white/80 hover:border-primary hover:text-primary">View all listings</Link>
        </motion.div>

        {featured.loading ? (
          <CardGridSkeleton count={8} />
        ) : featured.error || !featured.data?.length ? (
          <EmptyState
            title="No featured listings yet"
            message="New items are added every day. Browse all listings to see what's available now."
            action={<Link href="/browse" className="btn btn-primary btn-sm">Browse listings</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.data.slice(0, 8).map((listing, i) => (
              <motion.div
                key={listing._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (i % 4) * 0.08 }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Popular categories */}
      <section className="border-y border-base-300 bg-base-100">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <h2 className="text-3xl font-bold">Popular Categories</h2>
            <p className="mt-1 text-base-content/60">Start with what you are looking for.</p>
          </motion.div>
          {categories.loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-32 w-full rounded-2xl" />
              ))}
            </div>
          ) : !categories.data?.length ? (
            <EmptyState title="Categories coming soon" message="Our team is setting up categories. Check back shortly." />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {categories.data.slice(0, 12).map((cat, i) => (
                <motion.div
                  key={cat._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: (i % 6) * 0.06 }}
                >
                  <Link
                    href={`/browse?category=${cat._id}`}
                    className="surface-card surface-card-hover flex h-full flex-col items-center justify-center gap-2 rounded-[1.35rem] bg-gradient-to-b from-white to-orange-50/80 p-5 text-center"
                  >
                    {cat.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cat.image} alt={cat.name} className="h-14 w-14 rounded-2xl object-cover shadow-md ring-1 ring-orange-900/10" />
                    ) : (
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary shadow-md ring-1 ring-orange-900/10">
                        <LayoutGrid className="h-6 w-6" />
                      </span>
                    )}
                    <span className="font-semibold">{cat.name}</span>
                    {(cat.listingCount ?? cat.count) !== undefined && (
                      <span className="text-xs text-base-content/50">
                        {cat.listingCount ?? cat.count} listings
                      </span>
                    )}
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <motion.div {...fadeUp} className="mb-10 text-center">
          <h2 className="text-3xl font-bold">How It Works</h2>
          <p className="mt-1 text-base-content/60">Buying and selling in four simple steps.</p>
        </motion.div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              {...fadeUp}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="surface-card surface-card-hover relative overflow-hidden rounded-[1.35rem] p-6"
            >
              <span className="absolute right-5 top-4 text-4xl font-bold text-base-300">{i + 1}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-base-200 text-primary">
                <step.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-base-content/60">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="border-y border-base-300 bg-base-100">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <motion.div {...fadeUp} className="mb-10 text-center">
            <h2 className="text-3xl font-bold">Why Choose Bechedaw?</h2>
            <p className="mt-1 text-base-content/60">Built for trust, from listing to delivery.</p>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {WHY.map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeUp}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="surface-card surface-card-hover rounded-[1.35rem] bg-gradient-to-b from-white to-orange-50/70 p-6"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-base-100 text-secondary">
                  <item.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-base-content/60">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (real reviews only) */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <motion.div {...fadeUp} className="mb-10 text-center">
          <h2 className="text-3xl font-bold">What Our Community Says</h2>
          <p className="mt-1 text-base-content/60">Real reviews from real buyers.</p>
        </motion.div>
        {testimonials.loading ? (
          <div className="grid gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-44 w-full rounded-2xl" />
            ))}
          </div>
        ) : !testimonials.data?.length ? (
          <EmptyState
            title="Reviews will appear here soon"
            message="As buyers complete orders and rate their sellers, their reviews will be featured here. Be one of the first to share your experience."
            action={<Link href="/browse" className="btn btn-primary btn-sm">Start shopping</Link>}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.data.slice(0, 6).map((review, i) => (
              <motion.figure
                key={review._id}
                {...fadeUp}
                transition={{ duration: 0.45, delay: (i % 3) * 0.1 }}
                className="surface-card surface-card-hover rounded-[1.35rem] p-6"
              >
                <Stars rating={review.rating} />
                <blockquote className="mt-3 text-sm leading-relaxed text-base-content/80">
                  “{review.comment || "Great experience on Bechedaw."}”
                </blockquote>
                <figcaption className="mt-4 text-sm font-semibold">
                  {refName(review.buyerId ?? review.userId, "Bechedaw buyer")}
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-700 via-primary to-orange-950 px-6 py-12 text-center text-primary-content shadow-2xl shadow-orange-900/25 lg:py-16"
        >
          <h2 className="mx-auto max-w-2xl text-3xl font-bold lg:text-4xl">
            Have something to sell? Turn it into cash today.
          </h2>
          <p className="mx-auto mt-3 max-w-xl opacity-90">
            Join as a verified seller and reach buyers in your community —
            listing is free and approval is quick.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/become-seller" className="btn btn-lg border-none bg-white text-primary hover:bg-orange-50">
              <Store className="h-5 w-5" /> Become a Seller
            </Link>
            <Link href="/browse" className="btn btn-outline btn-lg border-white text-white hover:bg-white/10">
              Browse Listings
            </Link>
          </div>
        </motion.div>
      </section>
    </>
  );
}
