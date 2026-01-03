import { Ionicons } from "@expo/vector-icons";
import React, { useState,useEffect } from "react";
import { useNavigation } from 'expo-router';
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  SafeAreaView,
  TouchableWithoutFeedback,
  Keyboard,
  PanResponder,
  Animated,
} from "react-native";

const TransactionHistoryScreen = () => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const panY = React.useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const showSkeleton = useScreenSkeleton();
  
  
  const transactions = [
    {
      id: 1,
      date: "30, Wed",
      monthYear: "Oct 2024",
      fee: 300,
      title: "Appointment Fee",
    },
    {
      id: 2,
      date: "30, Wed",
      monthYear: "Oct 2024",
      fee: 300,
      title: "Appointment Fee",
    },
  ];

  const openModal = (transaction: any) => {
    setSelectedTransaction(transaction);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  useEffect(() => {
          navigation.setOptions({ 
              title: 'Transaction History',
              headerStyle: { backgroundColor: '#020617' }, // Dark background
              headerTintColor: '#ffffff', // White text/icons
              headerTitleAlign: "center",
              headerBackVisible: false,
              headerLeft: () => <DrawerMenuButton />,
          });
      }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dy) > 20; // Detect vertical movement
    },
    onPanResponderMove: Animated.event([null, { dy: panY }], {
      useNativeDriver: false,
    }),
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dy > 100) {
        // If swiped down enough, close the modal
        closeModal();
      } else {
        // Reset position
        Animated.spring(panY, {
          toValue: 0,
          useNativeDriver: false,
        }).start();
      }
    },
  });

  const TransactionCard = ({ transaction }: any) => (
    <TouchableOpacity
      className="bg-[#1E293B] flex-row items-center rounded-lg mb-2 mt-2"
      onPress={() => openModal(transaction)}
    >
      <View className="bg-[#1FDCC7] rounded-l-lg p-2 w-[105px] h-[89px] items-center justify-center">
        <Text className="text-[#020617] text-base font-medium">
          {transaction.date}
        </Text>
        <Text className="text-[#020617] text-xs">{transaction.monthYear}</Text>
      </View>
      <View className="flex-1 justify-between flex-row mx-4">
        <View>
          <Text className="text-white font-medium">{transaction.title}</Text>
          {transaction.id === 1 ? (
            <Ionicons
              name="arrow-down"
              size={20}
              color="#00C968"
              className="mt-1"
            />
          ) : (
            <Ionicons
              name="arrow-up"
              size={20}
              color="#E53E3E"
              className="mt-1"
            />
          )}
        </View>
        <View className="items-end">
          <Text className="text-white font-medium">{transaction.fee}</Text>
          <Text className="text-teal-400 text-xs">See more</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="bg-[#020617] flex-1 px-4 pt-5">
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TransactionCard transaction={item} />}
        contentContainerStyle={{ paddingBottom: 20, marginTop: 20 }}
      />

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View className="flex-1 justify-end">
            {/* Light black background */}
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
              }}
            />
            <View className="bg-[#1E293B] rounded-t-[30px] px-6 pt-4 pb-10">
              <View className="w-full items-center mb-10">
                <View className="bg-gray-500 w-16 h-1 rounded-full" />
              </View>
              <Text className="text-white text-lg font-bold mb-4">
                Transaction History
              </Text>
              <View className="flex-row justify-between mb-4">
                <Text className="text-white">Doctor Fee</Text>
                <Text className="text-white">-300</Text>
              </View>
              <View className="flex-row justify-between mb-4">
                <Text className="text-white">Tax</Text>
                <Text className="text-white">0</Text>
              </View>
              <View className="flex-row justify-between mb-4">
                <Text className="text-white">Discount</Text>
                <Text className="text-white">0</Text>
              </View>
              <View className="flex-row justify-between mb-4">
                <Text className="text-white">Payment Method</Text>
                <Text className="text-white">Wallet</Text>
              </View>
              <View className="border-t border-[#47556945] mt-4 mb-5" />
              <View className="flex-row justify-between">
                <Text className="text-white font-bold">Gross Total</Text>
                <Text className="text-teal-400 font-bold">-300</Text>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export default TransactionHistoryScreen;
