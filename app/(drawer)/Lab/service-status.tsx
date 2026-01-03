import React, { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "expo-router";
import BookingStatusBar from "./status-bar";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { toggleDrawer } from "@/components/navigation/toggleDrawer";

// Define the component type as React.FC (Functional Component)
const ServiceStatusScreen: React.FC = () => {
    const navigation = useNavigation();
    const showSkeleton = useScreenSkeleton();

    // Setting navigation options to hide the header
    useEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 bg-[#0C1320]">
            <View className="flex-row items-center px-4 py-3">
                <TouchableOpacity onPress={() => toggleDrawer(navigation as any)}>
                    <Ionicons name="chevron-back-outline" size={24} color="white" className="sm:hidden" />
                    <Ionicons name="chevron-back-outline" size={34} color="white" className="max-sm:hidden" />
                </TouchableOpacity>
                <Text className="text-white sm:text-3xl text-lg font-semibold ml-4 flex-1 text-center">
                    Service Status
                </Text>
                <View className="w-10" />
            </View>

            <ScrollView className="px-4 mt-4">
                {/* Status bar component */}
                <BookingStatusBar />

                <View className="bg-[#1E293B] rounded-lg p-4 mb-4 flex-col ">
                    <View className="flex-row items-center ">
                        <Ionicons name="business-outline" size={24} color="#1FDCC7" className="sm:hidden" />
                        <Ionicons name="business-outline" size={34} color="#1FDCC7" className="max-sm:hidden" />
                        <Text className="text-white sm:text-2xl text-base ml-2">IDC</Text>
                    </View>
                    <Text className="text-gray-400 mt-4 sm:text-base">Lab Visit</Text>
                </View>

                <View className="bg-[#1E293B] rounded-lg p-4 mb-4 flex-row items-center">
                    <View className="w-[52px] h-[52px] bg-[#475569] flex-row items-center justify-center rounded-xl">
                        <Ionicons name="cash-outline" size={24} color="#1FDCC7" className="sm:hidden" />
                        <Ionicons name="cash-outline" size={34} color="#1FDCC7" className="max-sm:hidden" />
                    </View>
                    <Text className="text-white sm:text-2xl text-base ml-2">Cash on Delivery</Text>
                </View>

                <View className="bg-[#1E293B] rounded-lg p-4 mb-4">
                    <View className="flex-row items-center">
                        <View className="w-[52px] h-[52px] bg-[#475569] flex-row items-center justify-center rounded-xl">
                            <Ionicons name="cart-outline" size={24} color="#1FDCC7" className="sm:hidden" />
                            <Ionicons name="cart-outline" size={34} color="#1FDCC7" className="max-sm:hidden" />
                        </View>
                        <Text className="text-white ml-2 sm:text-2xl text-base flex-1">
                            Order Details
                        </Text>
                        <Text className="text-white sm:text-2xl text-base">Total Rs.3400</Text>
                    </View>
                    <View className="flex-row items-center justify-between w-full mt-4">
                        <Text className="text-gray-400 mt-2 sm:text-lg">Zinc Level x1</Text>
                        <Text className="text-gray-400 text-right sm:text-lg">Rs.3400</Text>
                    </View>
                </View>

                <View className="bg-[#1E293B] rounded-lg p-4 mb-4">
                    <View className="flex-row justify-between items-center w-full">
                        <Text className="text-gray-400 sm:text-lg">Patient</Text>
                        <Text className="text-white sm:text-lg">William Bells</Text>
                    </View>

                    <View className="flex-row justify-between items-center w-full">
                        <Text className="text-gray-400 mt-2 sm:text-lg">Date and Time</Text>
                        <Text className="text-white sm:text-lg">November 4, 2024 at 5:40</Text>
                    </View>

                    <View className="flex-row justify-between items-center w-full">
                        <Text className="text-gray-400 mt-2 sm:text-lg">Subtotal</Text>
                        <Text className="text-white sm:text-lg">Rs.2000</Text>
                    </View>

                    <View className="flex-row justify-between items-center w-full">
                        <Text className="text-gray-400 mt-2 sm:text-lg">Discount</Text>
                        <Text className="text-white sm:text-lg">20%</Text>
                    </View>

                    <View className="flex-row justify-between items-center w-full">
                        <Text className="text-gray-400 mt-2 sm:text-lg">Total</Text>
                        <Text className="text-[#1FDCC7] font-semibold sm:text-lg">Rs. 1600</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ServiceStatusScreen;
