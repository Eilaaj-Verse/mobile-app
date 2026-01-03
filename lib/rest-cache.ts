import { useMemo, useSyncExternalStore } from "react";

type EntityType = "appointment" | "notification" | "doctor" | "user" | "home" | "zoom";

type EntityEntry<T> = {
  id: string;
  version: number;
  fetchedAt: number;
  data: T;
};

type QueryEntry = {
  type: EntityType;
  ids: string[];
  fetchedAt: number;
  seq: number;
};

const subscribers = new Set<() => void>();
let revision = 0;

const notify = () => {
  revision += 1;
  for (const fn of Array.from(subscribers)) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
};

const entities = new Map<EntityType, Map<string, EntityEntry<any>>>();
const queries = new Map<string, QueryEntry>();

const getEntityMap = (type: EntityType) => {
  const existing = entities.get(type);
  if (existing) return existing;
  const next = new Map<string, EntityEntry<any>>();
  entities.set(type, next);
  return next;
};

export const computeVersion = (value: any): number => {
  const v =
    value?.updatedAt ||
    value?.createdAt ||
    value?.data?.updatedAt ||
    value?.data?.createdAt ||
    value?.availability?.updatedAt ||
    value?.appointment?.updatedAt;
  const d = v ? new Date(v) : null;
  const ms = d && !Number.isNaN(d.getTime()) ? d.getTime() : 0;
  return ms;
};

export const cacheStore = {
  subscribe(fn: () => void) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  },
  getRevision() {
    return revision;
  },
  getQuery(key: string) {
    return queries.get(key);
  },
  setQuery(args: { key: string; type: EntityType; ids: string[]; fetchedAt?: number; seq: number }) {
    const prev = queries.get(args.key);
    if (prev && args.seq < prev.seq) return;
    queries.set(args.key, {
      type: args.type,
      ids: args.ids,
      fetchedAt: args.fetchedAt ?? Date.now(),
      seq: args.seq,
    });
    notify();
  },
  startQuery(key: string) {
    const prev = queries.get(key);
    const nextSeq = (prev?.seq ?? 0) + 1;
    // Don't notify for start; it can cause unnecessary renders.
    if (prev) queries.set(key, { ...prev, seq: nextSeq });
    else queries.set(key, { type: "home", ids: [], fetchedAt: 0, seq: nextSeq });
    return nextSeq;
  },
  ensureQuery(key: string, type: EntityType) {
    const existing = queries.get(key);
    if (existing) return existing;
    const entry: QueryEntry = { type, ids: [], fetchedAt: 0, seq: 0 };
    queries.set(key, entry);
    return entry;
  },
  addIdToQuery(key: string, type: EntityType, idRaw: any, opts?: { prepend?: boolean }) {
    const id = String(idRaw || "").trim();
    if (!id) return;
    const entry = cacheStore.ensureQuery(key, type);
    if (entry.ids.includes(id)) return;
    const prepend = opts?.prepend !== false;
    const ids = prepend ? [id, ...entry.ids] : [...entry.ids, id];
    queries.set(key, { ...entry, ids });
    notify();
  },
  removeIdFromQuery(key: string, idRaw: any) {
    const id = String(idRaw || "").trim();
    if (!id) return;
    const entry = queries.get(key);
    if (!entry || !entry.ids.includes(id)) return;
    const ids = entry.ids.filter((existing) => existing !== id);
    queries.set(key, { ...entry, ids });
    notify();
  },
  upsertEntity<T>(type: EntityType, idRaw: any, data: T, version?: number) {
    const id = String(idRaw || "").trim();
    if (!id) return;
    const v = typeof version === "number" ? version : computeVersion(data);
    const map = getEntityMap(type);
    const prev = map.get(id);
    if (prev && v && prev.version && v < prev.version) return;
    map.set(id, { id, version: v, fetchedAt: Date.now(), data });
    notify();
  },
  getEntity<T>(type: EntityType, idRaw: any): EntityEntry<T> | undefined {
    const id = String(idRaw || "").trim();
    if (!id) return undefined;
    return getEntityMap(type).get(id) as EntityEntry<T> | undefined;
  },
  getEntitiesByIds<T>(type: EntityType, ids: string[]) {
    const map = getEntityMap(type);
    const out: T[] = [];
    for (const id of ids) {
      const hit = map.get(String(id));
      if (hit?.data) out.push(hit.data as T);
    }
    return out;
  },
};

export const useCacheRevision = () =>
  useSyncExternalStore(cacheStore.subscribe, cacheStore.getRevision, cacheStore.getRevision);

export const useCachedEntity = <T,>(type: EntityType, id: any) => {
  const rev = useCacheRevision();
  return useMemo(() => cacheStore.getEntity<T>(type, id)?.data ?? null, [rev, type, id]);
};

export const useCachedQueryIds = (key: string) => {
  const rev = useCacheRevision();
  return useMemo(() => cacheStore.getQuery(key)?.ids ?? [], [rev, key]);
};
