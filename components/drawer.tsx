import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Href, Link } from "expo-router";
import { useGlobalContext } from "@/context/GlobalProvider";
import UserAvatar from "@/components/UserAvatar";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MenuItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap; // Ensure valid Ionicons names
  route: string;
}

const CustomDrawer: React.FC<DrawerProps> = ({ isOpen, onClose }) => {
  const screenWidth = Dimensions.get("window").width;
  const drawerWidth = screenWidth * 0.75;
  const translateX = useRef(new Animated.Value(-drawerWidth)).current;
  const router = useRouter();
  const { user, logout } = useGlobalContext();

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isOpen ? 0 : -drawerWidth,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOpen]);

  const handleNavigation = (route: Href<string | object>) => {
    router.push(route);
    onClose();
  };

  const menuItems: MenuItem[] = [
    {
      label: "AI Doctor",
      icon: "medkit-outline",
      route: "/Doctor-Ai/ai-chat-screen",
    },
    {
      label: "Appointments",
      icon: "calendar-outline",
      route: "/appointment/appointments",
    },
    { label: "Lab Orders", icon: "flask-outline", route: "/Lab/lab-order" },
    { label: "Medical Record", icon: "document-outline", route: "/medical" },
    // {
    //   label: "Health History",
    //   icon: "heart-outline",
    //   route: "/health-history",
    // },
    {
      label: "E-Prescription",
      icon: "clipboard-outline",
      route: "/prescription",
    },
    { label: "Feedback", icon: "chatbubble-outline", route: "/feedback" },
    { label: "FAQs", icon: "help-circle-outline", route: "/faqs" },
    {
      label: "Transaction History",
      icon: "time-outline",
      route: "/wallet/transaction-history",
    },
    {
      label: "Terms & Conditions",
      icon: "document-text-outline",
      route: "/privacy/tems-and-conditions",
    },
    {
      label: "Privacy Policy",
      icon: "lock-closed-outline",
      route: "/privacy/privacy-policy",
    },
    {
      label: "Account Settings",
      icon: "settings-outline",
      route: "/profile/edit-profile",
    },
  ];
  const handleLogout = async () => {
    try {
      await logout();
      router.push("/welcome");
    } catch (error) {
      console.log("error", error);
    }
  };
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        zIndex: 50,
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
        onPress={onClose}
      >
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: drawerWidth,
            backgroundColor: "#1E293B",
            transform: [{ translateX }],
            height: "100%",
            paddingHorizontal: 20,
            paddingBottom: 50, // Space at the bottom
          }}
        >
          <ScrollView
            contentContainerStyle={{
              paddingBottom: 50, // Ensure content fits within viewable area
              marginTop: 10,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={{
                alignItems: "center",
                backgroundColor: "#475569",
              }}
              className="flex-row mt-10 mb-5 p-2 rounded-full gap-x-4"
            >
              <UserAvatar
                uri={user?.image ?? null}
                name={user?.userName}
                size={60}
                shape="circle"
              />
              <View>
                <Text
                  style={{ color: "#1FDCC7", fontWeight: "bold" }}
                  className="sm:text-2xl text-base"
                >
                  {user?.userName}
                </Text>
                <Text
                  style={{ color: "#FFFFFF" }}
                  className="sm:text-xl text-sm"
                >
                  +92 {user?.phone}
                </Text>
              </View>
            </View>

            {/* Wallet Section */}
            <TouchableOpacity
              onPress={() => handleNavigation("/(drawer)/(tabs)/WalletScreen")}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 15,
                  marginTop: 10,
                  width: "100%",
                }}
              >
                <Ionicons
                  name="wallet-outline"
                  size={24}
                  color="#FFFFFF"
                  className="sm:hidden"
                />
                <Ionicons
                  name="wallet-outline"
                  size={34}
                  color="#FFFFFF"
                  className="max-sm:hidden"
                />
                <Text
                  style={{ color: "#FFFFFF", marginLeft: 10 }}
                  className="sm:text-3xl text-base"
                >
                  Wallet
                </Text>
                <View
                  style={{
                    marginLeft: "auto",
                    backgroundColor: "#1FDCC7",
                    paddingHorizontal: 12,
                    paddingVertical: 4,
                    borderRadius: 15,
                  }}
                >
                  <Text style={{ color: "#020617", fontWeight: "bold" }}>
                    Rs.300
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 15,
                borderBottomWidth: 1,
                borderBottomColor: "#475569",
                marginBottom: 20,
              }}
              onPress={() => handleNavigation("/profile/Profile")}
            >
              <Ionicons
                name="person-outline"
                size={24}
                color="#FFFFFF"
                className="sm:hidden"
              />
              <Ionicons
                name="person-outline"
                size={34}
                color="#FFFFFF"
                className="max-sm:hidden"
              />
              <Text
                style={{ marginLeft: 15, color: "#FFFFFF" }}
                className="sm:text-3xl text-base color-white"
              >
                Profile
              </Text>
            </TouchableOpacity>

            {/* Menu Items */}
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 10,
                  marginBottom: 10, // Spacing between items
                }}
                onPress={() =>
                  handleNavigation(item.route as Href<string | object>)
                }
              >
                <Ionicons
                  name={item.icon}
                  size={24}
                  color="#FFFFFF"
                  className="sm:hidden"
                />
                <Ionicons
                  name={item.icon}
                  size={34}
                  color="#FFFFFF"
                  className="max-sm:hidden"
                />
                <Text
                  style={{ marginLeft: 15, color: "#FFFFFF" }}
                  className="sm:text-3xl text-base"
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}

            {/* Logout Button */}
            <TouchableOpacity
              style={{
                backgroundColor: "#EF000033",
                padding: 15,
                borderRadius: 10,
                alignItems: "center",
                marginTop: 15,
              }}
              onPress={() => handleLogout()}
            >
              <Text
                style={{
                  color: "#EF0000",
                  fontWeight: "bold",
                }}
              >
                Logout
              </Text>
            </TouchableOpacity>

            {/* App Version */}
            <Link href="/(tabs)/">
              <Text
                style={{ color: "#9CA3AF", marginTop: 20, marginBottom: 50 }}
                className="sm:text-xl text-xs"
              >
                App Version- V2.0.3
              </Text>
            </Link>
          </ScrollView>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

export default CustomDrawer;
