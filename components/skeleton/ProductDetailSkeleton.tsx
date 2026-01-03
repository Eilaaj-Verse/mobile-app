import React from "react";
import { SafeAreaView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function ProductDetailSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#020617] px-4 pt-10">
      <View className="mb-6 flex-row items-center justify-between">
        <SkeletonBlock className="h-12 w-12 rounded-lg" />
        <SkeletonBlock className="h-6 w-32 rounded-md" />
        <SkeletonBlock className="h-12 w-12 rounded-lg opacity-0" />
      </View>

      <SkeletonBlock className="h-64 w-full rounded-2xl border border-[#1E293B]" />
      <SkeletonBlock className="mt-6 h-7 w-2/3 rounded-md" />
      <SkeletonBlock className="mt-3 h-4 w-1/2 rounded-md" />
      <SkeletonBlock className="mt-5 h-6 w-1/3 rounded-md" />

      <View className="mt-8 flex-row items-center justify-between">
        <SkeletonBlock className="h-12 w-32 rounded-xl bg-slate-700/40" />
        <SkeletonBlock className="h-12 w-12 rounded-xl bg-slate-700/40" />
      </View>

      <SkeletonBlock className="mt-8 h-14 w-full rounded-full" />
    </SafeAreaView>
  );
}

