import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Williams } from "@/assets/images";
import doctor from "@/lib/doctor";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Loader from "@/components/loader";
import { InteractionManager } from "react-native";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const AccountProfile = () => {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [profileImage, setProfileImage] = useState(Williams);
  const [isLoading, setIsLoading] = useState(false);
  const lastNavRef = useRef<{ key: string; ts: number }>({ key: "", ts: 0 });
  const showSkeleton = useScreenSkeleton();

  const safeNavigate = useCallback(
    (href: string) => {
      const now = Date.now();
      if (lastNavRef.current.key === href && now - lastNavRef.current.ts < 600) return;
      lastNavRef.current = { key: href, ts: now };
      InteractionManager.runAfterInteractions(() => {
        const routerAny = router as any;
        if (typeof routerAny.navigate === "function") routerAny.navigate(href);
        else router.push(href as any);
      });
    },
    [router],
  );

  const handlerGetProfile = useCallback(async (email: string) => {
    try {
      setIsLoading(true);
      const res: any = await doctor.getProfile(email);
      if (res) {
        setUserProfile(res);
        if (res?.image) setProfileImage({ uri: res.image });
      }
    } catch (error: any) {
      // Handle error
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleGetUser = useCallback(async () => {
    const stored = await AsyncStorage.getItem("doctorInfo");
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored);
      const email = parsed?.email;
      if (typeof email === "string" && email.trim()) {
        await handlerGetProfile(email.trim());
      }
    } catch {
      // ignore invalid stored JSON
    }
  }, [handlerGetProfile]);

  useEffect(() => {
    void handleGetUser();
  }, [handleGetUser]);

  return showSkeleton ? (<FullScreenSkeleton />) : (
    <View className="flex-1 bg-[#0F172A] pt-7">
      {/* Scrollable Content */}
      {isLoading && <Loader/>}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 28 }}
      >
        {/* Profile Section */}
        <View className="items-center mb-8">
          <Image
            source={profileImage} // Replace with the actual profile image URL
            className="rounded-full sm:w-[200px] sm:h-[200px] w-[100px] h-[100px]"
          />
          <Text className="text-white sm:text-2xl text-xl font-semibold mt-4">
            {userProfile?.userName}
          </Text>
          <TouchableOpacity 
            className="mt-2 flex-row items-center px-4 py-2 border-2 border-[#1FDCC7] rounded-full"
            onPress={() => safeNavigate("/doctor-home/doctor-edit-profile")}>
            <Feather
              name="edit"
              size={18}
              color="#1FDCC7"
              className="sm:hidden"
            />
            <Feather
              name="edit"
              size={26}
              color="#1FDCC7"
              className="max-sm:hidden"
            />
            <Text className="text-[#1FDCC7] sm:text-xl text-sm font-semibold ml-2">
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* Profile Information */}
        <Text className="text-[#FFFFFF] sm:text-2xl text-lg font-semibold mb-4">
          Profile Information
        </Text>
        <View className="bg-[#1E293B] p-4 rounded-lg space-y-3 mb-6">
          <ProfileInfo label="Full Name" value={userProfile?.userName} />
          <ProfileInfo
            label="Date of Birth"
            value={userProfile?.dob ? String(userProfile.dob) : "-"}
          />
          <ProfileInfo label="Gender" value={userProfile?.gender} />
          <ProfileInfo
            label="Phone Number"
            value={userProfile?.phone}
            isLast={true}
          />
        </View>

        {/* Additional Information */}
        <Text className="text-[#FFFFFF] sm:text-2xl text-lg font-semibold mb-4">
          Additional Information
        </Text>
        <View className="bg-[#1E293B] p-4 rounded-lg space-y-3 mb-6">
          <ProfileInfo
            label="Medical License Number"
            value={userProfile?.medicalLicenseNumber}
          />
          <ProfileInfo
            label="Consultation Fee"
            value={
              userProfile?.consultationFee !== undefined &&
              userProfile?.consultationFee !== null
                ? `PKR ${userProfile?.consultationFee}`
                : "-"
            }
          />
          <ProfileInfo
            label="Years of Experience"
            value={String(userProfile?.yearsOfExperience ?? "-")}
          />
          <ProfileInfo
            label="Specialisation"
            value={userProfile?.specialisation}
          />
          <ProfileInfo
            label="Education Qualification"
            value={userProfile?.educationalQualifications}
          />
          <ProfileInfo
            label="Certifications"
            value={userProfile?.certifications.map(
              (certification: any) => certification
            )}
          />
          <ProfileInfo label="Language Spoken" value={userProfile?.languages} />
          <ProfileInfo
            label="Biography"
            value={userProfile?.biography}
            isLast={true}
          />
        </View>

        {/* Social Links */}
        <Text className="text-[#FFFFFF] sm:text-2xl text-lg font-semibold mb-4">
          Social Links
        </Text>
        <View className="bg-[#1E293B] p-4 rounded-lg space-y-3 mb-6">
          {userProfile?.socialLinks.map((socialLink: any, index: number) => (
            <ProfileInfo label="Link 1" value={socialLink} isLink={true} />
          ))}
        </View>

        {/* Delete Profile Button */}
        <TouchableOpacity className="bg-[#EF000033] sm:py-5 py-3 rounded-2xl flex-row items-center justify-center max-w-[600px] w-full mx-auto">
          <Ionicons
            name="trash-outline"
            size={20}
            color="#EF0000"
            className="sm:hidden"
          />
          <Ionicons
            name="trash-outline"
            size={30}
            color="#EF0000"
            className="max-sm:hidden"
          />
          <Text className="text-[#EF0000] sm:text-2xl text-base font-semibold ml-2">
            Delete Profile
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const ProfileInfo = ({
  label,
  value,
  isLink = false,
  isLast = false,
}: {
  label: string;
  value: string;
  isLink?: boolean;
  isLast?: boolean;
}) => (
  <View
    className={`flex-row justify-between items-center py-4 ${
      isLast ? "" : "border-b-2 border-[#47556945]"
    } rounded-3xl`}
  >
    <Text className="text-[#9CA3AF] sm:text-2xl text-base">{label}</Text>
    <Text
      className={`sm:text-2xl text-base ${
        isLink ? "text-[#1FDCC7]" : "text-white"
      } font-semibold`}
    >
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  input: {
    color: "white",
    fontSize: 16,
    flex: 1,
  },
});

export default AccountProfile;
