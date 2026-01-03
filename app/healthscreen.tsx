import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Link, useNavigation } from "expo-router";
import {
  Blood,
  BloodPressure,
  BMI,
  Haemoglobin,
  Sugar,
  Temperature,
  Weight,
} from "@/assets/images";
import HealthTrackerScreenSkeleton from "@/components/skeleton/HealthTrackerScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { DrawerCapableNavigation } from "@/components/navigation/toggleDrawer";
import HealthHeader from "@/components/navigation/HealthHeader";

type HealthOptionProps = {
  title: string;
  description: string;
  icon: any;
  href: string;
};

const HealthOption: React.FC<HealthOptionProps> = ({
  title,
  description,
  icon,
  href,
}) => (
  <Link href={href as any} asChild>
    <TouchableOpacity
      className="bg-[#1C2732] rounded-xl mb-3 p-4 flex-row items-center justify-between"
      style={{ height: 130 }}
    >
      <View className="flex-1">
        <Text className="text-white sm:text-2xl text-lg font-medium">
          {title}
        </Text>
        <Text className="text-gray-400 sm:text-xl text-sm mt-1">
          {description}
        </Text>
      </View>
      <Image source={icon} className="w-[103px]" resizeMode="contain" />
    </TouchableOpacity>
  </Link>
);

const HealthTrackerScreen: React.FC = () => {
  const navigation = useNavigation<DrawerCapableNavigation>();
  const showSkeleton = useScreenSkeleton();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const healthOptions = [
    {
      title: "BMI",
      description: "Calculate Your BMI Quick and Easy!",
      icon: BMI,
      href: "/BMI/bmi-calculate",
    },
    {
      title: "Blood Pressure",
      description: "Track Your Blood Pressure",
      icon: BloodPressure,
      href: "/health-screen-files/pressure",
    },
    {
      title: "Sugar Level",
      description: "Track Your Sugar Level",
      icon: Sugar,
      href: "/health-screen-files/sugar-level",
    },
    {
      title: "Body Temperature",
      description: "Track Your Body Temperature",
      icon: Temperature,
      href: "/health-screen-files/body-temperature",
    },
    {
      title: "Blood Oxygen Saturation",
      description: "Track Your Blood Oxygen Saturation",
      icon: Blood,
      href: "/health-screen-files/blood-oxygen",
    },
    {
      title: "Haemoglobin",
      description: "Track Your Haemoglobin",
      icon: Haemoglobin,
      href: "/health-screen-files/haemoglobin",
    },
    {
      title: "Weight",
      description: "Track your Weight",
      icon: Weight,
      href: "/health-screen-files/weight",
    },
  ];

  if (showSkeleton) {
    return <HealthTrackerScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A] pt-10">
      <StatusBar style="light" />

      <HealthHeader title="Health Tracker" className="px-4 pt-5" />

      <ScrollView
        className="flex-1 px-4 mt-7"
        showsVerticalScrollIndicator={false}
      >
        {healthOptions.map((option, index) => (
          <HealthOption
            key={index}
            title={option.title}
            description={option.description}
            icon={option.icon}
            href={option.href}
          />
        ))}
        <View className="h-4" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default HealthTrackerScreen;
