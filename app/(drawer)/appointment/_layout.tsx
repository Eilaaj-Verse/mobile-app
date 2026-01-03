import ProtectedRoute from "@/app/protected";
import { portalHeaderScreenOptions } from "@/components/navigation/portalHeaderScreenOptions";
import { Stack } from "expo-router";

export default function DoctorStackLayout() {
  return (
    <ProtectedRoute>
      <Stack screenOptions={{ headerShown: true, ...portalHeaderScreenOptions }}>
        <Stack.Screen
          name="details"
          options={{
            animation: "fade",
            contentStyle: {
              backgroundColor: "#020617",
            },
          }}
        />
        <Stack.Screen
          name="review"
          options={{
            animation: "fade",
            contentStyle: {
              backgroundColor: "#020617",
            },
          }}
        />
        <Stack.Screen
          name="appointments"
          options={{
            animation: "fade",
            contentStyle: {
              backgroundColor: "#020617",
            },
          }}
        />
        <Stack.Screen
          name="allreviews"
          options={{
            animation: "fade",
            contentStyle: {
              backgroundColor: "#020617",
            },
          }}
        />
        <Stack.Screen
          name="feedback"
          options={{
            animation: "fade",
            contentStyle: {
              backgroundColor: "#020617",
            },
          }}
        />
      </Stack>
    </ProtectedRoute>
  );
}
