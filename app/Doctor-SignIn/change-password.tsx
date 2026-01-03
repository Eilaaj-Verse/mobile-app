import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useState } from 'react'
import {
    Text,
    View,
    TouchableOpacity,
    StatusBar,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import UserService from '../../lib/user';
import Toast from 'react-native-toast-message';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import PasswordInput from '@/components/auth/PasswordInput';

const ChangePassword = () => {
    const navigation = useNavigation();
    const [isLoading,setIsLoading] = useState(false);
    const [password, setPassword] = useState<string>("");
    const [repassword, setRePassword] = useState<string>("");
    const { email,otp,role} = useLocalSearchParams<{ email: string,otp: string,role: string}>();
    const showSkeleton = useScreenSkeleton();

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    const handleSubmit = async () => {
        try{
            setIsLoading(true);
            if(password !== repassword){
                Toast.show({
                    type: "error",
                    text1: "Password",
                    text2: "Password does not match!",
                })
                setIsLoading(false);
                return;
            }
            const response : any = await UserService.resetPassword({
                email:email,
                otpCode:otp,
                newPassword:password,
                role:role
            });
            if(response.status === 400){
                setIsLoading(false);
                Toast.show({
                    type: 'error',
                    text1: 'Reset Password',
                    text2: response.message,
                })
                return;
            }
            if(response.status === 200){
                setIsLoading(false);
                Toast.show({
                    type: 'success',
                    text1: 'Reset Password',
                    text2: response.message,
                })
                router.push('/Doctor-SignIn/request-successful');
            }
        }catch(error){
            setIsLoading(false);
            Toast.show({
                type: 'error',
                text1: 'Reset Password',
                text2: "Try again!",
            })
            return;
        }
    }

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
            <StatusBar barStyle="light-content" />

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

            <View className="px-6 flex-1 mt-10">
                <PasswordInput
                    containerClassName="w-full max-w-[500px] min-w-[200px] mx-auto mb-6"
                    placeholder="Enter Your Password"
                    placeholderTextColor="#94a3b8"
                    value={password}
                    onChangeText={setPassword}
                    iconColor="#94a3b8"
                />

                <PasswordInput
                    containerClassName="w-full max-w-[500px] min-w-[200px] mx-auto mb-6"
                    placeholder="Enter again password"
                    placeholderTextColor="#94a3b8"
                    value={repassword}
                    onChangeText={setRePassword}
                    iconColor="#94a3b8"
                />

                <TouchableOpacity
                    onPress={handleSubmit}
                    className={`w-full max-w-[500px] min-w-[200px] mx-auto bg-[#2DD4BF] rounded-[30px] py-4 items-center
                        ${isLoading ? "opacity-50" : ""}`}
                    disabled={isLoading}
                >
                    <Text className="text-[#0f172a] font-semibold text-base">Submit</Text>
                </TouchableOpacity>
            </View>
    </SafeAreaView>
  )
}

export default ChangePassword;
