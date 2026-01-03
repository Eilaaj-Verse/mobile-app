/** @format */

import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
	DrHafiz,
} from '@/assets/images';
import { useGlobalContext } from '@/context/GlobalProvider';
import AppointmentService from '@/lib/appointment';
import Toast from 'react-native-toast-message';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';


const AppointmentScreen: React.FC = () => {
	const { appointmentData, setAppointmentData, user } = useGlobalContext();
	const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false); // State for dropdown toggle
	const [profileImage, setProfileImage] = useState(DrHafiz);
	const [isBooking, setIsBooking] = useState(false);
	const showSkeleton = useScreenSkeleton();
	const isMissingContext = !appointmentData?.doctor;

	useEffect(() => {
		if (!appointmentData || !appointmentData.doctor) {
			Toast.show({
				type: 'error',
				text1: 'Error',
				text2: 'Missing Appointment Data',
			});
			if (router.canGoBack()) router.back();
		}
	}, []);

	// Function to toggle the dropdown
	const handleDropdownToggle = (): void => {
		setIsDropdownOpen(!isDropdownOpen); // Toggle dropdown visibility
	};

	const handleConfirmBooking = async () => {
		if (!appointmentData?.selectedSlot) {
			Alert.alert('Select a slot', 'Please select a date/time slot first.');
			router.push('/doctors/bookappointment');
			return;
		}

		if (!user?._id || !appointmentData?.doctor?._id) {
			Toast.show({
				type: 'error',
				text1: 'Appointment',
				text2: 'Missing user or doctor information.',
			});
			return;
		}

		try {
			setIsBooking(true);

			const holdExpiresAtRaw = appointmentData?.holdExpiresAt;
			const holdExpiresAt = holdExpiresAtRaw ? new Date(String(holdExpiresAtRaw)) : null;
			const holdValid = holdExpiresAt && !Number.isNaN(holdExpiresAt.getTime()) && holdExpiresAt.getTime() > Date.now();
			if (!holdValid) {
				const holdRes: any = await AppointmentService.holdAvailability({
					availibilityId: String(appointmentData.selectedSlot),
					holdMs: 5 * 60_000,
				});
				if (holdRes?.message) {
					Toast.show({
						type: 'error',
						text1: 'Availability',
						text2: holdRes.message,
					});
					router.push('/doctors/bookappointment');
					return;
				}
				setAppointmentData((prev) => ({
					...(prev || {}),
					holdExpiresAt: holdRes?.expiresAt,
				}));
			}

			const checkAvail: any = await AppointmentService.checkAvailability(
				appointmentData.selectedSlot
			);
			if (checkAvail?.message) {
				Toast.show({
					type: 'error',
					text1: 'Availability',
					text2: checkAvail.message,
				});
				return;
			}

			const res: any = await AppointmentService.createAppointment({
				user: user._id,
				doctor: appointmentData.doctor._id,
				availibilityId: appointmentData.selectedSlot,
			});

			if (res?.message) {
				Toast.show({
					type: 'error',
					text1: 'Appointment',
					text2: res.message,
				});
				return;
			}

			Toast.show({
				type: 'success',
				text1: 'Appointment',
				text2: 'Appointment created successfully',
			});
			setAppointmentData((prev) => ({
				...(prev || {}),
				_id: res?._id,
				createdAppointment: res,
			}));
			router.push({
				pathname: '/doctors/bookingsuccessful',
				params: { appointmentId: String(res?._id || '') },
			});
		} catch {
			Toast.show({
				type: 'error',
				text1: 'Appointment',
				text2: 'Try Again!',
			});
		} finally {
			setIsBooking(false);
		}
	};

	useEffect(() => {
		if (appointmentData?.doctor?.image) {
			setProfileImage({ uri: appointmentData?.doctor?.image });
		} else {
			setProfileImage(DrHafiz);
		}
	}, [appointmentData?.doctor?.image]);

	return showSkeleton || isMissingContext ? (<FullScreenSkeleton />) : (
		<SafeAreaView className='flex-1 min-h-screen bg-[#020617]' edges={['right', 'bottom', 'left']}>
			<>
				<View className='flex-1 px-4 mt-5'>
					{/* Consultation Details with Dropdown Toggle */}
					<View
						className={`p-4 rounded-lg mb-4 ${isDropdownOpen ? 'bg-[#475569]' : 'bg-[#1E293B]'
							}`}>
						<View className='flex-row items-center'>
							<Image
								source={profileImage}
								className='w-10 h-10 rounded-full'
							/>
							<Text className='text-white ml-4 font-medium'>
								{appointmentData?.doctor?.userName}
							</Text>
							<TouchableOpacity
								onPress={handleDropdownToggle}
								className='ml-auto flex-row items-center'>
								<Text className='text-[#1FDCC7]'>
									{appointmentData?.selectedTime ?? ''}
								</Text>
								<Ionicons
									name={
										isDropdownOpen
											? 'chevron-up-outline'
											: 'chevron-down-outline'
									}
									color='#475569'
									size={20}
								/>
							</TouchableOpacity>
						</View>

						{/* Dropdown Content */}
						{isDropdownOpen && (
							<View className='mt-4 bg-[#1E293B] rounded-lg p-4'>
								<Text className='text-[#838383]'>Date and Time</Text>
								<Text className='text-white'>
									{' '}
									{appointmentData?.selectedDayLabel ?? ''}{' '}
									{appointmentData?.selectedTime ?? ''}
								</Text>
								<Text className='text-[#64748b] text-xs mt-2'>
									Payment is temporarily bypassed. Your Zoom consultation will be scheduled automatically.
								</Text>
							</View>
						)}
					</View>
				</View>
				<View className='w-full bg-[#0F172A] rounded-[30px] mb-20 py-4 flex-col justify-center items-center px-4 fixed bottom-0 border border-[#1E293B]'>
					<View className='flex-row justify-between items-center w-full px-2'>
						<Text className='text-base text-[#FFF]'>Total</Text>
						<Text className='text-base text-[#1FDCC7]'>
							Rs {appointmentData?.doctor?.consultationFee ?? appointmentData?.doctor?.fee ?? 0}
						</Text>
					</View>
					<TouchableOpacity
						className={`py-5 mt-4 items-center w-full rounded-full flex-row justify-center ${isBooking ? 'bg-[#00d0be]/70' : 'bg-[#00d0be]'
							}`}
						onPress={handleConfirmBooking}
						disabled={isBooking}>
						{isBooking ? (
							<>
								<ActivityIndicator size='small' color='#0C1320' />
								<Text className='text-[#22253d] font-semibold text-lg ml-3'>
									Booking...
								</Text>
							</>
						) : (
							<Text className='text-[#22253d] font-semibold text-lg'>
								Confirm Booking
							</Text>
						)}
					</TouchableOpacity>
				</View>
			</>
		</SafeAreaView>
	);
};

export default AppointmentScreen;
