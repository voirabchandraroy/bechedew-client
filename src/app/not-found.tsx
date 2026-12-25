import { SearchX } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-base-200 text-primary">
        <SearchX className="h-8 w-8" />
      </span>
      <p className="mt-5 text-6xl font-bold text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-base-content/60">
        The page you are looking for may have been sold, removed, or never existed.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn btn-primary btn-sm">Go home</Link>
        <Link href="/browse" className="btn btn-outline btn-sm">Browse listings</Link>
      </div>
    </section>
  );
}
