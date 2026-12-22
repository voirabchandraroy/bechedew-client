"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { formatPrice } from "@/lib/api";
import { EmptyState } from "./ui";

type Row = Record<string, unknown>;

const COLORS = ["#9A3412", "#0F766E", "#D97706", "#0369A1", "#15803D", "#B91C1C", "#7C2D12"];

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function pick(obj: Row, keys: string[]): unknown {
  for (const key of keys) if (obj[key] !== undefined) return obj[key];
  return undefined;
}

/** Extract a numeric total from many possible analytics shapes. */
export function analyticsTotal(data: unknown, keys: string[]): number {
  if (!data || typeof data !== "object") return 0;
  const root = data as Row;
  const sources: Row[] = [root];
  for (const key of ["totals", "summary", "stats", "overview"]) {
    if (root[key] && typeof root[key] === "object") sources.push(root[key] as Row);
  }
  for (const source of sources) {
    const value = pick(source, keys);
    if (typeof value === "number") return value;
  }
  return 0;
}

export function monthlyTrend(data: unknown): { label: string; orders: number; revenue: number }[] {
  if (!data || typeof data !== "object") return [];
  const root = data as Row;
  const raw = pick(root, [
    "monthlyTrends", "monthlyTrend", "monthly", "trends", "monthlyOrders",
    "monthlyRevenue", "revenueByMonth", "ordersByMonth", "chartData",
  ]);
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, i) => {
    const row = (entry ?? {}) as Row;
    const label = pick(row, ["month", "label", "name", "_id", "date"]);
    return {
      label: typeof label === "string" ? label : `Month ${i + 1}`,
      orders: num(pick(row, ["orders", "orderCount", "count", "totalOrders"])),
      revenue: num(pick(row, ["revenue", "amount", "totalRevenue", "sales", "total"])),
    };
  });
}

export function distribution(
  data: unknown,
  keys: string[],
): { name: string; value: number }[] {
  if (!data || typeof data !== "object") return [];
  const raw = pick(data as Row, keys);
  if (Array.isArray(raw)) {
    return raw.map((entry) => {
      const row = (entry ?? {}) as Row;
      const name = pick(row, ["name", "status", "category", "label", "_id"]);
      return {
        name: typeof name === "string" ? name : "Unknown",
        value: num(pick(row, ["value", "count", "total", "orders", "listings"])),
      };
    }).filter((d) => d.value > 0 || d.name !== "Unknown");
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Row).map(([name, value]) => ({
      name,
      value: num(value),
    }));
  }
  return [];
}

export function MonthlyChart({ data }: { data: unknown }) {
  const rows = monthlyTrend(data);
  if (!rows.length) {
    return <EmptyState title="No monthly data yet" message="Trends will appear once orders start coming in." />;
  }
  const hasRevenue = rows.some((r) => r.revenue > 0);
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7DDD3" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip
            formatter={(value: unknown, name: unknown) =>
              name === "revenue" ? formatPrice(num(value)) : num(value)
            }
          />
          <Legend />
          <Line type="monotone" dataKey="orders" name="Orders" stroke="#9A3412" strokeWidth={2.5} dot={{ r: 3 }} />
          {hasRevenue && (
            <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#0F766E" strokeWidth={2.5} dot={{ r: 3 }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DistributionChart({
  data,
  keys,
  emptyTitle,
}: {
  data: unknown;
  keys: string[];
  emptyTitle: string;
}) {
  const rows = distribution(data, keys);
  if (!rows.length) {
    return <EmptyState title={emptyTitle} message="Data will appear here as activity grows." />;
  }
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" outerRadius={95} label>
            {rows.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBarChart({ data }: { data: unknown }) {
  const rows = distribution(data, [
    "popularCategories", "categories", "categoryStats", "topCategories",
  ]);
  if (!rows.length) {
    return <EmptyState title="No category data yet" message="Popular categories will appear once listings are published." />;
  }
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7DDD3" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={50} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="value" name="Listings / orders" fill="#9A3412" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
