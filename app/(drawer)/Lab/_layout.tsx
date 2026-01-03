import ProtectedRoute from "@/app/protected";
import { portalHeaderScreenOptions } from "@/components/navigation/portalHeaderScreenOptions";
import { Stack } from "expo-router";

export default function LabStackLayout() {
    return (
        <ProtectedRoute>
            <Stack screenOptions={{ headerShown: true, ...portalHeaderScreenOptions }}>
                <Stack.Screen name="lab-order" options={{ title: 'Lab Orders' }} />
                <Stack.Screen name="service-status" options={{ title: 'Service Status' }} />
                <Stack.Screen name="status-bar" options={{ title: 'Status' }} />
            </Stack>
        </ProtectedRoute>
    );
}
