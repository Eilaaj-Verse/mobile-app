import React from "react";
import { View, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const AccountSettingsScreen: React.FC = () => {
    const showSkeleton = useScreenSkeleton();

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 bg-[#020617]">
            <View className="flex-1 p-4">
                <Text className="text-white text-lg font-semibold">Account Settings</Text>

                <View className="mt-8 gap-y-6">
                    <View className="border border-[#374151] rounded-lg p-3">
                        <Text className="text-[#7688A1] text-xs">Phone Number</Text>
                        <TextInput
                            className="text-[#7688A1] text-base mt-1"
                            value="+9231973917973917"
                            editable={false}
                        />
                    </View>
                    <View className="border border-[#374151] rounded-lg p-3">
                        <Text className="text-[#7688A1] text-xs">Email</Text>
                        <TextInput
                            className="text-white text-base mt-1"
                            value="abc@gmail.com"
                            editable={false}
                        />
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default AccountSettingsScreen;
