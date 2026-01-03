import React, { useEffect, useState } from "react";
import DrawerMenuButton from "@/components/navigation/DrawerMenuButton";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Image,
  Alert,
  BackHandler,
} from "react-native";
import { useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import FeedbackService from "@/lib/feedback";
import { useGlobalContext } from "@/context/GlobalProvider";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import SkeletonBlock from "@/components/skeleton/SkeletonBlock";
import useSafeBack from "@/components/navigation/useSafeBack";

const FeedbackScreen: React.FC = () => {
  const [feedback, setFeedback] = useState<string>("");
  const [isModalVisible, setModalVisible] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useGlobalContext();
  const showSkeleton = useScreenSkeleton();
  const navigation = useNavigation();
  const goBackSafe = useSafeBack();

  const handleFeedbackChange = (text: string): void => {
    setFeedback(text);
  };

  const handleSubmit = async (): Promise<void> => {
    if (!feedback.trim() || isSubmitting) return;
    if (!user?._id) {
      Alert.alert("Sign in required", "Please sign in to send feedback.");
      return;
    }
    try {
      setIsSubmitting(true);
      const obj = {
        feedback: feedback,
      };
      const res = await FeedbackService.createFeedback(obj);
      if (res) {
        setModalVisible(true);
      }
    } catch (e: any) {
      Alert.alert("Failed to send feedback", e?.response?.data?.message || "Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });

    // Handle hardware back button
    const backAction = () => {
      goBackSafe();
      return true; // prevent default behavior (exit/crash)
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [goBackSafe, navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 min-h-screen bg-[#020617]">
      <View className="flex-1 bg-[#020617] p-5">
        <View className="flex-row items-center justify-between">
          <DrawerMenuButton />

          <Text className="text-gray-200 sm:text-3xl text-xl">Feedback</Text>
          <View className="w-8" />
        </View>

        <View className="items-center my-5">
          <Image
            source={require("../../assets/images/feedback-bg.png")}
            className="sm:w-[350px] sm:h-[350px] w-[244.95px] h-[219.65px] max-[375px]:w-[200px] max-[375px]:h-[180px]"
            resizeMode="contain"
          />
          <Text className="text-teal-400 text-center font-medium sm:text-2xl text-lg">
            Care to share more about it?
          </Text>
        </View>

        <TextInput
          placeholder="Give a feedback"
          placeholderTextColor="#1E293B"
          value={feedback}
          onChangeText={handleFeedbackChange}
          className="text-white p-3 sm:text-2xl border border-[#1E293B] rounded-lg bg-transparent"
          numberOfLines={10}
          textAlignVertical="top"
        />

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!feedback.trim() || isSubmitting}
          className={`mt-20 max-[375px]:mt-10 p-3 rounded-full ${(feedback.trim() && !isSubmitting) ? "bg-teal-500" : "bg-[#1E293B]"
            }`}
        >
          {isSubmitting ? (
            <View className="items-center">
              <SkeletonBlock className="h-6 w-40 rounded-md bg-black/10" />
            </View>
          ) : (
            <Text
              className={`text-center sm:text-2xl text-lg ${feedback.trim() ? "text-white" : "text-[#475569]"
                }`}
            >
              Send feedback
            </Text>
          )}
        </TouchableOpacity>

        {/* Modal for Thank You message */}
        <Modal
          transparent
          animationType="slide"
          visible={isModalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View className="flex-1 justify-center items-center bg-black bg-opacity-60">
            <View className="bg-gray-800 p-8 rounded-lg w-4/5">
              <TouchableOpacity
                className="absolute top-2 right-2"
                onPress={() => setModalVisible(false)}
              >
                <Text className="text-white text-lg">✖</Text>
              </TouchableOpacity>
              <View>
                <Image
                  source={require("../../assets/images/thankyou-bg-icon.png")}
                  className="w-[100px] h-[100px] mx-auto"
                  resizeMode="contain"
                />
              </View>
              <Text className="text-white font-medium text-2xl text-center mb-5">
                Thank You!
              </Text>

              <Text className="text-gray-400 text-center mt-4 mb-5">
                We have successfully received your feedback.
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setFeedback("");
                  goBackSafe();
                }}
                className="bg-teal-500 rounded-full"
              >
                <Text className="text-center text-black text-lg p-3">
                  Back to Home Screen
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

export default FeedbackScreen;
