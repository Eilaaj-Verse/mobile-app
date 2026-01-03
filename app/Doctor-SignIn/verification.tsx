import { Text, View, TouchableOpacity, StatusBar, Image, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Link, router, useLocalSearchParams, useNavigation } from 'expo-router';
import UserService from '../../lib/user';
import Toast from 'react-native-toast-message';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';

const VerificationCode = ({ navigation }: { navigation: any }) => {
    const [isLoading,setIsLoading] = useState(false);
    const showSkeleton = useScreenSkeleton();
    const inputRefs = [
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
    ];
    const { email,role} = useLocalSearchParams<{ email: string,role: string}>();
    const navigate = useNavigation();
    const [code, setCode] = useState<string[]>(['', '', '', '','', '']); // Explicitly define the type as string array

    useEffect(() => {
        navigate.setOptions({
            headerShown: false,
        });
    }, [navigate]);

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }


    // Explicitly define the parameter types as 'text: string' and 'index: number'
    const handleCodeChange = (text: string, index: number) => {
        const cleanText = text.replace(/[^0-9]/g, '').slice(0, 1); // Ensure single digit
        const newCode = [...code];
        newCode[index] = cleanText;
        setCode(newCode);

        if (cleanText) {
            if (index < 5) {
                inputRefs[index + 1].current?.focus(); // Focus next if filled
            }
        } else if (index > 0) {
            inputRefs[index - 1].current?.focus(); // Focus previous if empty
        }
    };

    const handleVerify = async () => {
        try{
            setIsLoading(true);
            const fullCode = code.join('');
            
            const response : any = await UserService.verifyCode({email: email, otpCode: fullCode, role: role});
            
            if(response.status === 400){
                Toast.show({
                    type: "error",
                    text1: "Otp Code",
                    text2: response.message,
                });
                return;
            }
            if(response.status === 200){
                Toast.show({
                    type: "success",
                    text1: "Otp Code",
                    text2: response.message,
                });
                router.push(`/Doctor-SignIn/change-password?email=${email}&otp=${fullCode}&role=${role}`);
                
                return;
            }
        }catch(error){
            console.log("Error verifying code:", error);
            setIsLoading(false);
            Toast.show({
                type: "error",
                text1: "Error",
                text2: "Error verifying code!",
            })
        }
        
    };

    
    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1"
        >
            <SafeAreaView className="flex-1 bg-[#020617]">
                <StatusBar barStyle="light-content" />

                <View className="px-4 py-2">
                    <TouchableOpacity
                        onPress={() => navigate.goBack()}
                        className="w-10 h-10 justify-center items-center"
                    >
                        <Ionicons name="close" size={24} color="white" />
                    </TouchableOpacity>
                </View>

                <View className="flex-1 px-6">
                    {/* Top Content */}
                    <View className="items-center mt-8">
                        <Image
                            source={require("../../assets/images/verification.png")}
                            className="w-32 h-32 mb-6"
                        />

                        <Text className="text-white text-2xl font-semibold mb-3">
                            Verification Code
                        </Text>

                        <View className="flex-row justify-between gap-4 mt-5">
                            {code.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={inputRefs[index]}
                                    style={{
                                        width: 42,
                                        height: 42,
                                        paddingVertical: 0,
                                        paddingHorizontal: 0,
                                        textAlign: 'center',
                                        textAlignVertical: 'center',
                                        fontSize: 24,
                                        lineHeight: 28,
                                        color: 'white',
                                        backgroundColor: digit ? '#1e293b' : '#1e293b50',
                                        borderRadius: 8,
                                    }}
                                    value={code[index]}
                                    onChangeText={(text) => handleCodeChange(text, index)}
                                    maxLength={1}
                                    keyboardType="number-pad"
                                    autoFocus={index === 0}
                                />
                            ))}
                        </View>
                    </View>

                    {/* Bottom Buttons - Will stick to bottom/keyboard */}
                    <View className="mt-auto mb-6">
                        <TouchableOpacity
                            className="items-center mb-6"
                            onPress={() => console.log('Resend code')}
                        >
                            <Text className="text-[#2DD4BF] text-base">Resend Code</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className={`w-full rounded-lg  items-center 
                                ${code.join('').length === 6 ? 'bg-[#2DD4BF]' : 'bg-[#2DD4BF]/50'}
                                ${isLoading ? 'opacity-50' : ''} py-4
                            `}
                            disabled={code.join('').length < 6 || isLoading}
                            onPress={handleVerify}
                        >
                            <Text className="text-[#0f172a] font-semibold text-base">Verify</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
};

export default VerificationCode;
