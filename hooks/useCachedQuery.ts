import { useCallback, useMemo, useRef, useState } from "react";
import { cacheStore, useCachedQueryIds } from "@/lib/rest-cache";

type Options = {
  staleTimeMs?: number;
  /**
   * Hard timeout for the underlying fetcher. This prevents indefinite hangs
   * (common on mobile when the backend host is unreachable).
   */
  requestTimeoutMs?: number;
};

export const useCachedListQuery = <T,>(args: {
  queryKey: string;
  entityType: "appointment" | "notification" | "doctor" | "user" | "home" | "zoom";
  fetcher: () => Promise<T[]>;
  getId: (item: T) => string;
  getVersion?: (item: T) => number;
  options?: Options;
}) => {
  const { queryKey, entityType, fetcher, getId, getVersion } = args;
  const staleTimeMs = Math.max(0, Math.floor(args.options?.staleTimeMs ?? 20_000));
  const requestTimeoutMs = Math.max(
    0,
    Math.floor(args.options?.requestTimeoutMs ?? 15_000),
  );

  const withTimeout = async <R,>(promise: Promise<R>, ms: number): Promise<R> => {
    if (!ms) return promise;
    let timer: any;
    try {
      return await Promise.race([
        promise,
        new Promise<R>((_, reject) => {
          timer = setTimeout(() => reject(new Error("Request timed out")), ms);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  };

  const ids = useCachedQueryIds(queryKey);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const lastFetchAtRef = useRef<number>(0);
  const inFlightRef = useRef<Promise<any> | null>(null);

  const data = useMemo(() => cacheStore.getEntitiesByIds<T>(entityType as any, ids), [entityType, ids]);

  const ensureFresh = useCallback(
    async (opts?: { force?: boolean }) => {
      const force = Boolean(opts?.force);
      const existing = cacheStore.getQuery(queryKey);
      const now = Date.now();

      if (!force && existing?.fetchedAt && now - existing.fetchedAt < staleTimeMs) {
        return { skipped: true };
      }

      // Coalesce redundant overlapping fetches (common with focus + effect + state transitions).
      if (inFlightRef.current) {
        return await inFlightRef.current;
      }

      const seq = cacheStore.startQuery(queryKey);
      setIsLoading(true);
      setError("");
      lastFetchAtRef.current = now;
      const promise = (async () => {
        try {
          const list = await withTimeout(fetcher(), requestTimeoutMs);
          const safe = Array.isArray(list) ? list : [];

          const nextIds: string[] = [];
          for (const item of safe) {
            const id = String(getId(item) || "").trim();
            if (!id) continue;
            nextIds.push(id);
            cacheStore.upsertEntity(entityType as any, id, item as any, getVersion?.(item));
          }

          cacheStore.setQuery({ key: queryKey, type: entityType as any, ids: nextIds, fetchedAt: Date.now(), seq });
          return { ok: true, count: nextIds.length };
        } catch (e: any) {
          const msg = e?.message || "Failed to load data";
          setError(String(msg));
          return { error: msg };
        } finally {
          inFlightRef.current = null;
          setIsLoading(false);
        }
      })();

      inFlightRef.current = promise;
      return await promise;
    },
    [
      entityType,
      fetcher,
      getId,
      getVersion,
      queryKey,
      requestTimeoutMs,
      staleTimeMs,
    ],
  );

  return useMemo(() => ({ data, ids, isLoading, error, ensureFresh }), [data, ensureFresh, error, ids, isLoading]);
};
