"use client";

import { BadgeCheck, CreditCard, ShieldCheck, Store } from "lucide-react";
import SellerApplicationPanel from "@/components/SellerApplication";

const PERKS = [
  { icon: Store, title: "Free listings", text: "List unlimited pre-owned items with photos at no cost." },
  { icon: BadgeCheck, title: "Verified badge", text: "Approved sellers get a trust badge buyers look for." },
  { icon: CreditCard, title: "Secure payments", text: "Get paid through Stripe with full order tracking." },
  { icon: ShieldCheck, title: "Moderated marketplace", text: "Fair, reviewed listings keep the community trusted." },
];

export default function BecomeSellerPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <div className="mb-10 text-center">
        <span className="badge badge-secondary badge-lg mb-4">Sell on Bechedaw</span>
        <h1 className="text-3xl font-bold lg:text-4xl">Become a Seller</h1>
        <p className="mx-auto mt-2 max-w-2xl text-base-content/60">
          Turn your unused items into income. Apply below — our admin team
          reviews every seller to keep the marketplace trusted.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {PERKS.map((perk) => (
            <div key={perk.title} className="rounded-2xl border border-base-300 bg-base-100 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-base-200 text-secondary">
                <perk.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-semibold">{perk.title}</h2>
              <p className="mt-1 text-sm text-base-content/60">{perk.text}</p>
            </div>
          ))}
        </div>
        <SellerApplicationPanel />
      </div>
    </section>
  );
}
