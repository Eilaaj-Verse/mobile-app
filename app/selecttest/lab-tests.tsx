import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  useWindowDimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { IDC } from "@/assets/images";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

export default function LabTestScreen() {
  const [preference, setPreference] = useState<string>("Home Sampling");
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const { height } = useWindowDimensions(); // Get the screen height
  const showSkeleton = useScreenSkeleton();

  const toggleModal = () => {
    setModalVisible(!modalVisible);
  };

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <>
      <SafeAreaView className="bg-[#020617] pb-6 flex-1">
        <ScrollView
          contentContainerStyle={{
            paddingBottom: 20, // Ensures padding at the bottom when scrolling
            minHeight: height, // Ensures scrollable on smaller screens
          }}
          className="px-6"
        >
          <View className="flex-row items-center mb-4 mt-4">
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <Text className="flex-1 text-center text-white text-xl font-semibold">
              Lab Tests
            </Text>
          </View>

          <View className="bg-[#1E293B] p-4 py-10 rounded-lg mb-4 flex-row items-center">
            <View className="w-[80px] h-[80px] bg-gray-800 rounded-full justify-center items-center mr-4 ">
              <Image
                source={IDC}
                alt="IDC"
                className="max-w-[80px] w-full h-full max-h-[80px]"
              />
            </View>
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold">IDC Lab</Text>
              <Text className="text-[#475569] text-sm">
                1000+ Tests Available in Lahore
              </Text>
            </View>
            <TouchableOpacity onPress={toggleModal} className="rounded-full">
              <Text className="bg-[#1FDCC7] text-white px-4 py-2 rounded-full font-semibold text-xs">
                Save 20%
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            placeholder="Enter patient name"
            placeholderTextColor="#475569"
            className="bg-transparent border-2 border-[#1E293B] text-white p-4 rounded-lg mb-4"
          />
          <View className="flex-row gap-x-4">
            <TextInput
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#475569"
              className="flex-1 bg-transparent border-2 border-[#1E293B] min-w-[100px] text-white p-4 rounded-lg"
            />
            <TextInput
              placeholder="00:00 PM"
              placeholderTextColor="#475569"
              className="flex-1 bg-transparent border-2 border-[#1E293B] min-w-[100px] text-white p-4 rounded-lg"
            />
          </View>

          <Text className="text-[#475569] text-base mt-4">
            Select Preference
          </Text>
          <View className="flex-row mt-2 mb-4 gap-x-8">
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => setPreference("Lab Visit")}
            >
              <View
                className={`w-4 h-4 rounded-full border-2 ${
                  preference === "Lab Visit"
                    ? "bg-teal-500 border-teal-500"
                    : "border-gray-500"
                }`}
              />
              <Text className="text-white ml-2">Lab Visit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => setPreference("Home Sampling")}
            >
              <View
                className={`w-4 h-4 rounded-full border-2 ${
                  preference === "Home Sampling"
                    ? "bg-teal-500 border-teal-500"
                    : "border-gray-500"
                }`}
              />
              <Text className="text-white ml-2">Home Sampling</Text>
            </TouchableOpacity>
          </View>

          {preference === "Home Sampling" && (
            <View>
              <Text className="text-[#475569] text-base">
                Add Address for Home Sampling
              </Text>
              <TouchableOpacity className="flex-row items-center h-[80px] ps-4 bg-[#1E293B] mb-4 mt-2 rounded-lg ">
                <Link href="/selecttest/adress" className=" w-full ">
                  <View>
                    <Ionicons name="add-outline" size={24} color="#1FDCC7" />
                  </View>
                  <View>
                    <Text className="text-[#475569] ml-2">Add Address</Text>
                    <Text className="text-[#475569] ml-2">
                      Enter Address for Home Sampling
                    </Text>
                  </View>
                </Link>
              </TouchableOpacity>
            </View>
          )}

          <Text className="text-[#475569] text-base">
            Add prescription (Optional)
          </Text>
          <TouchableOpacity className="flex-row items-center bg-[#1E293B] p-4 rounded-lg mt-2 mb-4">
            <Ionicons name="document-outline" size={24} color="#1FDCC7" />
            <Text className="text-[#475569] ml-2">Upload Prescription</Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center bg-[#1E293B] p-4 rounded-lg mt-2 mb-4">
            <Ionicons name="cash-outline" size={24} color="#1FDCC7" />
            <Text className="text-[#475569] ml-2">Cash on Delivery</Text>
          </TouchableOpacity>

          <View className="bg-[#1E293B] p-4 rounded-lg mb-4">
            <View className="flex-row justify-between">
              <Text className="text-[#475569]">Order Details</Text>
              <Text className="text-white font-bold">Total Rs.3400</Text>
            </View>
            <Text className="text-[#475569] mt-1">Zinc Level x1</Text>
            <Text className="text-teal-400 font-bold mt-1">Rs.3400</Text>
          </View>

          <View className="flex-row items-center justify-between bg-[#1E293B] p-4 rounded-lg mb-4">
            <Text className="text-[#475569]">1 Test</Text>
            <Text className="text-teal-400 font-bold">Rs.1600</Text>
          </View>
        </ScrollView>

        {modalVisible && (
          <Modal
            transparent
            animationType="slide"
            visible={modalVisible}
            onRequestClose={toggleModal}
          >
            <TouchableOpacity style={{ flex: 1 }} onPress={toggleModal}>
              <View className="flex-1 justify-end">
                <TouchableOpacity activeOpacity={1} onPress={() => {}}>
                  <View className="bg-[#334155] p-6 rounded-t-3xl">
                    <Text className="text-[#475569] text-lg">1 Test</Text>
                    <Text className="text-teal-400 text-lg font-bold">
                      Rs.1600
                    </Text>
                    <TouchableOpacity
                      onPress={toggleModal}
                      className="mt-4 bg-[#1FDCC7] p-4 rounded-lg items-center"
                    >
                      <Text className="text-white text-lg font-semibold">
                        Proceed to Checkout
                      </Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </Modal>
        )}
      </SafeAreaView>

      <StatusBar backgroundColor="#020617" />
    </>
  );
}
