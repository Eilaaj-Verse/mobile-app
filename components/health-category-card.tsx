import { Link } from 'expo-router';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type HealthCategoryCardProps = {
	route: any;
	icon?: any;
	iconName?: keyof typeof Ionicons.glyphMap;
	categoryType: string;
	description: string;
};

export const HealthCategoryCard = ({ route, icon, iconName, categoryType, description }: HealthCategoryCardProps) => {
	return (
		<Link href={route} asChild>
			<TouchableOpacity className='bg-[#1E293B] border border-slate-700/50 rounded-2xl p-4 flex-1 items-center justify-center min-h-[160px] shadow-sm active:opacity-90'>
				<View className="mb-3 h-14 w-14 rounded-full bg-slate-800/50 justify-center items-center">
					{iconName ? (
						<Ionicons name={iconName} size={28} color="#1FDCC7" />
					) : (
						<Image
							source={icon}
							alt='medical Icon'
							className='w-8 h-8'
							resizeMode="contain"
						/>
					)}
				</View>
				<Text className='text-white text-base font-bold text-center mb-1'>
					{categoryType}
				</Text>
				<Text className='text-slate-400 text-xs text-center font-medium leading-4'>
					{description}
				</Text>
			</TouchableOpacity>
		</Link>
	);
};
