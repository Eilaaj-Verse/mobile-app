import React from "react";
import { ScrollView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function WalletSkeleton() {
  return (
    <View className="flex-1 bg-[#020617]">
      <View className="px-4 pt-2">
        <SkeletonBlock className="h-4 w-20 rounded-md" />
        <SkeletonBlock className="mt-3 h-10 w-44 rounded-md" />
      </View>

      <ScrollView>
        <View className="mx-5 mt-5 bg-[#1E293B] rounded-2xl p-5">
          <View className="flex-row items-center justify-start gap-x-4 bg-[#475569] px-4 py-3 rounded-2xl w-full">
            <SkeletonBlock className="w-[90px] h-[90px] rounded-2xl" />
            <View>
              <SkeletonBlock className="h-3 w-16 rounded-md" />
              <SkeletonBlock className="mt-2 h-5 w-36 rounded-md" />
            </View>
          </View>

          <View className="flex-row justify-between items-center mt-6">
            <View>
              <SkeletonBlock className="h-3 w-16 rounded-md" />
              <SkeletonBlock className="mt-2 h-5 w-28 rounded-md" />
            </View>
            <View className="sm:w-[150px] w-[90px]">
              <SkeletonBlock className="h-3 w-10 rounded-md" />
              <SkeletonBlock className="mt-2 h-5 w-12 rounded-md" />
            </View>
          </View>

          <View className="flex-row justify-between items-center mt-6">
            <View>
              <SkeletonBlock className="h-3 w-24 rounded-md" />
              <SkeletonBlock className="mt-2 h-5 w-36 rounded-md" />
            </View>
            <View className="sm:w-[150px] w-[90px]">
              <SkeletonBlock className="h-3 w-20 rounded-md" />
              <SkeletonBlock className="mt-2 h-5 w-12 rounded-md" />
            </View>
          </View>

          <View className="bg-[#475569] flex items-center justify-center gap-y-2 px-4 py-3 rounded-2xl w-full mt-7">
            <SkeletonBlock className="h-4 w-44 rounded-md" />
            <SkeletonBlock className="h-[120px] w-[120px] rounded-2xl" />
            <SkeletonBlock className="mt-2 h-3 w-24 rounded-md" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

