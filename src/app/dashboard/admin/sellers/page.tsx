"use client";

import { Ban, Check, Search, Undo2, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton,
} from "@/components/ui";
import { apiGet, apiPatch, asArray, formatDate, refId, refName } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { SellerApplication, UserProfile } from "@/lib/types";

type ConfirmState =
  | { kind: "seller-status"; seller: UserProfile; status: "approved" | "rejected" }
  | { kind: "seller-ban"; seller: UserProfile; isBanned: boolean }
  | { kind: "application"; application: SellerApplication; status: "approved" | "rejected" }
  | null;

export default function AdminSellersPage() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [busy, setBusy] = useState(false);

  const sellers = useApiData(
    async () => {
      const query = new URLSearchParams();
      if (status) query.set("status", status);
      if (search.trim()) query.set("search", search.trim());
      const suffix = query.toString() ? `?${query.toString()}` : "";
      const res = await apiGet<unknown>(`/admin/sellers${suffix}`, true);
      return asArray<UserProfile>(res.data);
    },
    [status, search],
  );

  const applications = useApiData(async () => {
    const res = await apiGet<unknown>("/admin/seller-applications", true);
    return asArray<SellerApplication>(res.data);
  });

  const run = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.kind === "seller-status") {
        await apiPatch(`/admin/sellers/${refId(confirm.seller)}/status`, {
          sellerStatus: confirm.status,
        });
        toast.success(`Seller ${confirm.status}`);
        sellers.refetch();
      } else if (confirm.kind === "seller-ban") {
        await apiPatch(`/admin/sellers/${refId(confirm.seller)}/ban`, {
          isBanned: confirm.isBanned,
        });
        toast.success(confirm.isBanned ? "Seller banned" : "Seller unbanned");
        sellers.refetch();
      } else {
        await apiPatch(`/admin/seller-applications/${confirm.application._id}`, {
          status: confirm.status,
        });
        toast.success(`Application ${confirm.status}`);
        applications.refetch();
        sellers.refetch();
      }
      setConfirm(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const confirmTitle =
    confirm?.kind === "seller-ban"
      ? confirm.isBanned ? "Ban this seller?" : "Unban this seller?"
      : confirm
        ? `${confirm.status === "approved" ? "Approve" : "Reject"} ${confirm.kind === "application" ? "application" : "seller"}?`
        : "";

  return (
    <div className="space-y-10">
      <section>
        <PageHeader
          title="Manage Sellers"
          subtitle="Approve, reject or ban seller accounts."
        />
        <div className="mb-5 flex flex-wrap gap-3">
          <label className="input input-bordered flex max-w-xs flex-1 items-center gap-2 bg-base-100">
            <Search className="h-4 w-4 opacity-50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sellers..."
              className="grow"
            />
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="select select-bordered bg-base-100"
            aria-label="Filter by seller status"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {sellers.loading ? (
          <TableSkeleton />
        ) : sellers.error ? (
          <ErrorState message={sellers.error} onRetry={sellers.refetch} />
        ) : !sellers.data?.length ? (
          <EmptyState title="No sellers found" message="No seller accounts match this filter." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
            <table className="table min-w-[860px]">
              <thead>
                <tr>
                  <th>Seller</th><th>Business</th><th>Phone</th><th>Status</th>
                  <th>Account</th><th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sellers.data.map((seller) => (
                  <tr key={refId(seller)}>
                    <td>
                      <p className="font-medium">{seller.name}</p>
                      <p className="text-xs text-base-content/50">{seller.email}</p>
                    </td>
                    <td>
                      <p className="font-medium">{seller.businessName ?? "—"}</p>
                      {seller.businessDescription && (
                        <p className="max-w-[220px] truncate text-xs text-base-content/50">
                          {seller.businessDescription}
                        </p>
                      )}
                    </td>
                    <td>{seller.phone ?? "—"}</td>
                    <td><StatusBadge status={seller.sellerStatus ?? "pending"} /></td>
                    <td>
                      {seller.isBanned ? <StatusBadge status="banned" /> : <StatusBadge status="active" />}
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {seller.sellerStatus !== "approved" && (
                          <button
                            onClick={() => setConfirm({ kind: "seller-status", seller, status: "approved" })}
                            className="btn btn-success btn-xs"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                        )}
                        {seller.sellerStatus !== "rejected" && (
                          <button
                            onClick={() => setConfirm({ kind: "seller-status", seller, status: "rejected" })}
                            className="btn btn-error btn-outline btn-xs"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        )}
                        {seller.isBanned ? (
                          <button
                            onClick={() => setConfirm({ kind: "seller-ban", seller, isBanned: false })}
                            className="btn btn-outline btn-xs"
                          >
                            <Undo2 className="h-3.5 w-3.5" /> Unban
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirm({ kind: "seller-ban", seller, isBanned: true })}
                            className="btn btn-error btn-outline btn-xs"
                          >
                            <Ban className="h-3.5 w-3.5" /> Ban
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-xl font-bold">Seller Applications</h2>
        <p className="mb-5 text-sm text-base-content/60">
          Applications from buyers who want to start selling.
        </p>
        {applications.loading ? (
          <TableSkeleton rows={3} />
        ) : applications.error ? (
          <ErrorState message={applications.error} onRetry={applications.refetch} />
        ) : !applications.data?.length ? (
          <EmptyState title="No applications" message="New seller applications will appear here." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
            <table className="table min-w-[820px]">
              <thead>
                <tr>
                  <th>Applicant</th><th>Business</th><th>Phone</th><th>Applied</th>
                  <th>Status</th><th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.data.map((app) => (
                  <tr key={app._id}>
                    <td className="font-medium">{refName(app.userId, "Applicant")}</td>
                    <td>
                      <p className="font-medium">{app.businessName ?? "—"}</p>
                      {app.businessDescription && (
                        <p className="max-w-[240px] truncate text-xs text-base-content/50">
                          {app.businessDescription}
                        </p>
                      )}
                    </td>
                    <td>{app.phone ?? "—"}</td>
                    <td className="whitespace-nowrap">{formatDate(app.createdAt)}</td>
                    <td><StatusBadge status={app.status ?? "pending"} /></td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {(app.status ?? "pending").toLowerCase() === "pending" ? (
                          <>
                            <button
                              onClick={() => setConfirm({ kind: "application", application: app, status: "approved" })}
                              className="btn btn-success btn-xs"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => setConfirm({ kind: "application", application: app, status: "rejected" })}
                              className="btn btn-error btn-outline btn-xs"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-base-content/40">Reviewed</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={!!confirm}
        title={confirmTitle}
        message="This action takes effect immediately and the user will be notified."
        confirmLabel="Yes, continue"
        loading={busy}
        onConfirm={run}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
