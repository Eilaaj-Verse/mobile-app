import React from "react";
import { SafeAreaView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function FullScreenSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#020617] px-4 pt-10">
      <View className="mb-8 flex-row items-center justify-between">
        <SkeletonBlock className="h-10 w-10 rounded-lg" />
        <SkeletonBlock className="h-6 w-40 rounded-md" />
        <SkeletonBlock className="h-10 w-10 rounded-lg opacity-0" />
      </View>

      <SkeletonBlock className="h-40 w-full rounded-2xl" />
      <SkeletonBlock className="mt-6 h-6 w-2/3 rounded-md" />
      <SkeletonBlock className="mt-3 h-4 w-full rounded-md" />
      <SkeletonBlock className="mt-2 h-4 w-5/6 rounded-md" />

      <View className="mt-8 gap-4">
        <SkeletonBlock className="h-14 w-full rounded-full" />
        <SkeletonBlock className="h-14 w-full rounded-full bg-slate-700/40" />
      </View>
    </SafeAreaView>
  );
}

