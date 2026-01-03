import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  TextInput,
} from "react-native";
import { ApplyReferrel } from "@/assets/images";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const ReferAFriend = () => {
  const [code, setCode] = useState("");
  const showSkeleton = useScreenSkeleton();

  const navigation = useNavigation();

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
              source={ApplyReferrel}
              className="w-full max-w-[206px] max-h-[206px]  mb-4"
              resizeMode="contain"
            />
          </View>
          <Text className="text-white text-xl text-center font-semibold mb-2">
            Apply Referral Code
          </Text>
          <Text className="text-[#7688A1] mx-5 text-center mb-4">
            Receive Rs.50 on each refer and avail free consultation on 6 refers
          </Text>

          <TextInput
            value={code}
            onChangeText={setCode}
            keyboardType="default"
            maxLength={8}
            placeholder="Enter Code"
            placeholderTextColor="#475569"
            className="max-w-[80%] min-w-[80%] p-4  bg-[#1E293B] rounded-full mx-auto  text-white text-lg"
          />
        </View>
      </View>
      <TouchableOpacity className="bg-[#1FDCC7] w-[80%] py-5 rounded-full items-center fixed bottom-2 mx-auto">
        <Text className="text-black font-bold">Apply</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default ReferAFriend;
