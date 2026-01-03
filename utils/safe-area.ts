import { useSafeAreaInsets } from "react-native-safe-area-context";

export const useSafeBottom = (base = 0) => {
  const insets = useSafeAreaInsets();
  const offset = insets.bottom + base;
  const padding = Math.max(base, offset);
  return { inset: insets.bottom, offset, padding };
};
