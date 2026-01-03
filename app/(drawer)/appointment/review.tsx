/** @format */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useLocalSearchParams, router } from 'expo-router';
import FeedbackSection from './feedback';
import { ListStar } from '@/assets/images';
import AppointmentService from '../../../lib/appointment';
import doctor from '@/lib/doctor';
import { ActivityIndicator } from 'react-native-paper';
import UserService from '@/lib/user';
import { StarRatingDisplay } from 'react-native-star-rating-widget';
import { useGlobalContext } from '@/context/GlobalProvider';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import { formatDistanceToNow } from 'date-fns';
// Type definitions for the various data arrays
type Experience = {
	title: string;
	institution: string;
	years: string;
};

type Review = {
	text: string;
	author: string;
	daysAgo: string;
};

const DoctorProfileScreen: React.FC = () => {
	const { doctorId, appointmentId } = useLocalSearchParams<{
		doctorId?: string;
		appointmentId?: string;
	}>();
	const effectiveDoctorId = doctorId || appointmentId || "";
	const [details, setDetails] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [isReviewLoading, setIsLoadingReview] = useState(false);
	const [review, setReviews] = useState<any[]>([]);
	const [recommended, setRecommended] = useState(0); // percent (0-100)
	const [totalRating, setTotalRating] = useState(0);
	const { status } = useGlobalContext();
	const [showFullText, setShowFullText] = useState<boolean>(false);
	const { setAppointmentData } = useGlobalContext();
	const showSkeleton = useScreenSkeleton();
	const handleGetAppointment = useCallback(async () => {
		try {
			if (!effectiveDoctorId) return;
			setIsLoading(true);
			const response = await doctor.getProfilebyId(effectiveDoctorId);
			setDetails(response || null);
		} catch (error) {
			console.error('Error fetching appointment details:', error);
			setDetails(null);
		} finally {
			setIsLoading(false);
		}
	}, [effectiveDoctorId]);

	const handleGetReview = useCallback(async () => {
		try {
			if (!effectiveDoctorId) return;
			setIsLoadingReview(true);
			const page = 1;
			const limit = 3;
			const res: any = await UserService.getReviews(effectiveDoctorId, page, limit);
			setReviews(Array.isArray(res?.reviews) ? res.reviews : []);
			const avgRaw = Number(res?.stats?.averageRating ?? res?.averageRating ?? 0);
			const avgRating = Number.isFinite(avgRaw) ? avgRaw : 0;
			const percent =
				avgRating <= 5 ? (avgRating / 5) * 100 : avgRating;
			setTotalRating(Number(res?.stats?.totalRatings ?? res?.totalRatings ?? 0) || 0);
			setRecommended(Math.max(0, Math.min(100, Math.round(percent))) || 0);
		} catch (error) {
			console.error('Error fetching reviews:', error);
			setReviews([]);
			setTotalRating(0);
			setRecommended(0);
		} finally {
			setIsLoadingReview(false);
		}
	}, [effectiveDoctorId]);

	useEffect(() => {
		if (!effectiveDoctorId) return;
		void handleGetAppointment();
		void handleGetReview();
	}, [effectiveDoctorId, handleGetAppointment, handleGetReview]);

	/*useEffect(() => {
		handleGetAppointment();
		handleGetReview();
	}, []);*/

	const navigateToBook = async () => {
		setAppointmentData({ doctor: details });
		router.push('/doctors/bookappointment');
	};

	const showLoadingSkeleton = showSkeleton || (isLoading && !details);
	const fallbackAvgRaw = Number(details?.averageRating ?? 0);
	const fallbackPercent = fallbackAvgRaw <= 5 ? (fallbackAvgRaw / 5) * 100 : fallbackAvgRaw;
	const effectiveTotalRating = totalRating || Number(details?.totalRatings ?? 0) || 0;
	const effectiveRecommended =
		effectiveTotalRating > 0
			? recommended
			: Math.max(0, Math.min(100, Math.round(fallbackPercent))) || 0;

	return showLoadingSkeleton ? (<FullScreenSkeleton />) : (
		<SafeAreaView className='flex-1 bg-[#0C1320] px-4' edges={['bottom']}>
			{isLoading ? (
				<View className='py-3 items-center'>
					<ActivityIndicator size='small' color='#fff' />
				</View>
			) : null}
			<ScrollView showsVerticalScrollIndicator={false}>
					{/* Doctor Profile Card */}
					<View className='bg-[#1E293B] rounded-lg p-4 mb-4 items-center mt-6'>
						<Image
							source={
								details?.image
									? { uri: details?.image }
									: require('../../../assets/images/unknown.png')
							}
							className='w-24 h-24 rounded-full mb-2'
						/>
						<View className='flex-row items-center gap-2 mb-2'>
							<Ionicons
								name='radio-button-on-outline'
								color={`#00C968 ${status === 'offline' && '#808080'}`}
								size={16}
							/>
							<Text
								className={`text-[#00C968] font-semibold 
				${status === 'offline' && 'text-[#808080]'}`}>
								{status}
							</Text>
						</View>
						<Text className='text-white font-bold text-lg'>
							{details?.userName}
						</Text>
						<Text className='text-[#475569] mb-2'>
							{details?.specialisation}
						</Text>
						<View className='flex-row justify-around w-full items-center'>
							<View className='flex-col items-center justify-center'>
								<Text className='text-white'>
									{details?.yearsOfExperience} Years
								</Text>
								<Text className='text-[#7688A1]'>Experience</Text>
							</View>
							<View className='w-[2px] h-[30px] bg-[#475569]' />
							<View className='flex-col items-center justify-center'>
								<Text className='text-white'>{effectiveRecommended}%</Text>
								<Text className='text-[#7688A1]'>Recommended</Text>
							</View>
						</View>
					</View>

					{/* Appointment Info */}
					<View className='mb-4 flex-row items-center justify-between'>
						<View>
							<Text className='text-[#1FDCC7] font-semibold text-base'>
								Appointment Fee in PKR
							</Text>
							<Text className='text-white '>Video Appointment</Text>
						</View>
						<Text className='text-white'>{details?.consultationFee ?? 'N/A'}</Text>
					</View>

					{/* Education */}
					<View className='mb-4 flex-row items-end justify-between '>
						<View>
							<Text className='text-[#1FDCC7] text-base font-semibold'>
								Education
							</Text>
							<Text className='text-white mt-2'>
								{details?.educationalQualifications}
							</Text>
						</View>
					</View>

					<View className='mb-4 flex-row items-end justify-between '>
						<View>
							<Text className='text-[#1FDCC7] text-base font-semibold'>
								Biography
							</Text>
							<Text className='text-white mt-2'>{details?.biography}</Text>
						</View>
					</View>

					<View className='mb-4 flex-row items-end justify-between '>
						<View>
							<Text className='text-[#1FDCC7] text-base font-semibold'>
								Specialisation
							</Text>
							<Text className='bg-[#1FDCC7] px-3 py-1 m-1 rounded-full'>
								{details?.specialisation}
							</Text>
						</View>
					</View>

					{/* Certifications */}
					{details?.certifications?.map((cert: any, index: number) => (
						<View
							key={index}
							className='mb-4 flex-row items-end justify-between '>
							<View>
								<Text className='text-[#1FDCC7] text-base font-semibold'>
									Certification
								</Text>
								<Text className='text-white mt-2'>{cert}</Text>
								{/* <Text className="text-[#475569] mt-2">{cert.institution}</Text> */}
							</View>
							{/* <Text className="text-[#475569]">{cert.years}</Text> */}
						</View>
					))}

					{/* Patient Feedback */}
					<View className='mb-4 '>
						<View className='flex-row items-center justify-between'>
							<Text className='text-[#1FDCC7] text-xl font-semibold'>
								Patient Feedback
							</Text>
							<View className='flex-row justify-between items-center mt-2 mb-4'>
								<Text className='text-[#475569]'>{effectiveTotalRating} Feedbacks</Text>
							</View>
						</View>
						<FeedbackSection recommended={effectiveRecommended} />
					</View>

					{/* Reviews */}
					{isReviewLoading ? (
						<View className='flex-1 justify-center items-center'>
							<ActivityIndicator
								size='large'
								color='#fff'
							/>
						</View>
					) : review?.length <= 0 ? (
						<View>
							<Text className='text-white text-center'>No review found</Text>
						</View>
					) : (
						review?.map((review: any, index: any) => (
							<View
								key={index}
								className='mb-4 bg-[#1E293B] rounded-lg p-4'>
								<View className='flex-row items-center gap-1'>
									<Image
										source={ListStar}
										alt='liststar'
										className='w-8 h-8'
									/>
									<View className='flex-1 ml-3'>
										<Text className='text-[#1FDCC7] font-semibold text-xl'>
											{Number(review?.rating ?? 0).toFixed(1)} / 5
										</Text>
										<Text className='text-white text-xs mt-0.5'>
											{review?.createdAt
												? formatDistanceToNow(new Date(review.createdAt), {
														addSuffix: true,
												  })
												: 'Recent'}
										</Text>
									</View>
									<StarRatingDisplay
										rating={Number(review?.rating ?? 0)}
										starSize={16}
									/>
								</View>
								<Text className='text-white text-base mt-3'>
									"{review.comment}"
								</Text>
								<Text className='text-[#475569] text-xs mt-2'>
									{`by ${review?.user?.userName ?? 'Unknown'}`}
								</Text>
							</View>
						))
					)}

					{/* Read All Reviews Button */}
					<TouchableOpacity className='bg-[#1FDCC7] rounded-full w-[184px] mx-auto  mb-12'>
						<Link
							href={`/appointment/allreviews?doctorId=${encodeURIComponent(effectiveDoctorId)}`}
							className='py-4 text-center'>
							<Text className='text-[#0C1320] text-center font-semibold'>
								Read All Reviews
							</Text>
						</Link>
					</TouchableOpacity>
				</ScrollView>
			{/* Bottom fixed Button */}
			<View
				className={`min-h-[40px] flex-col justify-center items-center rounded-[30px] px-1 bottom-0 fixed py-1
        ${isLoading && 'opacity-50'}`}>
				<TouchableOpacity
					className={`bg-[#1FDCC7] py-5 rounded-full w-full justify-center items-center mt-3
            ${isLoading && 'opacity-50'}
            `}
					disabled={isLoading}
					onPress={navigateToBook}>
					<Text className='text-black text-lg font-semibold'>
						Book Appointment
					</Text>
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	);
};

export default DoctorProfileScreen;
