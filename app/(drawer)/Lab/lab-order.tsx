import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import LabOrdersSkeleton from "@/components/skeleton/LabOrdersSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { toggleDrawer } from "@/components/navigation/toggleDrawer";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";

// Define types for the selectedTab state
type Tab = "Upcoming" | "Completed" | "Cancelled";

const LabOrders: React.FC = () => {
    const [selectedTab, setSelectedTab] = useState<Tab>("Upcoming"); // Type the state as Tab
    const navigation = useNavigation();
    const showSkeleton = useScreenSkeleton();

    // Set navigation options to hide the header
    useEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    if (showSkeleton) {
        return <LabOrdersSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 min-h-screen bg-[#0C1320]">
            <View className="flex-1 bg-[#0C1320] px-4 pt-4">
                {/* Header */}
                <View className="flex-row items-center mb-4">
                    <DrawerMenuButton />
                    <Text className="text-white flex-1 text-center sm:text-3xl text-lg font-semibold ml-4">
                        Lab Orders
                    </Text>
                    <View className="w-10" />
                </View>

                {/* Tabs */}
                <View className="flex-row justify-around border-b-2 border-[#1E293B] mb-4">
                    <TouchableOpacity
                        onPress={() => setSelectedTab("Upcoming")}
                        className="pb-2"
                    >
                        <Text
                            className={`sm:text-2xl ${selectedTab === "Upcoming" ? "text-[#1FDCC7]" : "text-[#838383]"
                                } font-semibold`}
                        >
                            Upcoming
                        </Text>
                        {selectedTab === "Upcoming" && (
                            <View className="h-1 bg-[#1FDCC7] mt-1" />
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setSelectedTab("Completed")}
                        className="pb-2"
                    >
                        <Text
                            className={`sm:text-2xl ${selectedTab === "Completed"
                                ? "text-[#1FDCC7]"
                                : "text-[#838383]"
                                } font-semibold`}
                        >
                            Completed
                        </Text>
                        {selectedTab === "Completed" && (
                            <View className="h-1 bg-[#1FDCC7] mt-1" />
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setSelectedTab("Cancelled")}
                        className="pb-2"
                    >
                        <Text
                            className={`sm:text-2xl ${selectedTab === "Cancelled"
                                ? "text-[#1FDCC7]"
                                : "text-[#838383]"
                                } font-semibold`}
                        >
                            Cancelled
                        </Text>
                        {selectedTab === "Cancelled" && (
                            <View className="h-1 bg-[#1FDCC7] mt-1" />
                        )}
                    </TouchableOpacity>
                </View>

                <ScrollView>
                    {/* Upcoming Tab */}
                    {selectedTab === "Upcoming" && (
                        <View className="bg-[#1E293B] rounded-xl h-[89px] mb-4 flex-row">
                            <View className="h-full flex-col justify-center items-center bg-[#1FDCC7] w-[105px] rounded-l-xl">
                                <Text className="text-[#020617] sm:text-2xl text-xl font-medium">
                                    30, Wed
                                </Text>
                                <Text className="text-[#020617] sm:text-lg text-sm">Oct 2024</Text>
                            </View>
                            <View className="flex-row items-center justify-between px-3 flex-1">
                                <View className="flex-col justify-center items-start">
                                    <Text className="text-white sm:text-xl text-base font-medium">
                                        William Bells
                                    </Text>
                                    <Text className="sm:text-base text-xs text-[#475569]">05:50 PM</Text>
                                    <Text className="sm:text-base text-xs text-[#475569]">
                                        Order#LAPTD-RQTQ-551
                                    </Text>
                                </View>
                                <View className="bg-[#1FDCC7] w-[81px]  h-[28px] rounded-full flex-row justify-center items-center">
                                    <Link href="/Lab/service-status">
                                        <Text className="text-[#020617] sm:text-xl text-base font-medium">
                                            Booked
                                        </Text>
                                    </Link>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Completed Tab */}
                    {selectedTab === "Completed" && (
                        <View className="bg-[#1E293B] rounded-xl h-[89px] mb-4 flex-row">
                            <View className="h-full flex-col justify-center items-center bg-[#1FDCC7] w-[105px] rounded-l-xl">
                                <Text className="text-[#020617] sm:text-2xl text-xl font-medium">
                                    30, Wed
                                </Text>
                                <Text className="text-[#020617] sm:text-xl text-sm">Oct 2024</Text>
                            </View>
                            <View className="flex-row items-center justify-between px-3 flex-1">
                                <View className="flex-col justify-center items-start">
                                    <Text className="text-white sm:text-xl text-base font-medium">
                                        William Bells
                                    </Text>
                                    <Text className="sm:text-base text-xs text-[#475569]">05:50 PM</Text>
                                    <Text className="sm:text-base text-xs text-[#475569]">
                                        Order#LAPTD-RQTQ-551
                                    </Text>
                                </View>
                                <View className="bg-[#00C968] px-2 min-w-[81px]  h-[28px] rounded-full flex-row justify-center items-center">
                                    <Text className="text-[#020617] sm:text-xl text-base font-medium ">
                                        Completed
                                    </Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Cancelled Tab */}
                    {selectedTab === "Cancelled" && (
                        <View className="bg-[#1E293B] rounded-xl h-[89px] mb-4 flex-row">
                            <View className="h-full flex-col justify-center items-center bg-[#1FDCC7] w-[105px] rounded-l-xl">
                                <Text className="text-[#020617] sm:text-2xl  text-xl font-medium">
                                    30, Wed
                                </Text>
                                <Text className="text-[#020617] sm:text-xl text-sm">Oct 2024</Text>
                            </View>
                            <View className="flex-row items-center justify-between px-3 flex-1">
                                <View className="flex-col justify-center items-start">
                                    <Text className="text-white sm:text-xl text-base font-medium">
                                        William Bells
                                    </Text>
                                    <Text className="sm:text-base text-xs text-[#475569]">05:50 PM</Text>
                                    <Text className="sm:text-base text-xs text-[#475569]">
                                        Order#LAPTD-RQTQ-551
                                    </Text>
                                </View>
                                <View className="bg-[#EB0000]  w-[81px]  h-[28px] rounded-full flex-row justify-center items-center">
                                    <Text className="text-[#020617] sm:text-xl text-base font-medium">
                                        Cancelled
                                    </Text>
                                </View>
                            </View>
                        </View>
                    )}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default LabOrders;
