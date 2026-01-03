import { AiDoctor, BabyIcon, StethoscopeIcon } from '@/assets/images';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useSafeBottom } from '@/utils/safe-area';

const SelectionScreen = () => {
    const [selectedCard, setSelectedCard] = useState<string | null>(null);
    const router = useRouter();
    const navigation = useNavigation();
    const { offset: ctaBottom } = useSafeBottom(40);

    return (
        <View className=" flex-1 bg-[#0A0E1F] px-6 pt-7">
            {/* Header */}
            <View className="flex-row items-center mt-4 mb-6">
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    className="w-10 h-10 justify-center"
                >
                    <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-white flex-1 text-center text-lg justify-self-center font-semibold">Chat</Text>
                <View style={{ width: 33 }} />
            </View>

            {/* Robot Icon and Name */}
            <View className="items-center mb-10">
                <Image source={AiDoctor} alt='AI Doctor' className='w-[200px] h-[200px]' resizeMode='contain' />
                <Text className="text-white text-lg font-semibold">Dr. Robot</Text>
            </View>

            {/* Cards */}
            <View className="gap-y-4">
                <TouchableOpacity
                    onPress={() => setSelectedCard('general')}
                    className={`flex-col items-center justify-center p-4 rounded-2xl ${selectedCard === 'general' ? 'bg-[#1FDCC7]' : 'bg-[#1E293B]'
                        }`}
                    style={{ height: 144 }}
                >
                    <View className={`p-2 rounded-xl mb-2 ${selectedCard === 'general' ? 'bg-[#020617]' : 'bg-[#475569]'}`}>
                        <Image source={StethoscopeIcon} style={{ width: 30, height: 30 }} />
                    </View>
                    <View className="flex-col justify-center items-center">
                        <Text
                            className={`text-lg font-semibold ${selectedCard === 'general' ? 'text-black' : 'text-[#1FDCC7]'
                                }`}
                        >
                            General Physician
                        </Text>
                        <Text className="text-[#475569]">Rorem ipsum</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setSelectedCard('child')}
                    className={`flex-col items-center justify-center p-4 rounded-2xl ${selectedCard === 'child' ? 'bg-[#1FDCC7]' : 'bg-[#1C243D]'
                        }`}
                    style={{ height: 144 }}
                >
                    <View className={`p-2 rounded-xl mb-2 ${selectedCard === 'child' ? 'bg-[#020617]' : 'bg-[#475569]'}`}>
                        <Image source={BabyIcon} style={{ width: 30, height: 30 }} />
                    </View>
                    <View className="flex-col justify-center items-center">
                        <Text
                            className={`text-lg font-semibold ${selectedCard === 'child' ? 'text-black' : 'text-[#1FDCC7]'
                                }`}
                        >
                            Child Specialist
                        </Text>
                        <Text className="text-[#475569]">Rorem ipsum</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Continue Button */}
            {selectedCard && (
                <TouchableOpacity
                    onPress={() => router.push("/Doctor-Ai/ai-chat-screen")}
                    className="absolute w-11/12 bg-[#1FDCC7] py-4 rounded-full items-center self-center"
                    style={{ bottom: ctaBottom }}
                >
                    <Text className="text-black text-lg font-medium">Continue</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

export default SelectionScreen;
