"use client";

import { Ban, Search, ShieldPlus, Undo2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, StatusBadge, TableSkeleton,
} from "@/components/ui";
import { apiGet, apiPatch, asArray, formatDate, refId } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { UserProfile } from "@/lib/types";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState<{
    user: UserProfile;
    action: "ban" | "unban" | "promote";
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const users = useApiData(
    async () => {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await apiGet<unknown>(`/admin/users${query}`, true);
      return asArray<UserProfile>(res.data);
    },
    [search],
  );

  const run = async () => {
    if (!confirm) return;
    const id = refId(confirm.user);
    setBusy(true);
    try {
      if (confirm.action === "promote") {
        await apiPatch(`/admin/users/${id}/promote`);
        toast.success(`${confirm.user.name} promoted to admin`);
      } else {
        await apiPatch(`/admin/users/${id}/ban`, {
          isBanned: confirm.action === "ban",
        });
        toast.success(
          confirm.action === "ban"
            ? `${confirm.user.name} has been banned`
            : `${confirm.user.name} has been unbanned`,
        );
      }
      setConfirm(null);
      users.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Users" subtitle="Search, ban or promote registered users." />

      <label className="input input-bordered mb-5 flex max-w-md items-center gap-2 bg-base-100">
        <Search className="h-4 w-4 opacity-50" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="grow"
        />
      </label>

      {users.loading ? (
        <TableSkeleton />
      ) : users.error ? (
        <ErrorState message={users.error} onRetry={users.refetch} />
      ) : !users.data?.length ? (
        <EmptyState title="No users found" message="Try a different search term." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
          <table className="table min-w-[760px]">
            <thead>
              <tr>
                <th>User</th><th>Role</th><th>Status</th><th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.data.map((user) => (
                <tr key={refId(user)}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="avatar placeholder">
                        <div className="w-10 rounded-full bg-primary text-primary-content">
                          {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={user.image} alt={user.name} />
                          ) : (
                            <span className="font-bold">{user.name?.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-base-content/50">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-ghost capitalize">{user.role}</span></td>
                  <td>
                    {user.isBanned ? (
                      <StatusBadge status="banned" />
                    ) : (
                      <StatusBadge status="active" />
                    )}
                  </td>
                  <td className="whitespace-nowrap">{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {user.role !== "admin" && (
                        <button
                          onClick={() => setConfirm({ user, action: "promote" })}
                          className="btn btn-outline btn-xs"
                        >
                          <ShieldPlus className="h-3.5 w-3.5" /> Make admin
                        </button>
                      )}
                      {user.isBanned ? (
                        <button
                          onClick={() => setConfirm({ user, action: "unban" })}
                          className="btn btn-success btn-outline btn-xs"
                        >
                          <Undo2 className="h-3.5 w-3.5" /> Unban
                        </button>
                      ) : (
                        user.role !== "admin" && (
                          <button
                            onClick={() => setConfirm({ user, action: "ban" })}
                            className="btn btn-error btn-outline btn-xs"
                          >
                            <Ban className="h-3.5 w-3.5" /> Ban
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!confirm}
        title={
          confirm?.action === "promote"
            ? "Promote to admin?"
            : confirm?.action === "ban"
              ? "Ban this user?"
              : "Unban this user?"
        }
        message={
          confirm?.action === "promote"
            ? `${confirm.user.name} will get full admin access.`
            : confirm?.action === "ban"
              ? `${confirm.user.name} will no longer be able to buy or sell.`
              : `${confirm?.user.name} will regain access to the marketplace.`
        }
        confirmLabel="Yes, continue"
        loading={busy}
        onConfirm={run}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
