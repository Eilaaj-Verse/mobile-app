import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Fontisto from "@expo/vector-icons/Fontisto";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

export default function CartScreen() {
  const [quantity, setQuantity] = useState<number>(1);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const showSkeleton = useScreenSkeleton();

  const handleIncrement = () => {
    setQuantity((prevQuantity) => prevQuantity + 1);
    setModalVisible(true);
  };

  const handleDecrement = () => {
    setQuantity((prevQuantity) => Math.max(1, prevQuantity - 1));
  };

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617] " style={{ padding: 12 }}>
      <View className="flex-row justify-between">
        <View className="max-w-[36px] max-h-[36px] border-[1px] border-[#1E293B] flex-1 justify-center items-center">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text className="text-white text-2xl font-semibold mb-6 text-center">
          Cart
        </Text>
        <View className="w-[35px]" />
      </View>

      <View className="bg-[#1E293B] p-4 rounded-lg mb-4 flex-row justify-between items-start">
        <View>
          <Text className="text-white text-lg font-medium">Serum Copper</Text>
          <Text className="text-[#475569] text-sm mt-1">Special</Text>
          <View className="flex-row items-center gap-4">
            <Text className="text-teal-400 text-sm mt-2">Rs. 1600</Text>
            <Text className="text-white text-xs mt-1 line-through">
              Rs. 2000
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between mt-4">
          <TouchableOpacity
            onPress={handleDecrement}
            className="w-8 h-8 rounded-full flex items-center justify-center"
          >
            <Text className="text-white text-xl">-</Text>
          </TouchableOpacity>
          <Text className="text-white text-lg">{quantity}</Text>
          <TouchableOpacity
            onPress={handleIncrement}
            className="w-8 h-8 rounded-full flex items-center justify-center"
          >
            <Text className="text-[#1FDCC7] text-lg">+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-row justify-end mb-4 pr-2">
        <Text className="text-[#1FDCC7] text-base">Add More Items</Text>
      </View>

      <View className="p-4 bg-[#1E293B] rounded-lg">
        <View className="flex-row justify-between">
          <Text className="text-[#475569] text-base">Subtotal</Text>
          <Text className="text-white text-base">Rs. 2000</Text>
        </View>
        <View className="flex-row justify-between mt-2">
          <Text className="text-[#475569] text-base">Discount</Text>
          <Text className="text-white text-base">20%</Text>
        </View>
        <View className="flex-row justify-between mt-2">
          <Text className="text-[#1FDCC7] text-lg font-bold">Total</Text>
          <Text className="text-teal-400 text-lg font-bold">Rs. 1600</Text>
        </View>
      </View>

      <Modal
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={{ flex: 1 }}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
          className="bg-black bg-opacity-50 flex justify-end items-center"
        >
          <View className="w-full p-6 bg-[#475569] rounded-t-3xl items-center">
            <View className="flex-row justify-between w-full">
              <Text className="text-[#1E293B]">1 Test</Text>
              <Text className="text-[#1FDCC7]">Rs.1600</Text>
            </View>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              className="bg-teal-500 w-full mt-4 py-4 rounded-full"
            >
              <Text className="text-[#020617] text-base font-medium text-center">
                Proceed to Checkout
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
