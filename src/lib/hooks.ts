"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "./auth-client";
import { apiGet } from "./api";
import type { Role, SellerStatus, UserProfile } from "./types";

/**
 * Current user with fresh role from Express /users/me (session role can be
 * stale after admin approval/promotion). Falls back to the session user.
 */
export function useCurrentUser() {
  const { data: session, isPending } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const sessionUser = session?.user;
  const sessionId = sessionUser?.id;

  const refetch = useCallback(async () => {
    if (!sessionId) return;
    setProfileLoading(true);
    try {
      const res = await apiGet<UserProfile | { user: UserProfile }>(
        "/users/me",
        true,
      );
      const data = res.data as UserProfile & { user?: UserProfile };
      setProfile(data?.user ?? data);
    } catch {
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    // Fetching the fresh profile is an external-system sync.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (sessionId) void refetch();
    else setProfile(null);
  }, [sessionId, refetch]);

  const user: UserProfile | null = sessionUser
    ? {
        id: sessionUser.id,
        _id: sessionUser.id,
        name: profile?.name ?? sessionUser.name,
        email: profile?.email ?? sessionUser.email,
        image: profile?.image ?? sessionUser.image,
        role: (profile?.role ?? sessionUser.role ?? "user") as Role,
        sellerStatus: (profile?.sellerStatus ??
          sessionUser.sellerStatus) as SellerStatus | undefined,
        isBanned: profile?.isBanned ?? sessionUser.isBanned ?? false,
        phone: profile?.phone ?? sessionUser.phone,
        address: profile?.address ?? sessionUser.address,
        businessName: profile?.businessName ?? sessionUser.businessName,
        businessDescription:
          profile?.businessDescription ?? sessionUser.businessDescription,
        wishlist: profile?.wishlist ?? sessionUser.wishlist,
      }
    : null;

  return {
    user,
    session,
    isPending,
    profileLoading,
    refetchProfile: refetch,
    dashboardPath: user ? `/dashboard/${user.role}` : "/login",
  };
}

/** Small data-fetching hook with loading/error/refetch. */
export function useApiData<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
  enabled = true,
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    // Data fetching: loading/error state is set before the request starts.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetcher()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Something went wrong");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, enabled]);

  return { data, loading, error, refetch, setData };
}
