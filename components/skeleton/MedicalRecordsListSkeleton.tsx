import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

function MedicalRecordRowSkeleton() {
  return (
    <View className="flex-row rounded-lg border border-[#1E293B] bg-[#1E293B]">
      <View className="w-[105px] items-center justify-center rounded-l-lg bg-[#1FDCC7] p-2">
        <SkeletonBlock className="h-5 w-16 rounded-md bg-black/10" />
        <SkeletonBlock className="mt-2 h-4 w-20 rounded-md bg-black/10" />
      </View>
      <View className="flex-1 justify-center px-3 py-4">
        <SkeletonBlock className="h-5 w-2/3 rounded-md" />
        <SkeletonBlock className="mt-2 h-4 w-1/3 rounded-md" />
      </View>
      <View className="items-center justify-center p-2">
        <SkeletonBlock className="h-[77px] w-[54px] rounded-lg bg-slate-700/40" />
      </View>
    </View>
  );
}

export default function MedicalRecordsListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View className="gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <MedicalRecordRowSkeleton key={idx} />
      ))}
    </View>
  );
}

