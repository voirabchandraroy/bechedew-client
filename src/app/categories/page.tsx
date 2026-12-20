"use client";

import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState } from "@/components/ui";
import { apiGet, asArray } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Category } from "@/lib/types";

export default function CategoriesPage() {
  const categories = useApiData(async () => {
    const res = await apiGet<unknown>("/categories");
    return asArray<Category>(res.data);
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold lg:text-4xl">All Categories</h1>
        <p className="mt-2 text-base-content/60">
          Pick a category to see pre-owned listings from verified sellers.
        </p>
      </div>

      {categories.loading ? (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : categories.error ? (
        <ErrorState message={categories.error} onRetry={categories.refetch} />
      ) : !categories.data?.length ? (
        <EmptyState title="No categories yet" message="Categories will appear here once the admin adds them." />
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {categories.data.map((cat) => (
            <Link
              key={cat._id}
              href={`/browse?category=${cat._id}`}
              className="flex flex-col items-center rounded-2xl border border-base-300 bg-base-100 p-6 text-center shadow-sm transition hover:border-primary hover:shadow-md"
            >
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cat.image} alt={cat.name} className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-base-200 text-primary">
                  <LayoutGrid className="h-8 w-8" />
                </span>
              )}
              <span className="mt-4 font-semibold">{cat.name}</span>
              {cat.description && (
                <span className="mt-1 line-clamp-2 text-sm text-base-content/60">{cat.description}</span>
              )}
              {(cat.listingCount ?? cat.count) !== undefined && (
                <span className="badge badge-ghost mt-3">{cat.listingCount ?? cat.count} listings</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
