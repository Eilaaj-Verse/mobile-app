import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DropDownPicker from "react-native-dropdown-picker";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { MediaType } from "expo-image-picker";
import UserAvatar from "@/components/UserAvatar";

import { useGlobalContext } from "@/context/GlobalProvider";
import { formatDob } from "@/utils/profile";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Formik, FormikHelpers } from "formik";
import * as Yup from "yup";
import UserService from "../../../lib/user";
import AzureService from "../../../utils/azure";
import Loader from "@/components/loader";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import EditProfileSkeleton from "@/components/skeleton/EditProfileSkeleton";
import Toast from "react-native-toast-message";

interface FormValues {
  fullName: string;
  birthDate: Date;
  gender: string;
  phoneNumber: string;
}

const EditProfileScreen = () => {
  const { user, setUser } = useGlobalContext();

  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [genderOpen, setGenderOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const showSkeleton = useScreenSkeleton();
  useEffect(() => {
    if (user?.dob) {
      setDate(new Date(user.dob));
    }
  }, [user]);
  const genderOptions = [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Other", value: "Other" },
  ];

  const CustomArrowDown = () => (
    <Ionicons name="chevron-down" size={20} color="#fff" />
  );

  const CustomArrowUp = () => (
    <Ionicons name="chevron-up" size={20} color="#fff" />
  );

  const requestGalleryPermission = async (): Promise<boolean> => {
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert("Sorry, we need camera roll permissions to make this work!");
        return false;
      }
      return true;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestGalleryPermission();

    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",

        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled) {
        setProfileImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      alert("Error picking image. Please try again.");
    }
  };

  const onDateChange = (event: any, setFieldValue: any, selectedDate?: Date) => {
    if (event.type === "set") {
      setShowDatePicker(false); // Close the date picker
      const currentDate = selectedDate || date;
      setDate(currentDate); // Update the local state
      setFieldValue("birthDate", currentDate); // Update Formik field value
    } else {
      setShowDatePicker(false); // Close the date picker if canceled
    }
  };

  const validationSchema = Yup.object({
    fullName: Yup.string().required("Full Name is required"),
    birthDate: Yup.date().required("Date of Birth is required"),
    gender: Yup.string().required("Gender is required"),
    phoneNumber: Yup.string().required("Phone Number is required"),
  });

  const handleSubmit = async (
    values: FormValues,
    { setSubmitting }: FormikHelpers<FormValues>
  ) => {
    try {
      setLoading(true);
      const formData = {
        ...values,
        birthDate: date,
      };

      // Prepare the profile image
      let uploadedImageUrl: string | null = null;
      const isLocalImage =
        typeof profileImageUri === "string" &&
        profileImageUri.length > 0 &&
        !profileImageUri.startsWith("http://") &&
        !profileImageUri.startsWith("https://");

      if (isLocalImage && profileImageUri) {
        const fileName =
          profileImageUri.split("/").pop() ||
          `user-profile-${Math.random().toString(16).slice(2)}.jpg`;
        uploadedImageUrl = await AzureService.uploadFromUri({
          uri: profileImageUri,
          fileName,
          fallbackContentType: "image/jpeg",
        });
      }

      const obj: any = {
        _id: user?._id,
        userName: formData.fullName,
        dob: formData.birthDate,
        phone: formData.phoneNumber,
        gender: formData.gender,
      };
      if (uploadedImageUrl) {
        obj.image = uploadedImageUrl;
      }

      // Update user profile
      const res = await UserService.updateProfile(obj);
      if (!res) {
        throw new Error("Failed to update profile. Please try again.");
      }
      if (res) {
        await UserService.updateUserProfileStateInApp(res, setUser);
        Toast.show({
          type: "success",
          text1: "Profile updated",
          text2: "Your changes have been saved.",
        });
      }

      setSubmitting(false);
      setLoading(false);
    } catch (error: any) {
      const message =
        error?.userMessage ||
        (error?.status === 401
          ? "Session expired. Please sign in again."
          : error instanceof Error
            ? error.message
            : String(error));
      console.error("Error uploading image or updating profile:", message);
      alert(message || "Failed to save profile. Please try again.");
      setSubmitting(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user?.image) {
      setProfileImageUri(user.image);
      return;
    }
    setProfileImageUri(null);
  }, [user]);

  if (showSkeleton) return <EditProfileSkeleton />;

  return (
    <View className="flex-1 bg-[#020617] px-5 pt-10">
      {loading && <Loader />}

      <Formik
        initialValues={{
          fullName: user?.userName || "",
          birthDate: user?.dob ? new Date(user.dob) : new Date(),
          gender: user?.gender || "Male",
          phoneNumber: user?.phone || "",
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({
          values,
          handleChange,
          handleBlur,
          handleSubmit,
          errors,
          touched,
          submitCount,
          setFieldValue,
        }) => (
          <>
            {/* Profile Picture */}
            <View className="items-center mb-8 max-[375px]:mb-4">
              <View className="relative">
                <UserAvatar
                  uri={profileImageUri ?? null}
                  name={values.fullName || user?.userName}
                  shape="circle"
                  className="w-[100px] h-[100px]"
                />
                <TouchableOpacity
                  onPress={pickImage}
                  className="absolute bottom-0 right-0 bg-[#1FDCC7] p-2 rounded-full"
                >
                  <Ionicons name="camera-outline" size={16} color="#020617" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Full Name Field */}
            <View className="mb-4">
              <Text className="text-[#1E293B] text-sm">Full Name</Text>
              <TextInput
                value={values.fullName}
                onChangeText={handleChange("fullName")}
                onBlur={handleBlur("fullName")}
                className="bg-transparent border-2 border-[#1E293B] text-white rounded-lg px-4 py-3 mt-1"
              />
              {(touched.fullName || submitCount > 0) && errors.fullName && (
                <Text className="text-red-500 text-xs">{errors.fullName}</Text>
              )}
            </View>

            {/* Date of Birth */}
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              className="flex-row items-center bg-gray-800 rounded-[30px] mb-3"
            >
              <TextInput
                placeholder="Date of Birth"
                placeholderTextColor="#475569"
                editable={false}
                value={formatDob(date)}
                className="flex-1 text-white p-3 py-4 text-xl max-[475px]:text-base"
              />
              <Ionicons
                name="calendar"
                size={24}
                color="#fff"
                style={{ marginRight: 12 }}
              />
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onChange={(event, selectedDate) =>
                  onDateChange(event, setFieldValue, selectedDate)
                }
              />
            )}

            {/* Gender Dropdown */}
            <View className="mb-4 z-20">
              <Text className="text-[#1E293B] text-sm">Gender</Text>
              <DropDownPicker
                open={genderOpen}
                value={values.gender}
                items={genderOptions}
                setOpen={setGenderOpen}
                setValue={(next) => {
                  const resolved =
                    typeof next === "function" ? next(values.gender) : next;
                  setFieldValue("gender", resolved);
                }}
                placeholder="Select Gender"
                style={{
                  backgroundColor: "transparent",
                  borderColor: "#1E293B",
                }}
                textStyle={{ color: "#FFFFFF" }}
                dropDownContainerStyle={{
                  backgroundColor: "#1E293B",
                  borderColor: "#1E293B",
                }}
                ArrowUpIconComponent={CustomArrowUp}
                ArrowDownIconComponent={CustomArrowDown}
              />
              {(touched.gender || submitCount > 0) && errors.gender && (
                <Text className="text-red-500 text-xs">{errors.gender}</Text>
              )}
            </View>

            {/* Phone Number Field */}
            <View className="mb-8">
              <Text className="text-[#1E293B] text-sm">Phone Number</Text>
              <TextInput
                value={values.phoneNumber}
                onChangeText={handleChange("phoneNumber")}
                onBlur={handleBlur("phoneNumber")}
                className="bg-transparent border-2 border-[#1E293B] text-white rounded-lg px-4 py-3 mt-1"
              />
              {(touched.phoneNumber || submitCount > 0) && errors.phoneNumber && (
                <Text className="text-red-500 text-xs">
                  {errors.phoneNumber}
                </Text>
              )}
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={() => handleSubmit()}
              className="bg-[#1FDCC7] rounded-lg py-4"
            >
              <Text className="text-center text-[#020617] font-semibold text-lg">
                Save
              </Text>
            </TouchableOpacity>
          </>
        )}
      </Formik>
    </View>
  );
};

export default EditProfileScreen;
