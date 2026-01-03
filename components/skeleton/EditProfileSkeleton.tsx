import React from "react";
import { View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

export default function EditProfileSkeleton() {
  return (
    <View className="flex-1 bg-[#020617] px-5 pt-10">
      <View className="items-center mb-8 max-[375px]:mb-4">
        <View className="relative">
          <SkeletonBlock className="w-[100px] h-[100px] rounded-full" />
          <View className="absolute bottom-0 right-0">
            <SkeletonBlock className="h-9 w-9 rounded-full" />
          </View>
        </View>
      </View>

      <View className="mb-4">
        <SkeletonBlock className="h-3 w-20 rounded-md" />
        <SkeletonBlock className="mt-2 h-12 w-full rounded-lg" />
      </View>

      <View className="mb-4">
        <SkeletonBlock className="h-12 w-full rounded-[30px]" />
      </View>

      <View className="mb-4">
        <SkeletonBlock className="h-12 w-full rounded-[30px]" />
      </View>

      <View className="mb-4">
        <SkeletonBlock className="h-12 w-full rounded-[30px]" />
      </View>

      <SkeletonBlock className="mt-3 h-14 w-full rounded-full" />
    </View>
  );
}

