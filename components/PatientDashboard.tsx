import React, { useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ImageBackground,
    SafeAreaView,
    RefreshControl,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { ActivityIndicator } from 'react-native-paper';

import DoctorCarousel from '@/components/carousel';
import { HealthCategoryCard } from '@/components/health-category-card';
import {
    prescriptionIcon,
    medicalIcon,
    healthIcon,
    labIcon,
} from '@/assets/images';
import { DoctorInfo, IDashboardDetails } from '@/types';

type QuickActionTileProps = {
    href: any;
    title: string;
    subtitle: string;
    iconName: keyof typeof Ionicons.glyphMap;
};

const QuickActionTile = ({
    href,
    title,
    subtitle,
    iconName,
}: QuickActionTileProps) => {
    return (
        <Link href={href} asChild>
            <Pressable className='flex-1 min-h-[86px] rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 active:opacity-90'>
                <View className='flex-row items-center justify-between'>
                    <View className='h-11 w-11 items-center justify-center rounded-2xl bg-[#0F172A]'>
                        <Ionicons name={iconName} size={22} color='#1FDCC7' />
                    </View>
                    <Ionicons name='chevron-forward' size={18} color='#94A3B8' />
                </View>
                <Text className='mt-3 text-sm font-bold text-white'>{title}</Text>
                <Text className='mt-0.5 text-[11px] font-medium text-white'>
                    {subtitle}
                </Text>
            </Pressable>
        </Link>
    );
};

interface PatientDashboardProps {
    isLoading: boolean;
    details: any;
    refreshing?: boolean;
    onRefresh?: () => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({
    isLoading,
    details,
    refreshing,
    onRefresh,
}) => {
    const SHOW_HEALTH_ARTICLES = false;

    return (
        <SafeAreaView className='flex-1 bg-[#020617]'>
            <ScrollView
                className='px-4'
                contentContainerStyle={{ paddingBottom: 96 }}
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
            >
                <Link href='/doctors/doctor' asChild>
                    <Pressable className='mt-4 flex-row items-center gap-3 rounded-2xl border border-[#1E293B] bg-[#0B1220] px-4 py-4 active:opacity-90'>
                        <View className='h-11 w-11 items-center justify-center rounded-2xl bg-[#0F172A]'>
                            <Ionicons name='search-outline' size={22} color='#94A3B8' />
                        </View>
                        <View className='flex-1'>
                            <Text className='text-sm font-semibold text-white'>
                                Search doctors & specialities
                            </Text>
                            <Text className='mt-0.5 text-xs font-medium text-white'>
                                Find the right care in seconds
                            </Text>
                        </View>
                        <Ionicons name='arrow-forward' size={18} color='#94A3B8' />
                    </Pressable>
                </Link>

                <View className='mt-4 overflow-hidden rounded-[28px] border border-[#1E293B] bg-[#0B1220]'>
                    <View className='absolute inset-0'>
                        <Svg height='100%' width='100%'>
                            <Defs>
                                <LinearGradient
                                    id='waveGradient'
                                    x1='0%'
                                    y1='0%'
                                    x2='100%'
                                    y2='0%'
                                >
                                    <Stop offset='0%' stopColor='#1FDCC7' stopOpacity='0.2' />
                                    <Stop offset='100%' stopColor='#1FDCC7' stopOpacity='0.8' />
                                </LinearGradient>
                            </Defs>
                            <Path
                                d='M-20 120 C 60 40, 120 40, 180 100 C 240 160, 300 160, 380 80'
                                stroke='url(#waveGradient)'
                                strokeWidth='15'
                                fill='none'
                                strokeLinecap='round'
                                opacity='0.5'
                            />
                            <Path
                                d='M-20 120 C 60 40, 120 40, 180 100 C 240 160, 300 160, 380 80'
                                stroke='#1FDCC7'
                                strokeWidth='4'
                                fill='none'
                                strokeLinecap='round'
                            />
                        </Svg>
                    </View>

                    <View className='px-5 pb-5 pt-3'>
                        <View className='mt-3 flex-row items-start justify-between'>
                            <View className='rounded-full border border-[#1FDCC7] bg-[#1FDCC71A] px-3 py-1'>
                                <Text className='text-xs font-semibold text-white'>
                                    Appointment
                                </Text>
                            </View>

                            <Link href='/(drawer)/(tabs)/appointments' asChild>
                                <Pressable className='h-10 w-10 items-center justify-center rounded-2xl bg-[#0B1220]'>
                                    <Ionicons
                                        name='calendar-outline'
                                        size={20}
                                        color='#E2E8F0'
                                    />
                                </Pressable>
                            </Link>
                        </View>

                        <Text className='mt-4 text-[28px] font-extrabold leading-[34px] text-white'>
                            Book your next visit, hassle-free
                        </Text>
                        <Text className='mt-2 text-sm font-medium text-white'>
                            Choose a doctor, pick a time, and you’re done.
                        </Text>

                        <View className='mt-5 flex-row items-center gap-3'>
                            <Link href='/doctors/doctor' asChild>
                                <Pressable className='flex-row items-center gap-2 rounded-2xl bg-[#1FDCC7] px-4 py-3 active:opacity-90'>
                                    <Text className='text-sm font-bold text-white'>
                                        Book appointment
                                    </Text>
                                    <Ionicons
                                        name='arrow-forward-outline'
                                        size={18}
                                        color='#FFFFFF'
                                    />
                                </Pressable>
                            </Link>

                            <Link href='/products' asChild>
                                <Pressable className='flex-row items-center gap-2 rounded-2xl border border-[#1E293B] bg-[#0B1220] px-4 py-3 active:opacity-90'>
                                    <Ionicons
                                        name='bag-handle-outline'
                                        size={18}
                                        color='#1FDCC7'
                                    />
                                    <Text className='text-sm font-semibold text-white'>
                                        Pharmacy
                                    </Text>
                                </Pressable>
                            </Link>
                        </View>
                    </View>
                </View>

                <View className='mt-8 flex-row items-end justify-between'>
                    <Text className='text-xl font-bold text-white'>Quick actions</Text>
                    <Text className='text-xs font-semibold text-white'>
                        Shortcuts
                    </Text>
                </View>

                <View className='mt-4 flex-row gap-3'>
                    <QuickActionTile
                        href='/doctors/doctor'
                        title='Find a doctor'
                        subtitle='Browse top specialists'
                        iconName='medkit-outline'
                    />
                    <QuickActionTile
                        href='/(drawer)/(tabs)/appointments'
                        title='Appointments'
                        subtitle='Manage your visits'
                        iconName='calendar-outline'
                    />
                </View>

                <View className='mt-3 flex-row gap-3'>
                    <QuickActionTile
                        href='/prescription'
                        title='E‑prescription'
                        subtitle='Create & view scripts'
                        iconName='document-text-outline'
                    />
                    <QuickActionTile
                        href='/healthscreen'
                        title='Health tracker'
                        subtitle='Vitals & BMI'
                        iconName='fitness-outline'
                    />
                </View>

                <View className='mt-8 flex-row items-end justify-between'>
                    <Text className='text-xl font-bold text-white'>
                        Recommended doctors
                    </Text>
                    <Link href='/doctors/doctor' asChild>
                        <Pressable className='active:opacity-80'>
                            <Text className='text-xs font-semibold text-[#1FDCC7]'>
                                See all
                            </Text>
                        </Pressable>
                    </Link>
                </View>

                <View className='mt-4 overflow-hidden rounded-3xl border border-[#1E293B] bg-[#0B1220] p-3'>
                    {isLoading ? (
                        <View className='h-[220px] items-center justify-center'>
                            <ActivityIndicator size='large' color='#1FDCC7' />
                        </View>
                    ) : details ? (
                        <View className='items-center'>
                            <DoctorCarousel details={details} />
                        </View>
                    ) : (
                        <View className='h-[220px] items-center justify-center'>
                            <Text className='text-sm font-semibold text-white'>
                                No doctors to show yet.
                            </Text>
                        </View>
                    )}
                </View>

                <View className='mt-8 flex-row items-end justify-between'>
                    <Text className='text-xl font-bold text-white'>Services</Text>
                    <Text className='text-xs font-semibold text-white'>Explore</Text>
                </View>

                <View className='mt-4 flex-row items-stretch gap-3'>
                    <HealthCategoryCard
                        route={'/prescription'}
                        icon={prescriptionIcon}
                        categoryType='E-prescription'
                        description='Create and manage prescriptions'
                    />
                    <HealthCategoryCard
                        route={'/medical'}
                        icon={medicalIcon}
                        categoryType='Medical Record'
                        description='View and upload records'
                    />
                </View>

                <View className='mt-3 flex-row items-stretch gap-3'>
                    <HealthCategoryCard
                        route={'/healthscreen'}
                        icon={healthIcon}
                        categoryType='Health Tracker'
                        description='Track vitals and BMI'
                    />
                    <HealthCategoryCard
                        route={'/selecttest/lab-tests'}
                        icon={labIcon}
                        categoryType='Lab Tests'
                        description='Schedule and view reports'
                    />
                </View>

                {SHOW_HEALTH_ARTICLES ? (
                    <>
                        <View className='mt-8 flex-row items-end justify-between'>
                            <Text className='text-lg font-bold text-white'>Health Articles</Text>
                            <Text className='text-xs font-semibold text-white'>
                                Learn daily
                            </Text>
                        </View>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            className='mt-4'
                        >
                            <ImageBackground
                                source={require('@/assets/images/depression-bg.png')}
                                className='mr-3 h-[190px] w-[220px] overflow-hidden rounded-3xl justify-end'
                                resizeMode='cover'
                            >
                                <View className='bg-[#00000066] px-4 py-4'>
                                    <Text className='text-base font-semibold text-white'>
                                        Let's define Depression
                                    </Text>
                                </View>
                            </ImageBackground>

                            <ImageBackground
                                source={require('@/assets/images/monkeypox-bg.png')}
                                className='mr-3 h-[190px] w-[220px] overflow-hidden rounded-3xl justify-end'
                                resizeMode='cover'
                            >
                                <View className='bg-[#00000066] px-4 py-4'>
                                    <Text className='text-base font-semibold text-white'>
                                        MonkeyPox
                                    </Text>
                                </View>
                            </ImageBackground>

                            <ImageBackground
                                source={require('@/assets/images/depression-bg.png')}
                                className='mr-3 h-[190px] w-[220px] overflow-hidden rounded-3xl justify-end'
                                resizeMode='cover'
                            >
                                <View className='bg-[#00000066] px-4 py-4'>
                                    <Text className='text-base font-semibold text-white'>
                                        Sleep & mental health
                                    </Text>
                                </View>
                            </ImageBackground>
                        </ScrollView>
                    </>
                ) : null}
            </ScrollView>
        </SafeAreaView>
    );
};

export default PatientDashboard;
