import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

function PrescriptionRowSkeleton() {
  return (
    <View className="flex-row items-center rounded-lg bg-[#1E293B]">
      <View className="h-[89px] w-[80px] items-center justify-center rounded-l-lg bg-[#1FDCC7] p-2">
        <SkeletonBlock className="h-5 w-12 rounded-md bg-black/10" />
        <SkeletonBlock className="mt-2 h-4 w-16 rounded-md bg-black/10" />
      </View>
      <View className="flex-1 px-3 py-4">
        <View className="flex-row items-center">
          <SkeletonBlock className="h-10 w-10 rounded-full" />
          <View className="ml-3 flex-1">
            <SkeletonBlock className="h-4 w-2/3 rounded-md" />
            <SkeletonBlock className="mt-2 h-3 w-1/3 rounded-md" />
          </View>
        </View>
      </View>
      <View className="mr-2 h-[77px] w-[47px] items-center justify-center rounded-[10px] bg-[#475569]">
        <SkeletonBlock className="h-6 w-6 rounded-md bg-slate-700/40" />
        <SkeletonBlock className="mt-2 h-2 w-10 rounded-md bg-slate-700/40" />
      </View>
    </View>
  );
}

export default function PrescriptionListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View className="gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <PrescriptionRowSkeleton key={idx} />
      ))}
    </View>
  );
}

