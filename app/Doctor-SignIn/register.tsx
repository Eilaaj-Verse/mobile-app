import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  StyleSheet,
  ScrollView,
  TouchableWithoutFeedback,
  Platform,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { Formik, type FormikProps } from "formik";
import * as Yup from "yup";
import { useNavigation, useRouter } from "expo-router";
import { useGlobalContext } from "@/context/GlobalProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import PasswordInput from "@/components/auth/PasswordInput";
import { countryOptions, type CountryOption } from "@/constants/countryCodes";

interface FormValues {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  gender: string;
  dateOfBirth: string;
  countryCode: string;
}

const defaultCountry =
  countryOptions.find((country) => country.iso2 === "PK") ??
  countryOptions[0];

const Signup = () => {
  const [genderModalVisible, setGenderModalVisible] = useState(false);
  const [selectedGender, setSelectedGender] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [profileImageUri, setProfileImageUri] = useState<string>("");
  const { setDoctorSignupData, doctorSignupData } = useGlobalContext();
  // setDoctorSignupData(null)
  const genderOptions = ["Male", "Female", "Other"];
  const router = useRouter();
  const navigation = useNavigation();
  const formikRef = useRef<FormikProps<FormValues>>(null);
  const showSkeleton = useScreenSkeleton();
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return countryOptions;

    return countryOptions.filter(
      (country) =>
        country.name.toLowerCase().includes(query) ||
        country.iso2.toLowerCase().includes(query) ||
        country.dialCode.includes(query)
    );
  }, [countrySearch]);

  const closeCountryModal = () => {
    setCountryModalVisible(false);
    setCountrySearch("");
  };

  const validationSchema = Yup.object().shape({
    fullName: Yup.string().required("Full Name is required"),
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
    phoneNumber: Yup.string()
      .matches(/^\d{10}$/, "Phone number must be 10 digits")
      .required("Phone number is required"),
    countryCode: Yup.string().required("Country code is required"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords must match")
      .required("Confirm Password is required"),
    gender: Yup.string().required("Gender is required"),
    dateOfBirth: Yup.string().required("Date of birth is required"),
  });

  const handleSubmit = (values: FormValues) => {
    const doctorProfile = {
      ...values,
      gender: values.gender,
      dateOfBirth: date,
      profileImageUri,
    };
    setDoctorSignupData(doctorProfile);
    router.push("/Doctor-SignIn/details");
    console.log("User profile:", doctorProfile);
  };

  useEffect(() => {
    (async () => {
      const token: any = await AsyncStorage.getItem("medi-app-token");
      if (token) {
        router.replace("/(drawer)/(tabs)");
      }
    })();
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  useEffect(() => {
    if (doctorSignupData) {
      formikRef.current?.setValues({
        fullName: doctorSignupData.fullName || "",
        email: doctorSignupData.email || "",
        phoneNumber: doctorSignupData.phoneNumber || "",
        countryCode: doctorSignupData.countryCode || defaultCountry.dialCode,
        password: doctorSignupData.password || "",
        confirmPassword: doctorSignupData.confirmPassword || "",
        gender: doctorSignupData.gender || "",
        dateOfBirth: doctorSignupData.dateOfBirth
          ? "Selected"
          : "",
      });

      setSelectedGender(doctorSignupData.gender || "");
      if (doctorSignupData.dateOfBirth) {
        setDate(new Date(doctorSignupData.dateOfBirth));
      }
      if (doctorSignupData.profileImageUri) {
        setProfileImageUri(doctorSignupData.profileImageUri);
      }
      return;
    }

    // When the signup flow is completed and context is cleared, reset the screen.
    formikRef.current?.resetForm();
    setGenderModalVisible(false);
    setSelectedGender("");
    setShowDatePicker(false);
    setProfileImageUri("");
    setDate(new Date());
  }, [doctorSignupData]);

  const handleDateChange = useCallback(
    (event: any, selectedDate?: Date) => {
      if (event.type === "set") {
        const currentDate = selectedDate || date;
        setDate(currentDate);
        formikRef.current?.setFieldValue("dateOfBirth", "Selected");
        formikRef.current?.setFieldTouched("dateOfBirth", true, false);
      }
      setShowDatePicker(false);
    },
    [date]
  );

  const handleGenderSelect = useCallback((gender: string) => {
    setSelectedGender(gender);
    formikRef.current?.setFieldValue("gender", gender);
    formikRef.current?.setFieldTouched("gender", true, false);
    setGenderModalVisible(false);
  }, []);

  const requestGalleryPermission = async (): Promise<boolean> => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert("Sorry, we need gallery permissions to select a photo.");
        return false;
      }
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
        quality: 0.7,
      });
      if (!result.canceled) {
        setProfileImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.log("Image picker error", error);
    }
  };

  return showSkeleton ? (<FullScreenSkeleton />) : (
    <SafeAreaView
      className="bg-[#020617] flex-1 items-center"
      style={{ paddingTop: 10 }}
    >
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between w-full px-10 max-[475px]:px-4">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <View className="w-[36px] min-h-[36px] border-[1px] border-[#1E293B] justify-center items-center">
              <Ionicons name="chevron-back-outline" size={24} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text className="text-white text-2xl font-bold">Register</Text>
          <TouchableOpacity
            onPress={() => router.push("/Doctor-SignIn/sign-in")}
          >
            <Text className="text-[#1FDCC7]">Sign in</Text>
          </TouchableOpacity>
        </View>

        <Formik
          innerRef={formikRef}
          initialValues={{
            fullName: "",
            email: "",
            phoneNumber: "",
            countryCode: defaultCountry.dialCode,
            password: "",
            confirmPassword: "",
            gender: "",
            dateOfBirth: "",
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldTouched,
            setFieldValue,
            values,
            touched,
            errors,
            submitCount,
          }) => {
            const selectedCountry =
              countryOptions.find(
                (country) => country.dialCode === values.countryCode
              ) ?? defaultCountry;

            const handleCountrySelect = (country: CountryOption) => {
              setFieldValue("countryCode", country.dialCode);
              setFieldTouched("countryCode", true, false);
              setCountryModalVisible(false);
              setCountrySearch("");
            };

            return (
              <View className="mt-10 w-full max-w-[500px] max-[475px]:max-w-[390px] mx-auto min-w-[200px] px-4">
                <TouchableOpacity
                  onPress={pickImage}
                  className="self-center mb-6"
                  activeOpacity={0.8}
                >
                  {profileImageUri ? (
                    <Image
                      source={{ uri: profileImageUri }}
                      className="w-[96px] h-[96px] rounded-full"
                    />
                  ) : (
                    <View className="w-[96px] h-[96px] rounded-full bg-gray-800 items-center justify-center border border-[#1E293B]">
                      <Ionicons name="camera" size={28} color="#9CA3AF" />
                      <Text className="text-[#9CA3AF] text-xs mt-1">
                        Add photo
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
                <TextInput
                  placeholder="Full Name"
                  placeholderTextColor="#475569"
                  value={values.fullName}
                  onChangeText={handleChange("fullName")}
                  onBlur={handleBlur("fullName")}
                  className="bg-gray-800 text-white p-3 py-4 text-xl max-[475px]:text-base rounded-[30px] mb-3"
                />
                {(touched.fullName || submitCount > 0) && errors.fullName && (
                  <Text style={styles.errorText}>{errors.fullName}</Text>
                )}

                <TextInput
                  placeholder="Email Address"
                  placeholderTextColor="#475569"
                  value={values.email}
                  onChangeText={handleChange("email")}
                  onBlur={handleBlur("email")}
                  className="bg-gray-800 text-white p-3 py-4 text-xl max-[475px]:text-base rounded-[30px] mb-3"
                />
                {(touched.email || submitCount > 0) && errors.email && (
                  <Text style={styles.errorText}>{errors.email}</Text>
                )}

                <View className="flex-row items-center bg-gray-800 rounded-[30px] mb-3">
                  <TouchableOpacity
                    onPress={() => setCountryModalVisible(true)}
                    className="justify-center border-r border-[#0F172A]"
                    style={{ minWidth: 150, paddingVertical: 10, paddingHorizontal: 10 }}>
                    <View className="flex-row items-start justify-between">
                      <View className="flex-1">
                        <Text className="text-white text-base font-semibold" numberOfLines={1}>
                          {selectedCountry.flag} {selectedCountry.name}
                        </Text>
                        <Text className="text-xs text-[#94a3b8] uppercase">
                          {selectedCountry.iso2}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-1 ml-3">
                        <Text className="text-white font-bold text-base">
                          {selectedCountry.dialCode}
                        </Text>
                        <Ionicons name="caret-down-outline" size={18} color="#fff" />
                      </View>
                    </View>
                  </TouchableOpacity>
                  <TextInput
                    placeholder="Phone number"
                    placeholderTextColor="#475569"
                    value={values.phoneNumber}
                    onChangeText={handleChange("phoneNumber")}
                    onBlur={handleBlur("phoneNumber")}
                    className="flex-1 text-white p-3 py-4 text-xl max-[475px]:text-base"
                  />
                </View>
                {(touched.countryCode || submitCount > 0) && errors.countryCode && (
                  <Text style={styles.errorText}>{errors.countryCode}</Text>
                )}
                {(touched.phoneNumber || submitCount > 0) && errors.phoneNumber && (
                  <Text style={styles.errorText}>{errors.phoneNumber}</Text>
                )}
                <Modal
                  animationType="slide"
                  transparent
                  visible={countryModalVisible}
                  onRequestClose={closeCountryModal}>
                  <TouchableWithoutFeedback onPress={closeCountryModal}>
                    <View style={styles.modalOverlay}>
                      <TouchableWithoutFeedback>
                        <View style={styles.countryModal}>
                          <Text style={styles.countryModalTitle}>Select Country</Text>
                          <TextInput
                            placeholder="Search by name, code, or ISO"
                            placeholderTextColor="#94a3b8"
                            value={countrySearch}
                            onChangeText={setCountrySearch}
                            style={styles.countrySearchInput}
                          />
                          <FlatList
                            data={filteredCountries}
                            keyExtractor={(item) => item.iso2}
                            style={styles.countryList}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            renderItem={({ item }) => (
                              <TouchableOpacity
                                onPress={() => handleCountrySelect(item)}>
                                <View style={styles.countryRow}>
                                  <View>
                                    <Text style={styles.countryName}>
                                      {item.flag} {item.name}
                                    </Text>
                                    <Text style={styles.countryIso}>{item.iso2}</Text>
                                  </View>
                                  <Text style={styles.countryDialCode}>{item.dialCode}</Text>
                                </View>
                              </TouchableOpacity>
                            )}
                          />
                          <TouchableOpacity
                            onPress={closeCountryModal}
                            style={styles.countryModalFooter}>
                            <Text style={styles.closeButtonText}>Close</Text>
                          </TouchableOpacity>
                        </View>
                      </TouchableWithoutFeedback>
                    </View>
                  </TouchableWithoutFeedback>
                </Modal>

                <TouchableOpacity
                  onPress={() => setShowDatePicker(true)}
                  className="flex-row items-center bg-gray-800 rounded-[30px] mb-3"
                >
                  <TextInput
                    placeholder="Date of Birth"
                    placeholderTextColor="#475569"
                    editable={false}
                    value={
                      values.dateOfBirth
                        ? String(values.dateOfBirth)
                        : ""
                    }
                    className="flex-1 text-white p-3 py-4 text-xl max-[475px]:text-base"
                  />
                  <Ionicons
                    name="calendar"
                    size={24}
                    color="#fff"
                    style={{ marginRight: 12 }}
                  />
                </TouchableOpacity>
                {(touched.dateOfBirth || submitCount > 0) && errors.dateOfBirth && (
                  <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
                )}

                <TouchableOpacity
                  onPress={() => {
                    setFieldTouched("gender", true, false);
                    setGenderModalVisible(true);
                  }}
                  className="flex-row items-center bg-gray-800 rounded-[30px] mb-3"
                >
                  <TextInput
                    placeholder="Gender"
                    placeholderTextColor="#475569"
                    editable={false}
                    value={selectedGender}
                    className="flex-1 text-white p-3 py-4 text-xl max-[475px]:text-base"
                  />
                  <Ionicons
                    name="caret-down-outline"
                    size={18}
                    color="#fff"
                    style={{ marginRight: 12 }}
                  />
                </TouchableOpacity>
                {(touched.gender || submitCount > 0) && errors.gender && (
                  <Text style={styles.errorText}>{errors.gender}</Text>
                )}

                <PasswordInput
                  placeholder="Create Password"
                  placeholderTextColor="#475569"
                  containerClassName="mb-3"
                  value={values.password}
                  onChangeText={handleChange("password")}
                  onBlur={handleBlur("password")}
                  iconColor="#475569"
                  inputClassName="text-xl max-[475px]:text-base"
                />
                {(touched.password || submitCount > 0) && errors.password && (
                  <Text style={styles.errorText}>{errors.password}</Text>
                )}

                <PasswordInput
                  placeholder="Confirm Password"
                  placeholderTextColor="#475569"
                  containerClassName="mb-6"
                  value={values.confirmPassword}
                  onChangeText={handleChange("confirmPassword")}
                  onBlur={handleBlur("confirmPassword")}
                  iconColor="#475569"
                  inputClassName="text-xl max-[475px]:text-base"
                />
                {(touched.confirmPassword || submitCount > 0) && errors.confirmPassword && (
                  <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                )}

                <TouchableOpacity
                  className="bg-[#1FDCC7] py-4 rounded-[30px] mt-5"
                  onPress={handleSubmit as any}
                >
                  <Text className="text-[#020617] text-xl font-medium text-center">
                    Continue
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        </Formik>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={genderModalVisible}
        onRequestClose={() => setGenderModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setGenderModalVisible(false)}>
          <View
            className="flex-1 justify-end bg-opacity-50"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          >
            <View className="bg-[#1E293B] rounded-t-lg p-4">
              <Text className="text-white text-xl font-bold mb-4">
                Select Gender
              </Text>
              {genderOptions.map((gender) => (
                <TouchableOpacity
                  key={gender}
                  onPress={() => handleGenderSelect(gender)}
                  className="p-4 border-b border-gray-700"
                >
                  <Text className="text-white text-center">{gender}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => setGenderModalVisible(false)}
                className="p-4"
              >
                <Text className="text-center text-red-500">Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="spinner"
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },
  countryModal: {
    backgroundColor: "#0f172a",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  countryModalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  countrySearchInput: {
    backgroundColor: "#1e293b",
    color: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#334155",
    marginTop: 12,
  },
  countryList: {
    marginTop: 12,
  },
  countryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#0b1121",
  },
  countryName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  countryIso: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 2,
  },
  countryDialCode: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  countryModalFooter: {
    marginTop: 12,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#1FDCC7",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default Signup;
