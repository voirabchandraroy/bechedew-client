import { authClient } from "./auth-client";
import type { ApiResponse } from "./types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

interface FetchOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

/** Public + authenticated fetch against the Express API. Throws Error(message). */
export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  if (options.auth) {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      throw new Error("Please login to continue");
    }
    headers.Authorization = `Bearer ${data.token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    throw new Error(
      payload?.message ?? `Request failed (${response.status})`,
    );
  }
  if (!payload) throw new Error("Unexpected server response");
  return payload;
}

export const apiGet = <T>(path: string, auth = false) =>
  apiFetch<T>(path, { auth });
export const apiPost = <T>(path: string, body?: unknown, auth = true) =>
  apiFetch<T>(path, { method: "POST", body: body ?? {}, auth });
export const apiPatch = <T>(path: string, body?: unknown, auth = true) =>
  apiFetch<T>(path, { method: "PATCH", body: body ?? {}, auth });
export const apiDelete = <T>(path: string, auth = true) =>
  apiFetch<T>(path, { method: "DELETE", auth });

/** Normalise list payloads: data may be array or {items/listings/...: []}. */
export function asArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of [
      "items", "listings", "orders", "users", "sellers", "categories",
      "reviews", "notifications", "transactions", "applications", "results", "data",
    ]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
}

export function refId(ref: unknown): string {
  if (!ref) return "";
  if (typeof ref === "string") return ref;
  const obj = ref as { _id?: string; id?: string };
  return obj._id ?? obj.id ?? "";
}

export function refName(ref: unknown, fallback = ""): string {
  if (!ref || typeof ref === "string") return fallback;
  const obj = ref as { name?: string; title?: string; businessName?: string };
  return obj.name ?? obj.title ?? obj.businessName ?? fallback;
}

export function formatPrice(value?: number | null): string {
  const n = typeof value === "number" && Number.isFinite(value) ? value : 0;
  return `৳${n.toLocaleString("en-IN")}`;
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export function conditionLabel(value?: string): string {
  return CONDITIONS.find((c) => c.value === value)?.label ?? value ?? "Used";
}
