import React from "react";
import { ScrollView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function BookAppointmentSkeleton() {
  return (
    <ScrollView
      className="flex-1 px-4 bg-[#020617]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="mt-4 bg-[#1e293b] p-4 rounded-2xl border border-[#334155] mb-6 flex-row items-center">
        <SkeletonBlock className="w-20 h-20 rounded-xl mr-4" />
        <View className="flex-1">
          <SkeletonBlock className="h-5 w-40 rounded-md" />
          <SkeletonBlock className="mt-2 h-4 w-32 rounded-md" />
          <SkeletonBlock className="mt-3 h-7 w-24 rounded-md" />
        </View>
      </View>

      <View className="mb-6">
        <SkeletonBlock className="h-5 w-40 rounded-md mb-4" />
        <View className="bg-[#1e293b] rounded-2xl overflow-hidden border border-[#334155] p-2">
          <SkeletonBlock className="h-80 w-full rounded-2xl" />
        </View>
      </View>

      <View className="mb-4">
        <SkeletonBlock className="h-5 w-40 rounded-md mb-4" />
        <SkeletonBlock className="h-24 w-full rounded-xl" />
      </View>

      <View className="mt-2">
        <SkeletonBlock className="h-14 w-full rounded-full" />
      </View>
    </ScrollView>
  );
}

