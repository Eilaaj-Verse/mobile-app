/** @format */

import React, { useEffect, useState } from 'react';
import {
	View,
	Text,
	ScrollView,
} from 'react-native';
// import {
//   BellIcon,
//   HomeIcon,
//   VideoCameraIcon,
//   WalletIcon,
// } from "react-native-heroicons/outline";
// import { ScrollView } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import doctor from '@/lib/doctor';
import { useGlobalContext } from '@/context/GlobalProvider';
import { ActivityIndicator } from 'react-native-paper';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { useCachedListQuery } from '@/hooks/useCachedQuery';

const DoctorNotification = () => {
	const { doctorInfo } = useGlobalContext();
	const [didInitialFetch, setDidInitialFetch] = useState(false);
	const showSkeleton = useScreenSkeleton();
	const showLoadingSkeleton =
		showSkeleton || !didInitialFetch;

	const queryKey = doctorInfo?._id ? `notifications:list:doctor:${doctorInfo._id}` : 'notifications:list:none';
	const listQuery = useCachedListQuery<any>({
		queryKey,
		entityType: 'notification',
		fetcher: async () => {
			if (!doctorInfo?._id) return [];
			const res: any = await doctor.getNotifications(doctorInfo?._id, 'doctor');
			const list = res?.data ?? res;
			return Array.isArray(list) ? list : [];
		},
		getId: (n: any) => String(n?._id || ''),
		getVersion: (n: any) => {
			const d = n?.updatedAt || n?.createdAt;
			const ms = d ? new Date(d).getTime() : 0;
			return Number.isNaN(ms) ? 0 : ms;
		},
		options: { staleTimeMs: 20_000 },
	});

	const handlerNotificaions = async () => {
		try {
			if (!doctorInfo?._id) return;
			await listQuery.ensureFresh();
		} catch (error: any) {
			console.error('Error fetching notifications:', error);
		} finally {
			setDidInitialFetch(true);
		}
	};

	const handlerMarkAsRead = async () => {
		try {
			if (!doctorInfo?._id) return;
			await doctor.markAsRead(doctorInfo?._id, 'doctor');
		} catch (error: any) {
			console.error('Error fetching notifications:', error);
		}
	};

	useFocusEffect(
		useCallback(() => {
			if (!doctorInfo?._id) return;
			handlerNotificaions();
			handlerMarkAsRead();
		}, [doctorInfo?._id])
	);

	return showLoadingSkeleton ? (<FullScreenSkeleton />) : (
		<SafeAreaView className='flex-1 bg-[#020617]'>
			<ScrollView showsVerticalScrollIndicator={false}>
				{listQuery.isLoading && (listQuery.data || []).length > 0 ? (
					<View className='py-3 items-center'>
						<ActivityIndicator size='small' color='#fff' />
					</View>
				) : null}
				{(listQuery.data || []).map((notification: any, index: number) => (
					<View
						className='mx-5 mt-6 bg-[##1E293B] rounded-lg p-8'
						key={index}>
						<View className='flex-row justify-between items-center '>
							<View className='flex-row items-center gap-x-4'>
								<Ionicons
									name='megaphone-outline'
									color='#1FDCC7'
									size={34}
									className='rotate-[-25deg]'
								/>
								<Text className='text-[#475569] sm:text-xl text-[14px]'>
									{notification?.user?.userName}
								</Text>
							</View>
							<Text className='text-[#475569] sm:text-xl text-[14px]'>
								{String(notification?.createdLabel || '')}
							</Text>
						</View>
							{/* <Text className="text-[#FFFFFF] sm:text-2xl text-[14px] font-medium mt-4">
              Lab Appointment Cancelled
            </Text> */}
							<Text className='text-[#FFFFFF] sm:text-xl text-[12px] font-light'>
								Your Appointment on{' '}
								{String(notification?.whenLabel || '')}
							</Text>
					</View>
				))}
			</ScrollView>
		</SafeAreaView>
	);
};

export default DoctorNotification;
