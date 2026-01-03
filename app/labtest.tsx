import React, { useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useNavigation } from "expo-router";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { IDC } from "@/assets/images";
import SkeletonImage from "@/components/skeleton/SkeletonImage";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

type DiscoverItemProps = {
  title: string;
  description: string;
  image: any; // Adjust this type to ImageSourcePropType if available
  buttonText: string;
};

type ArticleCardProps = {
  title: string;
  image: string;
};

const MedicalServiceApp: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const showSkeleton = useScreenSkeleton();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const renderAppointmentCard = () => (
    <TouchableOpacity className="bg-[#1FDCC7] rounded-[15px] py-6 px-6 mb-6">
      <View>
        <Text className="text-[#020617] text-2xl font-bold">
          Get up to 20% Discount
        </Text>
        <Text className="text-[#475569] mb-4">
          Sorem ipsum dolor sit amet, consectetur adipiscing elit.
        </Text>
      </View>
    </TouchableOpacity>
  );

  const discoverItems: DiscoverItemProps[] = [
    {
      title: "IDC Lab",
      description: "1200+ Tests",
      image: IDC,
      buttonText: "Select Test",
    },
    {
      title: "Health Checkup",
      description: "Routine & Specialized",
      image: IDC,
      buttonText: "Select Test",
    },
    {
      title: "Blood Test",
      description: "Accurate Results",
      image: IDC,
      buttonText: "Select Test",
    },
    {
      title: "COVID-19 Testing",
      description: "Rapid & PCR",
      image: IDC,
      buttonText: "Select Test",
    },
  ];

  const renderServiceItem = ({
    title,
    description,
    image,
    buttonText,
  }: DiscoverItemProps) => (
    <TouchableOpacity className="bg-[#1E293B] rounded-[15px] items-center mr-3 p-4">
      <View className="w-[170px] h-[201px] rounded-full flex items-center justify-center mb-2">
        <Image
          source={image}
          className="max-w-[129px] max-h-[129px]"
          resizeMode="contain"
        />
      </View>
      <Text className="text-white text-center text-base font-bold">
        {title}
      </Text>
      <Text className="text-[#475569] text-xs text-center mb-4">
        {description}
      </Text>
      <TouchableOpacity className="bg-[#1FDCC7] flex-row justify-center rounded-full  mt-2 w-[135px]">
        <Link href="/selecttest/idc" className="text-center w-full py-2 px-4">
          <Text className="text-[#020617] font-medium text-sm text-center">
            {buttonText}
          </Text>
        </Link>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderSubscriptionCard = () => (
    <TouchableOpacity className="bg-teal-500 rounded-lg px-4 py-8 mb-6">
      <View className="flex-row items-center justify-around">
        <View>
          <Text className="text-[#020617] text-lg font-bold mb-1">
            Need Help Booking Test?
          </Text>
          <Text className="text-[#475569] opacity-70 mb-3 w-[156px] ">
            Our Customer support is here for your help
          </Text>
        </View>
        <View className="flex-row items-center justify-center bg-black w-[110px] rounded-full py-1">
          <Ionicons name="call" size={24} color="#fff" />
          <Text className="text-white text-[12px] font-semibold">Call Now</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderArticleCard = ({ title, image }: ArticleCardProps) => (
    <TouchableOpacity className="w-36 mr-4">
      <SkeletonImage source={{ uri: image }} className="w-full h-36 rounded-lg mb-2" resizeMode="cover" />
      <Text className="text-white font-bold mb-1">{title}</Text>
      <Text className="text-gray-400 text-xs">5 mins ago</Text>
    </TouchableOpacity>
  );

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-900 pt-10 pb-3">
      <StatusBar barStyle="light-content" backgroundColor="#060F26" />

      <View className="flex-row justify-between items-center p-4">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <View className="w-[36px] min-h-[36px] border-[1px] border-[#1E293B] flex-1 justify-center items-center">
            <Ionicons name="chevron-back-outline" size={24} color="#fff" />
          </View>
        </TouchableOpacity>
        <View className="ml-2">
          <Text className="text-white text-base font-bold">Lab Tests</Text>
        </View>
        <TouchableOpacity>
          <View className="min-w-[36px] min-h-[36px] border-[1px] border-[#1E293B] flex-1 justify-center items-center">
            <Ionicons name="cart-outline" size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView className="p-4">
        {renderAppointmentCard()}

        <View className="flex-row items-center justify-between bg-[#1E293B] px-6 py-4 rounded-lg mb-6">
          <View className="w-[40px] h-[40px] bg-[#475569] rounded-lg flex items-center justify-center">
            <Ionicons name="newspaper-outline" size={24} color="#1FDCC7" />
          </View>
          <Text className="text-white text-sm font-semibold">
            Upload Prescription
          </Text>
          <Ionicons name="chevron-forward-outline" size={16} color="#1FDCC7" />
        </View>

        <Text className="text-white text-lg font-bold mb-4">Lab Partners</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-6 px-0"
        >
          {discoverItems.map((item, index) => (
            <View key={index}>{renderServiceItem(item)}</View>
          ))}
        </ScrollView>

        {renderSubscriptionCard()}
      </ScrollView>
    </SafeAreaView>
  );
};

export default MedicalServiceApp;
