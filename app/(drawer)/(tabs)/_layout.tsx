/** @format */

import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import TabBar from '@/components/TabBar';
import { useGlobalContext } from '@/context/GlobalProvider'; // Added import for useGlobalContext
import { portalHeaderScreenOptions } from '@/components/navigation/portalHeaderScreenOptions';
import DrawerMenuButton from '@/components/navigation/DrawerMenuButton';

export default function TabLayout() {
	const { user, doctorInfo } = useGlobalContext();

	return (
		<Tabs
			screenOptions={{
				headerShown: true,
				...portalHeaderScreenOptions,
				tabBarStyle: {
					backgroundColor: '#020617',
				},
				tabBarActiveTintColor: '#ffffff',
				tabBarInactiveTintColor: '#9ca3af',
			}}
			tabBar={(props) => <TabBar user={user} doctorInfo={doctorInfo} {...props} />}>
			<Tabs.Screen
				name='index'
				options={{
					title: 'Home',
					headerLeft: () => <DrawerMenuButton forceMenu />,
					tabBarIcon: ({ color, size }) => (
						<Ionicons
							name='home'
							size={size}
							color={color}
						/>
					),
					href: '/(drawer)/(tabs)',
				}}
			/>
			<Tabs.Screen
				name='WalletScreen'
				options={{
					title: 'Wallet',
					tabBarIcon: ({ color, size }) => (
						<Ionicons
							name='wallet'
							size={size}
							color={color}
						/>
					),
					href: user ? "/(drawer)/(tabs)/WalletScreen" : null,
				}}
			/>
			<Tabs.Screen
				name='appointments'
				options={{
					title: 'Appointments',
					tabBarIcon: ({ color, size }) => (
						<Ionicons
							name='calendar-outline'
							size={size}
							color={color}
						/>
					),
					href: (user || doctorInfo) ? "/(drawer)/(tabs)/appointments" : null,
				}}
			/>
			<Tabs.Screen
				name='doctorProfile'
				options={{
					title: 'Doctor Profile',
					tabBarIcon: ({ color, size }) => (
						<Ionicons
							name='person-circle-outline'
							size={size}
							color={color}
						/>
					),
					href: doctorInfo ? "/(drawer)/(tabs)/doctorProfile" : null,
				}}
			/>
		</Tabs>
	);
}
