import {
    Text,
    View,
    TextInput,
    TouchableOpacity,
    StatusBar,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Link, useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import UserService from "../../lib/user";
import Toast from "react-native-toast-message";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const Reset: React.FC = () => {
    const navigation = useNavigation();
    const [isLoading,setIsLoading] = useState(false);
    const [email, setEmail] = useState<string>("");
    const router = useRouter();
    const { role } = useLocalSearchParams<{ role: string}>();
    const showSkeleton = useScreenSkeleton();

    useEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    const handleSubmit = async () => {
        try{
            if(!email){
                Toast.show({
                    type: "error",
                    text1: "Email",
                    text2: "Email is required!",
                });
                return;
            }
            setIsLoading(true);
            const response : any = await UserService.requestOtp({email,role});
            if(response.status === 404){
                Toast.show({
                    type: "error",
                    text1: "Email",
                    text2: response.message,
                });
                setIsLoading(false);
                return;
            }
            if(response.status === 200){
                Toast.show({
                    type: "success",
                    text1: "Otp Code",
                    text2: response.message,
                });
                router.push(`/Doctor-SignIn/verification?email=${email}&role=${role}`);
            }
            setIsLoading(false);
        }catch(error){
            console.log("Error in reset password:",error);
            setIsLoading(false);
            Toast.show({
                type: "error",
                text1: "Otp Code",
                text2: "Please try again!",
            });
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#020617]">
            <StatusBar barStyle="light-content" />

            {/* Header with back button */}
            <View className="flex-row items-center px-4 py-2 justify-between">
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    className="w-10 h-10 justify-center"
                >
                    <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-white text-lg font-medium">Reset Password</Text>
                <View className="" />
            </View>

            {/* Reset Password Form */}
            <View className="px-6 flex-1 mt-10">
                <TextInput
                    className="w-full max-w-[500px] min-w-[200px] mx-auto py-4 bg-[#1E293B] rounded-[30px] px-4 text-white mb-6"
                    placeholder="Enter Your Email Address"
                    placeholderTextColor="#94a3b8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />

                <TouchableOpacity
                    onPress={handleSubmit}
                    className={`w-full max-w-[500px] min-w-[200px] mx-auto bg-[#2DD4BF] rounded-[30px] py-4 items-center
                        ${isLoading ? "opacity-50" : ""}`}
                >
                    <Text className="text-[#0f172a] font-semibold text-base">Submit</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default Reset;
