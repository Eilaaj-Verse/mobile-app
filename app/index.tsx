/** @format */

import React, { useState, useRef, useEffect } from 'react';
import {
	SafeAreaView,
	View,
	Text,
	TouchableOpacity,
	Image,
	Animated,
	Dimensions,
} from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useGlobalContext } from '@/context/GlobalProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';

// Get screen width from Dimensions
const { width } = Dimensions.get('window');

// Define the type for each slide item
interface Slide {
	id: string;
	image: any; //
	title: string;
	description: string;
	buttonText: string;
}

// Define slides as an array of Slide objects
const slides: Slide[] = [
	{
		id: '1',
		image: require('../assets/images/main-home-img.png'),
		title: 'Welcome To EilaajVerse!',
		description: 'Revolutionizing Healthcare with Blockchain & AI. A next-generation Blockchain & AI-powered healthcare platform.',
		buttonText: 'Next',
	},
	{
		id: '2',
		image: require('../assets/images/main-home-img2.png'),
		title: 'Our Vision',
		description:
			'To create a borderless, intelligent, and secure healthcare ecosystem where everyone has access to quality medical care and seamless health management—anytime, anywhere.',
		buttonText: 'Next',
	},
	{
		id: '3',
		image: require('../assets/images/main-home-img3.png'),
		title: 'Invest in the Future of Healthcare',
		description: 'EilaajVerse is not just a local solution—it’s a global revolution. With a scalable model and high-growth potential, we’re inviting investors to join us in transforming the $12 trillion global healthcare market. Our innovative ecosystem ensures sustainability, profitability, and impact-driven success.',
		buttonText: 'Get Started',
	},
];

const OnboardingScreen: React.FC = () => {
	const router = useRouter();
	const [currentIndex, setCurrentIndex] = useState<number>(0);
	const scrollX = useRef<Animated.Value>(new Animated.Value(0)).current;
	const { loading, isLogged } = useGlobalContext();
	const navigation = useNavigation();
	const showSkeleton = useScreenSkeleton();

	const handleNext = async () => {
		if (currentIndex < slides.length - 1) {
			setCurrentIndex(currentIndex + 1);
			Animated.spring(scrollX, {
				toValue: width * (currentIndex + 1),
				useNativeDriver: true,
			}).start();
		} else {
			await AsyncStorage.setItem('isTutorialComplete', 'true');
			router.push('/welcome');
		}
	};

	useEffect(() => {
		navigation.setOptions({
			headerShown: false, 
		});
	}, [navigation]);

	const handleSkip = async () => {
		await AsyncStorage.setItem('isTutorialComplete', 'true');
		router.push('/welcome');
	};

	if (showSkeleton || loading) {
		return <FullScreenSkeleton />;
	}

	return (
		<SafeAreaView className='flex-1 h-screen bg-[#020617] pt-7'>
			<View style={{ flexDirection: 'row', width: width * slides.length }}>
				{slides.map((item) => (
					<Animated.View
						key={item.id}
						style={{
							width,
							transform: [{ translateX: Animated.multiply(scrollX, -1) }],
						}}
						className='min-h-full flex-col justify-between pb-20'>
						<View>
							<TouchableOpacity className='flex-row justify-end p-5'>
								<Text
									className='text-[#1FDCC7] text-2xl max-[475px]:text-base'
									onPress={() => handleSkip()}>
									Skip
								</Text>
							</TouchableOpacity>
							<View className='items-center mt-10 max-[375px]:mt-4 w-fit h-fit '>
								<Image
									source={item.image}
									className='h-[450px] w-[500px] max-[475px]:w-full max-[475px]:h-[350px] max-[475px]:max-w-[400px] max-[475px]:max-h-[350px] max-[375px]:w-[250px] max-[375px]:h-[250px]'
									resizeMode='contain'
								/>
							</View>
						</View>
						<View className='bg-[#1E293B] px-8 py-4 rounded-[30px] mx-5'>
							<Text className='text-white text-2xl max-[475px]:text-lg text-center mb-2'>
								{item.title}
							</Text>
							<Text className='text-lg max-[475px]:text-sm text-center text-[#7688A1]'>
								{item.description}
							</Text>
							<TouchableOpacity
								className='bg-[#1FDCC7] rounded-full py-4 mt-7 max-w-[450px] mx-auto w-full'
								onPress={handleNext}>
								<Text className='text-center text-2xl max-[475px]:text-sm text-[#020617] font-medium'>
									{item.buttonText}
								</Text>
							</TouchableOpacity>
						</View>
					</Animated.View>
				))}
			</View>
		</SafeAreaView>
	);
};

export default OnboardingScreen;
