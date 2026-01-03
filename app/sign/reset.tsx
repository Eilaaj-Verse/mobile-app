import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Link, useNavigation } from "expo-router";

const Reset: React.FC = () => {
  const navigation = useNavigation();

  useEffect(() => {
    // Hide the header when on this screen
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const [email, setEmail] = useState<string>("");

  const handleSubmit = () => {
    // Handle the email submit logic (e.g., make API call to reset password)
    console.log("Email submitted for reset:", email);
    // You can redirect to a confirmation page or show a message
  };

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <StatusBar barStyle="light-content" />

      {/* Header with back button */}
      <View className="flex-row items-center px-4 py-2 justify-between">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 justify-center"
        >
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white sm:text-2xl text-lg font-medium">Reset Password</Text>
        <View className="" />
      </View>

      {/* Reset Password Form */}
      <View className="px-6 flex-1 mt-10">
        <TextInput
          className="w-full max-w-[600px] min-w-[200px] mx-auto sm:py-5 sm:text-xl py-4 bg-[#1E293B] rounded-[30px] px-4 text-white mb-6"
          placeholder="Enter Your Email Address"
          placeholderTextColor="#94a3b8"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TouchableOpacity
          onPress={handleSubmit}
          className="w-full max-w-[600px] min-w-[200px] mx-auto bg-[#2DD4BF] rounded-[30px] py-4 sm:py-5  items-center"
        >
          <Text className="text-[#0f172a] font-semibold sm:text-xl text-base">Submit</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Reset;
