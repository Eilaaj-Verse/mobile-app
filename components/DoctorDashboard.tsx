import React, { useMemo } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    Image,
    FlatList,
    RefreshControl,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator } from 'react-native-paper';
import { router } from 'expo-router';

import {
    ActiveIcon,
    CompletedIcon,
    PriceIcon,
} from '@/assets/images';

import { DoctorInfo, IDashboardDetails } from '@/types';
import UserAvatar from '@/components/UserAvatar';

interface DoctorDashboardProps {
    details: IDashboardDetails | null;
    isLoading: boolean;
    refreshing?: boolean;
    onRefresh?: () => void;
    doctorInfo?: DoctorInfo | null;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
    details,
    isLoading,
    refreshing,
    onRefresh,
    doctorInfo,
}) => {
    const completedCount = details?.count?.completed ?? 0;
    const appointmentFee = Number(
        doctorInfo?.consultationFee ??
            details?.data?.[0]?.doctor?.consultationFee ??
            0,
    );
    const validFee = Number.isFinite(appointmentFee) ? appointmentFee : 0;
    const totalEarnings = Math.max(0, Math.round(completedCount * validFee));
    const formattedEarnings = `PKR ${totalEarnings.toLocaleString('en-US')}`;
    const currentMonthLabel = useMemo(() => {
        const now = new Date();
        return now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    }, []);
    const lastDateLabel = details?.data?.[0]?.dateLabel || currentMonthLabel;
    const appointmentLabel = `${completedCount} completed appointment${
        completedCount === 1 ? '' : 's'
    }`;
    return (
        <SafeAreaView className='flex-1 bg-[#020617]'>
            <FlatList
                className='flex-1 px-4 mt-6'
                contentContainerStyle={{ paddingBottom: 72 }}
                data={details?.data || []}
                keyExtractor={(item: any, index: number) =>
                    item?._id ? item._id.toString() : index.toString()
                }
                ListHeaderComponent={
                    <View className='px-1 pb-3'>
                        <View className='flex-row justify-end mb-4'>
                            <View className='bg-[#1E293B] rounded-full flex-row items-center gap-x-1 py-1 px-4'>
                                <Text className='text-white text-sm'>{currentMonthLabel}</Text>
                                <Ionicons
                                    name='calendar-clear-outline'
                                    color='#1FDCC7'
                                    size={18}
                                />
                            </View>
                        </View>

                        <View className='bg-[#151C2A] rounded-[30px] p-6 mb-6 flex-col items-center'>
                            <View className='bg-[#0A111F] rounded-[24px] p-4 mb-4'>
                                <Image
                                    source={PriceIcon}
                                    alt='earnings icon'
                                    className='w-[90px] h-[90px]'
                                />
                            </View>
                            <Text className='text-white text-3xl font-bold'>
                                {formattedEarnings}
                            </Text>
                            <Text className='text-[#94A3B8] text-sm mt-2'>
                                This Month Earning
                            </Text>
                            <Text className='text-white text-xl font-semibold mt-4'>
                                {appointmentLabel}
                            </Text>
                            <Text className='text-[#94A3B8] text-xs mt-1'>
                                As of {lastDateLabel}
                            </Text>
                        </View>

                        <View className='flex-row justify-between gap-x-4 mb-4'>
                            <View className='flex-1 bg-[#1FDCC7] rounded-[20px] p-5 justify-center items-center'>
                                <Image
                                    source={ActiveIcon}
                                    alt='icon'
                                    className='w-[70px] h-[70px]'
                                />
                                <Text className='text-[#1E293B] text-2xl font-bold'>
                                    {details?.count?.upcoming}
                                </Text>
                                <Text className='text-[#475569] text-xs mt-1'>
                                    Active Appointments
                                </Text>
                            </View>
                            <View className='flex-1 bg-[#1FDCC7] rounded-[20px] p-5 justify-center items-center'>
                                <Image
                                    source={CompletedIcon}
                                    alt='icon'
                                    className='w-[70px] h-[70px]'
                                />
                                <Text className='text-[#1E293B] text-2xl font-bold mt-1'>
                                    {details?.count?.completed}
                                </Text>
                                <Text className='text-[#475569] text-xs mt-1'>
                                    Completed Appointments
                                </Text>
                            </View>
                        </View>

                        <View className='mb-2'>
                            <Text className='text-white text-lg font-semibold'>
                                Upcoming Appointments
                            </Text>
                            <Text className='text-[#475569] text-sm mt-2'>New Requests</Text>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    isLoading ? (
                        <View className='flex-1 justify-center items-center'>
                            <ActivityIndicator size='large' color='#fff' />
                        </View>
                    ) : null
                }
                refreshControl={
                    onRefresh ? (
                        <RefreshControl
                            refreshing={Boolean(refreshing)}
                            onRefresh={onRefresh}
                            colors={['#1FDCC7']}
                            tintColor='#1FDCC7'
                        />
                    ) : undefined
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        activeOpacity={0.85}
                        className='bg-[#1E293B] rounded-[20px] w-full p-5 space-y-2 mb-3'
                        onPress={() => {
                            const appointmentId = String(item?._id || '').trim();
                            if (!appointmentId) return;
                            router.push(
                                `/appointment/details?appointmentId=${encodeURIComponent(appointmentId)}`
                            );
                        }}
                    >
                        <View className='flex-row items-center justify-between gap-3 w-full pb-10 border-b-2 border-[#475569]'>
                            <View className='flex-row items-center gap-x-2'>
                                <UserAvatar
                                    uri={item?.user?.image ?? null}
                                    name={item?.user?.userName}
                                    shape='rounded'
                                    className='sm:w-[120px] sm:h-[120px] w-[85px] h-[85px] rounded-md'
                                />
                                <View>
                                    <Text className='text-[#FFFFFF] sm:text-2xl text-base font-semibold truncate'>
                                        {item?.user?.userName}
                                    </Text>
                                </View>
                            </View>
                            <View className='bg-[#1FDCC7] rounded-[20px] px-5 py-2'>
                                <Text className='text-[#020617] sm:text-xl text-sm font-medium'>
                                    {item?.state}
                                </Text>
                            </View>
                        </View>
                        <Text className='text-white sm:text-xl text-sm font-medium pt-6'>
                            {String(item?.whenLabel || '')}
                        </Text>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
};

export default DoctorDashboard;
