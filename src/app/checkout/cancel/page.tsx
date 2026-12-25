import { XCircle } from "lucide-react";
import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-error/10 text-error">
        <XCircle className="h-9 w-9" />
      </span>
      <h1 className="mt-5 text-3xl font-bold">Checkout cancelled</h1>
      <p className="mt-2 text-base-content/60">
        Your payment was not completed and you have not been charged. The item
        is still available — you can try again whenever you are ready.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/browse" className="btn btn-primary">Continue shopping</Link>
        <Link href="/dashboard/user/orders" className="btn btn-outline">View my orders</Link>
      </div>
    </section>
  );
}
