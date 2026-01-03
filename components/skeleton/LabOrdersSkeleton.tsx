import React from "react";
import { View, SafeAreaView } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

function LabOrderRowSkeleton() {
    return (
        <View className="mb-4 flex-row items-center rounded-xl bg-[#1E293B] h-[89px]">
            {/* Date Box */}
            <View className="h-full w-[105px] flex-col items-center justify-center rounded-l-xl bg-[#1FDCC7]">
                <SkeletonBlock className="h-6 w-16 rounded-md bg-black/10" />
                <SkeletonBlock className="mt-2 h-4 w-12 rounded-md bg-black/10" />
            </View>

            {/* Content */}
            <View className="flex-1 flex-row items-center justify-between px-3">
                <View className="flex-col items-start justify-center flex-1 pr-2">
                    <SkeletonBlock className="h-5 w-32 rounded-md" />
                    <SkeletonBlock className="mt-2 h-3 w-16 rounded-md" />
                    <SkeletonBlock className="mt-1 h-3 w-24 rounded-md" />
                </View>

                {/* Status Badge */}
                <SkeletonBlock className="h-7 w-20 rounded-full bg-slate-700/40" />
            </View>
        </View>
    );
}

export default function LabOrdersSkeleton() {
    return (
        <SafeAreaView className="flex-1 bg-[#0C1320] px-4 pt-4">
            {/* Header */}
            <View className="mb-4 flex-row items-center">
                <SkeletonBlock className="h-8 w-8 rounded-md" />
                <View className="flex-1 items-center">
                    <SkeletonBlock className="h-8 w-32 rounded-md" />
                </View>
                <View className="w-10" />
            </View>

            {/* Tabs */}
            <View className="mb-6 flex-row justify-around border-b-2 border-[#1E293B] pb-2">
                <SkeletonBlock className="h-8 w-20 rounded-md" />
                <SkeletonBlock className="h-8 w-20 rounded-md" />
                <SkeletonBlock className="h-8 w-20 rounded-md" />
            </View>

            {/* List */}
            <View>
                {Array.from({ length: 5 }).map((_, idx) => (
                    <LabOrderRowSkeleton key={idx} />
                ))}
            </View>
        </SafeAreaView>
    );
}
