import ProtectedRoute from "@/app/protected";
import { portalHeaderScreenOptions } from "@/components/navigation/portalHeaderScreenOptions";
import { Stack } from "expo-router";

export default function DoctorStackLayout() {
  return (
    <ProtectedRoute>
      <Stack screenOptions={{ headerShown: true, ...portalHeaderScreenOptions }}>
        <Stack.Screen name="doctor" />
        <Stack.Screen
          name="bookappointment"
          options={{ title: "Book Appointment" }}
        />
        <Stack.Screen
          name="bookingsuccessful"
          options={{ title: "Booking Successful" }}
        />
        <Stack.Screen name="consultation" />
        <Stack.Screen name="notification" />
        <Stack.Screen name="paymentsummary" />
      </Stack>
    </ProtectedRoute>
  );
}
