import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; // Ensure this import is available
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "expo-router";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

// Define the structure of the form data
interface FormData {
    hospitalised: boolean | null;
    medication: boolean | null;
    alcohol: boolean | null;
    smoke: boolean | null;
    mentalIllness: boolean | null;
    highBloodPressure: boolean | null;
    diabetes: boolean | null;
    hepatitis: boolean | null;
    drugAllergies: boolean | null;
    additionalInfo: string;
    confirm: boolean;
    expandConditions: boolean;
}

const HealthHistoryForm: React.FC = () => {
    const [formData, setFormData] = useState<FormData>({
        hospitalised: null,
        medication: null,
        alcohol: null,
        smoke: null,
        mentalIllness: null,
        highBloodPressure: null,
        diabetes: null,
        hepatitis: null,
        drugAllergies: null,
        additionalInfo: "",
        confirm: false,
        expandConditions: false,
    });

    // Handle selection for each question (Yes/No)
    const handleSelect = (key: keyof FormData, value: boolean | null): void => {
        setFormData((prevData) => ({
            ...prevData,
            [key]: value,
        }));
    };

    // Toggle the expanded conditions section
    const toggleExpandConditions = (): void => {
        setFormData((prevData) => ({
            ...prevData,
            expandConditions: !prevData.expandConditions,
        }));
    };

    const navigation = useNavigation();
    const showSkeleton = useScreenSkeleton();

    // Set the navigation header options
    useEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 max-h-[200vh] h-screen bg-[#0C1320]">
            <ScrollView className="flex-1 bg-[#0C1320] p-4">
                <View className="flex-row items-center mb-4">
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back-outline" size={24} color="white" />
                    </TouchableOpacity>
                    <Text className="text-white flex-1 text-lg font-semibold text-center">
                        Health History
                    </Text>
                    <View className="w-5" />
                </View>
                <Text className="text-[#1E293B] text-xl mb-4">
                    Medical History form
                </Text>

                {/* Each question */}
                {[
                    {
                        key: "hospitalised",
                        question: "Have you ever been hospitalised for serious illness?",
                    },
                    { key: "medication", question: "Are you taking any medication?" },
                    { key: "alcohol", question: "Do you use alcohol or another drug?" },
                    { key: "smoke", question: "Do you Smoke?" },
                    {
                        key: "mentalIllness",
                        question: "Do you have or have you had any mental illness?",
                    },
                ].map((item) => (
                    <View
                        key={item.key}
                        className="mb-4 border-b border-[#7688A1] pb-2 flex-row"
                    >
                        <Text className="text-white mb-2 text-sm break-all w-[60%]">
                            {item.question}
                        </Text>
                        <View className="flex-row">
                            <TouchableOpacity
                                onPress={() => handleSelect(item.key as keyof FormData, true)}
                                className="flex-row items-center mr-4"
                            >
                                <View
                                    className={`h-6 w-6 rounded-md border items-center justify-center ${formData[item.key as keyof FormData] === true
                                        ? "bg-[#1FDCC7]"
                                        : "border-[#7688A1]"
                                        }`}
                                >
                                    {formData[item.key as keyof FormData] === true && (
                                        <Ionicons name="checkmark" size={16} color="#1E293B" />
                                    )}
                                </View>
                                <Text
                                    className={`ml-2 text-white ${formData[item.key as keyof FormData] === true
                                        ? "font-semibold text-[#1FDCC7]"
                                        : ""
                                        }`}
                                >
                                    Yes
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => handleSelect(item.key as keyof FormData, false)}
                                className="flex-row items-center"
                            >
                                <View
                                    className={`h-6 w-6 rounded-md border items-center justify-center ${formData[item.key as keyof FormData] === false
                                        ? "bg-[#1FDCC7]"
                                        : "border-[#7688A1]"
                                        }`}
                                >
                                    {formData[item.key as keyof FormData] === false && (
                                        <Ionicons name="close" size={16} color="#1E293B" />
                                    )}
                                </View>
                                <Text
                                    className={`ml-2 text-white ${formData[item.key as keyof FormData] === false
                                        ? "font-semibold text-[#1FDCC7]"
                                        : ""
                                        }`}
                                >
                                    No
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}

                {/* Expandable Section */}
                <TouchableOpacity
                    onPress={toggleExpandConditions}
                    className="flex-row items-center justify-between mb-4"
                >
                    <Text className="text-white">
                        Do you have or have you had any of the following:
                    </Text>
                    <Ionicons
                        name={formData.expandConditions ? "chevron-up" : "chevron-down"}
                        size={20}
                        color="white"
                    />
                </TouchableOpacity>
                {formData.expandConditions && (
                    <View className="pl-4 mb-4">
                        {[
                            { key: "highBloodPressure", question: "Low/High Blood Pressure" },
                            { key: "diabetes", question: "Diabetes (sugar)" },
                            { key: "hepatitis", question: "Hepatitis ABC" },
                            { key: "drugAllergies", question: "Drug Allergies" },
                        ].map((item) => (
                            <View
                                key={item.key}
                                className="mb-4 flex-row items-center justify-between pr-2"
                            >
                                <Text className="text-white mb-2">{item.question}</Text>
                                <View className="flex-row">
                                    <TouchableOpacity
                                        onPress={() => handleSelect(item.key as keyof FormData, true)}
                                        className="flex-row items-center mr-4"
                                    >
                                        <View
                                            className={`h-6 w-6 rounded-md border items-center justify-center ${formData[item.key as keyof FormData] === true
                                                ? "bg-[#1FDCC7]"
                                                : "border-[#7688A1]"
                                                }`}
                                        >
                                            {formData[item.key as keyof FormData] === true && (
                                                <Ionicons name="checkmark" size={16} color="#1E293B" />
                                            )}
                                        </View>
                                        <Text
                                            className={`ml-2 text-white ${formData[item.key as keyof FormData] === true
                                                ? "font-semibold text-[#1FDCC7]"
                                                : ""
                                                }`}
                                        >
                                            Yes
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => handleSelect(item.key as keyof FormData, false)}
                                        className="flex-row items-center"
                                    >
                                        <View
                                            className={`h-6 w-6 rounded-md border items-center justify-center ${formData[item.key as keyof FormData] === false
                                                ? "bg-[#1FDCC7]"
                                                : "border-[#7688A1]"
                                                }`}
                                        >
                                            {formData[item.key as keyof FormData] === false && (
                                                <Ionicons name="close" size={16} color="#1E293B" />
                                            )}
                                        </View>
                                        <Text
                                            className={`ml-2 text-white ${formData[item.key as keyof FormData] === false
                                                ? "font-semibold text-[#1FDCC7]"
                                                : ""
                                                }`}
                                        >
                                            No
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Additional Info */}
                <TextInput
                    placeholder="Write your additional medical history here."
                    placeholderTextColor="#7688A1"
                    multiline
                    value={formData.additionalInfo}
                    onChangeText={(text) =>
                        setFormData((prevData) => ({ ...prevData, additionalInfo: text }))
                    }
                    className="bg-[#1E293B] text-white p-4 rounded-lg mb-4"
                />

                {/* Confirmation Checkbox */}
                <View className="flex-row items-start mb-4">
                    <TouchableOpacity
                        onPress={() => handleSelect("confirm" as keyof FormData, !formData.confirm)}
                        className="mr-2"
                    >
                        <View
                            className={`h-6 w-6 rounded border ${formData.confirm ? "bg-[#1FDCC7]" : "border-[#7688A1]"
                                }`}
                        />
                    </TouchableOpacity>
                    <Text className="text-[#7688A1] flex-1">
                        I confirm I've read and understood the above information. All
                        questions were answered accurately. I know that giving false
                        information can harm my health.
                    </Text>
                </View>

                {/* Save Button */}
                <TouchableOpacity className="bg-[#1FDCC7] py-5 rounded-full items-center mb-10">
                    <Text className="text-[#0C1320] font-semibold">Save</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default HealthHistoryForm;
