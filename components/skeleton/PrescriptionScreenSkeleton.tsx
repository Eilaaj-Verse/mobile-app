import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SkeletonBlock from "./SkeletonBlock";
import PrescriptionListSkeleton from "./PrescriptionListSkeleton";

export default function PrescriptionScreenSkeleton() {
    return (
        <SafeAreaView className="flex-1 bg-[#020617]" edges={["top", "left", "right"]}>
            <View className="flex-1 px-4 pt-4">
                {/* Header */}
                <View className="flex-row items-center mb-5 justify-between">
                    <SkeletonBlock className="w-8 h-8 rounded-md" />
                    <SkeletonBlock className="h-8 w-48 rounded-md" />
                    <View className="w-8" />
                </View>

                {/* List */}
                <View className="mt-7">
                    <PrescriptionListSkeleton count={6} />
                </View>
            </View>
        </SafeAreaView>
    );
}
