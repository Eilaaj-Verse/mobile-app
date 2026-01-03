import React, { useEffect, useState } from "react";
import { InteractionManager } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("medi-app-token");
        if (token) {
          setIsAuthenticated(true);
        } else {
          router.replace("/welcome");
        }
      } catch (error) {
        router.replace("/welcome");
        console.error("Error checking authentication:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const task = InteractionManager.runAfterInteractions(() => {
      checkAuth();
    });

    return () => {
      task.cancel?.();
    };
  }, []);

  if (isLoading) {
    return <FullScreenSkeleton />;
  }

  return isAuthenticated ? children : null;
};

export default ProtectedRoute;
