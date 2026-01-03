import ProtectedRoute from "@/app/protected";
import { portalHeaderScreenOptions } from "@/components/navigation/portalHeaderScreenOptions";
import { Stack } from "expo-router";

export default function ProductsStackLayout() {
    return (
        <ProtectedRoute>
            <Stack screenOptions={{ headerShown: true, ...portalHeaderScreenOptions }}>
                <Stack.Screen name="index" options={{ title: 'Pharmacy' }} />
                <Stack.Screen name="[id]" options={{ title: 'Product Details' }} />
            </Stack>
        </ProtectedRoute>
    );
}
