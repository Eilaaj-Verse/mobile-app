/** @format */

import React, { useEffect, useMemo, useState } from 'react';
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	Modal,
	StyleSheet,
	ScrollView,
	FlatList,
	TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRouter } from 'expo-router';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import UserService from '../../lib/user';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator } from 'react-native-paper';
import PasswordInput from '@/components/auth/PasswordInput';
import { countryOptions, type CountryOption } from '@/constants/countryCodes';


// Define the form data structure
interface FormValues {
	fullName: string;
	email: string;
	phoneNumber: string;
	countryCode: string;
	password: string;
	confirmPassword: string;
	gender: string;
	bloodGroup: string;
	dateOfBirth: string;
}

const defaultCountry =
	countryOptions.find((country) => country.iso2 === 'PK') ??
	countryOptions[0];

const formatDateInput = (value: Date) => {
	const year = value.getFullYear();
	const month = String(value.getMonth() + 1).padStart(2, '0');
	const day = String(value.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

const parseDateInput = (value: string) => {
	const trimmed = value.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
	const [year, month, day] = trimmed.split('-').map((part) => Number(part));
	if (!year || !month || !day) return null;
	const candidate = new Date(year, month - 1, day);
	if (
		candidate.getFullYear() !== year ||
		candidate.getMonth() !== month - 1 ||
		candidate.getDate() !== day
	) {
		return null;
	}
	return candidate;
};

const Signup = () => {
	const navigation = useNavigation();
	const [genderModalVisible, setGenderModalVisible] = useState(false);
	const [bloodGroupModalVisible, setBloodGroupModalVisible] = useState(false);
	const [selectedGender, setSelectedGender] = useState('');
	const [selectBloodGroup, setBloodGroup] = useState('');
	const [date, setDate] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const [countryModalVisible, setCountryModalVisible] = useState(false);
	const [countrySearch, setCountrySearch] = useState('');

	const filteredCountries = useMemo(() => {
		const query = countrySearch.trim().toLowerCase();
		if (!query) return countryOptions;

		return countryOptions.filter(
			(country) =>
				country.name.toLowerCase().includes(query) ||
				country.iso2.toLowerCase().includes(query) ||
				country.dialCode.includes(query)
		);
	}, [countrySearch]);

	const closeCountryModal = () => {
		setCountryModalVisible(false);
		setCountrySearch('');
	};

	const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
	const genderOptions = ['Male', 'Female', 'Other'];

	const validationSchema = Yup.object().shape({
		fullName: Yup.string()
			.trim()
			.matches(
				/^[a-zA-Z]+(?: [a-zA-Z]+)+$/,
				'Please enter your full name (first and last name)'
			)
			.required('Full name is required'),

		email: Yup.string()
			.transform((value) => value.trim().replace(/\s+/g, '')) // Remove all spaces in email
			.email('Invalid email address')
			.required('Email is required'),

		phoneNumber: Yup.string()
			.matches(/^[0-9]{10,15}$/, 'Phone number must be 10–15 digits')
			.required('Phone number is required'),

		countryCode: Yup.string().required('Country code is required'),

		password: Yup.string()
			.min(6, 'Password must be at least 6 characters')
			.matches(
				/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
				'Must include uppercase, number & special character.'
			)
			.required('Password is required'),

		confirmPassword: Yup.string()
			.oneOf([Yup.ref('password')], 'Passwords must match')
			.required('Confirm password is required'),
		gender: Yup.string().required('Gender is required'),
		bloodGroup: Yup.string().required('Blood group is required'),
		dateOfBirth: Yup.string()
			.matches(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
			.required('Date of birth is required'),
	});






	const handleSubmit = async (
		values: FormValues,
		helpers: FormikHelpers<FormValues>
	) => {
		setIsLoading(true); // ✅ Start loading

		try {
			const userProfile = {
				...values,
				gender: values.gender || selectedGender,
				bloodGroup: values.bloodGroup || selectBloodGroup,
				dateOfBirth: values.dateOfBirth,
			};

			const selectedCountryCode =
				(userProfile.countryCode && userProfile.countryCode.trim()) ||
				defaultCountry.dialCode;
			const sanitizedPhone = userProfile.phoneNumber.replace(/[^0-9]/g, '');
			const phoneWithCode = `${selectedCountryCode}${sanitizedPhone}`;

			const userObj = {
				userName: userProfile.fullName,
				email: userProfile.email,
				phone: phoneWithCode,
				password: userProfile.password,
				gender: userProfile.gender,
				dob: parseDateInput(userProfile.dateOfBirth)?.toISOString() ?? date.toISOString(),
				bloodGroup: userProfile.bloodGroup,
			};

			// 🔹 Make API Call
			const res: any = await UserService.signUp(userObj);
			console.log('res =>', res, res.data.txHash);

			if (res && res?.data) {
				// await AsyncStorage.setItem('txHash', res.data.txHash); // Store txHash if needed
				// router.push(`/Doctor-SignIn/verify-signup?email=${userObj.email}&role=user`);
				router.push(`/Doctor-SignIn/verify-signup?email=${userObj.email}&role=user`);

				// Reset form + local UI state so going "Back" shows a clean form
				helpers.resetForm();
				setGenderModalVisible(false);
				setBloodGroupModalVisible(false);
				setSelectedGender('');
				setBloodGroup('');
				setShowDatePicker(false);
				setDate(new Date());
			}
		} catch (error: any) {
			console.error("Signup Error:", error);

			// 🔹 Check if the error is related to email already being registered
			if (error?.response?.status === 409) { // ✅ Assuming 409 is the API response for duplicate email
				alert("This email is already registered. Please use a different email.");
			} else {
				alert("Something went wrong. Make sure you are not using registered email.");
			}
		} finally {
			setIsLoading(false); // ✅ Always stop loading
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

	useEffect(() => {
		navigation.setOptions({
			headerShown: false
		})
	}, [navigation])

	return (
		<SafeAreaView
			className='bg-[#020617] flex-1 items-center'
			style={{ paddingTop: 10 }}>
			<ScrollView keyboardShouldPersistTaps='handled'>
				<View className='flex-row items-center justify-between w-full px-10 max-[475px]:px-4'>
					<TouchableOpacity onPress={() => navigation.goBack()}>
						<View className='w-[36px] min-h-[36px] border-[1px] border-[#1E293B] justify-center items-center'>
							<Ionicons
								name='chevron-back-outline'
								size={24}
								color='#fff'
							/>
						</View>
					</TouchableOpacity>

					<Text className='text-white text-2xl font-bold'>Register</Text>
					<TouchableOpacity>
						<Text className="text-[#1FDCC7] sm:text-xl">Sign in</Text>
					</TouchableOpacity>
				</View>

				<Formik
					initialValues={{
						fullName: '',
						email: '',
						phoneNumber: '',
						countryCode: defaultCountry.dialCode,
						gender: '',
						bloodGroup: '',
						dateOfBirth: '',
						password: '',
						confirmPassword: '',
					}}
					validationSchema={validationSchema}
					onSubmit={(values, helpers) => handleSubmit(values, helpers)}>
					{({
						handleChange,
						handleBlur,
						handleSubmit,
						setFieldValue,
						setFieldTouched,
						values,
						touched,
						errors,
						submitCount,
					}) => {
						const handleDateChange = (event: any, selectedDate?: Date) => {
							if (event.type === 'set') {
								const currentDate = selectedDate || date;
								setDate(currentDate);
								setFieldValue('dateOfBirth', formatDateInput(currentDate));
								setFieldTouched('dateOfBirth', true, false);
							}
							setShowDatePicker(false);
						};
						const handleDateInputChange = (text: string) => {
							setFieldValue('dateOfBirth', text);
							const parsed = parseDateInput(text);
							if (parsed) {
								setDate(parsed);
							}
						};
						const selectedCountry =
							countryOptions.find(
								(country) => country.dialCode === values.countryCode
							) ?? defaultCountry;

						const handleCountrySelect = (country: CountryOption) => {
							setFieldValue('countryCode', country.dialCode);
							setFieldTouched('countryCode', true, false);
							setCountryModalVisible(false);
							setCountrySearch('');
						};

						return (
							<View className='mt-10 w-full px-4 mx-auto items-center flex-col'>
								{/* Full Name */}
								<TextInput
									placeholder='Full Name'
									placeholderTextColor='#475569'
									value={values.fullName}
									onChangeText={handleChange('fullName')}
									onBlur={handleBlur('fullName')}
									className='bg-[#1E293B] text-white p-3 sm:py-5 py-4 text-xl max-[475px]:text-base rounded-[30px] mb-3 w-full max-w-[600px] min-w-[200px]'
								/>
								{(touched.fullName || submitCount > 0) && errors.fullName && (
									<Text style={styles.errorText}>{errors.fullName}</Text>
								)}

								{/* Email Address */}
								<TextInput
									placeholder='Email Address'
									placeholderTextColor='#475569'
									value={values.email}
									onChangeText={handleChange('email')}
									onBlur={handleBlur('email')}
									className='bg-[#1E293B] text-white p-3 sm:py-5 py-4 text-xl max-[475px]:text-base rounded-[30px] mb-3 w-full max-w-[600px] min-w-[200px]'
								/>
								{(touched.email || submitCount > 0) && errors.email && (
									<Text style={styles.errorText}>{errors.email}</Text>
								)}

								{/* Phone Number */}
								<View className='flex-row items-center bg-[#1E293B] rounded-[30px] mb-3 w-full max-w-[600px] min-w-[200px]'>
									<TouchableOpacity
										onPress={() => setCountryModalVisible(true)}
										className='justify-center border-r border-[#334155]'
										style={{ minWidth: 150, paddingVertical: 10, paddingHorizontal: 10 }}>
										<View className='flex-row items-start justify-between'>
											<View className='flex-1'>
												<Text className='text-white text-base font-semibold' numberOfLines={1}>
													{selectedCountry.flag} {selectedCountry.name}
												</Text>
												<Text className='text-xs text-[#94a3b8] uppercase'>
													{selectedCountry.iso2}
												</Text>
											</View>
											<View className='flex-row items-center gap-1 ml-3'>
												<Text className='text-white font-bold text-base'>
													{selectedCountry.dialCode}
												</Text>
												<Ionicons name='caret-down-outline' size={18} color='#fff' />
											</View>
										</View>
									</TouchableOpacity>
									<TextInput
										placeholder='Phone number'
										placeholderTextColor='#475569'
										value={values.phoneNumber}
										onChangeText={handleChange('phoneNumber')}
										onBlur={handleBlur('phoneNumber')}
										className='flex-1 text-white p-3 sm:py-5 py-4 text-xl max-[475px]:text-base'
									/>
								</View>
								{(touched.countryCode || submitCount > 0) && errors.countryCode && (
									<Text style={styles.errorText}>{errors.countryCode}</Text>
								)}
								{(touched.phoneNumber || submitCount > 0) && errors.phoneNumber && (
									<Text style={styles.errorText}>{errors.phoneNumber}</Text>
								)}
								<Modal
									animationType='slide'
									transparent
									visible={countryModalVisible}
									onRequestClose={closeCountryModal}>
									<TouchableWithoutFeedback onPress={closeCountryModal}>
										<View style={styles.modalOverlay}>
											<TouchableWithoutFeedback>
												<View style={styles.countryModal}>
													<Text style={styles.countryModalTitle}>
														Select Country
													</Text>
													<TextInput
														placeholder='Search by name, code, or ISO'
														placeholderTextColor='#94a3b8'
														value={countrySearch}
														onChangeText={setCountrySearch}
														style={styles.countrySearchInput}
													/>
													<FlatList
														data={filteredCountries}
														keyExtractor={(item) => item.iso2}
														style={styles.countryList}
														showsVerticalScrollIndicator={false}
														keyboardShouldPersistTaps='handled'
														renderItem={({ item }) => (
															<TouchableOpacity
																onPress={() => handleCountrySelect(item)}>
																<View style={styles.countryRow}>
																	<View>
																		<Text style={styles.countryName}>
																			{item.flag} {item.name}
																		</Text>
																		<Text style={styles.countryIso}>
																			{item.iso2}
																		</Text>
																	</View>
																	<Text style={styles.countryDialCode}>
																		{item.dialCode}
																	</Text>
																</View>
															</TouchableOpacity>
														)}
													/>
													<TouchableOpacity
														onPress={closeCountryModal}
														style={styles.countryModalFooter}>
														<Text style={styles.closeButtonText}>Close</Text>
													</TouchableOpacity>
												</View>
											</TouchableWithoutFeedback>
										</View>
									</TouchableWithoutFeedback>
								</Modal>

								{/* Date of Birth */}
								<View className='flex-row items-center bg-[#1E293B] rounded-[30px] mb-3 w-full max-w-[600px] min-w-[200px]'>
									<TextInput
										placeholder='Date of Birth (YYYY-MM-DD)'
										placeholderTextColor='#475569'
										value={values.dateOfBirth}
										onChangeText={handleDateInputChange}
										onBlur={() => setFieldTouched('dateOfBirth', true, false)}
										className='flex-1 text-white p-3 sm:py-5 py-4 text-xl max-[475px]:text-base w-full max-w-[600px] min-w-[200px]'
									/>
									<TouchableOpacity
										onPress={() => {
											setFieldTouched('dateOfBirth', true, false);
											setShowDatePicker(true);
										}}
										style={{ marginRight: 12 }}
										accessibilityRole='button'
										accessibilityLabel='Open date picker'>
										<Ionicons name='calendar' size={24} color='#fff' />
									</TouchableOpacity>
								</View>
								{(touched.dateOfBirth || submitCount > 0) && errors.dateOfBirth && (
									<Text style={styles.errorText}>{errors.dateOfBirth}</Text>
								)}

								{/* Gender */}
								<TouchableOpacity
									onPress={() => {
										setFieldTouched('gender', true, false);
										setGenderModalVisible(true);
									}}
									className='flex-row items-center bg-[#1E293B] rounded-[30px] mb-3 w-full max-w-[600px] min-w-[200px]'>
									<TextInput
										placeholder='Gender'
										placeholderTextColor='#475569'
										editable={false}
										value={values.gender || selectedGender}
										className='flex-1 text-white p-3 sm:py-5 py-4 text-xl max-[475px]:text-base'
									/>
									<Ionicons
										name='caret-down-outline'
										size={18}
										color='#fff'
										style={{ marginRight: 12 }}
									/>
								</TouchableOpacity>
								{(touched.gender || submitCount > 0) && errors.gender && (
									<Text style={styles.errorText}>{errors.gender}</Text>
								)}

								<TouchableOpacity
									onPress={() => {
										setFieldTouched('bloodGroup', true, false);
										setBloodGroupModalVisible(true);
									}}
									className='flex-row items-center bg-[#1E293B] rounded-[30px] mb-3 w-full max-w-[600px] min-w-[200px]'
								>
									<TextInput
										placeholder='Blood Group'
										placeholderTextColor='#475569'
										editable={false}
										value={values.bloodGroup || selectBloodGroup}
										className='flex-1 text-white p-3 sm:py-5 py-4 text-xl max-[475px]:text-base'
									/>
									<Ionicons
										name='caret-down-outline'
										size={18}
										color='#fff'
										style={{ marginRight: 12 }}
									/>
								</TouchableOpacity>
								{(touched.bloodGroup || submitCount > 0) && errors.bloodGroup && (
									<Text style={styles.errorText}>{errors.bloodGroup}</Text>
								)}

								{/* Password */}
								<Text className='text-[#475569] mb-3 sm:text-xl'>
									password as unique as you are your gateway to secure and
									seamless access.
								</Text>
								<PasswordInput
									placeholder='Create Password'
									placeholderTextColor='#475569'
									containerClassName='w-full max-w-[600px] min-w-[200px] mb-3'
									value={values.password}
									onChangeText={handleChange('password')}
									onBlur={handleBlur('password')}
									iconColor='#475569'
									inputClassName='text-xl max-[475px]:text-base'
								/>
								{(touched.password || submitCount > 0) && errors.password && (
									<Text style={styles.errorText}>{errors.password}</Text>
								)}

								{/* Confirm Password Field */}
								<PasswordInput
									placeholder='Confirm Password'
									placeholderTextColor='#475569'
									containerClassName='w-full max-w-[600px] min-w-[200px] mb-6'
									value={values.confirmPassword}
									onChangeText={handleChange('confirmPassword')}
									onBlur={handleBlur('confirmPassword')}
									iconColor='#475569'
									inputClassName='text-xl max-[475px]:text-base'
								/>
								{(touched.confirmPassword || submitCount > 0) &&
									errors.confirmPassword && (
										<Text style={styles.errorText}>
											{errors.confirmPassword}
										</Text>
									)}

								{/* Sign Up Button */}
								<TouchableOpacity
									onPress={() => handleSubmit()}
									className={`bg-teal-500 mb-5 flex-row justify-center rounded-[30px] w-full py-4
									${isLoading ? 'bg-opacity-50' : ''}`}
									disabled={isLoading}>
									{isLoading ? (
										<ActivityIndicator
											size='small'
											color='#fff'
										/>
									) : (
										<Text className='text-center font-medium text-[#020617] text-xl max-[475px]:text-base w-full max-w-[400px] min-w-[200px]'>
											Sign Up
										</Text>
									)}
								</TouchableOpacity>

								{showDatePicker && (
									<DateTimePicker
										value={date}
										mode='date'
										display='spinner'
										onChange={handleDateChange}
									/>
								)}

								{/* Gender Selection Modal */}
								<Modal
									animationType='slide'
									transparent={true}
									visible={genderModalVisible}
									onRequestClose={() => setGenderModalVisible(false)}>
									<TouchableWithoutFeedback
										onPress={() => setGenderModalVisible(false)}>
										<View
											className='flex-1 justify-end bg-opacity-50'
											style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
											<View className='bg-[#1E293B] rounded-t-lg p-4'>
												<Text className='text-white text-xl font-bold mb-4'>
													Select Gender
												</Text>
												{genderOptions.map((gender) => (
													<TouchableOpacity
														key={gender}
														onPress={() => {
															setSelectedGender(gender);
															setFieldValue('gender', gender);
															setFieldTouched('gender', true, false);
															setGenderModalVisible(false);
														}}
														className='p-4 border-b border-gray-700'>
														<Text className='text-white text-center'>{gender}</Text>
													</TouchableOpacity>
												))}
												<TouchableOpacity
													onPress={() => setGenderModalVisible(false)}
													className='p-4'>
													<Text className='text-center text-red-500'>Cancel</Text>
												</TouchableOpacity>
											</View>
										</View>
									</TouchableWithoutFeedback>
								</Modal>

								{/* Blood Group Selection Modal */}
								<Modal
									animationType='slide'
									transparent={true}
									visible={bloodGroupModalVisible}
									onRequestClose={() => setBloodGroupModalVisible(false)}>
									<TouchableWithoutFeedback
										onPress={() => setBloodGroupModalVisible(false)}>
										<View
											className='flex-1 justify-end bg-opacity-50'
											style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
											<View className='bg-[#1E293B] rounded-t-lg p-4'>
												<Text className='text-white text-xl font-bold mb-4'>
													Select Blood Group
												</Text>
												{bloodGroups.map((group) => (
													<TouchableOpacity
														key={group}
														onPress={() => {
															setBloodGroup(group);
															setFieldValue('bloodGroup', group);
															setFieldTouched('bloodGroup', true, false);
															setBloodGroupModalVisible(false);
														}}
														className='p-4 border-b border-gray-700'>
														<Text className='text-white text-center'>{group}</Text>
													</TouchableOpacity>
												))}
												<TouchableOpacity
													onPress={() => setBloodGroupModalVisible(false)}
													className='p-4'>
													<Text className='text-center text-red-500'>Cancel</Text>
												</TouchableOpacity>
											</View>
										</View>
									</TouchableWithoutFeedback>
								</Modal>
							</View>
						);
					}}
				</Formik>
			</ScrollView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	errorText: {
		color: 'red',
		fontSize: 12,
		marginBottom: 5,
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: 'rgba(0, 0, 0, 0.65)',
		justifyContent: 'flex-end',
	},
	countryModal: {
		backgroundColor: '#0f172a',
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		padding: 20,
		maxHeight: '80%',
	},
	countryModalTitle: {
		color: '#fff',
		fontSize: 18,
		fontWeight: '600',
	},
	countrySearchInput: {
		backgroundColor: '#1e293b',
		color: '#fff',
		borderRadius: 12,
		padding: 12,
		borderWidth: 1,
		borderColor: '#334155',
		marginTop: 12,
	},
	countryList: {
		marginTop: 12,
	},
	countryRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingVertical: 12,
		borderBottomWidth: 1,
		borderBottomColor: '#0b1121',
	},
	countryName: {
		color: '#fff',
		fontSize: 16,
		fontWeight: '600',
	},
	countryIso: {
		color: '#94a3b8',
		fontSize: 12,
		marginTop: 2,
	},
	countryDialCode: {
		color: '#fff',
		fontWeight: '600',
		fontSize: 15,
	},
	countryModalFooter: {
		marginTop: 12,
		alignItems: 'center',
	},
	closeButtonText: {
		color: '#1FDCC7',
		fontSize: 16,
		fontWeight: '600',
	},
});

export default Signup;
