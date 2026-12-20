"use client";

import {
  Bell, Heart, LayoutDashboard, ListOrdered, LogOut, Menu,
  Package, Search, Store, User, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiGet, asArray } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { useCurrentUser } from "@/lib/hooks";
import type { AppNotification } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, isPending, dashboardPath } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [unread, setUnread] = useState(0);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    apiGet<unknown>("/notifications", true)
      .then((res) => {
        if (cancelled) return;
        const list = asArray<AppNotification>(res.data);
        setUnread(list.filter((n) => !(n.isRead ?? n.read)).length);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId, pathname]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/browse?search=${encodeURIComponent(q)}` : "/browse");
  };

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out successfully");
    router.push("/");
    router.refresh();
  };

  const wishlistHref = user?.role === "user" ? "/dashboard/user/wishlist" : "/wishlist";
  const ordersHref =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : user?.role === "admin"
        ? "/dashboard/admin/orders"
        : "/dashboard/user/orders";
  const profileHref = user ? `/dashboard/${user.role}/profile` : "/login";

  return (
    <header className="sticky top-0 z-50 border-b border-orange-900/10 bg-white/88 shadow-[0_8px_30px_rgba(124,45,18,0.07)] backdrop-blur-xl print:hidden">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-primary to-orange-950 text-lg font-bold text-primary-content shadow-lg shadow-orange-900/20 ring-1 ring-white/40">
            B
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            Bechedaw<span className="text-primary">.com</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 rounded-full border border-orange-900/10 bg-orange-50/80 p-1 font-medium lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-1.5 text-sm transition ${pathname === link.href ? "bg-primary text-primary-content shadow-sm" : "text-base-content/70 hover:bg-white hover:text-primary"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden max-w-xs flex-1 md:flex">
          <label className="input input-bordered flex w-full items-center gap-2 rounded-full border-orange-900/15 bg-orange-50/70 shadow-inner">
            <Search className="h-4 w-4 opacity-50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings..."
              className="grow"
              aria-label="Search listings"
            />
          </label>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {isPending ? (
            <span className="loading loading-spinner loading-sm" />
          ) : user ? (
            <>
              <Link href={wishlistHref} className="btn btn-ghost btn-circle btn-sm" aria-label="Wishlist" title="Wishlist">
                <Heart className="h-5 w-5" />
              </Link>
              <Link href="/notifications" className="btn btn-ghost btn-circle btn-sm" aria-label="Notifications" title="Notifications">
                <span className="indicator">
                  <Bell className="h-5 w-5" />
                  {user && unread > 0 && (
                    <span className="badge badge-primary badge-xs indicator-item">
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </span>
              </Link>

              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                  <div className="w-9 rounded-full bg-primary text-primary-content">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt={user.name} />
                    ) : (
                      <span className="flex h-full items-center justify-center font-bold">
                        {user.name?.charAt(0)?.toUpperCase() ?? "U"}
                      </span>
                    )}
                  </div>
                </div>
                <ul tabIndex={0} className="menu dropdown-content z-50 mt-2 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
                  <li className="menu-title">
                    <span className="flex items-center gap-2 text-base-content">
                      {user.name}
                      <span className="badge badge-secondary badge-sm capitalize">{user.role}</span>
                    </span>
                    <span className="text-xs font-normal text-base-content/50">{user.email}</span>
                  </li>
                  <li>
                    <Link href={dashboardPath}>
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                  </li>
                  {user.role === "seller" && (
                    <li>
                      <Link href="/dashboard/seller/listings">
                        <Store className="h-4 w-4" /> My Listings
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link href={ordersHref}>
                      <ListOrdered className="h-4 w-4" /> My Orders
                    </Link>
                  </li>
                  {user.role !== "admin" && (
                    <li>
                      <Link href={profileHref}>
                        <User className="h-4 w-4" /> Profile
                      </Link>
                    </li>
                  )}
                  <li>
                    <button onClick={handleLogout}>
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm rounded-full">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm rounded-full px-4 shadow-md shadow-orange-900/20">Register</Link>
            </>
          )}

          <button
            className="btn btn-ghost btn-circle btn-sm lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-base-300 bg-base-100 px-4 pb-4 lg:hidden">
          <form onSubmit={submitSearch} className="py-3 md:hidden">
            <label className="input input-bordered flex w-full items-center gap-2 rounded-full border-orange-900/15 bg-orange-50/70 shadow-inner">
              <Search className="h-4 w-4 opacity-50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings..."
                className="grow"
                aria-label="Search listings"
              />
            </label>
          </form>
          <nav className="flex flex-col font-medium">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-2 py-2.5 hover:bg-base-200">
                {link.label}
              </Link>
            ))}
            <Link href="/become-seller" className="flex items-center gap-2 rounded-lg px-2 py-2.5 hover:bg-base-200">
              <Package className="h-4 w-4" /> Become a Seller
            </Link>
            {user && (
              <Link href={dashboardPath} className="rounded-lg px-2 py-2.5 hover:bg-base-200">
                Dashboard
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
