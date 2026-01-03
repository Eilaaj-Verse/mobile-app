import React, { useCallback } from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import {
  DrawerCapableNavigation,
  toggleDrawer,
} from "@/components/navigation/toggleDrawer";

export default function DrawerMenuButton({ forceMenu }: { forceMenu?: boolean }) {
  const navigation = useNavigation<DrawerCapableNavigation>();

  const canGoBack = !forceMenu && !!(navigation as any)?.canGoBack?.();

  const handleBack = useCallback(() => {
    if (canGoBack && typeof (navigation as any)?.goBack === "function") {
      (navigation as any).goBack();
    }
  }, [canGoBack, navigation]);

  const handleToggle = useCallback(() => {
    toggleDrawer(navigation);
  }, [navigation]);

  return (
    <View className="flex-row items-center ml-4 gap-x-3">
      {/* Always show Menu/Sidebar button */}
      <Pressable
        onPress={handleToggle}
        accessibilityRole="button"
        accessibilityLabel="Open navigation"
        hitSlop={10}
      >
        <View className="h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1220]">
          <Ionicons
            name="menu-outline"
            size={22}
            color="#fff"
          />
        </View>
      </Pressable>

      {/* Conditionally show Back button */}
      {canGoBack && (
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
        >
          <View className="h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1220]">
            <Ionicons
              name="chevron-back-outline"
              size={22}
              color="#fff"
            />
          </View>
        </Pressable>
      )}
    </View>
  );
}
