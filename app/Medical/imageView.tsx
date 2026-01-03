/** @format */

import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView } from 'react-native';
import ImageView from 'react-native-image-viewing';
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
const ImageViewScreen = () => {
	const [visible, setIsVisible] = useState(true);
	const param = useLocalSearchParams();
	const showSkeleton = useScreenSkeleton();

	const handleNavigation = () => {
		router.back();
		setIsVisible(false);
	};

	if (showSkeleton) {
		return <FullScreenSkeleton />;
	}

	return (
		<SafeAreaView className='flex-1 bg-[#020617] min-h-screen relative pt-5'>
			<ScrollView>
				<ImageView
					images={[{ uri: param?.prescriptionImage as any }]}
					imageIndex={0}
					visible={visible}
					onRequestClose={() => handleNavigation()}
				/>
			</ScrollView>
		</SafeAreaView>
	);
};

export default ImageViewScreen;
