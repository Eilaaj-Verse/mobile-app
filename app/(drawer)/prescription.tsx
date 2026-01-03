import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useNavigation } from "expo-router";
import doctor from "@/lib/doctor";
import * as WebBrowser from "expo-web-browser";
import Toast from "react-native-toast-message";
import PrescriptionListSkeleton from "@/components/skeleton/PrescriptionListSkeleton";
import SkeletonImage from "@/components/skeleton/SkeletonImage";
import PrescriptionScreenSkeleton from "@/components/skeleton/PrescriptionScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { toggleDrawer } from "@/components/navigation/toggleDrawer";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { format, isValid, parseISO } from "date-fns";

// Define the type for each prescription
interface Prescription {
  date: string;
  monthYear: string;
  name: string;
  doctor: string;
  specialization: string;
  imageUrl: any; // `any` is fine if images are dynamically imported, otherwise use ImageSourcePropType
}

const EPrescriptionScreen: React.FC = () => {
  const navigation = useNavigation();
  const showSkeleton = useScreenSkeleton();
  const [isLoading, setIsLoading] = useState(false);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const handleGetPrescription = async () => {
    try {
      setIsLoading(true);
      const res: any = await doctor.getPrescription();
      setPrescriptions(Array.isArray(res) ? res : []);
    } catch {
      setPrescriptions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigation = (item: any) => {
    const url = item?.files?.[0]?.url || item?.prescriptionImage;
    if (!url) return;
    router.push({
      pathname: "/Medical/imageView",
      params: { ...item, prescriptionImage: String(url) },
    });
  };

  const handleDownload = async (item: any) => {
    const url = item?.files?.[0]?.url || item?.prescriptionImage;
    if (!url) {
      Toast.show({
        type: "error",
        text1: "Prescription",
        text2: "Download link is not available.",
      });
      return;
    }
    await WebBrowser.openBrowserAsync(String(url));
  };

  useEffect(() => {
    handleGetPrescription();
  }, []);

  const formatCreatedAt = (value: unknown) => {
    if (!value) return null;
    const parsed =
      value instanceof Date
        ? value
        : typeof value === "number"
          ? new Date(value)
          : parseISO(typeof value === "string" ? value : String(value));
    if (!isValid(parsed)) return null;
    return {
      dayMonth: format(parsed, "dd MMM"),
      year: format(parsed, "yyyy"),
      time: format(parsed, "h:mm a"),
    };
  };

  if (showSkeleton) {
    return <PrescriptionScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617]" edges={["top", "left", "right"]}>
      <View className="flex-1 px-4 pt-4">
        <View className="flex-row items-center mb-5 justify-between">
          <DrawerMenuButton />
          <Text className="text-white sm:text-3xl text-lg font-bold ">
            E-prescription
          </Text>
          <View />
        </View>

        <ScrollView className="mt-7">
          {isLoading ? (
            <PrescriptionListSkeleton />
          ) : (
            prescriptions?.length <= 0 ? (
              <View>
                <Text className="text-white text-center">
                  No prescriptions found
                </Text>
              </View>
            ) :
              prescriptions.map((item: any, index) => {
                const createdAt = formatCreatedAt(item?.createdAt);
                const doctorName = item?.doctor?.userName || "Doctor";
                const doctorSpecialisation = item?.doctor?.specialisation || "";
                const doctorImage = item?.doctor?.image;

                return (
                  <View
                    key={index}
                    className="flex-row bg-[#1E293B] rounded-2xl mb-4 items-center overflow-hidden border border-[#0f172a]"
                  >
                    <View className="bg-[#1FDCC7] p-2 w-[92px] h-[96px] items-center justify-center">
                      <Text className="text-[#020617] sm:text-2xl text-base font-bold text-center">
                        {createdAt?.dayMonth ?? "--"}
                      </Text>
                      {createdAt ? (
                        <>
                          <Text className="text-[#020617] sm:text-sm text-[11px] text-center font-semibold">
                            {createdAt.year}
                          </Text>
                          <Text className="text-[#020617] sm:text-sm text-[11px] text-center">
                            {createdAt.time}
                          </Text>
                        </>
                      ) : null}
                    </View>

                    <TouchableOpacity
                      className="flex-1 px-3 py-4"
                      onPress={() => handleNavigation(item)}
                      activeOpacity={0.85}
                    >
                      <View className="flex-row items-center">
                        <SkeletonImage
                          source={doctorImage && { uri: doctorImage }}
                          className="mr-3 h-[44px] w-[44px] rounded-full border border-[#334155] sm:h-[60px] sm:w-[60px]"
                          resizeMode="cover"
                        />
                        <View className="flex-1">
                          <Text
                            className="text-white sm:text-2xl text-base font-semibold"
                            numberOfLines={1}
                          >
                            {doctorName}
                          </Text>
                          {!!doctorSpecialisation && (
                            <Text
                              className="text-[#94a3b8] sm:text-base text-xs mt-1"
                              numberOfLines={1}
                            >
                              {doctorSpecialisation}
                            </Text>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className="items-center justify-center p-2 rounded-2xl w-[64px] bg-[#334155] h-[80px] mr-3"
                      onPress={() => handleDownload(item)}
                      activeOpacity={0.85}
                      accessibilityRole="button"
                      accessibilityLabel="Download prescription"
                    >
                      <View className="">
                        <Ionicons
                          name="download-outline"
                          size={24}
                          color="#fff"
                          className="sm:hidden"
                        />
                        <Ionicons
                          name="download-outline"
                          size={34}
                          color="#fff"
                          className="max-sm:hidden"
                        />
                      </View>
                      <Text
                        className="text-[#cbd5e1] text-[10px] mt-1"
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        Download
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default EPrescriptionScreen;
