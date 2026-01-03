/** @format */

import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { useGlobalContext } from '@/context/GlobalProvider';
import AppointmentService from '../../../lib/appointment';
import Toast from 'react-native-toast-message';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import Loader from '@/components/loader';

const PaymentScreen: React.FC = () => {
	const [msisdn, setMsisdn] = useState('');
	const [selectMethod, setSelectedMethod] = useState<number>(10);
	const { appointmentData, user, setAppointmentData } = useGlobalContext();
	const [isLoading, setIsLoading] = useState(false);
	const showSkeleton = useScreenSkeleton();
	const isMissingContext =
		!appointmentData?.doctor?._id || !appointmentData?.selectedSlot || !user?._id;

	const [holdTick, setHoldTick] = useState(0);

	const holdSecondsLeft = useMemo(() => {
		const raw = appointmentData?.holdExpiresAt;
		if (!raw) return null;
		const d = new Date(String(raw));
		if (Number.isNaN(d.getTime())) return null;
		return Math.max(0, Math.floor((d.getTime() - Date.now()) / 1000));
	}, [appointmentData?.holdExpiresAt, holdTick]);

	useEffect(() => {
		const raw = appointmentData?.holdExpiresAt;
		if (!raw) return;
		const id = setInterval(() => {
			setHoldTick((v) => (v + 1) % 1_000_000);
		}, 1000);
		return () => clearInterval(id);
	}, [appointmentData?.holdExpiresAt]);

	useEffect(() => {
		if (!isMissingContext) return;
		Toast.show({
			type: 'error',
			text1: 'Payment',
			text2: 'Missing appointment details. Please select a slot again.',
		});
		if (router.canGoBack()) router.back();
	}, [isMissingContext]);

	const handleProceedToPay = async () => {
		try {
			const raw = appointmentData?.holdExpiresAt;
			const holdExpiresAt = raw ? new Date(String(raw)) : null;
			const holdValid =
				holdExpiresAt &&
				!Number.isNaN(holdExpiresAt.getTime()) &&
				holdExpiresAt.getTime() > Date.now();
			if (!holdValid) {
				Toast.show({
					type: 'error',
					text1: 'Availability',
					text2: 'Your slot hold expired. Please select a slot again.',
				});
				router.push('/doctors/bookappointment');
				return;
			}

			if (!msisdn || msisdn.length < 11) {
				Toast.show({
					type: 'error',
					text1: 'Phone Number',
					text2: 'Please enter your phone number',
				});
				return;
			}
			setIsLoading(true);
			const checkAvail: any = await AppointmentService.checkAvailability(
				appointmentData?.selectedSlot
			);
			if (checkAvail.message) {
				Toast.show({
					type: 'error',
					text1: 'Availability',
					text2: checkAvail.message,
				});
				return;
			}
			const obj = {
				user: user?._id,
				doctor: appointmentData?.doctor?._id,
				availibilityId: appointmentData?.selectedSlot,
				channelId: selectMethod,
				msisdn: msisdn,
				amount: '10.00',
				item: 'Appointment',
				email: user?.email,
			};
			const res: any = await AppointmentService.createPayment(obj);
			console.log('appointment created', res);
			if (res.message) {
				Toast.show({
					type: 'error',
					text1: 'Appointment',
					text2: res.message,
				});
				setIsLoading(false);
				return;
			}
			if (res) {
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
				setIsLoading(false);
				router.push({
					pathname: '/doctors/bookingsuccessful',
					params: { appointmentId: String(res?._id || '') },
				});
			}
		} catch (error) {
			Toast.show({
				type: 'error',
				text1: 'Appointment',
				text2: 'Try Again!',
			});
			setIsLoading(false);
		}
	};

	return showSkeleton || isMissingContext ? (<FullScreenSkeleton />) : (
		<SafeAreaView className='flex-1 bg-[#0C1320]' edges={['right', 'bottom', 'left']}>
			{isLoading && <Loader />}
			<View className='flex-1 bg-[#0C1320] px-4'>
				{typeof holdSecondsLeft === 'number' ? (
					<View className="bg-[#475569] p-4 rounded-lg flex-row items-center justify-center mb-8">
						<Ionicons
							name="information-circle-outline"
							size={16}
							color="#1FDCC7"
						/>
						<Text className="text-[#1FDCC7] ml-2 py-2 font-medium">
							Slot is held for {String(Math.floor(holdSecondsLeft / 60)).padStart(2, '0')}:
							{String(holdSecondsLeft % 60).padStart(2, '0')}
						</Text>
					</View>
				) : null}

				<View className='flex items-center mb-3'>
					<Image
						source={require('../../../assets/images/logo.png')}
						className='w-40 h-40 '
					/>
				</View>

				<Text className='text-white text-center text-xl font-semibold mb-4'>
					Payment Summary
				</Text>

				<View className='mb-4'>
					<Text className='text-[#838383]'>Select Payment Method</Text>
					{/* <TextInput
                        className="bg-[#0C1320] border border-[#475569] text-white p-3 rounded-lg mt-2"
                        editable={false}
                        value="300"
                    /> */}
					<Picker
						className='bg-[#0C1320] border border-[#475569] text-white p-3 rounded-lg mt-2'
						selectedValue={selectMethod}
						onValueChange={(itemValue, itemIndex) =>
							setSelectedMethod(itemValue)
						}>
						<Picker.Item
							label='Jazz Cash'
							value={10}
							style={{ color: '#475569' }}
						/>
						<Picker.Item
							label='Easy Paisa'
							value={8}
							style={{ color: '#475569' }}
						/>
					</Picker>
				</View>

				<View className='mb-8'>
					<Text className='text-[#838383]'>Account Number</Text>
					<TextInput
						className='bg-[#0C1320] border border-[#475569] text-white p-3 rounded-lg mt-2'
						placeholder='Account Number: 03XXXXXXXXX'
						placeholderTextColor='#475569'
						value={msisdn}
						onChangeText={setMsisdn}
					/>
				</View>
			</View>

			<TouchableOpacity
				className={`bg-[#1FDCC7] px-4 py-5 rounded-full fixed bottom-10 mx-10 items-center
                    ${isLoading ? 'opacity-50' : ''}`}
				onPress={handleProceedToPay}
				disabled={isLoading}>
				<Text className='text-[#0C1320] font-semibold'>Submit</Text>
			</TouchableOpacity>
		</SafeAreaView>
	);
};

export default PaymentScreen;
