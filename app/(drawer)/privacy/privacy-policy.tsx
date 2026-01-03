import { useNavigation } from "expo-router";
import React, { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import GenericPageSkeleton from "@/components/skeleton/GenericPageSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { toggleDrawer } from "@/components/navigation/toggleDrawer";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";

const TermsScreen: React.FC = () => {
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
                        Privacy Policy
                    </Text>
                    <View className="w-4" />
                </View>
                <ScrollView className="flex-1 mt-5">
                    <View className="bg-[#20232A] py-4 px-3 rounded-[20px] mb-4">
                        <Text className="text-white text-lg font-bold mb-1">
                            Privacy Policy
                        </Text>
                        <Text className="text-[#868686] text-base leading-5 mb-1">
                            This Privacy Policy describes Our policies and procedures on the collection, use and disclosure of Your information when You use the Service and tells You about Your privacy rights and how the law protects You.
                            We use Your Personal data to provide and improve the Service. By using the Service, You agree to the collection and use of information in accordance with this Privacy Policy. This Privacy Policy has been created with the help of the Privacy Policy Generator.
                        </Text>
                        <Text className="text-white text-lg font-bold mb-1">
                            2. Personal Data
                        </Text>
                        <Text className="text-[#868686] text-base leading-5 mb-1">
                            While using Our Service, We may ask You to provide Us with certain personally identifiable information that can be used to contact or identify You. Personally identifiable information may include, but is not limited to:
                            Email address and Usage Data
                        </Text>
                        <Text className="text-white text-lg font-bold mb-1">
                            3. Retention of Your Personal Data
                        </Text>
                        <Text className="text-[#868686] text-base leading-5">
                            The Company will retain Your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use Your Personal Data to the extent necessary to comply with our legal obligations (for example, if we are required to retain your data to comply with applicable laws), resolve disputes, and enforce our legal agreements and policies.
                            The Company will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen the security or to improve the functionality of Our Service, or We are legally obligated to retain this data for longer time periods.
                        </Text>
                    </View>

                    <Text className="text-white text-lg font-bold mb-2">
                        4. Security of Your Personal Data
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        The security of Your Personal Data is important to Us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While We strive to use commercially acceptable means to protect Your Personal Data, We cannot guarantee its absolute security.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        5. Children's Privacy
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        Our Service does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from anyone under the age of 13. If You are a parent or guardian and You are aware that Your child has provided Us with Personal Data, please contact Us. If We become aware that We have collected Personal Data from anyone under the age of 13 without verification of parental consent, We take steps to remove that information from Our servers.
                        If We need to rely on consent as a legal basis for processing Your information and Your country requires consent from a parent, We may require Your parent's consent before We collect and use that information.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        6. Links to Other Websites
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        Our Service may contain links to other websites that are not operated by Us. If You click on a third party link, You will be directed to that third party's site. We strongly advise You to review the Privacy Policy of every site You visit.
                        We have no control over and assume no responsibility for the content, privacy policies or practices of any third party sites or services.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        7. Payments and Transactions
                    </Text>
                    <Text className="text-[#868686] text-base leading-5 mb-3">
                        a. Users may have the option to make in-app purchases. By making a
                        purchase, you agree to pay the specified fees and charges. b. All
                        transactions are final, and refunds will be at the discretion of the
                        App.
                    </Text>

                    <Text className="text-white text-lg font-bold mb-2">
                        8. Changes to this Privacy Policy
                    </Text>
                    <Text className="text-[#868686] text-base leading-5">
                        We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page.
                        We will let You know via email and/or a prominent notice on Our Service, prior to the change becoming effective and update the "Last updated" date at the top of this Privacy Policy.
                        You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.


                    </Text>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default TermsScreen;
