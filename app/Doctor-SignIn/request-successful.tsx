import { View, Text, Image } from 'react-native'
import React from 'react'
import { RequestSuccessfulImg } from '@/assets/images'
import { Link } from 'expo-router'
import FullScreenSkeleton from '@/components/skeleton/FullScreenSkeleton';
import useScreenSkeleton from '@/hooks/useScreenSkeleton';


const RequestSuccessful = () => {
    const showSkeleton = useScreenSkeleton();

    if (showSkeleton) {
        return <FullScreenSkeleton />;
    }
    return (
        <View className='flex-1 bg-[#020617] justify-center items-center'>
            <View className='w-fit h-fit'>
                <Image source={RequestSuccessfulImg} alt='RequestSuccessful' style={{ width: 320, height: 320 }} resizeMode='contain' />
            </View>
            <Text className='text-[#1FDCC7] text-lg font-semibold'>Your Request  Successfully Submitted! </Text>
            <Text className='text-[#7688A1] text-sm'>Request is Under Review Update You Soon </Text>
            <Link href='/Doctor-SignIn/sign-in' className='text-[#1FDCC7] text-sm mt-4'>Back to Sign In</Link>
        </View>
    )
}

export default RequestSuccessful
