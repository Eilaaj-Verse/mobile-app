import { useState, useEffect, useRef } from "react";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";

import { Alert, Platform } from "react-native";
import Toast from "react-native-toast-message";

export interface PushNotificationState {
  expoPushToken?: Notifications.ExpoPushToken;
  notification?: Notifications.Notification;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldShowAlert: true,
    shouldSetBadge: true,
  }),
});

const getExpoProjectId = (): string | undefined => {
  return (
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId ??
    (Constants as any)?.manifest2?.extra?.eas?.projectId
  );
};

export const usePushNotifications = (): PushNotificationState => {
  const [expoPushToken, setExpoPushToken] = useState<
    Notifications.ExpoPushToken | undefined
  >();

  const [notification, setNotification] = useState<
    Notifications.Notification | undefined
  >();

  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  async function registerForPushNotificationsAsync() {
    let token: Notifications.ExpoPushToken | undefined;

    if (!Device.isDevice) {
      if (__DEV__) {
        console.warn("Push notifications require a physical device.");
      }
      return undefined;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    {
      // If Android build is missing Firebase config (google-services / API key), skip registration to avoid noisy errors.
      const legacyManifest = (Constants as any)?.manifest;
      const manifest2 = (Constants as any)?.manifest2;
      const missingAndroidConfig =
        Platform.OS === "android" &&
        !Constants?.expoConfig?.android?.googleServicesFile &&
        !manifest2?.extra?.expoClient?.android?.googleServicesFile &&
        !legacyManifest?.android?.googleServicesFile;
      if (missingAndroidConfig) {
        if (__DEV__) {
          console.warn(
            "Push skipped: missing Android Firebase config (google-services).",
          );
        }
        return undefined;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        return undefined;
      }

      try {
        const projectId = getExpoProjectId();
        if (!projectId) {
          if (__DEV__) {
            console.warn(
              "Push skipped: Expo projectId not found (set `extra.eas.projectId` / EAS project).",
            );
          }
          return undefined;
        }
        token = await Notifications.getExpoPushTokenAsync({ projectId });
      } catch (error) {
        if (__DEV__) {
          console.warn("Error retrieving Expo push token:", error);
        }
        Toast.show({ type: "info", text1: "Notifications unavailable" });
        return undefined;
      }
    }

    return token;
  }

  useEffect(() => {
    registerForPushNotificationsAsync()
      .then((token) => {
        setExpoPushToken(token);
      })
      .catch((err) => {
        console.warn("Push registration skipped:", err);
      });

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        setNotification(notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(response);
      });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  return {
    expoPushToken,
    notification,
  };
};
