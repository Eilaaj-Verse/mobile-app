/** @format */

import React from 'react';
import { ImageBackground, Text, View,ImageSourcePropType } from 'react-native';

type HealthArticlesCardProps = {
    imagePath: ImageSourcePropType;
    title: string;
    description: string;
};

export const HealthArticlesCard = ({ imagePath, title, description }: HealthArticlesCardProps) => {
	return (
		<ImageBackground
			source={imagePath}
			className='sm:w-[280px] w-[200px] sm:h-[400px] h-[400px] min-h-[400px] rounded-lg justify-end mr-2'
			resizeMode='cover'>
			<View className='flex-col items-center pb-3'>
                <Text className='text-white sm:text-xl text-sm'>{title}</Text>
                <Text className='text-[#475569] sm:text-lg'>{description}</Text>
			</View>
		</ImageBackground>
	);
};
