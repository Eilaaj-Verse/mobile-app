/** @format */

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  GestureResponderEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRouter } from "expo-router";
import { Formik } from "formik";
import * as Yup from "yup";
import { useGlobalContext } from "@/context/GlobalProvider";
import DoctorService from "../../lib/doctor";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator } from "react-native-paper";
import { Alert } from "react-native";
import AzureService from "../../utils/azure";
import * as ImageManipulator from "expo-image-manipulator";
import StatusModal from "@/components/StatusModal";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { makeRequest } from "@/utils/axios";

interface FormValues {
  licenseNumber: string;
  clinicName: string;
  languages: string;
  biography: string;
  link1: string;
  link2: string;
  specialisation: string;
  education: string;
  certification: string;
  experienceYears: string;
  consultationFee: string;
}

const DetailsForm: React.FC = () => {
  const [categoriesModalVisible, setCategoriesModalVisible] = useState(false);
  const [educationModalVisible, setEducationModalVisible] = useState(false);
  const [certificationModalVisible, setCertificationModalVisible] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const { doctorSignupData, setDoctorSignupData } = useGlobalContext();
  const [specialisationOptions, setSpecialisationOptions] = useState<string[]>([]);
  const [specialisationLoading, setSpecialisationLoading] = useState(false);
  const [specialisationError, setSpecialisationError] = useState<string | null>(null);

  const navigation = useNavigation();
  const router = useRouter();
  const showSkeleton = useScreenSkeleton();

  const data = {
    education: ["MBBS", "MD", "PhD"],
    certification: ["BLS", "ACLS", "PALS"],
  };

  useEffect(() => {
    let mounted = true;
    const loadSpecialisations = async () => {
      setSpecialisationLoading(true);
      try {
        const res = await makeRequest<{ data?: Array<{ name?: string }> }>({
          url: "/specialisations",
          method: "GET",
        });
        if (!mounted) return;
        const names = (res?.data || [])
          .map((x) => String(x?.name || "").trim())
          .filter(Boolean);
        const unique = Array.from(new Set(names));
        setSpecialisationOptions(unique);
        setSpecialisationError(
          unique.length ? null : "No categories available. Please contact support.",
        );
      } catch (e: any) {
        if (!mounted) return;
        setSpecialisationOptions([]);
        setSpecialisationError(
          "Failed to load categories. Please try again later.",
        );
      } finally {
        if (mounted) setSpecialisationLoading(false);
      }
    };
    loadSpecialisations();
    return () => {
      mounted = false;
    };
  }, []);

  const uploadProfileImage = async (): Promise<string | undefined> => {
    const uri = doctorSignupData?.profileImageUri;
    if (!uri) return undefined;

    // If already uploaded (URL), reuse it
    if (uri.startsWith("http")) {
      return uri;
    }

    try {
      const toWebp = async () => {
        try {
          const manipulated = await ImageManipulator.manipulateAsync(
            uri,
            [],
            { compress: 0.8, format: ImageManipulator.SaveFormat.WEBP }
          );
          return { uri: manipulated.uri, mimeType: "image/webp" as string };
        } catch (err) {
          console.log("WEBP conversion failed, falling back to original", err);
          return { uri, mimeType: "image/jpeg" as string };
        }
      };

      const { uri: uploadUri, mimeType } = await toWebp();
      const fileName =
        uploadUri.split("/").pop() || `doctor-profile-${Date.now()}.webp`;
      const uploadedUrl = await AzureService.uploadFromUri({
        uri: uploadUri,
        fileName,
        contentType: mimeType,
        fallbackContentType: "image/jpeg",
      });

      return uploadedUrl;
    } catch (error: any) {
      const message =
        error?.message || "Could not upload profile photo. Please try again.";
      console.error("Profile image upload failed", message);
      Alert.alert(
        "Upload failed",
        message
      );
      throw error;
    }
  };

  const validationSchema = Yup.object().shape({
    licenseNumber: Yup.string()
      .required("Medical license number is required")
      .min(6, "License number must be at least 6 characters"),
    languages: Yup.string().required("Languages Spoken is required"),
    biography: Yup.string().required("Biography is required"),
    clinicName: Yup.string().notRequired(),
    experienceYears: Yup.number()
      .typeError("Experience must be a number")
      .min(0, "Experience cannot be negative")
      .max(80, "Please enter a valid experience")
      .required("Experience is required"),
    consultationFee: Yup.number()
      .typeError("Consultation fee must be a number")
      .min(0, "Consultation fee cannot be negative")
      .required("Consultation fee is required"),
    link1: Yup.string().url("Enter a valid URL"),
    link2: Yup.string().url("Enter a valid URL"),
    specialisation: Yup.string().required("Category is required"),
    education: Yup.string().required("Education Qualification is required"),
    certification: Yup.string().required("Certification is required"),
  });

  const renderModal = (
    visible: boolean,
    setVisible: React.Dispatch<React.SetStateAction<boolean>>,
    title: string,
    options: string[],
    field: keyof FormValues,
    setFieldValue: (field: string, value: any) => void,
    setFieldTouched: (field: string, touched?: boolean, shouldValidate?: boolean) => void
  ) => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={() => setVisible(false)}
      className="h-full"
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => setVisible(false)}
        className="flex-1 justify-end bg-opacity-50"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      >
        <TouchableOpacity
          activeOpacity={1}
          className="bg-[#1E293B] rounded-t-lg p-4"
          onPress={(event: GestureResponderEvent) => event.stopPropagation()}
          style={{ maxHeight: "70%" }}
        >
          <Text className="text-white text-xl font-bold mb-4">{title}</Text>
          <ScrollView>
            {options.map((item) => (
              <TouchableOpacity
                key={item}
                onPress={() => {
                  setFieldValue(field, item);
                  setFieldTouched(field, true, false);
                  setVisible(false);
                }}
                className="p-4 border-b border-gray-700"
              >
                <Text className="text-white text-center">{item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={() => setVisible(false)} className="p-4">
            <Text className="text-center text-red-500">Cancel</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );

  const handleSubmit = async (values: FormValues) => {
    setIsLoading(true);
    try {
      if (!doctorSignupData) {
        Alert.alert("Missing info", "Please complete your basic details first.");
        return;
      }
      const storedData = doctorSignupData as any;
      const { fullName, email, password } = storedData;
      const rawPhoneNumber = String(storedData.phoneNumber || "").trim();
      const sanitizedPhoneNumber = rawPhoneNumber.replace(/[^0-9]/g, "");
      const selectedCountryCode = storedData.countryCode || "";
      const phoneWithCode = selectedCountryCode
        ? `${selectedCountryCode}${sanitizedPhoneNumber}`
        : sanitizedPhoneNumber;
      if (!fullName || !email || !sanitizedPhoneNumber || !password) {
        Alert.alert(
          "Missing info",
          "Please complete your basic details (name, email, phone and password) first."
        );
        return;
      }
      // pick final specialisation value
      const specialisation = values.specialisation;

      if (!specialisation) {
        Alert.alert("Missing info", "Please select your category.");
        return;
      }

      let profileImageUrl: string | undefined;
      try {
        profileImageUrl = await uploadProfileImage();
      } catch (uploadError) {
        return;
      }

      // Send payload in the shape `DoctorService.signUp` expects (DoctorSignUpForm).
      const res = await DoctorService.signUp({
        fullName,
        email,
        phoneNumber: phoneWithCode,
        password,
        gender: (doctorSignupData as any).gender,
        dateOfBirth: (doctorSignupData as any).dateOfBirth,
        image: profileImageUrl,
        biography: values.biography,
        education: values.education,
        experienceYears: values.experienceYears,
        specialisation,
        licenseNumber: values.licenseNumber,
        clinicName: values.clinicName,
        languages: values.languages,
        certifications: values.certification ? [values.certification] : [],
        socialLinks: [values.link1, values.link2].filter(Boolean),
        consultationFee: values.consultationFee ? Number(values.consultationFee) : undefined,
      });

      console.log("responses =>", res);

      if (res?.data) {
        setSuccessVisible(true);
      } else {
        Alert.alert("Error", "Something went wrong. Please try again.");
      }
    } catch (e: any) {
      console.error("Sign-up failed", e);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Something went wrong. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  return showSkeleton ? (<FullScreenSkeleton />) : (
    <SafeAreaView className="bg-[#0B0F1E] flex-1 items-center">
      <StatusModal
        visible={successVisible}
        variant="success"
        title="Application Submitted"
        message="Your request has been received and is awaiting admin approval."
        primaryLabel="Okay"
        dismissible={false}
        onPrimary={() => {
          setSuccessVisible(false);
          setDoctorSignupData(null);
          router.replace("/Doctor-SignIn/sign-in");
        }}
      />
      <ScrollView
        className="w-full"
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <View className="flex-row items-center justify-between w-full px-6 mt-6">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-semibold">Details</Text>
          <TouchableOpacity
            onPress={() => router.push("/Doctor-SignIn/sign-in")}
          >
            <Text className="text-[#1FDCC7]">Sign In</Text>
          </TouchableOpacity>
        </View>

        <Formik
          initialValues={{
            licenseNumber: "",
            clinicName: "",
            languages: "",
            biography: "",
            link1: "",
            link2: "",
            specialisation: "",
            education: "",
            certification: "",
            experienceYears: "",
            consultationFee: "",
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            setFieldTouched,
            values,
            errors,
            touched,
            submitCount,
          }) => (
            <View className="w-full max-w-[500px] px-6 mt-8 mx-auto gap-y-4">
              {/* License Number */}
              <TextInput
                placeholder="Medical license number"
                placeholderTextColor="#475569"
                value={values.licenseNumber}
                onChangeText={handleChange("licenseNumber")}
                onBlur={handleBlur("licenseNumber")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />
              {(touched.licenseNumber || submitCount > 0) && errors.licenseNumber && (
                <Text style={styles.errorText}>{errors.licenseNumber}</Text>
              )}

              {/* Clinic Name */}
              <TextInput
                placeholder="Clinic / Hospital name (optional)"
                placeholderTextColor="#475569"
                value={values.clinicName}
                onChangeText={handleChange("clinicName")}
                onBlur={handleBlur("clinicName")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />

              {/* Categories */}
              <TouchableOpacity
                onPress={() => setCategoriesModalVisible(true)}
                disabled={specialisationLoading || !specialisationOptions.length}
                className="flex-row items-center bg-[#1E293B] p-4 rounded-[20px]"
                style={{
                  opacity:
                    specialisationLoading || !specialisationOptions.length ? 0.6 : 1,
                }}
              >
                <Text className="flex-1 text-white text-base">
                  {values.specialisation ||
                    (specialisationLoading
                      ? "Loading categories..."
                      : "Category")}
                </Text>
                <Ionicons name="caret-down-outline" size={18} color="#fff" />
              </TouchableOpacity>
              {(touched.specialisation || submitCount > 0) &&
                errors.specialisation && (
                  <Text style={styles.errorText}>{errors.specialisation}</Text>
                )}
              {specialisationError && (
                <Text style={styles.errorText}>{specialisationError}</Text>
              )}

              {/* Education */}
              <TouchableOpacity
                onPress={() => setEducationModalVisible(true)}
                className="flex-row items-center bg-[#1E293B] p-4 rounded-[20px]"
              >
                <Text className="flex-1 text-white text-base">
                  {values.education || "Education Qualification"}
                </Text>
                <Ionicons name="caret-down-outline" size={18} color="#fff" />
              </TouchableOpacity>
              {(touched.education || submitCount > 0) && errors.education && (
                <Text style={styles.errorText}>{errors.education}</Text>
              )}

              {/* Certification */}
              <TouchableOpacity
                onPress={() => setCertificationModalVisible(true)}
                className="flex-row items-center bg-[#1E293B] p-4 rounded-[20px]"
              >
                <Text className="flex-1 text-white text-base">
                  {values.certification || "Certifications"}
                </Text>
                <Ionicons name="caret-down-outline" size={18} color="#fff" />
              </TouchableOpacity>
              {(touched.certification || submitCount > 0) && errors.certification && (
                <Text style={styles.errorText}>{errors.certification}</Text>
              )}

              {/* Modals */}
              {renderModal(
                categoriesModalVisible,
                setCategoriesModalVisible,
                "Select Category",
                specialisationOptions,
                "specialisation",
                setFieldValue,
                setFieldTouched
              )}
              {renderModal(
                educationModalVisible,
                setEducationModalVisible,
                "Select Education Qualification",
                data.education,
                "education",
                setFieldValue,
                setFieldTouched
              )}
              {renderModal(
                certificationModalVisible,
                setCertificationModalVisible,
                "Select Certification",
                data.certification,
                "certification",
                setFieldValue,
                setFieldTouched
              )}

              {/* Years of Experience */}
              <TextInput
                placeholder="Years of experience"
                placeholderTextColor="#475569"
                keyboardType="numeric"
                value={values.experienceYears}
                onChangeText={handleChange("experienceYears")}
                onBlur={handleBlur("experienceYears")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />
              {(touched.experienceYears || submitCount > 0) && errors.experienceYears && (
                <Text style={styles.errorText}>{errors.experienceYears}</Text>
              )}

              {/* Consultation Fee */}
              <TextInput
                placeholder="Consultation Fee (PKR)"
                placeholderTextColor="#475569"
                keyboardType="numeric"
                value={values.consultationFee}
                onChangeText={handleChange("consultationFee")}
                onBlur={handleBlur("consultationFee")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />
              {(touched.consultationFee || submitCount > 0) && errors.consultationFee && (
                <Text style={styles.errorText}>{errors.consultationFee}</Text>
              )}

              {/* Languages */}
              <TextInput
                placeholder="Languages Spoken"
                placeholderTextColor="#475569"
                value={values.languages}
                onChangeText={handleChange("languages")}
                onBlur={handleBlur("languages")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />
              {(touched.languages || submitCount > 0) && errors.languages && (
                <Text style={styles.errorText}>{errors.languages}</Text>
              )}

              {/* Biography */}
              <TextInput
                placeholder="Biography"
                placeholderTextColor="#475569"
                multiline
                numberOfLines={4}
                value={values.biography}
                onChangeText={handleChange("biography")}
                onBlur={handleBlur("biography")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
                style={{ height: 100 }}
              />
              {(touched.biography || submitCount > 0) && errors.biography && (
                <Text style={styles.errorText}>{errors.biography}</Text>
              )}

              {/* Social Links */}
              <Text className="text-white mt-4">Social Links</Text>
              <TextInput
                placeholder="Link 1"
                placeholderTextColor="#475569"
                value={values.link1}
                onChangeText={handleChange("link1")}
                onBlur={handleBlur("link1")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />
              {(touched.link1 || submitCount > 0) && errors.link1 && (
                <Text style={styles.errorText}>{errors.link1}</Text>
              )}

              <TextInput
                placeholder="Link 2"
                placeholderTextColor="#475569"
                value={values.link2}
                onChangeText={handleChange("link2")}
                onBlur={handleBlur("link2")}
                className="bg-[#1E293B] text-white p-4 rounded-[20px] text-base"
              />
              {(touched.link2 || submitCount > 0) && errors.link2 && (
                <Text style={styles.errorText}>{errors.link2}</Text>
              )}

              {/* Submit Button */}
              <TouchableOpacity
                className={`bg-[#1FDCC7] mt-8 rounded-[20px] py-4 ${isLoading ? "bg-opacity-50" : ""
                  }`}
                onPress={handleSubmit as any}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text className="text-center text-[#0B0F1E] text-base font-semibold">
                    Submit
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </Formik>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },
};

export default DetailsForm;
