"use client";

import Link from "next/link";
import { ReactNode } from "react";
import {
  analyticsTotal, CategoryBarChart, DistributionChart, MonthlyChart,
} from "./AnalyticsCharts";
import { orderAmount, orderListing } from "./OrdersPanel";
import { EmptyState, PageHeader, StatCard, StatusBadge } from "./ui";
import { apiGet, asArray, formatDate, formatPrice } from "@/lib/api";
import { useApiData, useCurrentUser } from "@/lib/hooks";
import type { Order } from "@/lib/types";

export interface StatDef {
  label: string;
  keys: string[];
  icon: ReactNode;
  money?: boolean;
  hint?: string;
}

export default function OverviewPanel({
  title,
  analyticsPath,
  stats,
  recentOrdersHref,
  showCategories = false,
  showStatusDistribution = true,
}: {
  title: string;
  analyticsPath: string;
  stats: StatDef[];
  recentOrdersHref?: string;
  showCategories?: boolean;
  showStatusDistribution?: boolean;
}) {
  const { user } = useCurrentUser();
  const analytics = useApiData(async () => {
    const res = await apiGet<unknown>(analyticsPath, true);
    return (res.data ?? {}) as Record<string, unknown>;
  });

  const data = analytics.data ?? {};
  const recentOrders = asArray<Order>(
    (data as Record<string, unknown>).recentOrders,
  );

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={user ? `Welcome back, ${user.name}. Here's what's happening.` : undefined}
      />

      {analytics.loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="skeleton h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const value = analyticsTotal(data, stat.keys);
            return (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.money ? formatPrice(value) : value.toLocaleString()}
                icon={stat.icon}
                hint={stat.hint}
              />
            );
          })}
        </div>
      )}

      {analytics.error && (
        <div role="alert" className="alert alert-warning mt-5 text-sm">
          Analytics could not be loaded ({analytics.error}). Showing empty values.
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Monthly trend</h2>
          {analytics.loading ? (
            <div className="skeleton h-72 w-full" />
          ) : (
            <MonthlyChart data={data} />
          )}
        </div>
        {showStatusDistribution && (
          <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
            <h2 className="mb-4 font-bold">Order status</h2>
            {analytics.loading ? (
              <div className="skeleton h-72 w-full" />
            ) : (
              <DistributionChart
                data={data}
                keys={["statusDistribution", "orderStatusDistribution", "ordersByStatus", "statuses"]}
                emptyTitle="No order data yet"
              />
            )}
          </div>
        )}
        {showCategories && (
          <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
            <h2 className="mb-4 font-bold">Popular categories</h2>
            {analytics.loading ? (
              <div className="skeleton h-72 w-full" />
            ) : (
              <CategoryBarChart data={data} />
            )}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Recent orders</h2>
          {recentOrdersHref && (
            <Link href={recentOrdersHref} className="btn btn-outline btn-xs">
              View all
            </Link>
          )}
        </div>
        {analytics.loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-12 w-full" />
            ))}
          </div>
        ) : !recentOrders.length ? (
          <EmptyState title="No recent orders" message="New orders will show up here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table min-w-[560px]">
              <thead>
                <tr><th>Item</th><th>Amount</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {recentOrders.slice(0, 6).map((order) => (
                  <tr key={order._id}>
                    <td className="max-w-[260px] truncate font-medium">
                      {orderListing(order)?.title ?? `Order #${order._id.slice(-8)}`}
                    </td>
                    <td className="font-semibold">{formatPrice(orderAmount(order))}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td className="whitespace-nowrap">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
