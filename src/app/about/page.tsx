import { BadgeCheck, Bot, CreditCard, ShieldCheck } from "lucide-react";
import Link from "next/link";

const VALUES = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Sellers apply and are approved by our admin team before they can list anything." },
  { icon: ShieldCheck, title: "Moderated listings", text: "Every listing is reviewed, so buyers see honest descriptions and fair prices." },
  { icon: CreditCard, title: "Secure payments", text: "Payments run through Stripe with full order tracking from checkout to delivery." },
  { icon: Bot, title: "AI assistance", text: "Our Bechedaw Assistant helps you find the right pre-owned item in seconds." },
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14">
      <div className="text-center">
        <span className="badge badge-secondary badge-lg mb-4">About Bechedaw.com</span>
        <h1 className="text-3xl font-bold lg:text-5xl">
          A trusted neighbourhood bazaar, <span className="text-primary">online</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-base-content/70">
          Bechedaw.com is a community buy &amp; sell marketplace for pre-owned
          goods. We help people give their unused items a second life while
          buyers find quality products at honest prices — with verified
          sellers, moderated listings and secure payments at every step.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {VALUES.map((value) => (
          <div key={value.title} className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-base-200 text-secondary">
              <value.icon className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">{value.title}</h2>
            <p className="mt-1.5 leading-relaxed text-base-content/60">{value.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-primary px-6 py-10 text-center text-primary-content">
        <h2 className="text-2xl font-bold lg:text-3xl">Ready to buy or sell?</h2>
        <p className="mx-auto mt-2 max-w-xl opacity-90">
          Join the community today — browse listings or apply to become a verified seller.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/browse" className="btn border-none bg-white text-primary hover:bg-orange-50">
            Explore Listings
          </Link>
          <Link href="/become-seller" className="btn btn-outline border-white text-white hover:bg-white/10">
            Become a Seller
          </Link>
        </div>
      </div>
    </section>
  );
}
