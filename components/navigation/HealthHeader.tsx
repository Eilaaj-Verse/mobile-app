import React, { useCallback } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRouter } from "expo-router";
import { DrawerCapableNavigation, toggleDrawer } from "@/components/navigation/toggleDrawer";

type HealthHeaderProps = {
  title: string;
  fallbackHref?: string;
  className?: string;
  titleClassName?: string;
};

export default function HealthHeader({
  title,
  fallbackHref = "/(drawer)/(tabs)",
  className = "",
  titleClassName = "",
}: HealthHeaderProps) {
  const navigation = useNavigation<DrawerCapableNavigation>();
  const router = useRouter();

  const handleToggleDrawer = useCallback(() => {
    toggleDrawer(navigation);
  }, [navigation]);

  const handleBack = useCallback(() => {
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
    router.replace(fallbackHref);
  }, [fallbackHref, navigation, router]);

  return (
    <View className={`flex-row items-center justify-between ${className}`}>
      <View className="flex-row items-center gap-x-3">
        <TouchableOpacity onPress={handleToggleDrawer} accessibilityLabel="Open menu">
          <View className="h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1220]">
            <Ionicons name="menu-outline" size={22} color="#fff" />
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleBack} accessibilityLabel="Go back">
          <View className="h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1220]">
            <Ionicons name="chevron-back-outline" size={22} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>
      <Text className={`text-white text-xl sm:text-3xl font-semibold ${titleClassName}`}>
        {title}
      </Text>
      <View className="w-[86px]" />
    </View>
  );
}
