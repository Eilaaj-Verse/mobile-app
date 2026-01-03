import React from 'react';
import { View, SafeAreaView } from 'react-native';
import SkeletonBlock from './SkeletonBlock';

export default function GenericPageSkeleton() {
    return (
        <SafeAreaView className='flex-1 bg-[#020617]'>
            {/* Header */}
            <View className='flex-row items-center p-4 mt-3'>
                <SkeletonBlock className='w-6 h-6 rounded-md' />
                <View className='flex-1 items-center'>
                    <SkeletonBlock className='h-6 w-40 rounded-md' />
                </View>
                <View className='w-6' />
            </View>

            {/* Content */}
            <View className='px-4 mt-5'>
                {/* Box with text lines */}
                <View className='bg-[#20232A] py-4 px-3 rounded-[20px] mb-4'>
                    <SkeletonBlock className="h-6 w-1/3 mb-2 rounded-md" />
                    <SkeletonBlock className="h-4 w-full mb-1 rounded-md" />
                    <SkeletonBlock className="h-4 w-full mb-1 rounded-md" />
                    <SkeletonBlock className="h-4 w-2/3 mb-4 rounded-md" />

                    <SkeletonBlock className="h-6 w-1/4 mb-2 rounded-md" />
                    <SkeletonBlock className="h-4 w-full mb-1 rounded-md" />
                    <SkeletonBlock className="h-4 w-full mb-1 rounded-md" />
                </View>

                {/* More text lines */}
                <SkeletonBlock className="h-6 w-1/2 mb-2 rounded-md" />
                <SkeletonBlock className="h-4 w-full mb-1 rounded-md" />
                <SkeletonBlock className="h-4 w-full mb-1 rounded-md" />
            </View>
        </SafeAreaView>
    );
}
