import ProtectedRoute from "@/app/protected";
import { portalHeaderScreenOptions } from "@/components/navigation/portalHeaderScreenOptions";
import { Stack } from "expo-router";

export default function DoctorStackLayout() {
  return (
    <ProtectedRoute>
      <Stack screenOptions={{ headerShown: true, ...portalHeaderScreenOptions }}>
        <Stack.Screen
          name="account-profile"
        />
        <Stack.Screen
          name="doctor-account-settings"
        />
        <Stack.Screen
          name="doctor-availablity"
        />
        <Stack.Screen
          name="doctor-edit-profile"
        />
      </Stack>
    </ProtectedRoute>
  );
}
