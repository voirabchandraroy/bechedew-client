"use client";

import {
  BarChart3, Bell, Heart, LayoutDashboard, ListOrdered, LogOut, Menu,
  MessageSquareHeart, Package, PlusCircle, Receipt, ShoppingBag, Store,
  Tags, User, Users, Wallet, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { signOut } from "@/lib/auth-client";
import { useCurrentUser } from "@/lib/hooks";
import type { Role } from "@/lib/types";
import { Spinner } from "./ui";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

const icon = (Icon: typeof LayoutDashboard) => <Icon className="h-5 w-5" />;

function navFor(role: Role): NavItem[] {
  if (role === "admin") {
    return [
      { href: "/dashboard/admin", label: "Overview", icon: icon(LayoutDashboard) },
      { href: "/dashboard/admin/users", label: "Users", icon: icon(Users) },
      { href: "/dashboard/admin/sellers", label: "Sellers", icon: icon(Store) },
      { href: "/dashboard/admin/listings", label: "Listings", icon: icon(Package) },
      { href: "/dashboard/admin/categories", label: "Categories", icon: icon(Tags) },
      { href: "/dashboard/admin/orders", label: "Orders", icon: icon(ListOrdered) },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: icon(Receipt) },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: icon(MessageSquareHeart) },
      { href: "/dashboard/admin/profile", label: "Profile", icon: icon(User) },
    ];
  }
  if (role === "seller") {
    return [
      { href: "/dashboard/seller", label: "Overview", icon: icon(LayoutDashboard) },
      { href: "/dashboard/seller/listings", label: "My Listings", icon: icon(Package) },
      { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: icon(PlusCircle) },
      { href: "/dashboard/seller/sales", label: "Sales", icon: icon(Wallet) },
      { href: "/dashboard/seller/purchases", label: "My Purchases", icon: icon(ShoppingBag) },
      { href: "/dashboard/seller/profile", label: "Profile", icon: icon(User) },
    ];
  }
  return [
    { href: "/dashboard/user", label: "Overview", icon: icon(LayoutDashboard) },
    { href: "/dashboard/user/orders", label: "My Orders", icon: icon(ListOrdered) },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: icon(Heart) },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: icon(MessageSquareHeart) },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: icon(Store) },
    { href: "/dashboard/user/profile", label: "Profile", icon: icon(User) },
  ];
}

export default function DashboardShell({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const { user, isPending, profileLoading } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    // Wait for the fresh /users/me role before judging access, so a newly
    // approved/promoted user is not bounced by a stale session role.
    if (profileLoading) return;
    if (user.role !== role) router.replace("/unauthorized");
  }, [isPending, user, profileLoading, role, router]);

  if (isPending || !user || user.role !== role) {
    return <Spinner label="Loading dashboard..." />;
  }

  const items = navFor(role);
  const isActive = (href: string) =>
    href === `/dashboard/${role}`
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-stone-950 via-neutral to-orange-950 text-neutral-content shadow-2xl shadow-stone-950/10">
      <div className="border-b border-white/10 px-5 py-5">
        <p className="text-xs uppercase tracking-wider text-neutral-content/50">
          {role} dashboard
        </p>
        <p className="mt-1 truncate font-semibold">{user.name}</p>
        <p className="truncate text-sm text-neutral-content/60">{user.email}</p>
        {role === "seller" && (
          <span className="badge badge-warning badge-sm mt-2 capitalize">
            {user.sellerStatus ?? "pending"}
          </span>
        )}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-medium transition ${
              isActive(item.href)
                ? "bg-gradient-to-r from-primary to-orange-700 text-primary-content shadow-lg shadow-orange-950/25"
                : "text-neutral-content/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
        <Link
          href="/notifications"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-medium text-neutral-content/80 transition hover:bg-white/10 hover:text-white"
        >
          <Bell className="h-5 w-5" /> Notifications
        </Link>
      </nav>
      <div className="border-t border-white/10 p-3">
        <button
          onClick={async () => {
            await signOut();
            toast.success("Logged out successfully");
            router.push("/");
            router.refresh();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 font-medium text-neutral-content/80 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1400px] items-stretch">
      {/* Desktop sidebar */}
      <aside className="sticky top-[65px] hidden h-[calc(100dvh-65px)] w-64 shrink-0 lg:block print:hidden">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden print:hidden">
          <button
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          />
          <aside className="absolute left-0 top-0 h-full w-72 shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">
        <div className="mb-5 flex items-center gap-3 lg:hidden print:hidden">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open dashboard menu"
          >
            <Menu className="h-4 w-4" /> Menu
          </button>
          <span className="flex items-center gap-2 font-semibold capitalize">
            <BarChart3 className="h-4 w-4 text-primary" /> {role} dashboard
          </span>
          {drawerOpen && <X className="hidden" />}
        </div>
        {children}
      </div>
    </div>
  );
}
