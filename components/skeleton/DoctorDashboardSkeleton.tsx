import React from "react";
import { SafeAreaView, ScrollView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

function AppointmentCardSkeleton() {
  return (
    <View className="mb-3 rounded-[20px] bg-[#1E293B] p-5">
      <View className="flex-row items-center justify-between gap-3 border-b-2 border-[#475569] pb-8">
        <View className="flex-row items-center gap-x-2">
          <SkeletonBlock className="h-[85px] w-[85px] rounded-md bg-slate-700/60" />
          <SkeletonBlock className="h-5 w-28 rounded-md bg-slate-700/60" />
        </View>
        <SkeletonBlock className="h-9 w-24 rounded-[20px] bg-slate-700/60" />
      </View>
      <SkeletonBlock className="mt-6 h-4 w-40 rounded-md bg-slate-700/60" />
    </View>
  );
}

export default function DoctorDashboardSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <ScrollView className="flex-1 px-4 mt-6" contentContainerStyle={{ paddingBottom: 72 }}>
        <View className="mb-4 flex-row justify-between gap-x-4">
          <SkeletonBlock className="h-[170px] flex-1 rounded-[20px] bg-slate-700/40" />
          <SkeletonBlock className="h-[170px] flex-1 rounded-[20px] bg-slate-700/40" />
        </View>

        <SkeletonBlock className="mb-4 h-[190px] w-full rounded-[20px] bg-slate-700/40" />

        <View className="mb-4">
          <SkeletonBlock className="h-6 w-60 rounded-md" />
          <SkeletonBlock className="mt-3 h-4 w-28 rounded-md" />
        </View>

        <AppointmentCardSkeleton />
        <AppointmentCardSkeleton />
        <AppointmentCardSkeleton />
      </ScrollView>
    </SafeAreaView>
  );
}

