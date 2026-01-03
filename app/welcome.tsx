import {
  Image,
  Text,
  View,
  TouchableOpacity,
  ImageBackground,
  Modal,
  
  StyleSheet
} from "react-native";
import React, { useEffect, useState } from "react";
import { Link, router, useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { useSafeBottom } from "@/utils/safe-area";


// If you want to type navigation explicitly (optional):
// import { StackNavigationProp } from '@react-navigation/stack';
// import { RootStackParamList } from '../types';

// Type for navigation prop (optional, depending on your setup)
// type NavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;
// const navigation = useNavigation<NavigationProp>();

const Welcome: React.FC = () => {
  const navigation = useNavigation(); // Expo router automatically handles navigation
  const showSkeleton = useScreenSkeleton();
  const [checkingToken, setCheckingToken] = useState(true);
  const { offset: ctaBottom } = useSafeBottom(96);

  useEffect(() => {
    navigation.setOptions({
      headerShown: false, // Hide header on this screen
    });
  }, [navigation]);

  
  useEffect(() => {
		(async () => {
			try {
				const token: any = await AsyncStorage.getItem('medi-app-token');
				if (token) {
						router.replace('/(drawer)/(tabs)');
						return;
				}
			} finally {
				setCheckingToken(false);
			}
		})();
	}, []);
  
  const [modalVisible, setModalVisible] = useState(false);



  // useEffect(() => {
  //   async () => {
  //     await AsyncStorage.removeItem("userInfo");
  //   };
  // }, []);
  if (showSkeleton || checkingToken) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <ImageBackground
        source={require("../assets/images/welcome-bg.png")}
        className="w-full h-full"
        resizeMode="cover"
      >
        <View className="flex-1 relative">
          {/* Main Content */}
          <View className="mt-14 items-center px-10">
            <Image
              source={require("../assets/images/logo.png")}
              className="sm:w-[300px] w-[200px] h-[200px] sm:h-[300px]"
            />
            <Text className="sm:text-5xl text-4xl max-[475px]:text-xl text-white font-medium mt-3 text-center">
              WELCOME TO EILAAJVERSE
            </Text>
            <Text className="sm:text-3xl text-2xl max-[475px]:text-sm text-[#7688A1] text-center mt-2 font-bold">
              WHERE HEALTH CARE MEETS INNOVATION
            </Text>
          </View>

          {/* Buttons */}
          <View
            className="absolute left-0 right-0 px-5 space-y-3"
            style={{ bottom: ctaBottom }}
          >
            <TouchableOpacity className="bg-[#00BFA6]  rounded-full items-center  mx-auto">
              <Link
                href="/sign/sign-in"
                className="sm:py-6 py-4 text-center sm:w-[300px] w-[226px]"
              >
                <Text className="text-black sm:text-3xl text-2xl max-[475px]:text-base font-medium">
                  Continue as User
                </Text>
              </Link>
            </TouchableOpacity>
            <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <TouchableOpacity className="border border-[#00BFA6]  rounded-full items-center mt-4  mx-auto">
              <Link
                href="/Doctor-SignIn/sign-in"
                className="sm:py-6 py-4 sm:w-[300px] w-[226px] text-center"
              >
                <Text className="text-[#00BFA6] sm:text-3xl text-2xl max-[475px]:text-base font-medium">
                  Continue as Doctor
                </Text>
              </Link>
            </TouchableOpacity>

    </SafeAreaView>

          </View>
        </View>
        <Image
          source={require("../assets/images/welcome-img-bg.png")}
          className="absolute bottom-0 min-w-full -z-10 hidden"
          resizeMode="contain"
        />
      </ImageBackground>
    </SafeAreaView>
  );
};

export default Welcome;
