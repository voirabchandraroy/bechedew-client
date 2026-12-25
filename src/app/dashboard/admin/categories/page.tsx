"use client";

import { LayoutGrid, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import {
  ConfirmModal, EmptyState, ErrorState, PageHeader, TableSkeleton,
} from "@/components/ui";
import { apiDelete, apiGet, apiPatch, apiPost, asArray } from "@/lib/api";
import { useApiData } from "@/lib/hooks";
import type { Category } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const categories = useApiData(async () => {
    const res = await apiGet<unknown>("/categories");
    return asArray<Category>(res.data);
  });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      name: String(form.get("name") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      image: String(form.get("image") ?? "").trim(),
    };
    setBusy(true);
    try {
      if (editing) {
        await apiPatch(`/categories/${editing._id}`, body);
        toast.success("Category updated");
      } else {
        await apiPost("/categories", body);
        toast.success("Category created");
      }
      setEditing(null);
      setFormKey((k) => k + 1);
      categories.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save category");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await apiDelete(`/categories/${deleteTarget._id}`);
      toast.success("Category deleted");
      setDeleteTarget(null);
      categories.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Categories" subtitle="Create, edit and remove listing categories." />

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <form
          key={`${editing?._id ?? "new"}-${formKey}`}
          onSubmit={submit}
          className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"
        >
          <h2 className="font-bold">{editing ? "Edit category" : "Add category"}</h2>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Name</span>
            <input
              name="name"
              required
              defaultValue={editing?.name ?? ""}
              placeholder="e.g. Electronics"
              className="input input-bordered w-full"
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Description</span>
            <textarea
              name="description"
              rows={2}
              defaultValue={editing?.description ?? ""}
              placeholder="Phones, laptops, gadgets..."
              className="textarea textarea-bordered w-full"
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Image URL (optional)</span>
            <input
              name="image"
              type="url"
              defaultValue={editing?.image ?? ""}
              placeholder="https://..."
              className="input input-bordered w-full"
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
              {busy ? (
                <span className="loading loading-spinner loading-sm" />
              ) : editing ? (
                "Save changes"
              ) : (
                <><PlusCircle className="h-4 w-4" /> Add category</>
              )}
            </button>
            {editing && (
              <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost btn-sm">
                Cancel
              </button>
            )}
          </div>
        </form>

        {categories.loading ? (
          <TableSkeleton />
        ) : categories.error ? (
          <ErrorState message={categories.error} onRetry={categories.refetch} />
        ) : !categories.data?.length ? (
          <EmptyState title="No categories yet" message="Add your first category using the form." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
            <table className="table min-w-[560px]">
              <thead>
                <tr><th>Category</th><th>Description</th><th>Listings</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {categories.data.map((cat) => (
                  <tr key={cat._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {cat.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={cat.image} alt={cat.name} className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-base-200 text-primary">
                            <LayoutGrid className="h-5 w-5" />
                          </span>
                        )}
                        <span className="font-medium">{cat.name}</span>
                      </div>
                    </td>
                    <td className="max-w-[260px] truncate">{cat.description ?? "—"}</td>
                    <td>{cat.listingCount ?? cat.count ?? "—"}</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditing(cat)} className="btn btn-outline btn-xs">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button onClick={() => setDeleteTarget(cat)} className="btn btn-error btn-outline btn-xs">
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this category?"
        message={`“${deleteTarget?.name ?? ""}” will be removed. Listings in it may be affected.`}
        confirmLabel="Yes, delete"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
