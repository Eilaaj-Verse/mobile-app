import React from "react";
import { View, SafeAreaView } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

const HealthOptionSkeleton = () => (
  <View className="bg-[#1C2732] rounded-xl mb-3 p-4 flex-row items-center justify-between h-[130px]">
    <View className="flex-1 pr-4">
      <SkeletonBlock className="h-6 w-32 mb-2 rounded-md" />
      <SkeletonBlock className="h-4 w-48 rounded-md" />
    </View>
    <SkeletonBlock className="w-[103px] h-[80px] rounded-md bg-slate-700/40" />
  </View>
);

export default function HealthTrackerScreenSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#0F172A] pt-10">
      {/* Header */}
      <View className="flex-row items-center px-4 pt-5 justify-between mb-7">
        <SkeletonBlock className="h-8 w-8 rounded-md" />
        <SkeletonBlock className="h-8 w-40 rounded-md" />
        <View className="w-[20px]" />
      </View>

      {/* List */}
      <View className="flex-1 px-4">
        <HealthOptionSkeleton />
        <HealthOptionSkeleton />
        <HealthOptionSkeleton />
        <HealthOptionSkeleton />
        <HealthOptionSkeleton />
      </View>
    </SafeAreaView>
  );
}
