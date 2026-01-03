import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function AppointmentDetailsSkeleton() {
  return (
    <View className="px-4 pt-4">
      <SkeletonBlock className="h-16 w-full rounded-2xl" />
      <View className="mt-4 bg-[#1E293B] rounded-lg p-4">
        <SkeletonBlock className="h-4 w-2/3 rounded-md" />
        <View className="mt-4 flex-row items-center">
          <SkeletonBlock className="h-16 w-16 rounded-xl" />
          <View className="ml-4 flex-1">
            <SkeletonBlock className="h-4 w-1/2 rounded-md" />
            <SkeletonBlock className="mt-2 h-3 w-1/3 rounded-md" />
          </View>
        </View>
        <SkeletonBlock className="mt-4 h-3 w-full rounded-md" />
        <SkeletonBlock className="mt-2 h-3 w-5/6 rounded-md" />
      </View>

      <View className="mt-4 bg-[#1E293B] rounded-lg p-4">
        <SkeletonBlock className="h-4 w-40 rounded-md" />
        <SkeletonBlock className="mt-3 h-10 w-full rounded-xl" />
        <SkeletonBlock className="mt-3 h-10 w-full rounded-xl" />
      </View>
    </View>
  );
}

