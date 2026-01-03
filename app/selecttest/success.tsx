import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Link, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const BookingSuccessfulScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const showSkeleton = useScreenSkeleton();

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <View className="flex-1 bg-[#020617] justify-between items-center px-6 py-10">
      <View className="items-center">
        <Image
          source={require("../../assets/images/bookin-succes.png")}
          alt="booking successful"
          className="h-40 w-40 mt-40 max-w-52 max-h-52"
        />
        <Text className="text-[#1FDCC7] text-2xl font-bold mt-6">
          Booking Successful!!
        </Text>
        <Text className="text-[#475569] mt-2">
          You have successfully booked Test
        </Text>
      </View>

      <View className="w-full px-4 border-t-2 border-[#1E293B] pt-10">
        <TouchableOpacity className="flex-row justify-between items-center">
          <View className="flex-row items-center gap-3">
            <Entypo name="map" size={24} color="#1FDCC7" />
            <Text className="text-white text-center text-lg font-semibold">
              Track Order
            </Text>
          </View>
          <Ionicons name="chevron-forward-outline" size={24} color="#475569" />
        </TouchableOpacity>
        <TouchableOpacity className="flex-row justify-between mt-5 items-center">
          <View className="flex-row items-center gap-3">
            <MaterialCommunityIcons
              name="home-variant"
              size={27}
              color="#1FDCC7"
            />
            <Text className="text-white text-center text-lg font-semibold">
              Explore Further{" "}
              <Text className="text-sm text-[#1FDCC7]">Home Page</Text>
            </Text>
          </View>
          <Ionicons name="chevron-forward-outline" size={24} color="#475569" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BookingSuccessfulScreen;
