import React, { useCallback, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, BackHandler } from "react-native";
import { Href, router, useLocalSearchParams } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useGlobalContext } from "@/context/GlobalProvider";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";

const BookingSuccessScreen: React.FC = () => {
  const { appointmentData, setAppointmentData } = useGlobalContext();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ appointmentId?: string }>();

  // Resolve appointmentId from params or context
  const appointmentId =
    params.appointmentId ||
    appointmentData?._id ||
    (appointmentData as any)?.createdAppointment?._id;

  // Resolve Doctor Name for display
  const doctorName =
    appointmentData?.doctor?.userName ||
    appointmentData?.doctor?.fullName ||
    "Doctor";

  // Prevent going back to the booking flow
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // Redirect to home/appointments instead of back to booking form
        router.replace("/(drawer)/(tabs)");
        return true;
      };

      const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => subscription.remove();
    }, [])
  );

  // Clear context on unmount/leave
  useEffect(() => {
    return () => {
      // delayed cleanup or handle on navigation
      // keeping context alive while on this screen for display
    };
  }, []);

  const handleViewDetails = () => {
    if (!appointmentId) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Appointment ID is missing. Redirecting to home.",
      });
      router.replace("/(drawer)/(tabs)");
      return;
    }

    // Clean up context before navigating away if needed, or let it persist
    // setAppointmentData(null); // Optional: keep it if details screen uses it as fallback

    router.replace({
      pathname: "/appointment/details",
      params: { appointmentId: String(appointmentId) },
    } as Href);
  };

  return (
    <SafeAreaView className="flex-1 min-h-screen bg-[#0C1320]" edges={['top', 'left', 'right']}>
      <View className="flex-1 px-6">
        <View className="flex-1 justify-center items-center">
          <View className="rounded-full mb-6 bg-[#1e293b]/30 p-4">
            <Image
              source={require("../../../assets/images/bookin-succes.png")}
              alt="Booking Successful"
              className="w-40 h-40"
              resizeMode="contain"
            />
          </View>

          <Text className="text-[#1FDCC7] text-2xl font-bold mb-3 text-center">
            Booking Confirmed!
          </Text>

          <Text className="text-[#94a3b8] text-center text-base mb-1">
            You have successfully booked an appointment with
          </Text>

          <Text className="text-white font-semibold text-xl mb-8 text-center">
            {doctorName}
          </Text>
        </View>

        <View style={{ paddingBottom: Math.max(16, insets.bottom + 12) }}>
          <TouchableOpacity
            onPress={handleViewDetails}
            className="bg-[#1FDCC7] w-full py-4 rounded-xl items-center mb-4 shadow-lg shadow-[#1FDCC7]/20"
            activeOpacity={0.8}
          >
            <Text className="text-[#0C1320] font-bold text-lg">
              View Appointment Details
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.replace("/(drawer)/(tabs)")}
            className="py-4"
          >
            <Text className="text-[#64748b] text-center font-medium">
              Go to Home
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default BookingSuccessScreen;
