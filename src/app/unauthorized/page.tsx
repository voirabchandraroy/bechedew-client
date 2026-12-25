import { ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-error/10 text-error">
        <ShieldAlert className="h-8 w-8" />
      </span>
      <h1 className="mt-5 text-3xl font-bold">Unauthorized</h1>
      <p className="mt-2 text-base-content/60">
        You do not have permission to view this page. If you think this is a
        mistake, please login with the correct account or contact support.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn btn-primary btn-sm">Go home</Link>
        <Link href="/dashboard" className="btn btn-outline btn-sm">My dashboard</Link>
      </div>
    </section>
  );
}
