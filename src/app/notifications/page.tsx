"use client";

import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { apiGet, apiPatch, asArray, formatDate } from "@/lib/api";
import { useApiData, useCurrentUser } from "@/lib/hooks";
import type { AppNotification } from "@/lib/types";

// পুরনো notification-এ ভুল route থাকতে পারে, সেগুলো সঠিক page-এ পাঠাও।
function normalizeLink(link: string, role: string): string {
  if (link === "/dashboard/seller/orders") return "/dashboard/seller/sales";
  if (link === "/dashboard/seller/reviews") return "/dashboard/seller/listings";
  if (link === "/dashboard/admin/seller-applications") return "/dashboard/admin/sellers";
  if (link === "/dashboard/user/orders" && role === "seller") {
    return "/dashboard/seller/purchases";
  }
  if (link === "/dashboard/user/orders" && role === "admin") {
    return "/dashboard/admin/orders";
  }
  return link;
}

export default function NotificationsPage() {
  const { user, isPending } = useCurrentUser();
  const router = useRouter();
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    if (!isPending && !user) router.push("/login");
  }, [isPending, user, router]);

  const notifications = useApiData(
    async () => {
      const res = await apiGet<unknown>("/notifications", true);
      return asArray<AppNotification>(res.data);
    },
    [user?.id],
    !!user,
  );

  if (isPending || !user) return <Spinner />;

  const unread = (notifications.data ?? []).filter((n) => !(n.isRead ?? n.read)).length;

  const markRead = async (id: string) => {
    try {
      await apiPatch(`/notifications/${id}/read`);
      notifications.refetch();
    } catch {
      /* silent: list refresh will show real state */
    }
  };

  const markAll = async () => {
    setMarkingAll(true);
    try {
      await apiPatch("/notifications/read-all");
      toast.success("All notifications marked as read");
      notifications.refetch();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update notifications");
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader
        title="Notifications"
        subtitle={unread ? `${unread} unread notification(s)` : "You are all caught up."}
        action={
          unread > 0 ? (
            <button onClick={markAll} disabled={markingAll} className="btn btn-outline btn-sm">
              {markingAll ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <><CheckCheck className="h-4 w-4" /> Mark all read</>
              )}
            </button>
          ) : undefined
        }
      />

      {notifications.loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : notifications.error ? (
        <ErrorState message={notifications.error} onRetry={notifications.refetch} />
      ) : !notifications.data?.length ? (
        <EmptyState
          title="No notifications yet"
          message="Order updates, approvals and other alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.data.map((n) => {
            const isRead = n.isRead ?? n.read ?? false;
            const content = (
              <div
                className={`flex items-start gap-4 rounded-2xl border p-4 ${
                  isRead ? "border-base-300 bg-base-100" : "border-primary/40 bg-orange-50"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-base-200 text-primary">
                  <Bell className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  {n.title && <p className="font-semibold">{n.title}</p>}
                  <p className="text-sm text-base-content/70">{n.message ?? n.title ?? "Notification"}</p>
                  <p className="mt-1 text-xs text-base-content/50">{formatDate(n.createdAt)}</p>
                </div>
                {!isRead && <span className="badge badge-primary badge-sm shrink-0">New</span>}
              </div>
            );
            return n.link ? (
              <Link key={n._id} href={normalizeLink(n.link, user.role)} onClick={() => void markRead(n._id)} className="block">
                {content}
              </Link>
            ) : (
              <button key={n._id} onClick={() => void markRead(n._id)} className="block w-full text-left">
                {content}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
