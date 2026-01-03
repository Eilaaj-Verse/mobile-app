import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React from "react";
import useSafeBack from "@/components/navigation/useSafeBack";
import { Ionicons } from "@expo/vector-icons";
import { DetailsImg } from "@/assets/images";
import SkeletonImage from "@/components/skeleton/SkeletonImage";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const Details = () => {
  const showSkeleton = useScreenSkeleton();
  const goBackSafe = useSafeBack();

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617] min-h-screen  pt-5">
      <View className="flex-row items-center justify-between mt-5 mx-5 ">
        <TouchableOpacity onPress={goBackSafe}>
          <Ionicons name="chevron-back-outline" size={24} color="#fff" className="sm:hidden" />
          <Ionicons name="chevron-back-outline" size={34} color="#fff" className="max-sm:hidden" />
        </TouchableOpacity>
        <Text className="text-white sm:text-3xl text-lg font-bold ">E-prescription</Text>
        <Ionicons name="download-outline" size={28} color="#FFFFFF" className="sm:hidden" />
        <Ionicons name="download-outline" size={38} color="#FFFFFF" className="max-sm:hidden" />
      </View>
      <View>
        <Text>Details</Text>
      </View>
      <SkeletonImage
        source={DetailsImg}
        alt="asd"
        className="w-screen h-screen"
        resizeMode="cover"
      />
    </SafeAreaView>
  );
};

export default Details;
