import { Text, View, TouchableOpacity, StatusBar, Image, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Link, useNavigation } from 'expo-router';

const VerificationCode = ({ navigation }: { navigation: any }) => {
    // Declare refs for each of the 4 inputs
    const inputRefs = [
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
    ];

    const [code, setCode] = useState<string[]>(['', '', '', '']); // Explicitly define the type as string array

    // Explicitly define the parameter types as 'text: string' and 'index: number'
    const handleCodeChange = (text: string, index: number) => {
        const cleanText = text.replace(/[^0-9]/g, '').slice(0, 1); // Ensure single digit
        const newCode = [...code];
        newCode[index] = cleanText;
        setCode(newCode);

        if (cleanText) {
            if (index < 3) {
                inputRefs[index + 1].current?.focus(); // Focus next if filled
            }
        } else if (index > 0) {
            inputRefs[index - 1].current?.focus(); // Focus previous if empty
        }
    };

    const handleVerify = () => {
        const fullCode = code.join('');
        console.log('Verifying code:', fullCode);
    };

    const navigate = useNavigation();

    useEffect(() => {
        navigate.setOptions({
            headerShown: false,
        });
    }, [navigate]);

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

                        <Text className="text-gray-400 text-center mb-8">
                            Please enter Code sent{'\n'}
                            to <Text className="text-[#2DD4BF]">010277 62 986</Text>
                        </Text>

                        <View className="flex-row justify-between gap-4">
                            {code.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={inputRefs[index]}
                                    style={{ width: 56, height: 56, textAlign: 'center', fontSize: 24, color: 'white', backgroundColor: digit ? '#1e293b' : '#1e293b50', borderRadius: 8 }}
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
                            className={`w-full rounded-lg  items-center ${code.join('').length === 4 ? 'bg-[#2DD4BF]' : 'bg-[#2DD4BF]/50'
                                }`}
                            onPress={handleVerify}
                            disabled={code.join('').length !== 4}
                        >
                            <Link href="/(drawer)/(tabs)" className='w-full rounded-lg py-4 text-center'>
                                <Text className="text-[#0f172a] font-semibold text-base">Verify</Text>
                            </Link>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
};

export default VerificationCode;
