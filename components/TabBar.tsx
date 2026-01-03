import React from 'react';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type TabBarProps = {
	user: any,
	doctorInfo: any,
} & BottomTabBarProps;

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TabBar = ({ state, descriptors, navigation, user, doctorInfo }: TabBarProps) => {
	const insets = useSafeAreaInsets();
	const isDoctor = Boolean(doctorInfo);

	if (isDoctor) return null;

	const icon: any = {
		index: (props: any) => (
			<Ionicons
				name='home-outline'
				{...props}
			/>
		),
		WalletScreen: (props: any) => (
			<Ionicons
				name='wallet-outline'
				{...props}
			/>
		),
		appointments: (props: any) => (
			<Ionicons
				name='calendar-outline'
				{...props}
			/>
		),
		doctorProfile: (props: any) => (
			<Ionicons
				name='person-circle-outline'
				{...props}
			/>
		),
	};

	const filteredRoutes = state?.routes?.filter((route) => {
		if (route?.name === 'WalletScreen' && !user) return false;
		// Appointments should be available for both patients and doctors.
		if (route?.name === 'appointments' && !(user || doctorInfo)) return false;
		// Doctor profile tab is doctor-only.
		if (route?.name === 'doctorProfile' && !doctorInfo) return false;
		return true;
	});

	return (
		<View
			style={[
				styles.tabbar,
				{ bottom: insets.bottom + 5 },
			]}>
			{filteredRoutes.map((route, index) => {
				const { options } = descriptors[route.key];

				const isFocused = state.routes[state.index]?.key === route.key;
				const onPress = () => {
					const event = navigation.emit({
						type: 'tabPress',
						target: route.key,
						canPreventDefault: true,
					});

					if (!isFocused && !event.defaultPrevented) {
						navigation.navigate(route.name, route.params);
					}
				};
				const renderIcon = icon[route.name] || (() => null);

				return (
					<TouchableOpacity
						key={route.name}
						accessibilityRole='button'
						accessibilityState={isFocused ? { selected: true } : {}}
						accessibilityLabel={options.tabBarAccessibilityLabel}
						testID={options.tabBarTestID}
						onPress={onPress}
						style={[styles.tabbarBtn]}>
						{renderIcon({
							color: isFocused ? '#1FDCC7' : '#fff',
							size: 24,
						})}
					</TouchableOpacity>
				);
			})}
		</View>
	);
};

const styles = StyleSheet.create({
	tabbar: {
		position: 'absolute',
		bottom: 5,
		left: '12.5%',
		right: '12.5%',
		backgroundColor: '#1E293B',
		borderRadius: 30,
		paddingVertical: 15,
		flexDirection: 'row',
		borderColor: '#475569',
		borderWidth: 1,
	},
	tabbarBtn: {
		flex: 1,
		flexDirection: 'row',
		justifyContent: 'space-around',
		alignItems: 'center',
		gap: 5,
	},
});

export default TabBar;
