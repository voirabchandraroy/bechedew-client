"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}


function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.554V9h3.565v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Thanks for subscribing to Bechedaw updates!");
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden border-t border-orange-300/20 bg-gradient-to-br from-stone-950 via-neutral to-orange-950 text-neutral-content print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-primary to-orange-950 text-lg font-bold text-primary-content shadow-lg shadow-black/25">
              B
            </span>
            <span className="text-xl font-bold">
              Bechedaw<span className="text-orange-400">.com</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-neutral-content/70">
            Your community marketplace for pre-owned goods. Buy and sell with
            verified sellers, moderated listings and secure payments.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { label: "Facebook", href: "https://www.facebook.com", icon: <FacebookIcon className="h-4 w-4" /> },
              { label: "Instagram", href: "https://www.instagram.com", icon: <InstagramIcon className="h-4 w-4" /> },
              { label: "LinkedIn", href: "https://www.linkedin.com", icon: <LinkedinIcon className="h-4 w-4" /> },
              { label: "X", href: "https://x.com", icon: <XLogo className="h-4 w-4" /> },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-primary"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        <nav>
          <h3 className="mb-4 font-semibold">Quick Links</h3>
          <ul className="space-y-2.5 text-sm text-neutral-content/70">
            <li><Link href="/browse" className="hover:text-white">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/become-seller" className="hover:text-white">Become a Seller</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
          </ul>
        </nav>

        <nav>
          <h3 className="mb-4 font-semibold">Company</h3>
          <ul className="space-y-2.5 text-sm text-neutral-content/70">
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
          </ul>
          <ul className="mt-5 space-y-2.5 text-sm text-neutral-content/70">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" /> support@bechedaw.com</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" /> +880 1XXX-XXXXXX</li>
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 font-semibold">Stay Updated</h3>
          <p className="text-sm text-neutral-content/70">
            Get the latest deals and new listings in your inbox.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="input input-bordered w-full bg-white/10 text-white placeholder:text-neutral-content/50"
              aria-label="Email for newsletter"
            />
            <button type="submit" className="btn btn-primary shrink-0">
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-neutral-content/60">
        © Bechedaw.com — Community Buy &amp; Sell Marketplace. All rights reserved.
      </div>
    </footer>
  );
}
