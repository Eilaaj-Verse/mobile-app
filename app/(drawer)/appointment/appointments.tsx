import { Redirect } from "expo-router";

// Canonical appointments list lives under the Tabs route.
// Keeping this route as a redirect avoids duplicate implementations and
// ensures patient + doctor flows land on the same screen.
export default function AppointmentsRedirect() {
  return <Redirect href="/(drawer)/(tabs)/appointments" />;
}

