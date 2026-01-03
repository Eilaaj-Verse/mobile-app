import { useEffect, useMemo, useRef } from "react";
import { onAppEvent } from "@/lib/app-events";

const toKeySet = (keys: string[] | string) =>
  new Set(
    (Array.isArray(keys) ? keys : [keys])
      .map((k) => String(k || "").trim())
      .filter(Boolean)
  );

export const useInvalidateEffect = (
  keys: string[] | string,
  onInvalidate: () => void,
  deps: any[] = []
) => {
  const handlerRef = useRef(onInvalidate);
  useEffect(() => {
    handlerRef.current = onInvalidate;
  }, [onInvalidate]);

  const keySig = useMemo(() => {
    const set = toKeySet(keys);
    return Array.from(set).sort().join("|");
  }, [keys]);

  useEffect(() => {
    const wanted = toKeySet(keys);
    if (wanted.size === 0) return;

    return onAppEvent("invalidate", (payload) => {
      const incoming = Array.isArray(payload?.keys) ? payload.keys : [];
      for (const key of incoming) {
        if (wanted.has(String(key))) {
          handlerRef.current();
          break;
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keySig, ...deps]);
};
