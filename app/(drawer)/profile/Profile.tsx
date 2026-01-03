/** @format */

import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";
import { useGlobalContext } from "@/context/GlobalProvider";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import ProfileSkeleton from "@/components/skeleton/ProfileSkeleton";
import UserAvatar from "@/components/UserAvatar";
import { formatDob } from "@/utils/profile";

const ProfileScreen = () => {
  const { user, refreshUser } = useGlobalContext();
  const showSkeleton = useScreenSkeleton();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Refresh user data from context
      if (refreshUser) {
        await refreshUser();
      }
    } catch (error) {
      console.error("Error refreshing profile:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refreshUser]);

  if (showSkeleton) return <ProfileSkeleton />;

  return (
    <ScrollView
      className="flex-1 bg-[#020617]"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#1FDCC7"
          colors={["#1FDCC7"]}
          progressBackgroundColor="#1E293B"
        />
      }
    >
      <SafeAreaView className="mb-10">
        {/* Profile Image and Name */}
        <View className="items-center mb-6">
          <UserAvatar
            uri={user?.image ?? null}
            name={user?.userName}
            shape="circle"
            className="sm:w-[150px] sm:h-[150px] w-[100px] h-[100px] mb-4"
          />
          <Text className="text-white sm:text-2xl text-xl font-semibold mb-2">
            {user?.userName}
          </Text>
          <TouchableOpacity className="flex-row items-center bg-[#1E293B] px-4 py-2 rounded-full ">
            <Link href="/profile/edit-profile" className="flex space-x-2">
              <Ionicons name="pencil" size={20} color="#1FDCC7" />
              <Text className="text-[#1FDCC7] ml-2 sm:text-lg">
                Edit Profile
              </Text>
            </Link>
          </TouchableOpacity>
        </View>

        {/* Profile Information */}
        <View className="px-5">
          <Text className="text-white sm:text-2xl text-lg font-semibold mb-4">
            Profile Information
          </Text>

          <View className="bg-[#1E293B] rounded-xl py-4">
            {/* Date of Birth */}
            <View className="flex-row justify-between items-center mb-4 px-5">
              <Text className="text-gray-400 sm:text-xl">Date of Birth</Text>
              <View className="flex-row items-center">
                <Text className="text-white sm:text-xl">
                  {formatDob(user?.dob)}
                </Text>
              </View>
            </View>

            {/* Gender */}
            <View className="flex-row justify-between items-center mb-4 border-t-2 pt-3 border-[#47556945] px-5">
              <Text className="text-gray-400 sm:text-xl">Gender</Text>
              <View className="flex-row items-center">
                {/* <Ionicons name="male" size={16} color="#1FDCC7" /> */}
                <Text className="text-white ml-2 sm:text-xl">
                  {user?.gender}
                </Text>
              </View>
            </View>

            {/* City */}
            <View className="flex-row justify-between items-center mb-4 border-t-2 pt-3 border-[#47556945] px-5">
              <Text className="text-gray-400 sm:text-xl">Email</Text>
              <Text className="text-white sm:text-xl">{user?.email}</Text>
            </View>

            {/* Phone Number */}
            <View className="flex-row justify-between items-center border-t-2 pt-3 border-[#47556945] px-5">
              <Text className="text-gray-400 sm:text-xl">Phone Number</Text>
              <Text className="text-white sm:text-xl">{user?.phone}</Text>
            </View>
          </View>

          {/* Delete Profile Button */}
        </View>
      </SafeAreaView>
    </ScrollView>
  );
};

export default ProfileScreen;
