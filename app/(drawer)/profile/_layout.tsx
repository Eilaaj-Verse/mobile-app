/** @format */

import ProtectedRoute from "@/app/protected";
import { Stack } from "expo-router";

export default function DoctorStackLayout() {
  return (
    <ProtectedRoute>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Profile" />
        <Stack.Screen name="edit-profile" />
      </Stack>
    </ProtectedRoute>
  );
}
