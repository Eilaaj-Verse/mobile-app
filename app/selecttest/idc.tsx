import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  TouchableWithoutFeedback,
} from "react-native";
import { Link, useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { useSafeBottom } from "@/utils/safe-area";

interface Test {
  id: number;
  name: string;
  type: string;
  price: number;
  originalPrice: number;
}

const Idc: React.FC = () => {
  const tests: Test[] = [
    {
      id: 1,
      name: "Serum Copper",
      type: "Special",
      price: 1600,
      originalPrice: 2000,
    },
    {
      id: 2,
      name: "Serum Zinc",
      type: "Special",
      price: 1500,
      originalPrice: 1800,
    },
    {
      id: 3,
      name: "Vitamin D",
      type: "Regular",
      price: 1200,
      originalPrice: 1500,
    },
    { id: 4, name: "CBC", type: "Essential", price: 800, originalPrice: 1000 },
    {
      id: 5,
      name: "Liver Function",
      type: "Special",
      price: 2000,
      originalPrice: 2500,
    },
  ];

  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const [quantity, setQuantity] = useState<Record<number, number>>({});
  const navigation = useNavigation();
  const showSkeleton = useScreenSkeleton();
  const { padding: sheetPadding } = useSafeBottom(16);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const addTest = (test: Test) => {
    setQuantity((prev) => ({
      ...prev,
      [test.id]: (prev[test.id] || 0) + 1,
    }));
    setSelectedTest(test);
  };

  const removeTest = (test: Test) => {
    setQuantity((prev) => ({
      ...prev,
      [test.id]: prev[test.id] > 0 ? prev[test.id] - 1 : 0,
    }));
  };

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <ScrollView className="flex-1 p-4">
        <View className="flex-row justify-between items-center mb-6">
          <TouchableOpacity className="p-2" onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back-outline" color="white" size={24} />
          </TouchableOpacity>
          <Text className="text-white text-lg font-semibold">IDC Lab</Text>
          <TouchableOpacity className="p-2">
            <Link href="/selecttest/cart">
              <Ionicons name="cart-outline" color="white" size={28} />
            </Link>
          </TouchableOpacity>
        </View>

        <TouchableOpacity className="bg-[#1E293B] rounded-lg p-4 w-full">
          <View className="flex-row justify-between  w-full  items-center ">
            <Image
              source={require("../../assets/images/logo.png")}
              className="max-w-20 max-h-20 rounded-full"
            />
            <View className="">
              <Text className="text-white font-semibold">IDC Lab</Text>
              <Text className="text-[#9CA3AF]">1200+ Tests</Text>
              <Text className="text-[#9CA3AF]">Available in Lahore</Text>
            </View>
            <Link href="/selecttest/lab-tests" className="">
              <View className="bg-[#1FDCC7] px-3 py-1 rounded-full">
                <Text className="text-white text-sm">Save 20%</Text>
              </View>
            </Link>
          </View>
        </TouchableOpacity>

        <Text className="text-white text-lg font-semibold mb-4">
          Select Test
        </Text>
        {tests.map((test) => (
          <View
            key={test.id}
            className="bg-[#1E293B] rounded-lg p-4 flex-row items-center mb-4"
          >
            <View className="flex-1">
              <Text className="text-white font-semibold">{test.name}</Text>
              <Text className="text-[#475569] text-sm">{test.type}</Text>
              <View className="flex-row items-center">
                <Text className="text-[#1FDCC7] text-sm">Rs. {test.price}</Text>
                <Text className="text-[#475569] text-xs line-through ml-2">
                  Rs. {test.originalPrice}
                </Text>
              </View>
            </View>
            <View className="flex-row items-center bg-[#111827] px-3 py-2 rounded-lg">
              <TouchableOpacity onPress={() => removeTest(test)}>
                <Text className="text-gray-400 text-lg">-</Text>
              </TouchableOpacity>
              <Text className="text-[#1FDCC7] mx-4">
                {quantity[test.id] || 0}
              </Text>
              <TouchableOpacity onPress={() => addTest(test)}>
                <Text className="text-[#1FDCC7] text-lg">+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {selectedTest && (
        <TouchableWithoutFeedback onPress={() => setSelectedTest(null)}>
          <View className="absolute bottom-0 w-full bg-black bg-opacity-50 justify-end">
            <TouchableWithoutFeedback>
              <View
                className="bg-[#334155] p-4 rounded-t-2xl"
                style={{ paddingBottom: sheetPadding }}
              >
                <View className="flex-row w-full items-center justify-between">
                  <Text className="text-[#1E293B] text-base">1 Test</Text>
                  <Text className="text-[#1FDCC7] text-base">
                    Rs. {selectedTest.price * (quantity[selectedTest.id] || 0)}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => setSelectedTest(null)}
                  className="mt-4 bg-[#1FDCC7] p-4 rounded-lg items-center"
                >
                  <Text className="text-white text-lg font-semibold">
                    View Cart
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      )}
    </SafeAreaView>
  );
};

export default Idc;
