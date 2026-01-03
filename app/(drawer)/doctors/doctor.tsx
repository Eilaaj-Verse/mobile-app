/** @format */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
	View,
	Text,
	TouchableOpacity,
	Image,
	FlatList,
	useWindowDimensions,
	TextInput,
	Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DoctorService from '../../../lib/doctor';
import { useGlobalContext } from '@/context/GlobalProvider';
import { ActivityIndicator } from 'react-native-paper';
import DoctorsListSkeleton from '@/components/skeleton/DoctorsListSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';
import DoctorFiltersModal, {
	type DoctorFiltersValue,
} from '@/components/doctors/DoctorFiltersModal';
// Define types for the doctor data
interface Doctor {
	_id: string;
	userName: string;
	specialisation: string;
	yearsOfExperience: number;
	consultationFee?: number;
	image: any;
	averageRating: number;
	totalRatings: number;
}

// Define types for DoctorCard props
interface DoctorCardProps {
	doctor: Doctor;
}

const SPECIALISATIONS = [
	'General Physician',
	'Cardiologist',
	'Dermatologist',
	'Gastroenterologist',
	'Neurologist',
	'Orthopedic',
	'Pulmonologist',
	'Endocrinologist',
	'Urologist',
	'General Surgeon',
	'Plastic Surgeon',
	'Neurosurgeon',
	'Cardiothoracic Surgeon',
	'Gynecologist',
	'Obstetrician',
	'Pediatrician',
	'Psychiatrist',
	'Psychologist',
	'Opthalmologist',
	'ENT Specialist',
	'Dentist',
	'Orthodontist',
	'Rheumatologist',
	'Nephrologist',
	'Oncologist',
	'Allergist',
	'Nutritologist',
];

const getUserInitials = (name?: string | null) => {
	if (!name) return '';
	const parts = name.trim().split(/\s+/);
	if (!parts.length) return '';
	const first = parts[0]?.[0] ?? '';
	const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
	return `${first}${last}`.toUpperCase();
};

const DoctorCard: React.FC<DoctorCardProps> = ({ doctor }) => {
	const { setAppointmentData } = useGlobalContext();
	const router = useRouter();
	const doctorId = doctor?._id;

	const hasImage =
		typeof doctor?.image === 'string' && doctor.image.trim().length > 0;
	const doctorInitials = getUserInitials(doctor?.userName);

	const navigateToBook = async () => {
		setAppointmentData({ doctor });
		router.push('/doctors/bookappointment');
	};

	const openDoctorProfile = () => {
		if (!doctorId) return;
		router.push(`/appointment/review?doctorId=${encodeURIComponent(doctorId)}`);
	};

	return (
		<Pressable
			onPress={openDoctorProfile}
			className='bg-[#0B1220] border border-[#1E293B] p-3 rounded-2xl mb-3 w-full'
			style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
		>
			<View className='flex-row items-center w-full'>
				{hasImage ? (
					<Image
						source={{ uri: doctor.image }}
						className='w-[60px] h-[60px] rounded-2xl mr-4'
						resizeMode='cover'
					/>
				) : (
					<View className='w-[60px] h-[60px] rounded-2xl mr-4 border border-[#1E293B] bg-[#0F172A] justify-center items-center'>
						<Text className='text-slate-100 text-xl font-bold'>
							{doctorInitials || '?'}
						</Text>
					</View>
				)}
				<View className='flex-1'>
					<Text className='text-white text-base font-bold leading-5' numberOfLines={1}>
						{doctor.userName}
					</Text>
					<Text className='text-slate-400 text-sm' numberOfLines={1}>
						{doctor.specialisation}
					</Text>

					<View className='flex-row items-center mt-1.5'>
						<View className='flex-row items-center rounded-full bg-[#0F172A] border border-[#1E293B] px-2.5 py-0.5'>
							<Ionicons name='star' size={13} color='#FBBF24' />
							<Text className='text-slate-100 font-semibold ml-1'>
								{Number(doctor?.averageRating ?? 0).toFixed(1)}
							</Text>
							<Text className='text-slate-400 ml-1 text-xs'>
								({doctor?.totalRatings ?? 0})
							</Text>
						</View>
						<View className='w-2' />
						<View className='flex-row items-center rounded-full bg-[#0F172A] border border-[#1E293B] px-2.5 py-0.5'>
							<Ionicons name='briefcase-outline' size={13} color='#1FDCC7' />
							<Text className='text-slate-100 font-semibold ml-1'>
								{doctor.yearsOfExperience ?? 0} yrs
							</Text>
						</View>
					</View>

					<View className='flex-row items-center mt-1.5 gap-1'>
						<Text className='text-[#1FDCC7] font-semibold'>View Profile</Text>
						<Ionicons name='chevron-forward-outline' size={14} color='#1FDCC7' />
					</View>
				</View>
			</View>

			<View className='flex-row items-center justify-between mt-3 w-full'>
				<View>
					<Text className='text-slate-400 text-xs'>Fee</Text>
					<Text className='text-white font-bold text-base'>
						Rs. {doctor.consultationFee ?? 'N/A'}
					</Text>
				</View>
				<View className='items-end'>
					<Text className='text-slate-400 text-xs'>Availability</Text>
					<Text className='text-slate-200 font-semibold text-sm'>Online</Text>
				</View>
			</View>
			<TouchableOpacity
				onPress={navigateToBook}
				activeOpacity={0.9}
				className='bg-[#1FDCC7] mt-3 px-6 rounded-2xl w-full justify-center flex-row py-3'>
				<Text className='text-[#020617] text-sm font-bold'>Book now</Text>
			</TouchableOpacity>
		</Pressable>
	);
};

