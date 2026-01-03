/** @format */

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, StatusBar, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';

import { useGlobalContext } from '@/context/GlobalProvider';
import doctor from '@/lib/doctor';
import AppointmentService from '@/lib/appointment';
import { DrHafiz } from '@/assets/images';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import BookAppointmentSkeleton from '@/components/skeleton/BookAppointmentSkeleton';
import { useSafeBottom } from '@/utils/safe-area';

const themeColor = '#1FDCC7';

const AppointmentScreen: React.FC = () => {
	const { setAppointmentData, appointmentData, user } = useGlobalContext();
	const router = useRouter();
	const showSkeleton = useScreenSkeleton();
	const { padding: bottomPadding } = useSafeBottom(16);

	const [isLoading, setIsLoading] = useState(false);
	const [availabilityDays, setAvailabilityDays] = useState<any[]>([]);
	const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
	const [profileImage, setProfileImage] = useState(DrHafiz);
	const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
	const [selectedTimeRange, setSelectedTimeRange] = useState<string | null>(null);
	const [formError, setFormError] = useState<string>('');

	const todayKey = React.useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
	const userSelectedDateRef = useRef(false);
	useEffect(() => {
		if (appointmentData?.doctor?.image) {
			setProfileImage({ uri: appointmentData?.doctor?.image });
		}
	}, [appointmentData?.doctor?.image]);

	// Safety check: if accessed directly or reload, redirect if no data
	useEffect(() => {
		if (!appointmentData || !appointmentData.doctor) {
			router.replace('/doctors/doctor');
		}
	}, [appointmentData]);

	const fetchAvailability = async () => {
		try {
			setIsLoading(true);
			if (!appointmentData?.doctor?._id) return;
			const res: any = await doctor.getAvailibility(appointmentData.doctor._id, 30);
			if (Array.isArray(res)) {
				setAvailabilityDays(res);

				const dayHasAvailableSlots = (day: any) =>
					(day?.slots || []).some((s: any) => String(s?.status || '').toUpperCase() === 'AVAILABLE');

				const todayDay =
					res.find((d: any) => d?.isToday) || res.find((d: any) => String(d?.dateKey || '') === todayKey);
				const todayWithSlotsKey =
					todayDay && dayHasAvailableSlots(todayDay) ? String(todayDay?.dateKey || '') : '';
				const firstWithSlotsKey = String(res.find((d: any) => dayHasAvailableSlots(d))?.dateKey || '');
				const fallbackKey = String(res[0]?.dateKey || '');
				const nextSelectedDate = todayWithSlotsKey || firstWithSlotsKey || fallbackKey;

				const currentDay = res.find((d: any) => String(d?.dateKey || '') === selectedDate);
				const currentIsValid = !!currentDay;
				const currentHasSlots = currentDay ? dayHasAvailableSlots(currentDay) : false;
				const selectedIsInPast = String(selectedDate || '') < todayKey;

				const shouldAutoSelect =
					!!nextSelectedDate &&
					(!currentIsValid ||
						selectedIsInPast ||
						(!userSelectedDateRef.current && !currentHasSlots && nextSelectedDate !== selectedDate));

				if (shouldAutoSelect) {
					setSelectedDate(nextSelectedDate);
					setSelectedSlotId(null);
					setSelectedTimeRange(null);
					setFormError('');
				}
			} else {
				setAvailabilityDays([]);
			}
		} catch (error) {
			console.log('Error fetching availability:', error);
			setAvailabilityDays([]);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		userSelectedDateRef.current = false;
		fetchAvailability();
	}, [appointmentData?.doctor?._id]);

	const handleDaySelect = (day: any) => {
		if (String(day?.dateString || '') < todayKey) return;
		userSelectedDateRef.current = true;
		setSelectedDate(day.dateString);
		setSelectedSlotId(null);
		setSelectedTimeRange(null);
		setFormError('');
	};

	const markedDates = React.useMemo(() => {
		const marks: any = {};
		// Mark selected date
		marks[selectedDate] = {
			selected: true,
			selectedColor: themeColor,
			selectedTextColor: '#020617'
		};

		// Mark available days
		availabilityDays.forEach((d) => {
			const dateKey = String(d?.dateKey || '');
			if (!dateKey) return;

			const hasSlots = (d.slots || []).some(
				(s: any) => String(s?.status || '').toUpperCase() === 'AVAILABLE'
			);
			if (hasSlots) {
				if (dateKey === selectedDate) {
					marks[dateKey] = {
						selected: true,
						selectedColor: themeColor,
						selectedTextColor: '#020617',
					};
				} else {
					// You can customize the marker for available days (e.g. a dot or text color)
					marks[dateKey] = {
						...marks[dateKey],
						marked: true,
						dotColor: themeColor,
						activeOpacity: 0.5,
					};
				}
			}
		});
		return marks;
	}, [availabilityDays, selectedDate]);

	const slotsForSelectedDate = React.useMemo(() => {
		const found = availabilityDays.find((d) => String(d?.dateKey || '') === selectedDate);
		return found?.slots || [];
	}, [availabilityDays, selectedDate]);

	const handleSlotSelect = (slot: any) => {
		if (String(slot?.status || '').toUpperCase() === 'AVAILABLE') {
			setSelectedSlotId(slot._id);
			const timeRange = slot?.startLabel && slot?.endLabel ? `${slot.startLabel} - ${slot.endLabel}` : '';
			setSelectedTimeRange(timeRange);
			setFormError('');
		}
	};

	const handleConfirm = async () => {
		if (!selectedSlotId) {
			setFormError('Please select a time slot.');
			return;
		}
		setFormError('');

		if (!appointmentData || !appointmentData.doctor) {
			setFormError('Missing doctor information. Please try again.');
			return;
		}

		if (!user?._id) {
			setFormError('Please sign in to continue.');
			return;
		}

		const holdRes: any = await AppointmentService.holdAvailability({
			availibilityId: selectedSlotId,
			holdMs: 5 * 60_000,
		});
		if (holdRes?.message) {
			setFormError(String(holdRes.message));
			return;
		}

		setAppointmentData({
			...appointmentData,
			selectedDayLabel: format(new Date(selectedDate), 'EEE, MMM d'),
			selectedSlot: selectedSlotId,
			selectedTime: selectedTimeRange,
			holdExpiresAt: holdRes?.expiresAt,
		});
		router.push('/doctors/consultation');
	};

	const fee = appointmentData?.doctor?.consultationFee ?? appointmentData?.doctor?.fee ?? 0;

	if (showSkeleton) return (
		<SafeAreaView className="flex-1 bg-[#020617]" edges={['top', 'left', 'right']}>
			<BookAppointmentSkeleton />
		</SafeAreaView>
	);

	return (
		<SafeAreaView className="flex-1 bg-[#020617]" edges={['top', 'left', 'right']}>
			<StatusBar barStyle="light-content" backgroundColor="#020617" />

			<ScrollView
				className="flex-1 px-4"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ paddingBottom: 120 + bottomPadding }}
				refreshControl={
					<RefreshControl
						refreshing={isLoading}
						onRefresh={fetchAvailability}
						tintColor={themeColor}
						colors={[themeColor]}
					/>
				}
			>

				{/* Doctor Info Card */}
				<View className="bg-[#1e293b] p-4 rounded-2xl border border-[#334155] mb-6 flex-row items-center shadow-lg shadow-black/20">
					<Image
						source={profileImage}
						className="w-20 h-20 rounded-xl mr-4 bg-slate-700"
						resizeMode="cover"
					/>
					<View className="flex-1">
						<Text className="text-white text-lg font-bold mb-1">
							{appointmentData?.doctor?.userName || 'Doctor Name'}
						</Text>
						<Text className="text-[#94a3b8] text-sm font-medium mb-2">
							{appointmentData?.doctor?.specialisation || 'General Physician'}
						</Text>
						<View className="flex-row items-center bg-[#0f172a] self-start px-2.5 py-1 rounded-md">
							<MaterialIcons name="payments" size={14} color="#1FDCC7" />
							<Text className="text-[#1FDCC7] font-bold ml-1.5 text-sm">
								Rs. {fee}
							</Text>
						</View>
					</View>
				</View>

				{/* Schedule Section */}
				<View className="mb-6">
					<Text className="text-white text-lg font-bold mb-4">Select Day</Text>
					<View className="bg-[#1e293b] rounded-2xl border border-[#334155] overflow-hidden p-1 shadow-lg shadow-black/20">
						<Calendar
							current={selectedDate}
							onDayPress={handleDaySelect}
							markedDates={markedDates}
							minDate={todayKey}
							pastScrollRange={0}
							disableAllTouchEventsForDisabledDays={true}
							theme={{
								backgroundColor: '#1e293b',
								calendarBackground: '#1e293b',
								textSectionTitleColor: '#94a3b8', // Days of week
								selectedDayBackgroundColor: themeColor,
								selectedDayTextColor: '#020617',
								todayTextColor: themeColor,
								dayTextColor: '#e2e8f0',
								textDisabledColor: '#475569',
								dotColor: themeColor,
								selectedDotColor: '#020617',
								arrowColor: '#e2e8f0',
								monthTextColor: '#f8fafc',
								indicatorColor: themeColor,
								textDayFontFamily: 'System',
								textMonthFontFamily: 'System',
								textDayHeaderFontFamily: 'System',
								textDayFontWeight: '400',
								textMonthFontWeight: 'bold',
								textDayHeaderFontWeight: '400',
								textDayFontSize: 14,
								textMonthFontSize: 16,
								textDayHeaderFontSize: 14,
							}}
							enableSwipeMonths={true}
						/>
					</View>
				</View>

				{/* Time Slots Section */}
				<View className="mb-4">
					<Text className="text-white text-lg font-bold mb-4">Available Slots</Text>

					{isLoading ? (
						<View className="h-24 items-center justify-center bg-[#1e293b] rounded-xl border border-[#334155] border-dashed">
							<ActivityIndicator size="small" color={themeColor} />
							<Text className="text-[#94a3b8] mt-2 text-sm">Loading slots...</Text>
						</View>
					) : availabilityDays.length < 1 ? (
						<View className="h-24 items-center justify-center bg-[#1e293b] rounded-xl border border-[#334155] border-dashed">
							<Ionicons name="calendar-outline" size={24} color="#64748b" />
							<Text className="text-[#64748b] mt-2 text-sm">No days available</Text>
						</View>
					) : slotsForSelectedDate.length < 1 ? (
						<View className="h-24 items-center justify-center bg-[#1e293b] rounded-xl border border-[#334155]">
							<Text className="text-[#94a3b8]">No slots available</Text>
						</View>
					) : (
						<View className="flex-row flex-wrap gap-2">
							{slotsForSelectedDate.map((slot: any, index: number) => {
								const isSelected = slot._id === selectedSlotId;
								const isAvailable = String(slot?.status || '').toUpperCase() === 'AVAILABLE';

								return (
									<TouchableOpacity
										key={index}
										onPress={() => handleSlotSelect(slot)}
										disabled={!isAvailable}
										className={`grow rounded-xl px-4 py-3 border ${isSelected
											? 'bg-[#1FDCC7] border-[#1FDCC7]'
											: isAvailable
												? 'bg-[#1e293b] border-[#334155]'
												: 'bg-[#0f172a] border-[#1e293b] opacity-40'
											}`}
									>
										<Text className={`text-center font-semibold text-xs ${isSelected ? 'text-[#020617]' : 'text-slate-200'
											}`}>
											{String(slot?.startLabel || '')} - {String(slot?.endLabel || '')}
										</Text>
									</TouchableOpacity>
								);
							})}
						</View>
					)}

					{formError ? (
						<View className="mt-4 flex-row items-center bg-red-900/20 p-3 rounded-lg border border-red-900/50">
							<Ionicons name="alert-circle" size={18} color="#ef4444" />
							<Text className="text-red-400 ml-2 text-sm font-medium">{formError}</Text>
						</View>
					) : null}
				</View>

			</ScrollView>

			{/* Bottom Action Bar */}
			<View
				className="absolute bottom-0 left-0 right-0 p-4 bg-[#020617] border-t border-[#1e293b]"
				style={{ paddingBottom: bottomPadding }}
			>
				<TouchableOpacity
					onPress={handleConfirm}
					disabled={!selectedSlotId || isLoading}
					className={`w-full py-4 rounded-xl flex-row items-center justify-center shadow-lg ${selectedSlotId && !isLoading
						? 'bg-[#1FDCC7] shadow-[#1FDCC7]/20'
						: 'bg-[#334155]'
						}`}
				>
					<Text className={`text-lg font-bold ${selectedSlotId && !isLoading
						? 'text-[#020617]'
						: 'text-slate-400'
						}`}>
						Confirm Booking
					</Text>
					{selectedSlotId && !isLoading && (
						<Ionicons name="arrow-forward" size={20} color="#020617" style={{ marginLeft: 8 }} />
					)}
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	);
};

export default AppointmentScreen;
