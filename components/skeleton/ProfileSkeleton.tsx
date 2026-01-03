import React from "react";
import { ScrollView, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function ProfileSkeleton() {
  return (
    <ScrollView className="flex-1 bg-[#020617]">
      <View className="mb-10">
        <View className="items-center mb-6 pt-6">
          <SkeletonBlock className="w-[100px] h-[100px] rounded-full mb-4" />
          <SkeletonBlock className="h-5 w-40 rounded-md mb-3" />
          <SkeletonBlock className="h-10 w-36 rounded-full" />
        </View>

        <View className="px-5">
          <SkeletonBlock className="h-5 w-44 rounded-md mb-4" />
          <View className="bg-[#1E293B] rounded-xl py-4">
            <View className="flex-row justify-between items-center mb-4 px-5">
              <SkeletonBlock className="h-4 w-28 rounded-md" />
              <SkeletonBlock className="h-4 w-40 rounded-md" />
            </View>
            <View className="flex-row justify-between items-center mb-4 border-t-2 pt-3 border-[#47556945] px-5">
              <SkeletonBlock className="h-4 w-20 rounded-md" />
              <SkeletonBlock className="h-4 w-24 rounded-md" />
            </View>
            <View className="flex-row justify-between items-center mb-4 border-t-2 pt-3 border-[#47556945] px-5">
              <SkeletonBlock className="h-4 w-16 rounded-md" />
              <SkeletonBlock className="h-4 w-44 rounded-md" />
            </View>
            <View className="flex-row justify-between items-center border-t-2 pt-3 border-[#47556945] px-5">
              <SkeletonBlock className="h-4 w-28 rounded-md" />
              <SkeletonBlock className="h-4 w-32 rounded-md" />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