const Doctors: React.FC = () => {
	const { width } = useWindowDimensions();
	const [doctorsData, setDoctorData] = useState<Doctor[]>([]);
	const [filtersVisible, setFiltersVisible] = useState(false);
	const [filters, setFilters] = useState<DoctorFiltersValue>({
		category: 'All',
		specialisation: null,
		minYears: null,
		maxYears: null,
	});
	const [search, setSearch] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const [refreshing, setRefreshing] = useState(false);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [didInitialFetch, setDidInitialFetch] = useState(false);
	const lastRequestKeyRef = useRef<string>('');
	const showSkeleton = useScreenSkeleton();
	const showLoadingSkeleton = showSkeleton || (isLoading && doctorsData.length === 0);

	useEffect(() => {
		const t = setTimeout(() => setDebouncedSearch(search), 250);
		return () => clearTimeout(t);
	}, [search]);

	const activeFilterCount = useMemo(() => {
		let count = 0;
		if (filters.category !== 'All') count += 1;
		const hasStandaloneSpecialisation =
			Boolean(filters.specialisation) &&
			!(
				filters.category === 'General Physician' &&
				filters.specialisation === 'General Physician'
			);
		if (hasStandaloneSpecialisation) count += 1;
		if (filters.minYears !== null || filters.maxYears !== null) count += 1;
		return count;
	}, [filters]);

	const requestKey = useMemo(() => {
		return JSON.stringify({
			search: debouncedSearch.trim(),
			filters,
		});
	}, [debouncedSearch, filters]);

		const loadPage = async (nextPage: number, mode: 'replace' | 'append') => {
			const key = `${requestKey}|page:${nextPage}`;
			lastRequestKeyRef.current = key;

		if (mode === 'append') setIsLoadingMore(true);
		else setIsLoading(true);

		try {
			const res: any = await DoctorService.getAllDoctorsPaged({
				page: nextPage,
				limit: 10,
				search: debouncedSearch.trim() || undefined,
				category: filters.category !== 'All' ? filters.category : undefined,
				specialisation: filters.specialisation || undefined,
				minYears: filters.minYears ?? undefined,
				maxYears: filters.maxYears ?? undefined,
			});

			// Ignore stale responses when filters/search change mid-flight.
			if (lastRequestKeyRef.current !== key) return;

			const rawItems: Doctor[] = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
			// Safety net: hide doctors that have availability toggled off.
			const items: Doctor[] = rawItems.filter((d: any) => d?.isAvailable !== false);
			const nextHasMore = Boolean(res?.hasMore) && items.length > 0;

			setHasMore(nextHasMore);
			setPage(nextPage);
			setDoctorData((prev) => (mode === 'append' ? [...prev, ...items] : items));
		} catch (e) {
			console.log('Failed to load doctors', e);
			if (mode === 'replace') setDoctorData([]);
			setHasMore(false);
			} finally {
				setIsLoading(false);
				setIsLoadingMore(false);
				setRefreshing(false);
				if (mode === 'replace' && nextPage === 1) setDidInitialFetch(true);
			}
		};

	useEffect(() => {
		loadPage(1, 'replace');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [requestKey]);

	const onRefresh = async () => {
		setRefreshing(true);
		await loadPage(1, 'replace');
	};

	const onEndReached = () => {
		if (isLoading || isLoadingMore || !hasMore) return;
		loadPage(page + 1, 'append');
	};

	const appliedChips = useMemo(() => {
		const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];
		if (filters.category !== 'All') {
			chips.push({
				key: 'category',
				label: `Category: ${filters.category}`,
				onRemove: () =>
					setFilters((p) => ({
						...p,
						category: 'All',
						specialisation: p.category === 'General Physician' ? null : p.specialisation,
					})),
			});
		}
		const showSpecialisationChip =
			Boolean(filters.specialisation) &&
			!(
				filters.category === 'General Physician' &&
				filters.specialisation === 'General Physician'
			);
		if (showSpecialisationChip) {
			chips.push({
				key: 'specialisation',
				label: `Specialisation: ${filters.specialisation}`,
				onRemove: () => setFilters((p) => ({ ...p, specialisation: null })),
			});
		}
		if (filters.minYears !== null || filters.maxYears !== null) {
			const min = filters.minYears ?? 0;
			const max = filters.maxYears ?? 'Any';
			chips.push({
				key: 'experience',
				label: `Experience: ${min}–${max}`,
				onRemove: () => setFilters((p) => ({ ...p, minYears: null, maxYears: null })),
			});
		}
		return chips;
	}, [filters]);

		if (showLoadingSkeleton || (!didInitialFetch && doctorsData.length === 0)) {
			return (
				<SafeAreaView className='bg-[#020617] flex-1' edges={['bottom']}>
					<DoctorsListSkeleton />
				</SafeAreaView>
			);
		}

		return (
			<SafeAreaView className='bg-[#020617] flex-1' edges={['bottom']}>
				<DoctorFiltersModal
					visible={filtersVisible}
					value={filters}
					onChange={setFilters}
					onRequestClose={() => setFiltersVisible(false)}
					specialisations={SPECIALISATIONS}
				/>

			<View className='px-4 pt-3 pb-2'>
				<View className='flex-row items-center gap-3'>
					<View className='flex-1 flex-row items-center rounded-2xl border border-[#1E293B] bg-[#0B1220] px-3'>
						<Ionicons name='search' size={18} color='#94A3B8' />
						<TextInput
							value={search}
							onChangeText={setSearch}
							placeholder='Search doctors by name'
							placeholderTextColor='#475569'
							className='flex-1 text-slate-100 px-2 py-3'
							returnKeyType='search'
						/>
						{isLoading && doctorsData.length > 0 && (
							<View className='pr-2'>
								<ActivityIndicator size='small' color='#1FDCC7' />
							</View>
						)}
						{Boolean(search) && (
							<TouchableOpacity
								onPress={() => setSearch('')}
								activeOpacity={0.8}
								className='p-2'
							>
								<Ionicons name='close-circle' size={18} color='#64748B' />
							</TouchableOpacity>
						)}
					</View>

					<TouchableOpacity
						onPress={() => setFiltersVisible(true)}
						activeOpacity={0.85}
						className='h-12 w-12 rounded-2xl border border-[#1E293B] bg-[#0B1220] items-center justify-center'
					>
						<Ionicons name='options-outline' size={20} color='#E2E8F0' />
						{activeFilterCount > 0 && (
							<View className='absolute -top-1 -right-1 h-5 min-w-[20px] px-1 rounded-full bg-[#1FDCC7] items-center justify-center border border-[#020617]'>
								<Text className='text-[#020617] text-xs font-bold'>
									{activeFilterCount}
								</Text>
							</View>
						)}
					</TouchableOpacity>
				</View>

				{appliedChips.length > 0 && (
					<View className='flex-row flex-wrap gap-2 mt-3'>
						{appliedChips.map((c) => (
							<View
								key={c.key}
								className='flex-row items-center rounded-full border border-[#1E293B] bg-[#0B1220] px-3 py-2'
							>
								<Text className='text-slate-200 text-xs font-semibold'>
									{c.label}
								</Text>
								<TouchableOpacity onPress={c.onRemove} className='ml-2' activeOpacity={0.8}>
									<Ionicons name='close' size={14} color='#94A3B8' />
								</TouchableOpacity>
							</View>
						))}
					</View>
				)}
			</View>

			<View className='flex-1 px-2'>
				<FlatList
					data={doctorsData}
					keyExtractor={(item) => item._id}
					renderItem={({ item }) => <DoctorCard doctor={item} />}
					contentContainerStyle={{
						paddingBottom: 16,
						paddingHorizontal: width < 400 ? 8 : 4,
					}}
					showsVerticalScrollIndicator={false}
					onEndReachedThreshold={0.6}
					onEndReached={onEndReached}
					refreshing={refreshing}
					onRefresh={onRefresh}
					ListEmptyComponent={
						<View className='px-4 py-14 items-center'>
							<Ionicons name='search-outline' size={28} color='#64748B' />
							<Text className='text-slate-200 font-semibold mt-3'>
								No doctors found
							</Text>
							<Text className='text-slate-500 text-sm mt-1 text-center'>
								Try adjusting filters or searching a different name.
							</Text>
						</View>
					}
					ListFooterComponent={
						isLoadingMore ? (
							<View className='py-5 items-center'>
								<ActivityIndicator size='small' color='#1FDCC7' />
								<Text className='text-slate-500 text-xs mt-2'>
									Loading more...
								</Text>
							</View>
						) : (
							<View className='h-4' />
						)
					}
				/>
			</View>
		</SafeAreaView>
	);
};

export default Doctors;
