import { Buffer } from "@craftzdog/react-native-buffer";
global.Buffer = global.Buffer || Buffer;

import "react-native-gesture-handler";
import { StatusBar } from "react-native";
import React, { useEffect } from "react";
import { InteractionManager } from "react-native";
import { Stack, useRouter } from "expo-router";
import "../global.css";
import GlobalProvider from "@/context/GlobalProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

const Rootlayout = () => {
  const router = useRouter();

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const token = await AsyncStorage.getItem("medi-app-token");

        if (token) {
          router.replace("/(drawer)/(tabs)");
        } else {
          const isTutorialComplete = await AsyncStorage.getItem(
            "isTutorialComplete",
          );
          if (isTutorialComplete === "true") {
            router.replace("/welcome");
          }
        }
      } catch (error) {
        console.error("Error checking session:", error);
      }
    };

    const task = InteractionManager.runAfterInteractions(() => {
      checkUserSession();
    });

    return () => {
      task.cancel?.();
    };
  }, []);

  return (
    <GlobalProvider>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#020617"
        hidden={false}
      />
      <Stack>
        <Stack.Screen
          name="(drawer)"
          options={{
            headerShown: false,
            contentStyle: { backgroundColor: "#020617" },
            animation: "fade",
          }}
        />
      </Stack>
      <Toast />
    </GlobalProvider>
  );
};

export default Rootlayout;
