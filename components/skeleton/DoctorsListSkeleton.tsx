import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

type DoctorsListSkeletonProps = {
  count?: number;
};

export default function DoctorsListSkeleton({ count = 6 }: DoctorsListSkeletonProps) {
  const items = Array.from({ length: Math.max(1, count) });

  return (
    <View className="px-4 pt-3">
      {/* Search + filter row */}
      <View className="flex-row items-center gap-3">
        <View className="flex-1 rounded-2xl border border-[#1E293B] bg-[#0B1220] px-3 py-3">
          <SkeletonBlock className="h-4 w-2/3 rounded-md" />
        </View>
        <View className="h-12 w-12 rounded-2xl border border-[#1E293B] bg-[#0B1220] items-center justify-center">
          <SkeletonBlock className="h-5 w-5 rounded-md" />
        </View>
      </View>

      {/* Filters chips row */}
      <View className="mt-4 flex-row flex-wrap gap-2">
        <SkeletonBlock className="h-8 w-24 rounded-full" />
        <SkeletonBlock className="h-8 w-32 rounded-full" />
        <SkeletonBlock className="h-8 w-20 rounded-full" />
      </View>

      {/* Cards */}
      <View className="mt-5">
        {items.map((_, idx) => (
          <View
            key={idx}
            className="bg-[#0B1220] rounded-2xl border border-[#1E293B] p-4 mb-3"
          >
            <View className="flex-row items-center">
              <SkeletonBlock className="h-14 w-14 rounded-2xl" />
              <View className="ml-3 flex-1">
                <SkeletonBlock className="h-4 w-1/2 rounded-md" />
                <SkeletonBlock className="mt-2 h-3 w-1/3 rounded-md" />
              </View>
              <SkeletonBlock className="h-8 w-20 rounded-full" />
            </View>
            <SkeletonBlock className="mt-4 h-3 w-5/6 rounded-md" />
            <SkeletonBlock className="mt-2 h-3 w-3/5 rounded-md" />
          </View>
        ))}
      </View>
    </View>
  );
}

