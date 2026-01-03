import { useGlobalContext } from "@/context/GlobalProvider";
import { Ionicons } from "@expo/vector-icons";
import { DrawerContentScrollView, DrawerItem } from "@react-navigation/drawer";
import { Href, router, usePathname } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { useCallback, useMemo, useRef } from "react";
import { Text, TouchableOpacity } from "react-native";
import { View } from "react-native";
import { InteractionManager } from "react-native";
import { portalHeaderScreenOptions } from "@/components/navigation/portalHeaderScreenOptions";
import UserAvatar from "@/components/UserAvatar";

interface MenuItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap; // Ensure valid Ionicons names
  route?: string;
  tabScreen?: "index" | "WalletScreen" | "appointments" | "doctorProfile";
}

const menuItems: MenuItem[] = [
  {
    label: "Home",
    icon: "home-outline",
    tabScreen: "index",
  },
  {
    label: "AI Doctor",
    icon: "medkit-outline",
    route: "/Doctor-Ai/ai-chat-screen",
  },
  {
    label: "Pharmacy",
    icon: "bag-handle-outline",
    route: "/products",
  },
  {
    label: "Wishlist",
    icon: "heart-outline",
    route: "/wishlist",
  },
  {
    label: "Cart",
    icon: "cart-outline",
    route: "/cart",
  },
  {
    label: "Appointments",
    icon: "calendar-outline",
    tabScreen: "appointments",
  },
  { label: "Lab Orders", icon: "flask-outline", route: "/Lab/lab-order" },
  //{ label: "Medical Record", icon: "document-outline", route: "/medical" },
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
  {
    label: "Doctor Profile",
    icon: "person-circle-outline",
    tabScreen: "doctorProfile",
  },
];

const stripGroupsAndNormalize = (path: string) => {
  const withoutQuery = path.split("?")[0].split("#")[0];
  const segments = withoutQuery.split("/").filter(Boolean);
  const withoutGroups = segments.filter((segment) => !/^\(.*\)$/.test(segment));
  const normalized = `/${withoutGroups.join("/")}`.replace(/\/+$/, "");
  return normalized.length ? normalized : "/";
};

