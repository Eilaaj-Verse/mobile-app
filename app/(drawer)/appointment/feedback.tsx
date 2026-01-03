import React from "react";
import { View, Text } from "react-native";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import { ProgressBar } from "react-native-paper";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
type Props = {
    recommended: number;
}
// TypeScript Functional Component
const FeedbackSection: React.FC<Props> = ({recommended}) => {
    const showSkeleton = useScreenSkeleton();
    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }
    return (
        <View className="flex-row items-center justify-around bg-[#0C1320] p-4 rounded-lg mb-4">
            {/* Circular Progress for Recommendation */}
            <View className="items-center">
                <AnimatedCircularProgress
                    size={150}
                    width={10}
                    fill={recommended || 0}
                    tintColor="#1FDCC7"
                    backgroundColor="#1E293B"
                    rotation={0}
                    lineCap="round"
                >
                    {(fill) => (
                        <View className="items-center">
                            <Text className="text-[#1FDCC7] font-semibold text-lg">
                                {`${fill.toFixed(
                                0
                            )}%`}</Text>
                            <Text className="text-[#838383]">recommend</Text>
                        </View>
                    )}
                </AnimatedCircularProgress>
            </View>

            {/* Linear Progress Bar for Behaviour */}
            <View className="flex-1 ml-4">
                <Text className="text-[#838383] font-semibold mb-1">Behaviour</Text>
                <ProgressBar
                    progress={recommended / 100 || 0}
                    color="#1FDCC7"
                    style={{
                        height: 6,
                        borderRadius: 4,
                        backgroundColor: "#1E293B",
                    }}
                />
                <Text className="text-[#838383] text-right mt-1">{recommended}%</Text>
            </View>
        </View>
    );
};

export default FeedbackSection;
