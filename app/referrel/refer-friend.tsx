import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from "react-native";
import { ReferImg } from "@/assets/images";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const ReferAFriend = () => {
  const navigation = useNavigation();
  const showSkeleton = useScreenSkeleton();

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="bg-[#020617] flex-1 p-6">
      <View className="flex-row items-center mt-7 mb-10">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" color="white" size={24} />
        </TouchableOpacity>

        <Text className="text-white text-center text-xl flex-1  font-bold ">
          Referral
        </Text>
        <View className="w-[20px]" />
      </View>

      <View className="flex-1 flex-col items-center">
        <View>
          <View className="flex-row justify-center">
            <Image
              source={ReferImg}
              className="w-full max-w-[206px] max-h-[206px]  mb-4"
              resizeMode="contain"
            />
          </View>
          <Text className="text-white text-xl text-center font-semibold mb-2">
            Refer a Friend
          </Text>
          <Text className="text-[#7688A1] mx-5 text-center mb-4">
            Share Code With Your Friends and Family to Help Them Get Rs.50
          </Text>

          <View className="flex-row items-center justify-between bg-transparent border-dashed border-2 border-[#1FDCC7] rounded-lg px-4 py-2 mb-6 mx-auto min-w-[260px] w-full">
            <Text className="text-[#1FDCC7] font-bold mr-2">TVSINBWS</Text>
            <TouchableOpacity>
              <Ionicons name="copy-outline" size={24} color="#1FDCC7" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <TouchableOpacity className="bg-[#1FDCC7] w-[80%] py-5 rounded-full items-center fixed bottom-2 mx-auto">
        <Text className="text-black font-bold">Share Code</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default ReferAFriend;