const CustomDrawerContent = (props: any) => {
  const pathname = usePathname();
  const { user, doctorInfo, logout } = useGlobalContext();
  const lastNavRef = useRef<{ key: string; ts: number }>({ key: "", ts: 0 });

  const activePath = useMemo(
    () => stripGroupsAndNormalize(pathname),
    [pathname],
  );

  const displayItems = useMemo(() => {
    if (doctorInfo) {
      // Explicitly select and order items for doctors
      const home = menuItems.find(item => item.label === "Home");
      const appointments = menuItems.find(item => item.label === "Appointments");
      const profile = menuItems.find(item => item.label === "Doctor Profile");
      const settings = menuItems.find(item => item.label === "Account Settings");
      const doctorSettings = settings
        ? { ...settings, route: "/doctor-home/doctor-account-settings", tabScreen: undefined }
        : undefined;

      return [home, appointments, profile, doctorSettings].filter((item): item is MenuItem => !!item);
    }
    // Filter items for patients (hide Doctor Profile)
    return menuItems.filter(item => item.label !== "Doctor Profile");
  }, [doctorInfo]);

  const navigateFromDrawer = useCallback(
    (target: { href?: Href<string | object>; tabScreen?: MenuItem["tabScreen"] }) => {
      props?.navigation?.closeDrawer?.();

      const key = target.tabScreen
        ? `tab:${target.tabScreen}`
        : `href:${String(target.href ?? "")}`;
      const now = Date.now();
      if (lastNavRef.current.key === key && now - lastNavRef.current.ts < 600) {
        return;
      }
      lastNavRef.current = { key, ts: now };

      InteractionManager.runAfterInteractions(() => {
        if (target.tabScreen) {
          props?.navigation?.navigate?.("(tabs)", { screen: target.tabScreen });
          return;
        }

        if (!target.href) return;
        const routerAny = router as any;
        if (typeof routerAny.navigate === "function") routerAny.navigate(target.href);
        else router.push(target.href as any);
      });
    },
    [props],
  );

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/welcome");
    } catch (error) {
      console.log("error", error);
    }
  };

  const displayProfile = user ?? doctorInfo;
  if (!displayProfile) return null;

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ backgroundColor: '#0F172A', flexGrow: 1, padding: 0 }}>
      <TouchableOpacity
        style={{
          alignItems: "center",
          backgroundColor: "rgba(31, 220, 199, 0.1)",
          borderWidth: 1,
          borderColor: "rgba(31, 220, 199, 0.3)",
        }}
        className="flex-row mt-3 mb-5 p-2 rounded-full gap-x-4 mx-3"
        activeOpacity={0.85}
        onPress={() => {
          const destination = doctorInfo
            ? "/doctor-home/doctor-edit-profile"
            : "/profile/edit-profile";
          if (activePath === destination) {
            props?.navigation?.closeDrawer?.();
            return;
          }
          navigateFromDrawer({ href: destination });
        }}
      >
        <UserAvatar
          uri={(displayProfile as any)?.image ?? null}
          name={(displayProfile as any)?.userName ?? (displayProfile as any)?.fullName}
          size={60}
          shape="circle"
        />
        <View>
          <Text
            style={{ color: "#1FDCC7", fontWeight: "bold" }}
            className="sm:text-2xl text-base"
          >
            {(displayProfile as any)?.userName ?? (displayProfile as any)?.fullName ?? "Profile"}
          </Text>
          {(user?.phone || (displayProfile as any)?.email) ? (
            <Text style={{ color: "#94A3B8" }} className="sm:text-xl text-sm">
              {user?.phone ? `+92 ${user?.phone}` : (displayProfile as any)?.email}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
      {displayItems.map((item) => (
        <DrawerItem
          key={item.label}
          icon={({ color, size }) => (
            <Ionicons
              name={item.icon}
              size={size}
              color={(() => {
                const destination = item.tabScreen
                  ? item.tabScreen === "index"
                    ? "/"
                    : `/${item.tabScreen}`
                  : stripGroupsAndNormalize(item.route ?? "");
                return activePath === destination ? "#1FDCC7" : "#94A3B8";
              })()}
            />
          )}
          label={item.label}
          labelStyle={[{
            color: (() => {
              const destination = item.tabScreen
                ? item.tabScreen === "index"
                  ? "/"
                  : `/${item.tabScreen}`
                : stripGroupsAndNormalize(item.route ?? "");
              return activePath === destination ? "#1FDCC7" : "#E2E8F0";
            })(),
            fontWeight: (() => {
              const destination = item.tabScreen
                ? item.tabScreen === "index"
                  ? "/"
                  : `/${item.tabScreen}`
                : stripGroupsAndNormalize(item.route ?? "");
              return activePath === destination ? "600" : "normal";
            })()
          }]}
          style={{
            backgroundColor: (() => {
              const destination = item.tabScreen
                ? item.tabScreen === "index"
                  ? "/"
                  : `/${item.tabScreen}`
                : stripGroupsAndNormalize(item.route ?? "");
              return activePath === destination ? "rgba(31, 220, 199, 0.15)" : "transparent";
            })(),
            borderLeftWidth: (() => {
              const destination = item.tabScreen
                ? item.tabScreen === "index"
                  ? "/"
                  : `/${item.tabScreen}`
                : stripGroupsAndNormalize(item.route ?? "");
              return activePath === destination ? 3 : 0;
            })(),
            borderLeftColor: "#1FDCC7",
            marginVertical: 2,
          }}
          onPress={() => {
            if (item.tabScreen) {
              const destination =
                item.tabScreen === "index" ? "/" : `/${item.tabScreen}`;
              if (activePath === destination) {
                props?.navigation?.closeDrawer?.();
                return;
              }
              navigateFromDrawer({ tabScreen: item.tabScreen });
              return;
            }

            const destination = stripGroupsAndNormalize(item.route ?? "");
            if (activePath === destination) {
              props?.navigation?.closeDrawer?.();
              return;
            }
            navigateFromDrawer({ href: item.route as Href<string | object> });
          }}
        />
      ))}
      <TouchableOpacity
        style={{
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          borderWidth: 1,
          borderColor: "rgba(239, 68, 68, 0.3)",
          padding: 15,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 15,
        }}
        className="mx-3"
        onPress={() => handleLogout()}
      >
        <Text
          style={{
            color: "#EF4444",
            fontWeight: "bold",
          }}
        >
          Logout
        </Text>
      </TouchableOpacity>

      {/* App Version */}
      <Text
        style={{ color: "#64748B", marginTop: 20, marginBottom: 20 }}
        className="sm:text-xl text-xs mx-3 text-center"
      >
        App Version- V2.0.3
      </Text>
    </DrawerContentScrollView>
  );
};

export default function Layout() {
  const { user } = useGlobalContext();

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: true,
        swipeEnabled: false,
        ...portalHeaderScreenOptions,
        drawerStyle: {
          backgroundColor: "#1E293B",
          width: 300, // Optional: wider drawer for better visibility
        },
        drawerContentStyle: {
          backgroundColor: "#1E293B",
        },
        drawerActiveBackgroundColor: "rgba(31, 220, 199, 0.15)",
        drawerActiveTintColor: "#1FDCC7",
        drawerInactiveTintColor: "#94A3B8",
        drawerStatusBarAnimation: "fade",
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          headerShown: false,
          drawerStatusBarAnimation: "fade",
          drawerContentStyle: {
            backgroundColor: "#1E293B"
          }
        }}
      />
      <Drawer.Screen
        name="doctors"
        options={{
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="doctor-home"
        options={{
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="products"
        options={{
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="appointment"
        options={{
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Lab"
        options={{
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="feedback"
        options={{
          headerShown: false,
        }}
      />
    </Drawer>
  );
}
