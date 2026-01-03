/** @format */

import { useGlobalContext } from '@/context/GlobalProvider';
import doctor from '@/lib/doctor';
import React, { useCallback, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
	View,
	Text,
	FlatList,
} from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import { useFocusEffect } from '@react-navigation/native';
import { useCachedListQuery } from '@/hooks/useCachedQuery';

type NotificationCardProps = {
	name: string;
	whenLabel: string;
	createdLabel: string;
	status: string;
};

interface INotification {
	_id: string;
	doctor?: {
		userName: string;
	};
	createdAt: string;
	createdLabel?: string;
	whenLabel?: string;
	status: string;
}

const NotificationScreen: React.FC = () => {
	const { user } = useGlobalContext();
	const [isLoading, setIsLoading] = useState(false);
	const [didInitialFetch, setDidInitialFetch] = useState(false);
	const showSkeleton = useScreenSkeleton();

	const queryKey = user?._id ? `notifications:list:user:${user._id}` : 'notifications:list:none';
	const listQuery = useCachedListQuery<INotification>({
		queryKey,
		entityType: 'notification',
		fetcher: async () => {
			if (!user?._id) return [];
			const res: any = await doctor.getNotifications(user?._id, 'user');
			const list = res?.data ?? res;
			return Array.isArray(list) ? list : [];
		},
		getId: (n) => String(n?._id || ''),
		getVersion: (n) => {
			const d = (n as any)?.updatedAt || (n as any)?.createdAt;
			const ms = d ? new Date(d).getTime() : 0;
			return Number.isNaN(ms) ? 0 : ms;
		},
		options: { staleTimeMs: 20_000 },
	});

	const showLoadingSkeleton =
		showSkeleton || !didInitialFetch || (isLoading && (listQuery.data || []).length === 0);

	const fetchNotifications = useCallback(async () => {
		try {
			if (!user?._id) return;
			setIsLoading(true);
			await listQuery.ensureFresh();
		} catch (error: unknown) {
			console.error('Error fetching notifications:', error);
		} finally {
			setIsLoading(false);
			setDidInitialFetch(true);
		}
	}, [listQuery, user?._id]);

	const markAllRead = useCallback(async () => {
		try {
			if (!user?._id) return;
			await doctor.markAsRead(user?._id, 'user');
		} catch (error: unknown) {
			console.error('Error fetching notifications:', error);
		}
	}, [user?._id]);

	useFocusEffect(
		useCallback(() => {
			if (!user?._id) return;
			void fetchNotifications();
			void markAllRead();
		}, [user?._id, fetchNotifications, markAllRead])
	);

	return showLoadingSkeleton ? (
		<FullScreenSkeleton />
	) : (
		<View className='flex-1 bg-[#020617] px-4 pt-5'>
			{/* Notifications List */}
			<FlatList
				data={(listQuery.data || []) as any}
				keyExtractor={(item: INotification, index: number) =>
					item?._id ? item._id.toString() : index.toString()
				}
				showsVerticalScrollIndicator={false}
				ListHeaderComponent={() =>
					isLoading && (listQuery.data || []).length > 0 ? (
						<View className='py-3 items-center'>
							<ActivityIndicator size='small' color='#fff' />
						</View>
					) : null
				}
				renderItem={({ item }: { item: INotification }) => (
					<NotificationCard
						name={item?.doctor?.userName || 'Unknown'}
						whenLabel={String(item?.whenLabel || '')}
						createdLabel={String(item?.createdLabel || '')}
						status={item?.status}
					/>
				)}
			/>
		</View>
	);
};
export default NotificationScreen;

const NotificationCard: React.FC<NotificationCardProps> = ({
	name,
	whenLabel,
	createdLabel,
	status,
}) => {
	return (
		<View className='bg-[#293548] rounded-xl p-4 mb-3'>
			<View className='flex-row items-center mb-2'>
				<Ionicons
					name='notifications'
					size={20}
					color='#1FDCC7'
				/>
				<Text className='ml-2 text-sm text-[#475569] font-semibold'>
					Session on
				</Text>
				<Text className='ml-auto text-xs text-[#475569]'>
					{createdLabel}
				</Text>
			</View>
			{status && <Text className='text-xs text-[#1FDCC7]'>{status}</Text>}
			<Text className='text-white font-bold mb-1'>{name}</Text>
			<Text className='text-[#FFFFFF] text-xs'>
				{whenLabel}
			</Text>
		</View>
	);
};
