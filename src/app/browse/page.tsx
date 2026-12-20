"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import ListingCard from "@/components/ListingCard";
import { CardGridSkeleton, EmptyState, ErrorState, Pagination } from "@/components/ui";
import { apiGet, asArray, CONDITIONS } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Category, Listing } from "@/lib/types";

const LIMIT = 12;

function BrowseInner() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [condition, setCondition] = useState(params.get("condition") ?? "");
  const [location, setLocation] = useState(params.get("location") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "newest");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Sync when arriving via navbar search / category links.
  const paramSearch = params.get("search") ?? "";
  const paramCategory = params.get("category") ?? "";
  const [prevParams, setPrevParams] = useState({ paramSearch, paramCategory });
  if (prevParams.paramSearch !== paramSearch || prevParams.paramCategory !== paramCategory) {
    setPrevParams({ paramSearch, paramCategory });
    setSearch(paramSearch);
    setCategory(paramCategory);
    setPage(1);
  }

  const categories = useApiData(async () => {
    const res = await apiGet<unknown>("/categories");
    return asArray<Category>(res.data);
  });

  const listings = useApiData(
    async () => {
      const query = new URLSearchParams();
      if (search.trim()) query.set("search", search.trim());
      if (category) query.set("category", category);
      if (minPrice) query.set("minPrice", minPrice);
      if (maxPrice) query.set("maxPrice", maxPrice);
      if (condition) query.set("condition", condition);
      if (location.trim()) query.set("location", location.trim());
      query.set("sort", sort);
      query.set("page", String(page));
      query.set("limit", String(LIMIT));
      const res = await apiGet<unknown>(`/listings?${query.toString()}`);
      return { items: asArray<Listing>(res.data), meta: res.meta };
    },
    [search, category, minPrice, maxPrice, condition, location, sort, page],
  );

  const totalPages =
    listings.data?.meta?.totalPages ??
    (listings.data?.meta?.total
      ? Math.ceil(listings.data.meta.total / LIMIT)
      : listings.data && listings.data.items.length === LIMIT
        ? page + 1
        : page);

  const reset = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setLocation("");
    setSort("newest");
    setPage(1);
  };

  const update = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const filterPanel = (
    <div className="space-y-4">
      <label className="form-control">
        <span className="label-text mb-1 font-medium">Search</span>
        <input
          value={search}
          onChange={(e) => update(setSearch)(e.target.value)}
          placeholder="Phone, sofa, bike..."
          className="input input-bordered w-full"
        />
      </label>
      <label className="form-control">
        <span className="label-text mb-1 font-medium">Category</span>
        <select
          value={category}
          onChange={(e) => update(setCategory)(e.target.value)}
          className="select select-bordered w-full"
        >
          <option value="">All categories</option>
          {(categories.data ?? []).map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </label>
      <div>
        <span className="label-text mb-1 block font-medium">Price range (৳)</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => update(setMinPrice)(e.target.value)}
            placeholder="Min"
            className="input input-bordered w-full"
          />
          <span className="text-base-content/40">–</span>
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => update(setMaxPrice)(e.target.value)}
            placeholder="Max"
            className="input input-bordered w-full"
          />
        </div>
      </div>
      <label className="form-control">
        <span className="label-text mb-1 font-medium">Condition</span>
        <select
          value={condition}
          onChange={(e) => update(setCondition)(e.target.value)}
          className="select select-bordered w-full"
        >
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="form-control">
        <span className="label-text mb-1 font-medium">Location</span>
        <input
          value={location}
          onChange={(e) => update(setLocation)(e.target.value)}
          placeholder="e.g. Dhaka"
          className="input input-bordered w-full"
        />
      </label>
      <button onClick={reset} className="btn btn-outline btn-sm w-full">
        <RotateCcw className="h-4 w-4" /> Clear all filters
      </button>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Browse Listings</h1>
        <p className="mt-1 text-base-content/60">
          Pre-owned goods from verified sellers in your community.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-base-300 bg-base-100 p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </h2>
            {filterPanel}
          </div>
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              className="btn btn-outline btn-sm lg:hidden"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <p className="text-sm text-base-content/60">
              {listings.data?.meta?.total !== undefined
                ? `${listings.data.meta.total} listing(s) found`
                : listings.data
                  ? `${listings.data.items.length} listing(s) on this page`
                  : ""}
            </p>
            <label className="flex items-center gap-2 text-sm">
              Sort by
              <select
                value={sort}
                onChange={(e) => update(setSort)(e.target.value)}
                className="select select-bordered select-sm"
              >
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="popular">Most popular</option>
              </select>
            </label>
          </div>

          {filtersOpen && (
            <div className="mb-5 rounded-2xl border border-base-300 bg-base-100 p-5 lg:hidden">
              {filterPanel}
            </div>
          )}

          {listings.loading ? (
            <CardGridSkeleton count={9} />
          ) : listings.error ? (
            <ErrorState message={listings.error} onRetry={listings.refetch} />
          ) : !listings.data?.items.length ? (
            <EmptyState
              title="No listings match your filters"
              message="Try a different search term or clear the filters to see everything."
              action={
                <button onClick={reset} className="btn btn-primary btn-sm">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {listings.data.items.map((listing) => (
                  <ListingCard key={listing._id} listing={listing} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><CardGridSkeleton count={9} /></div>}>
      <BrowseInner />
    </Suspense>
  );
}
