import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ScrollView,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Switch } from "react-native";
import { InteractionManager } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useGlobalContext } from "@/context/GlobalProvider";
import doctor from "@/lib/doctor";
import Toast from "react-native-toast-message";
import { ImageSourcePropType } from "react-native";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const DoctorProfileScreen = () => {
  const [profileImage, setProfileImage] = useState<ImageSourcePropType | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [showFeeModal, setShowFeeModal] = useState(false);
  const [fee, setFee] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [availabilitySaving, setAvailabilitySaving] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const { setDoctorInfo, logout } = useGlobalContext();
  const lastNavRef = useRef<{ key: string; ts: number }>({ key: "", ts: 0 });
  const showSkeleton = useScreenSkeleton();

  const safeNavigate = useCallback((href: string) => {
    const key = href;
    const now = Date.now();
    if (lastNavRef.current.key === key && now - lastNavRef.current.ts < 600) {
      return;
    }
    lastNavRef.current = { key, ts: now };
    InteractionManager.runAfterInteractions(() => {
      const routerAny = router as any;
      if (typeof routerAny.navigate === "function") routerAny.navigate(href);
      else router.push(href as any);
    });
  }, []);

  useEffect(() => {
    (async () => {
      let storeDoctorInfo: any = await AsyncStorage.getItem("doctorInfo");
      storeDoctorInfo = JSON.parse(storeDoctorInfo || "");
      setUserName(storeDoctorInfo?.userName || "");
      if (storeDoctorInfo?.image) {
        setProfileImage({ uri: storeDoctorInfo?.image });
      } else {
        setProfileImage(null);
      }
      setIsAvailable(storeDoctorInfo?.isAvailable ?? true);
      if (storeDoctorInfo?.consultationFee !== undefined && storeDoctorInfo?.consultationFee !== null) {
        setFee(String(storeDoctorInfo.consultationFee));
      }
    })();
  }, []);

  const handleToggleAvailability = async (next: boolean) => {
    setIsAvailable(next);
    setAvailabilitySaving(true);
    try {
      const res: any = await doctor.setAvailability(next);
      if (res) {
        await AsyncStorage.setItem("doctorInfo", JSON.stringify(res));
        setDoctorInfo(res);
      }
      Toast.show({
        type: "success",
        text1: "Updated",
        text2: next ? "You are now Available" : "You are now Not Available",
      });
    } catch (error) {
      console.log("availability update error", error);
      setIsAvailable(!next);
      Toast.show({
        type: "error",
        text1: "Failed",
        text2: "Could not update availability",
      });
    } finally {
      setAvailabilitySaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/welcome");
    } catch (error) {
      console.log("error", error);
    }
  };

  const handleSaveFee = async () => {
    try {
      setSaving(true);
      const val = Number(fee);
      if (isNaN(val) || val < 0) {
        Toast.show({ type: "error", text1: "Invalid fee", text2: "Enter a valid amount" });
        return;
      }

      const stored = await AsyncStorage.getItem("doctorInfo");
      const parsed = stored ? JSON.parse(stored) : null;
      const email = parsed?.email;
      if (!email) {
        Toast.show({ type: "error", text1: "Missing account", text2: "Please sign in again" });
        return;
      }

      const res = await doctor.updateProfile({ email, consultationFee: val });
      if (res) {
        await AsyncStorage.setItem("doctorInfo", JSON.stringify(res));
        setDoctorInfo(res);
        Toast.show({ type: "success", text1: "Updated", text2: "Consultation fee saved" });
        setShowFeeModal(false);
      }
    } catch (error) {
      console.log("fee update error", error);
      Toast.show({ type: "error", text1: "Failed", text2: "Could not save fee" });
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    const parts = (userName || "").trim().split(" ").filter(Boolean);
    if (!parts.length) return "DR";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return showSkeleton ? (<FullScreenSkeleton />) : (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="pt-5 px-6">
          {/* Profile Picture */}
          <View className="items-center mb-8 max-[375px]:mb-4 mt-10">
            <View className="relative">
              {profileImage ? (
                <Image
                  source={profileImage}
                  className="w-[100px] h-[100px] rounded-full"
                />
              ) : (
                <View className="w-[100px] h-[100px] rounded-full bg-[#1E293B] items-center justify-center border border-[#1FDCC7]/40">
                  <Text className="text-white text-3xl font-semibold">
                    {getInitials()}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View className="bg-[#1E293B] rounded-[20px] px-10 py-5 w-full">
            <View className="flex-row items-center justify-between border-b-2 pb-5 border-[#475569]">
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name={isAvailable ? "radio-button-on-outline" : "radio-button-off-outline"}
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name={isAvailable ? "radio-button-on-outline" : "radio-button-off-outline"}
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <View>
                  <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                    Availability
                  </Text>
                  <Text className="text-[#64748b] text-xs sm:text-base">
                    {isAvailable ? "Visible to patients" : "Hidden from patients"}
                  </Text>
                </View>
              </View>
              <Switch
                value={isAvailable}
                onValueChange={handleToggleAvailability}
                disabled={availabilitySaving}
                trackColor={{ false: "#334155", true: "#1FDCC7" }}
                thumbColor={isAvailable ? "#0F172A" : "#94A3B8"}
              />
            </View>
            <TouchableOpacity
              onPress={() => safeNavigate("/doctor-home/doctor-availablity")}
              className="flex-row items-center justify-between pt-5 border-b-2 pb-5 border-[#475569]"
            >
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name="calendar-clear-outline"
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name="calendar-clear-outline"
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                  Availability Schedule
                </Text>
              </View>
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="sm:hidden rotate-45"
              />
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="max-sm:hidden rotate-45"
              />
            </TouchableOpacity>
            <View className="flex-row items-center justify-between pt-5 ">
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name="wallet-outline"
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name="wallet-outline"
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                  Consultation Fee
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowFeeModal(true)}
                className="bg-[#1FDCC7] px-3 py-2 rounded-lg"
              >
                <Text className="text-[#0F172A] font-semibold text-sm">Edit</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* asd */}

          <View className="bg-[#1E293B] rounded-[20px] px-10 py-5 w-full mt-5">
            <TouchableOpacity
              onPress={() => safeNavigate("/doctor-home/account-profile")}
              className="flex-row items-center justify-between border-b-2 pb-5 border-[#475569]"
            >
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name="person-outline"
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name="person-outline"
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                  Account
                </Text>
              </View>
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="sm:hidden rotate-45"
              />
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="max-sm:hidden rotate-45"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => safeNavigate("/doctor-home/doctor-edit-profile")}
              className="flex-row items-center justify-between py-5 border-b-2 border-[#475569]"
            >
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name="settings-outline"
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name="settings-outline"
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                  Settings
                </Text>
              </View>
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="sm:hidden rotate-45"
              />
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="max-sm:hidden rotate-45"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => safeNavigate("/privacy/tems-and-conditions")}
              className="flex-row items-center justify-between border-b-2 py-5 border-[#475569]"
            >
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name="lock-closed-outline"
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name="lock-closed-outline"
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                  Terms & Conditions
                </Text>
              </View>
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="sm:hidden rotate-45"
              />
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="max-sm:hidden rotate-45"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => safeNavigate("/privacy/privacy-policy")}
              className="flex-row items-center justify-between pt-5 "
            >
              <View className="flex-row items-center gap-x-3">
                <Ionicons
                  name="shield-checkmark-outline"
                  color="white"
                  size={24}
                  className="sm:hidden"
                />
                <Ionicons
                  name="shield-checkmark-outline"
                  color="white"
                  size={34}
                  className="max-sm:hidden"
                />
                <Text className="text-[#FFFFFF] sm:text-2xl text-sm">
                  Privacy Policy
                </Text>
              </View>
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="sm:hidden rotate-45"
              />
              <Ionicons
                name="arrow-up-outline"
                color="#475569"
                size={24}
                className="max-sm:hidden rotate-45"
              />
            </TouchableOpacity>
          </View>

          {/* account setting  */}

        <TouchableOpacity
          onPress={() => safeNavigate("/doctor-home/doctor-account-settings")}
          className="flex-row justify-center items-center gap-x-5 bg-[#EF000033] max-w-[600px] w-full mx-auto py-4 sm:mt-10 mt-5 rounded-xl"
        >
            <Ionicons
              name="log-out-outline"
              size={24}
              color="#EF0000"
              className="sm:hidden"
            />
            <Ionicons
              name="log-out-outline"
              size={34}
              color="#EF0000"
              className="max-sm:hidden"
            />
            <Text className="text-[#EF0000] sm:text-2xl text-sm">
              Account Settings
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row justify-center items-center gap-x-5 bg-[#EF000033] max-w-[600px] w-full mx-auto py-4 sm:mt-10 mt-5 rounded-xl"
            onPress={handleLogout}
          >
            <Text className="text-[#EF0000] sm:text-2xl text-sm">Logout</Text>
          </TouchableOpacity>
          <Text className="text-[#475569] sm:text-lg text-[10px] text-center mt-3">
            App Version- V2.0.3
          </Text>
        </View>
      </ScrollView>

      {/* Consultation Fee Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showFeeModal}
        onRequestClose={() => setShowFeeModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 24 : 0}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View className="flex-1 justify-end bg-black/50">
              <View className="bg-[#0F172A] rounded-t-2xl p-6 border border-[#1FDCC7]/20">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-white text-lg font-semibold">Consultation Fee</Text>
                  <TouchableOpacity onPress={() => setShowFeeModal(false)}>
                    <Ionicons name="close" size={24} color="#fff" />
                  </TouchableOpacity>
                </View>
                <Text className="text-slate-300 text-sm mb-3">
                  Set the amount patients will be charged per consultation.
                </Text>
                <TextInput
                  placeholder="Enter amount"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={fee}
                  onChangeText={setFee}
                  className="bg-[#1E293B] text-white rounded-xl px-4 py-3 mb-4"
                />
                <TouchableOpacity
                  disabled={saving}
                  onPress={handleSaveFee}
                  className={`bg-[#1FDCC7] rounded-xl py-3 items-center ${saving ? "opacity-60" : ""}`}
                >
                  <Text className="text-[#0F172A] font-semibold">
                    {saving ? "Saving..." : "Save"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default DoctorProfileScreen;
