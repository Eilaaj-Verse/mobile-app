import React from "react";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";

export const portalHeaderScreenOptions = {
  headerTitleAlign: "center" as const,
  headerStyle: { backgroundColor: "#0F172A" },
  headerTintColor: "#fff",
  headerShadowVisible: false,
  headerBackVisible: false,
  headerLeft: () => <DrawerMenuButton />,
};

