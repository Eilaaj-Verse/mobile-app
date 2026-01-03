/** @format */

import {
	StyleSheet,
	Text,
	View,
	TextInput,
	TouchableOpacity,
	Image,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { Link, useNavigation, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Fontisto from '@expo/vector-icons/Fontisto';
import PasswordInput from '@/components/auth/PasswordInput';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Formik } from 'formik';
import * as Yup from 'yup';
import DoctorService from '../../lib/doctor';
import { ActivityIndicator } from 'react-native-paper';
import { Alert } from 'react-native';
import { useGlobalContext } from '@/context/GlobalProvider';



// Define validation schema using Yup
const SignInSchema = Yup.object().shape({
	email: Yup.string().email('Invalid email').required('Email is required'),
	password: Yup.string()
		.min(6, 'Password is too short')
		.required('Password is required'),
});

// Define TypeScript types
interface SignInValues {
	email: string;
	password: string;
}

const Signin: React.FC = () => {
	const navigation = useNavigation();
	const router = useRouter();
	const { signInAsDoctor } = useGlobalContext();
	const [isLoading, setIsLoading] = useState(false);
	useEffect(() => {
		navigation.setOptions({
			headerShown: false,
		});
	}, [navigation]);

	/*const handleSignIn = async (values: SignInValues) => {
		try {
			setIsLoading(true);
			const res = await DoctorService.signIn(values);
			if (res?.token) {
				await AsyncStorage.setItem('doctorInfo', JSON.stringify(res.data));
				await AsyncStorage.setItem('medi-app-token', String(res.token));
				setIsLoading(false);
				router.replace('/(drawer)/(tabs)');
			} else {
				setIsLoading(false);
			}
		} catch (error) {
			console.error('Error during sign-in:', error);
			setIsLoading(false);
		}
	};*/
	const handleSignIn = async (values: SignInValues) => {
		try {
			setIsLoading(true);
			// Attempt sign‑in via your service
			const res = await DoctorService.signIn(values);
			if (res?.token) {
				await signInAsDoctor({ doctor: res.data as any, token: String(res.token) });
				router.replace('/(drawer)/(tabs)');
			} else {
				// In case the backend didn’t throw but didn’t return a token
				Alert.alert('Sign‑in failed.');
			}
		} catch (error: any) {
			// Inspect the response body for the custom message
			const msg = error?.response?.data?.message || '';
			if (msg === 'PENDING_APPROVAL') {
				Alert.alert('Your account is awaiting admin approval.');
			} else {
				Alert.alert('Sign‑in failed.');
			}
		} finally {
			setIsLoading(false);
		}
	};


	useEffect(() => {
		(async () => {
			const token: any = await AsyncStorage.getItem('medi-app-token');
			if (token) {
				router.replace('/(drawer)/(tabs)');
			}
		})();
	}, []);



	return (
		<SafeAreaView
			className='bg-[#020617] flex-1 min-h-full relative'
			style={{ padding: 10 }}>
			<TouchableOpacity onPress={() => navigation.goBack()}>
				<View className='w-[36px] min-h-[36px] border-[1px] border-[#1E293B] justify-center items-center'>
					<Fontisto
						name='close-a'
						size={20}
						color='white'
					/>
				</View>
			</TouchableOpacity>

			<View className='flex-1 items-center justify-center'>
				<Image
					source={require('../../assets/images/logo.png')}
					className='sm:max-w-[280px] sm:max-h-[280px] max-w-[180px] max-h-[180px] max-[375px]:max-h-[120px] mb-4'
					resizeMode='contain'
				/>
				<Text className='text-white sm:text-3xl text-2xl font-bold mb-2 max-[375px]:text-xl'>
					Sign In
				</Text>
				<Text className='text-gray-400 mb-4 sm:text-xl px-6 text-center'>
					Enter Your Registered Email & Password to Continue
				</Text>

				<Formik
					initialValues={{ email: '', password: '' }}
					validationSchema={SignInSchema}
					onSubmit={handleSignIn}>
					{({
						handleChange,
						handleBlur,
						handleSubmit,
						values,
						errors,
						touched,
						submitCount,
					}) => (
						<>
							{/* Email Input */}
							<TextInput
								placeholder='Email'
								placeholderTextColor='#475569'
								className='w-full max-w-[600px] min-w-[200px] bg-[#1E293B] text-white p-3 sm:py-5 py-4 rounded-[30px] mb-3 sm:text-xl'
								onChangeText={handleChange('email')}
								onBlur={handleBlur('email')}
								value={values.email}
							/>
							{errors.email && (touched.email || submitCount > 0) ? (
								<Text className='text-red-500 text-sm'>{errors.email}</Text>
							) : null}

							{/* Password Input */}
							<PasswordInput
								placeholder='Password'
								placeholderTextColor='#475569'
								containerClassName='w-full max-w-[600px] min-w-[200px] mb-3'
								onChangeText={handleChange('password')}
								onBlur={handleBlur('password')}
								value={values.password}
								iconColor='#475569'
							/>

							{errors.password && (touched.password || submitCount > 0) ? (
								<Text className='text-red-500 text-sm'>{errors.password}</Text>
							) : null}

							<TouchableOpacity className='w-full max-w-[500px] min-w-[200px] px-2 flex-row mb-5 justify-end'>
								<Link
									href='/Doctor-SignIn/reset-password?role=doctor'
									className=''>
									<Text className='text-[#1FDCC7] sm:text-xl text-right ms-auto w-full mb-4'>
										Reset Password?
									</Text>
								</Link>
							</TouchableOpacity>

							{/* SignIn Button */}
							<View className='flex-col w-full max-w-[600px] min-w-[200px] items-center gap-5'>
								<TouchableOpacity
									onPress={handleSubmit as any}
									className={`bg-teal-500 w-full flex-row justify-center rounded-[30px] mb-3
                    ${isLoading ? 'opacity-50' : ''}`}
									disabled={isLoading}>
									<Text className='text-center text-white px-3 sm:text-xl sm:py-5 py-4 rounded-[30px] w-full'>
										{isLoading ? (
											<ActivityIndicator
												size='small'
												color='#fff'
											/>
										) : (
											'Sign In'
										)}
									</Text>
								</TouchableOpacity>

								<Text className='text-gray-400 sm:text-xl'>or</Text>

								<TouchableOpacity className='bg-gray-700 w-full rounded-[30px] mt-2 max-[376px]:mb-10'>
									<Link
										href='/Doctor-SignIn/register'
										className='px-3 sm:py-5 sm:text-xl py-4 text-center'>
										<Text className='text-center text-white'>
											Create an Account
										</Text>
									</Link>
								</TouchableOpacity>
							</View>
						</>
					)}
				</Formik>
			</View>
		</SafeAreaView>
	);
};

export default Signin;
