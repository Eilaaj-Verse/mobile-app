import React, { useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const Address = () => {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const showSkeleton = useScreenSkeleton();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <View className="flex-1 bg-[#020617] px-6 pt-10 justify-between pb-7">
      <View>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold flex-1 text-center">
            Add Address
          </Text>
        </View>

        <Text className="text-white text-xl font-semibold mb-4">
          Add Your Home Address
        </Text>

        <View className="gap-y-4">
          <TextInput
            placeholder="City"
            placeholderTextColor="#7D7D89"
            className="bg-transparent text-white px-4 py-3 rounded-lg border border-[#2E2E42]"
          />
          <TextInput
            placeholder="Address"
            placeholderTextColor="#7D7D89"
            className="bg-transparent text-white px-4 py-3 rounded-lg border border-[#2E2E42]"
          />
          <TextInput
            placeholder="Landmark (optional)"
            placeholderTextColor="#7D7D89"
            className="bg-transparent text-white px-4 py-3 rounded-lg border border-[#2E2E42]"
          />
        </View>
      </View>

      <TouchableOpacity className="mt-10 bg-[#1FDCC7] rounded-full py-4 justify-center">
        <Link href="/selecttest/success" className="text-center">
          <Text className="text-black text-center text-lg font-semibold">
            Save
          </Text>
        </Link>
      </TouchableOpacity>
    </View>
  );
};

export default Address;
