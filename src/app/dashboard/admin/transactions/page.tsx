"use client";

import { EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { apiGet, asArray, formatDate, formatPrice, refId, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Transaction } from "@/lib/types";

export default function AdminTransactionsPage() {
  const transactions = useApiData(async () => {
    const res = await apiGet<unknown>("/admin/transactions", true);
    return asArray<Transaction>(res.data);
  });

  const total = (transactions.data ?? []).reduce(
    (sum, t) => sum + (t.amount ?? 0),
    0,
  );

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle={`All payments processed on the platform · total ${formatPrice(total)}`}
      />

      {transactions.loading ? (
        <TableSkeleton />
      ) : transactions.error ? (
        <ErrorState message={transactions.error} onRetry={transactions.refetch} />
      ) : !transactions.data?.length ? (
        <EmptyState title="No transactions yet" message="Payments will appear here once orders are paid." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[820px]">
            <thead>
              <tr>
                <th>Transaction</th><th>Order</th><th>Buyer</th><th>Seller</th>
                <th>Amount</th><th>Method</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.data.map((t) => (
                <tr key={t._id}>
                  <td className="max-w-[160px] truncate font-mono text-xs">
                    {t.transactionId ?? t.stripeSessionId ?? t._id}
                  </td>
                  <td>#{refId(t.orderId).slice(-8) || "—"}</td>
                  <td>{refName(t.buyerId, "Buyer")}</td>
                  <td>{refName(t.sellerId, "Seller")}</td>
                  <td className="font-semibold">{formatPrice(t.amount)}</td>
                  <td className="capitalize">{t.paymentMethod ?? "Stripe"}</td>
                  <td><StatusBadge status={t.status ?? "paid"} /></td>
                  <td className="whitespace-nowrap">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
