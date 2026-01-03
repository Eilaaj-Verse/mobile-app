import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

function ProductCardSkeleton() {
  return (
    <View className="mb-4 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 shadow-lg shadow-black/30">
      <View className="flex-row gap-3">
        <SkeletonBlock className="h-24 w-24 rounded-xl border border-[#1E293B]" />
        <View className="flex-1">
          <SkeletonBlock className="h-5 w-3/4 rounded-md" />
          <SkeletonBlock className="mt-2 h-4 w-1/2 rounded-md" />
          <SkeletonBlock className="mt-3 h-5 w-1/3 rounded-md" />
          <SkeletonBlock className="mt-2 h-3 w-2/5 rounded-md" />
        </View>
      </View>
      <View className="mt-3 flex-row gap-3">
        <SkeletonBlock className="h-12 flex-1 rounded-xl bg-slate-700/40" />
        <SkeletonBlock className="h-12 w-12 rounded-xl border border-slate-700/60 bg-slate-700/30" />
        <SkeletonBlock className="h-12 w-12 rounded-xl bg-slate-700/40" />
      </View>
    </View>
  );
}

export default function ProductsListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </View>
  );
}

