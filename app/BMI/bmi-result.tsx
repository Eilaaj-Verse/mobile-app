import { Link } from 'expo-router';
import React from 'react';
import { Text, View, TouchableOpacity, Platform } from 'react-native';
import * as Progress from 'react-native-progress';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import HealthHeader from '@/components/navigation/HealthHeader';

const BMICalculator = () => {
    const showSkeleton = useScreenSkeleton();
    // BMI calculation would go here in a real app
    const bmiValue = 17.91;
    const minBMI = 15;
    const maxBMI = 30;

    // Calculate progress percentage (0 to 1)
    const progressValue = (bmiValue - minBMI) / (maxBMI - minBMI);

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }

    return (
        <View className="flex-1 bg-[#020617] p-6">
            <HealthHeader title="BMI Result" className="pt-4 mb-6" />
            <View>
                <Text className="text-gray-400 text-lg text-center mb-4">BMI Result</Text>

                {/* Progress Circle using react-native-progress */}
                <View className="items-center justify-center mb-8">
                    <Progress.Circle
                        size={240}
                        progress={progressValue}
                        thickness={20}
                        color="#2dd4bf"
                        unfilledColor="#1e293b"
                        borderWidth={0}
                        showsText={true}
                        formatText={() => bmiValue.toFixed(2)}
                        textStyle={{ fontSize: 32, color: 'white' }}
                    />

                    <View className="flex-row justify-between w-60">
                        <Text className="text-gray-400">Low</Text>
                        <Text className="text-gray-400">High</Text>
                    </View>
                </View>

                {/* {Platform.OS === 'android' ? (
                    <ProgressBarAndroid
                        styleAttr="Horizontal"
                        indeterminate={false}
                        progress={progressValue}
                        color="#2dd4bf"
                    />
                ) : (
                    <ProgressViewIOS
                        progress={progressValue}
                        progressTintColor="#2dd4bf"
                        trackTintColor="#1e293b"
                    />
                )} */}

                {/* Stats Card */}
                <View className='bg-[#1E293B] p-4 rounded-[15px] mb-10'>
                    <View className="bg-[#475569] rounded-xl p-4 flex-row justify-between mb-8">
                        <View className="items-center">
                            <Text className="text-white text-xl font-semibold">22</Text>
                            <Text className="text-gray-400">Years</Text>
                            <Text className="text-gray-400">Age</Text>
                        </View>

                        <View className="items-center">
                            <Text className="text-white text-xl font-semibold">5 ft 9 in</Text>
                            <Text className="text-gray-400">Height</Text>
                        </View>

                        <View className="items-center">
                            <Text className="text-white text-xl font-semibold">55</Text>
                            <Text className="text-gray-400">kg</Text>
                            <Text className="text-gray-400">Weight</Text>
                        </View>
                    </View>

                    {/* BMI Range Info */}
                    <Text className="text-gray-400 text-center mb-2">
                        Normal BMI result 18.5 to 24.9
                    </Text>
                    <Text className="text-gray-400 text-center ">
                        You are underweight
                    </Text>
                </View>

                {/* Back Button */}
                <TouchableOpacity
                    className="bg-teal-400 rounded-full "
                >
                    <Link href="/(drawer)/(tabs)" className='py-5 text-center'>
                        <Text className="text-center text-gray-900 font-semibold">
                            Back to Home Screen
                        </Text>
                    </Link>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default BMICalculator;
