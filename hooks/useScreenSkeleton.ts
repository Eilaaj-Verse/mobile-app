import { InteractionManager } from "react-native";
import { useEffect, useMemo, useRef, useState } from "react";

type ScreenSkeletonOptions = {
  /**
   * If provided, the skeleton stays visible while `isLoading` is true
   * (useful for slow initial API fetches).
   */
  isLoading?: boolean;
  /**
   * Ensures the skeleton is visible long enough to actually render,
   * avoiding "blink" or not showing at all on fast screens.
   */
  minDurationMs?: number;
};

export default function useScreenSkeleton(options: ScreenSkeletonOptions = {}) {
  const { isLoading, minDurationMs } = options;
  const minMs = useMemo(() => Math.max(0, minDurationMs ?? 350), [minDurationMs]);

  const [showSkeleton, setShowSkeleton] = useState(true);
  const visibleSinceRef = useRef<number>(Date.now());
  const [interactionsDone, setInteractionsDone] = useState(false);

  useEffect(() => {
    // On some devices/builds `runAfterInteractions` can be delayed indefinitely
    // (e.g. long-running native animations), which would leave skeleton UIs stuck.
    // Use a conservative fallback so screens always become usable.
    const fallbackMs = 2000;
    const fallback = setTimeout(() => setInteractionsDone(true), fallbackMs);

    const task = InteractionManager.runAfterInteractions(() => {
      clearTimeout(fallback);
      setInteractionsDone(true);
    });
    return () => {
      clearTimeout(fallback);
      task.cancel?.();
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      setShowSkeleton((prev) => {
        if (!prev) visibleSinceRef.current = Date.now();
        return true;
      });
      return;
    }

    if (!interactionsDone) return;

    const elapsed = Date.now() - visibleSinceRef.current;
    const remaining = Math.max(0, minMs - elapsed);
    const timer = setTimeout(() => {
      requestAnimationFrame(() => setShowSkeleton(false));
    }, remaining);

    return () => clearTimeout(timer);
  }, [interactionsDone, isLoading, minMs]);

  return showSkeleton;
}
