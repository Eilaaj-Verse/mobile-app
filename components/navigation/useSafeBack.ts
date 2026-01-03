import { useCallback } from "react";
import { useNavigation, useRouter } from "expo-router";

const DEFAULT_FALLBACK = "/(drawer)/(tabs)";

export default function useSafeBack(fallback: string = DEFAULT_FALLBACK) {
  const router = useRouter();
  const navigation = useNavigation();

  return useCallback(() => {
    const canGoBack =
      typeof (navigation as any)?.canGoBack === "function"
        ? (navigation as any).canGoBack()
        : false;
    if (canGoBack && typeof (navigation as any)?.goBack === "function") {
      (navigation as any).goBack();
      return;
    }

    const routerCanGoBack =
      typeof (router as any)?.canGoBack === "function" ? router.canGoBack() : false;
    if (routerCanGoBack) {
      router.back();
      return;
    }

    router.replace(fallback);
  }, [navigation, router, fallback]);
}
