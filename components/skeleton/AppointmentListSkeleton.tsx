import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

type AppointmentListSkeletonProps = {
  count?: number;
};

export default function AppointmentListSkeleton({ count = 4 }: AppointmentListSkeletonProps) {
  const items = Array.from({ length: Math.max(1, count) });

  return (
    <View className="mt-2">
      {items.map((_, idx) => (
        <View
          key={idx}
          className="bg-[#1E293B] rounded-lg p-4 mb-4 border border-[#0F172A]"
        >
          <View className="flex-row items-center">
            <SkeletonBlock className="h-16 w-16 rounded-xl" />
            <View className="ml-4 flex-1">
              <SkeletonBlock className="h-4 w-2/3 rounded-md" />
              <SkeletonBlock className="mt-2 h-3 w-1/2 rounded-md" />
              <SkeletonBlock className="mt-3 h-3 w-24 rounded-md" />
            </View>
            <SkeletonBlock className="h-6 w-20 rounded-full" />
          </View>
          <SkeletonBlock className="mt-4 h-3 w-2/5 rounded-md" />
        </View>
      ))}
    </View>
  );
}

