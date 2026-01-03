import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { Bar as ProgressBar } from 'react-native-progress';
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

// Define types for the plan options
interface PlanOption {
    calls: string;
    price: string;
    description: string;
    discount: string;
}

interface Plan {
    duration: string;
    options: PlanOption[];
}

interface NavigationProps {
    goBack: () => void;
    setOptions: (options: { headerShown: boolean }) => void;
}

const SubscriptionPlansScreen: React.FC = () => {
    const [selectedTab, setSelectedTab] = useState<"Plans" | "My Plans">("Plans");
    const [selectedPlan, setSelectedPlan] = useState<string>("1 Month");
    const [selectedCalls, setSelectedCalls] = useState<string>("3 Calls");
    const showSkeleton = useScreenSkeleton();

    const totalCalls = 3;
    const usedCalls = 2;
    const daysLeft = 20;
    const subscriptionPrice = 799;
    const expiryDate = "28.7.2024";

    const navigation = useNavigation<NavigationProps>();

    useEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const plans: Plan[] = [
        {
            duration: "1 Month",
            options: [
                {
                    calls: "3 Calls",
                    price: "Rs 799",
                    description: "Make 3 calls in 1 month",
                    discount: "Save Rs.100",
                },
            ],
        },
        {
            duration: "3 Month",
            options: [
                {
                    calls: "3 Calls",
                    price: "Rs 849",
                    description: "Make 3 calls in 3 months",
                    discount: "Save Rs.100",
                },
                {
                    calls: "5 Calls",
                    price: "Rs 1299",
                    description: "Make 5 calls in 3 months",
                    discount: "Save Rs.200",
                },
            ],
        },
        {
            duration: "6 Month",
            options: [
                {
                    calls: "3 Calls",
                    price: "Rs 849",
                    description: "Make 3 calls in 6 months",
                    discount: "Save Rs.100",
                },
                {
                    calls: "5 Calls",
                    price: "Rs 1399",
                    description: "Make 5 calls in 6 months",
                    discount: "Save Rs.200",
                },
            ],
        },
        {
            duration: "12 Month",
            options: [
                {
                    calls: "3 Calls",
                    price: "Rs 2199",
                    description: "Make 3 calls in 12 months",
                    discount: "Save Rs.100",
                },
                {
                    calls: "5 Calls",
                    price: "Rs 2599",
                    description: "Make 5 calls in 12 months",
                    discount: "Save Rs.200",
                },
            ],
        },
    ];

    const currentPlan = plans.find((plan) => plan.duration === selectedPlan);
    const currentOption = currentPlan?.options.find((option) => option.calls === selectedCalls);

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 bg-[#0B1120] pt-8">
            <ScrollView className="flex-1 p-4">
                {/* Header */}
                <View className="flex-row items-center justify-between mb-4">
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back-outline" size={24} color="white" />
                    </TouchableOpacity>
                    <Text className="text-white text-lg font-semibold">
                        Subscription Plans
                    </Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Tabs */}
                <View className="flex-row justify-around mb-4">
                    <TouchableOpacity
                        onPress={() => setSelectedTab("Plans")}
                        className={`flex-1 items-center pb-2 ${selectedTab === "Plans" ? "border-b-2 border-[#1FDCC7]" : ""}`}
                    >
                        <Text className={`text-white ${selectedTab === "Plans" ? "text-[#1FDCC7]" : "text-[#7688A1]"}`}>
                            Plans
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setSelectedTab("My Plans")}
                        className={`flex-1 items-center pb-2 ${selectedTab === "My Plans" ? "border-b-2 border-[#1FDCC7]" : ""}`}
                    >
                        <Text className={`text-white ${selectedTab === "My Plans" ? "text-[#1FDCC7]" : "text-[#7688A1]"}`}>
                            My Plans
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Plans Section */}
                {selectedTab === "Plans" && (
                    <>
                        {/* Plan Duration Selection */}
                        <View className="flex-row justify-between mb-4 bg-[#1E293B] rounded-full">
                            {plans.map((plan) => (
                                <TouchableOpacity
                                    key={plan.duration}
                                    onPress={() => {
                                        setSelectedPlan(plan.duration);
                                        setSelectedCalls(plan.options[0].calls); // Reset to first calls option
                                    }}
                                    className={`flex-1 items-center py-2 rounded-full ${selectedPlan === plan.duration ? "bg-[#1FDCC7]" : ""}`}
                                >
                                    <Text className={`${selectedPlan === plan.duration ? "text-black" : "text-white"}`}>
                                        {plan.duration}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Calls Option Selection */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 8 }}
                            className="flex-row mb-4 bg-transparent rounded-lg "
                        >
                            {currentPlan?.options.map((option) => (
                                <TouchableOpacity
                                    key={option.calls}
                                    onPress={() => setSelectedCalls(option.calls)}
                                    className={`items-center p-4 mr-4 rounded-lg ${selectedCalls === option.calls ? "bg-[#1FDCC7]" : "bg-[#1E293B]"}`}
                                    style={{ width: 200 }}
                                >
                                    {option.discount && (
                                        <Image
                                            source={require("../assets/images/save-100rs.png")}
                                            alt="save 100 rs"
                                            className="absolute top-0 right-0 w-[91px] h-[25px]"
                                        />
                                    )}
                                    <Text
                                        className={`font-semibold mb-2 self-start ${selectedCalls === option.calls ? "text-[#020617]" : "text-white"}`}
                                    >
                                        {option.calls}
                                    </Text>
                                    <Text
                                        className={`text-2xl font-semibold self-start ${selectedCalls === option.calls ? "text-[#020617]" : "text-white"}`}
                                    >
                                        {option.price}
                                    </Text>
                                    <Text
                                        className={`text-[#7688A1] mt-1 self-start ${selectedCalls === option.calls ? "text-[#020617]" : ""}`}
                                    >
                                        {option.description}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        {/* asd */}

                        {/* Includes Section */}
                        <Text className="text-white font-semibold text-base mb-2">What it Includes?</Text>
                        <View className="gap-y-2 mb-4">
                            {[
                                "Video Consultation",
                                "On Any Profile",
                                "E-Prescription on every appointment",
                                "Health Tracker",
                                "Add Medical Records",
                            ].map((item, index) => (
                                <View key={index} className="flex-row items-center">
                                    <Ionicons name="checkmark" size={16} color="#1FDCC7" />
                                    <Text className="text-[#7688A1] ml-2">{item}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Doctors Section */}
                        <Text className="text-white font-semibold text-base mb-2">Doctors</Text>
                        <View className="bg-[#1FDCC7] rounded-full px-4 py-1 self-start mb-4">
                            <Text className="text-[#020617]">General Physician</Text>
                        </View>

                        {/* Terms & Conditions */}
                        <Text className="text-white text-base font-semibold mb-2">Terms & Conditions</Text>
                        <Text className="text-[#7688A1] mb-4">
                            Your subscription will be added once the payment is successful. We reserve the right to modify these terms and conditions.
                        </Text>

                        {/* Subscribe Button */}
                        <TouchableOpacity className="bg-[#1FDCC7] rounded-full mx-5 py-5 mt-10 items-center">
                            <Text className="text-[#020617] font-semibold">Subscribe Now</Text>
                        </TouchableOpacity>
                    </>
                )}

                {/* My Plans Section */}
                {selectedTab === "My Plans" && (
                    <View className="flex-1 items-center justify-center mt-10">
                        <View className="bg-[#1E293B] w-[94%] min-h-64 rounded-lg p-5">
                            <Text className="text-white text-lg font-semibold">1 Month Subscription</Text>
                            <Text className="text-[#475569] text-xs mt-1">Rs {subscriptionPrice}/month</Text>
                            <View className="flex-col items-center justify-center">
                                <Text className="text-[#00D9D5] text-5xl font-bold mt-4">{daysLeft}</Text>
                                <Text className="text-[#00D9D5] text-sm -mt-2">DAYS LEFT</Text>
                            </View>

                            <Text className="text-[#475569] text-xs mt-4">Valid Until</Text>
                            <Text className="text-white text-base font-medium">{expiryDate}</Text>

                            <View className="mt-4 border-b-2 border-[#47556945] pb-4">
                                <View className="flex-row justify-between items-center mb-1">
                                    <Text className="text-white text-xs">Calls Remaining</Text>
                                    <Text className="text-[#7688A1] text-xs">
                                        {usedCalls} Calls of {totalCalls} Calls Used
                                    </Text>
                                </View>
                                <ProgressBar
                                    progress={usedCalls / totalCalls}
                                    width={null}
                                    color="#00D9D5"
                                    unfilledColor="#374151"
                                    borderWidth={0}
                                    className="h-1"
                                />
                            </View>

                            <View className="flex-row justify-between items-center mt-3">
                                <Text className="text-white text-sm">Change Plan</Text>
                                <View className="flex-row items-center gap-2">
                                    <Text className="text-[#7688A1] text-sm">{totalCalls} Calls</Text>
                                    <Ionicons name="chevron-forward-outline" size={14} color="#7688A1" />
                                </View>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default SubscriptionPlansScreen;
