import React from "react";
import { SafeAreaView, ScrollView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function DoctorAvailabilitySkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <ScrollView
        className="flex-1 bg-[#0F172A]"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mx-4 mt-6 rounded-2xl border border-[#334155] bg-[#1E293B] p-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-4">
              <SkeletonBlock className="h-7 w-40 rounded-md" />
              <SkeletonBlock className="mt-2 h-4 w-56 rounded-md" />
            </View>
            <SkeletonBlock className="h-8 w-14 rounded-full" />
          </View>
        </View>

        <View className="mt-8 px-4">
          <View className="mb-4 flex-row items-center justify-between">
            <SkeletonBlock className="h-5 w-40 rounded-md" />
            <SkeletonBlock className="h-4 w-16 rounded-md" />
          </View>

          <View className="gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <View
                key={idx}
                className="overflow-hidden rounded-xl border border-[#334155] bg-[#1E293B]"
              >
                <View className="flex-row items-center justify-between p-4">
                  <SkeletonBlock className="h-5 w-32 rounded-md" />
                  <SkeletonBlock className="h-7 w-12 rounded-full" />
                </View>
                <View className="px-4 pb-4">
                  <View className="mt-2 flex-row items-center gap-3">
                    <SkeletonBlock className="h-4 w-4 rounded" />
                    <SkeletonBlock className="h-12 flex-1 rounded-lg" />
                    <SkeletonBlock className="h-4 w-4 rounded" />
                    <SkeletonBlock className="h-12 flex-1 rounded-lg" />
                    <SkeletonBlock className="h-8 w-8 rounded-full" />
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View className="mt-8">
            <View className="mb-4 flex-row items-center justify-between">
              <SkeletonBlock className="h-5 w-52 rounded-md" />
              <SkeletonBlock className="h-8 w-20 rounded-full" />
            </View>

            <View className="flex-row flex-wrap gap-2">
              {Array.from({ length: 7 }).map((_, idx) => (
                <SkeletonBlock key={idx} className="h-9 w-20 rounded-full" />
              ))}
            </View>

            <View className="mt-4 rounded-2xl border border-[#334155] bg-[#1E293B] p-4">
              <SkeletonBlock className="h-4 w-28 rounded-md" />
              <SkeletonBlock className="mt-3 h-12 w-full rounded-xl" />
              <SkeletonBlock className="mt-3 h-12 w-full rounded-xl" />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

