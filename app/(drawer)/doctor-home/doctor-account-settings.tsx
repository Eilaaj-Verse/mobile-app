import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import doctor from "@/lib/doctor";
import Toast from "react-native-toast-message";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const AccountSettings = () => {
  const showSkeleton = useScreenSkeleton();
  const [phoneNumber, setPhoneNumber] = useState("+92319739817973917");
  const [email, setEmail] = useState("abc@gmail.com");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; email?: string }>({});

  const handlerUpdateProfile = async () => {
    try {
      setIsLoading(true);
      const validationErrors: { phone?: string; email?: string } = {};
      if (!phoneNumber) {
        validationErrors.phone = "Phone number is required";
      } else if (!/^[0-9+]{6,15}$/.test(phoneNumber)) {
        validationErrors.phone = "Enter a valid phone number";
      }
      if (!email) {
        validationErrors.email = "Email is required";
      } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        validationErrors.email = "Enter a valid email";
      }
      if (validationErrors.phone || validationErrors.email) {
        setErrors(validationErrors);
        setIsLoading(false);
        return;
      }
      setErrors({});
      const obj = {
        email: email,
        phone: phoneNumber,
      };
      console.log("obj", obj);
      const res = await doctor.updateProfile(obj);
      if (res) {
        Toast.show({
          type: "success",
          text1: "Profile",
          text2: "Profile successfully updated",
        });
        setIsLoading(false);
      }
    } catch (error: any) {
      // Handle error
      console.log("error", error);
      Toast.show({
        type: "error",
        text1: "Profile",
        text2: "Try again!",
      });
      setIsLoading(false);
    }
  };

  const handleGetUser = async () => {
    let storedUserInfo: any = await AsyncStorage.getItem("doctorInfo");
    storedUserInfo = await JSON.parse(storedUserInfo || "");
    if (storedUserInfo) {
      setEmail(storedUserInfo.email);
      setPhoneNumber(storedUserInfo.phone);
    }
  };

  useEffect(() => {
    handleGetUser();
  }, []);

  return showSkeleton ? (<FullScreenSkeleton />) : (
    <View className="flex-1 bg-[#0F172A] px-6 py-6">
      {/* Header */}

      {/* Input Fields */}
      <View className="space-y-4">
        {/* Phone Number Input */}
        <Text className="text-[#475569] mb-1 sm:text-xl text-sm">
          Phone Number
        </Text>
        <View className="bg-transparent text-[#7688A1] border-[1px] border-[#1E293B] rounded-[10px] px-4 sm:py-5 py-3">
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            placeholder="Enter your phone number"
            placeholderTextColor="#7688A1"
          />
        </View>
        {errors.phone ? (
          <Text className="text-red-500 text-sm mt-1">{errors.phone}</Text>
        ) : null}

        {/* Email Input */}
        <Text className="text-[#475569] mb-1 sm:text-xl text-sm">Email</Text>
        <View className="bg-transparent border-[1px] border-[#1E293B] rounded-[10px] px-4   py-3 sm:py-5">
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="Enter your email"
            placeholderTextColor="#7688A1"
          />
        </View>
        {errors.email ? (
          <Text className="text-red-500 text-sm mt-1">{errors.email}</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    color: "white",
    fontSize: 16,
    paddingVertical: 4,
  },
});

export default AccountSettings;
