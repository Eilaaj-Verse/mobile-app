import React from "react";
import { SafeAreaView, ScrollView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function PatientDashboardSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <ScrollView className="px-4" contentContainerStyle={{ paddingBottom: 96 }}>
        <SkeletonBlock className="mt-4 h-[72px] w-full rounded-2xl" />

        <SkeletonBlock className="mt-4 h-[260px] w-full rounded-[28px]" />

        <View className="mt-8 flex-row items-center justify-between">
          <SkeletonBlock className="h-6 w-40 rounded-md" />
          <SkeletonBlock className="h-4 w-20 rounded-md" />
        </View>

        <View className="mt-4 flex-row gap-3">
          <SkeletonBlock className="min-h-[86px] flex-1 rounded-2xl" />
          <SkeletonBlock className="min-h-[86px] flex-1 rounded-2xl" />
        </View>

        <View className="mt-3 flex-row gap-3">
          <SkeletonBlock className="min-h-[86px] flex-1 rounded-2xl" />
          <SkeletonBlock className="min-h-[86px] flex-1 rounded-2xl" />
        </View>

        <View className="mt-8">
          <SkeletonBlock className="h-6 w-44 rounded-md" />
          <SkeletonBlock className="mt-3 h-[140px] w-full rounded-2xl" />
        </View>

        <View className="mt-8">
          <SkeletonBlock className="h-6 w-52 rounded-md" />
          <View className="mt-4 flex-row gap-3">
            <SkeletonBlock className="h-[120px] flex-1 rounded-2xl" />
            <SkeletonBlock className="h-[120px] flex-1 rounded-2xl" />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

