import { Link, router, useNavigation } from "expo-router";
import React, { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import GenericPageSkeleton from "@/components/skeleton/GenericPageSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";

const TermsScreen = () => {
    const navigation = useNavigation();
    const showSkeleton = useScreenSkeleton();

    useEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    if (showSkeleton) {
        return <GenericPageSkeleton />;
    }

    return (
        <SafeAreaView className="flex-1 min-h-screen bg-[#020617]">
            <View className="flex-1 bg-[#020617] p-4">
                <View className="flex-row items-center mt-3">
                    <DrawerMenuButton />
                    <Text className="text-white flex-1 text-center font-semibold text-xl">
                        Terms & Condition
                    </Text>
                    <View className="w-4" />
                </View>
                <ScrollView className="flex-1 mt-5">
                    <View className="bg-[#20232A] py-4 px-3 rounded-[20px] mb-4">
                        <Text className="text-white text-lg font-bold mb-1">
                            TERMS & CONDITIONS
                        </Text>
                        <Text className="text-[#868686] text-base leading-5 mb-1">
                            Welcome to EilaajVerse, a digital healthcare platform leveraging Blockchain, AI, IoT, 5G, and the Metaverse to provide secure and efficient healthcare services. By accessing or using our platform, you agree to abide by the following Terms & Conditions. If you do not agree, please refrain from using our services.
                        </Text>
                        <Text className="text-white text-lg font-bold mb-1">
                            2. User Eligibility
                        </Text>
                        <Text className="text-[#868686] text-base leading-5 mb-1">
                            Users must be at least 18 years old or have parental/guardian consent to access our services.

                            Healthcare professionals must provide verified credentials before using the platform for consultations or medical services.
                        </Text>
                        <Text className="text-white text-lg font-bold mb-1">
                            3. Registration & Digital Identity
                        </Text>
                        <Text className="text-[#868686] text-base leading-5">
                            Users must register with accurate personal information to create their unique blockchain-based digital identity.

                            EilaajVerse reserves the right to verify and validate all user accounts and may suspend accounts with fraudulent or misleading information.
                        </Text>
                    </View>

                    <Text className="text-white text-lg font-bold mb-2">
                        4. Data Privacy & Security
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        All health records are stored securely on Blockchain, ensuring tamper-proof and encrypted data protection.

                        Users have full control over their health data and can grant or revoke access to healthcare providers.

                        EilaajVerse complies with international healthcare data regulations such as HIPAA, GDPR, and other applicable laws.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        5. Services Provided
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        Telemedicine & Virtual Consultations: Users can consult certified doctors through video, chat, or Metaverse-enabled sessions.

                        Remote Patient Monitoring: IoT devices enable real-time tracking of health parameters.

                        AI-Based Diagnostics: AI assists in predicting and analyzing health conditions.

                        Blockchain Health Records: Secure, immutable, and interoperable medical records.

                        Prescription & Pharmacy Integration: E-prescriptions with verified pharmacies.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        6. User Responsibilities
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        Users must not misuse the platform for illegal or unethical purposes.

                        Users must ensure that any medical information shared is accurate and up to date.

                        Patients should follow professional medical advice and not rely solely on AI-driven recommendations.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        7. Payment & Subscription
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        Certain services may require one-time payments or subscription plans.

                        Payments are processed securely using blockchain-based transactions or other supported methods.

                        EilaajVerse reserves the right to modify pricing and service plans with prior notice.
                    </Text>
                    <Link href="/privacy/privacy-policy">
                        <Text className="text-white text-lg font-bold mb-2">
                            8. Limitation of Liability
                        </Text>
                    </Link>
                    <Text className="text-[#868686] text-base leading-5">
                        EilaajVerse is not responsible for misdiagnoses, treatment decisions, or misuse of medical recommendations.

                        The platform serves as a facilitator between healthcare providers and patients, and does not replace direct medical consultations where necessary.

                        Users should seek emergency care when required instead of relying solely on the platform.
                    </Text>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default TermsScreen;
