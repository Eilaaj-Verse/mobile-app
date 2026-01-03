import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import SkeletonBlock from "@/components/skeleton/SkeletonBlock";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const BookingStatusBar: React.FC = () => {
    // State to track the current step in the booking process
    const [currentStep, setCurrentStep] = useState<number>(0);
    const showSkeleton = useScreenSkeleton();

    // Handle step clicks to update the current step
    const handleStepClick = (step: number): void => {
        setCurrentStep(step);
    };

    if (showSkeleton) {
        return (
            <View className="bg-[#0C1320] p-0">
                <View className="bg-[#1E293B] rounded-lg p-4 mb-4">
                    <SkeletonBlock className="h-5 w-2/3 rounded-md" />
                    <SkeletonBlock className="mt-3 h-4 w-full rounded-md" />
                    <View className="mt-4 flex-row items-center justify-between">
                        <SkeletonBlock className="h-4 w-16 rounded-md" />
                        <SkeletonBlock className="h-4 w-20 rounded-md" />
                        <SkeletonBlock className="h-4 w-20 rounded-md" />
                    </View>
                    <SkeletonBlock className="mt-4 h-[5px] w-full rounded-full bg-slate-700/40" />
                </View>
            </View>
        );
    }

    return (
        <View className="bg-[#0C1320] flex-1 p-0">
            {currentStep === 2 && (
                <View className="bg-[#1E293B] rounded-lg mb-4 p-4">
                    <Text className="text-green-500 sm:text-lg text-center font-semibold">
                        Your Appointment was completed
                    </Text>
                </View>
            )}

            <View className="bg-[#1E293B] rounded-lg p-4 mb-4">
                <View className="flex-row items-center gap-2">
                    <Text className="text-[#1FDCC7] sm:text-2xl text-xl font-semibold">Booked -</Text>
                    <Text className="text-[#7688A1] sm:text-lg text-base font-medium">
                        Order #LPTD-RQTQ-551
                    </Text>
                </View>
                <Text className="text-white sm:text-lg mt-2">
                    You successfully booked your appointment
                </Text>

                <View className="flex-row justify-between mt-4">
                    <TouchableOpacity onPress={() => handleStepClick(0)}>
                        <Text
                            className={`ml-2 sm:text-xl  ${currentStep >= 0 ? "text-[#1FDCC7] font-semibold" : "text-[#1FDCC7]"
                                }`}
                        >
                            Booked
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleStepClick(1)}>
                        <Text
                            className={`ml-2 sm:text-xl ${currentStep >= 1 ? "text-white font-semibold" : "text-white"
                                }`}
                        >
                            Confirmed
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleStepClick(2)}>
                        <Text
                            className={`sm:text-xl ${currentStep >= 2 ? "text-white font-semibold" : "text-white"
                                }`}
                        >
                            Completed
                        </Text>
                    </TouchableOpacity>
                </View>

                <View className="flex-row items-center justify-between mt-2 px-7">
                    <View
                        className={`h-4 w-4 rounded-full ${currentStep >= 0 ? "bg-[#1FDCC7]" : "bg-gray-500"
                            }`}
                    />
                    <View
                        className={`flex-1 h-[5px] ${currentStep >= 1 ? "bg-[#1FDCC7]" : "bg-gray-500"
                            }`}
                    />
                    <View
                        className={`h-4 w-4 rounded-full ${currentStep >= 1 ? "bg-[#1FDCC7]" : "bg-gray-500"
                            }`}
                    />
                    <View
                        className={`flex-1 h-[5px] ${currentStep >= 2 ? "bg-[#1FDCC7]" : "bg-gray-500"
                            }`}
                    />
                    <View
                        className={`h-4 w-4 rounded-full ${currentStep >= 2 ? "bg-[#1FDCC7]" : "bg-gray-500"
                            }`}
                    />
                </View>
            </View>
        </View>
    );
};

export default BookingStatusBar;
