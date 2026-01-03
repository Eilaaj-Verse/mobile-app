import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Modal,
  FlatList,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons, Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Williams } from "@/assets/images";
import doctor from "@/lib/doctor";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AzureService from "../../../utils/azure";
import Toast from 'react-native-toast-message';
import Loader from "@/components/loader";
import { useGlobalContext } from "@/context/GlobalProvider";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { makeRequest } from "@/utils/axios";

const EditProfileScreen = () => {
  const showSkeleton = useScreenSkeleton();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState(Williams);
  const [fullName, setFullName] = useState("Danyal Ahmed");
  const [date, setDate] = useState<any>(new Date(2004, 8, 23));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState("Male");
  const [specialisation, setSpecialisation] = useState("General Physician");
  const [education, setEducation] = useState("MBBS");
  const [experienceYears, setExperienceYears] = useState("0");
  const [certifications, setCertifications] = useState("Basic Life Support");
  const [language, setLanguage] = useState("English");
  const [biography, setBiography] = useState(
    "WHERE HEALTH CARE MEETS INNOVATION"
  );
  const [consultationFee, setConsultationFee] = useState<string>("");
  const [links, setLinks] = useState([
    "https://linkedin.com/in/danyalahmed",
    "https://twitter.com/danyalahmed",
  ]);
  // Modal States
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showSpecialisationModal, setShowSpecialisationModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showCertificationModal, setShowCertificationModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const { setDoctorInfo } = useGlobalContext();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [specialisationOptions, setSpecialisationOptions] = useState<string[]>([]);

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (event.type === "set") {
      const currentDate = selectedDate || date;
      setDate(currentDate);
    }
    setShowDatePicker(false);
  };

  const options = {
    gender: ["Male", "Female", "Other"],
    specialisation: specialisationOptions.length ? specialisationOptions : [specialisation],
    education: ["MBBS", "MD", "BDS", "PhD in Medicine"],
    certifications: ["Basic Life Support", "Advanced Trauma Care", "CPR"],
    language: ["English", "Spanish", "French", "German"],
  };

  useEffect(() => {
    let mounted = true;
    const loadSpecialisations = async () => {
      try {
        const res = await makeRequest<{ data?: Array<{ name?: string }> }>({
          url: "/specialisations",
          method: "GET",
        });
        if (!mounted) return;
        const names = (res?.data || [])
          .map((x) => String(x?.name || "").trim())
          .filter(Boolean);
        const unique = Array.from(new Set([...names, specialisation].filter(Boolean)));
        setSpecialisationOptions(unique);
      } catch {
        if (!mounted) return;
        setSpecialisationOptions([specialisation].filter(Boolean));
      }
    };
    loadSpecialisations();
    return () => {
      mounted = false;
    };
  }, [specialisation]);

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
        setProfileImage({ uri: result.assets[0].uri });
      }
    } catch (error) {
      console.error("Error picking image:", error);
      alert(`Error picking image: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const handlerUpdateProfile = async () => {
    try {
      setIsLoading(true);
      const validation: Record<string, string> = {};
      if (!fullName.trim()) validation.fullName = "Full name is required";
      if (!gender) validation.gender = "Gender is required";
      if (!specialisation) validation.specialisation = "Specialisation is required";
      if (!education) validation.education = "Education is required";
      if (!biography.trim()) validation.biography = "Biography is required";
      if (experienceYears && isNaN(Number(experienceYears))) {
        validation.experienceYears = "Experience must be a number";
      }
      if (consultationFee && isNaN(Number(consultationFee))) {
        validation.consultationFee = "Consultation fee must be a number";
      }
      if (Object.keys(validation).length > 0) {
        setErrors(validation);
        setIsLoading(false);
        return;
      }
      setErrors({});

      const parsedDob = date ? new Date(date) : null;

      // Upload image only when a new one was picked; avoid wiping existing image with null
      let uploadedImageUrl: string | undefined;
      if ((profileImage as any)?.uri && (profileImage as any)?.uri !== (Williams as any)?.uri) {
        try {
          const fileName = (profileImage as any).uri.split("/").pop();
          uploadedImageUrl = await AzureService.uploadFromUri({
            uri: (profileImage as any).uri,
            fileName,
            fallbackContentType: "image/jpeg",
          });
        } catch (err) {
          console.log("Image upload failed", err);
          throw new Error("Image upload failed");
        }
      }

      const obj: any = {
        email: email,
        userName: fullName,
        gender: gender,
        specialisation: specialisation,
        educationalQualifications: education,
        certifications: [certifications],
        yearsOfExperience:
          experienceYears !== undefined && experienceYears !== null
            ? Number(experienceYears)
            : undefined,
        consultationFee:
          consultationFee !== undefined && consultationFee !== ""
            ? Number(consultationFee)
            : undefined,
        languages: language,
        biography: biography,
        socialLinks: links,
      };
      if (parsedDob && !Number.isNaN(parsedDob.getTime())) obj.dob = parsedDob;
      if (uploadedImageUrl) obj.image = uploadedImageUrl;

      const res = await doctor.updateProfile(obj);
      if (res) {
        Toast.show({
          type: "success",
          text1: "Profile",
          text2: "Profile successfully updated",
        });
        await AsyncStorage.setItem("doctorInfo", JSON.stringify(res));
        setDoctorInfo(res);
      }
    } catch (error: any) {
      console.log("Profile update error", error);
      Toast.show({
        type: "error",
        text1: "Profile",
        text2: error?.message || "Try again!",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlerGetProfile = async (email: string) => {
    try {
      setIsLoading(true);
      const res: any = await doctor.getProfile(email);
      if (res) {
        if (res?.image) {
          setProfileImage({ uri: res?.image });
        }
        setFullName(res?.userName || fullName);
        if (res?.dob) {
          const parsed = new Date(res.dob);
          if (!isNaN(parsed.getTime())) {
            setDate(parsed);
          }
        }
        setGender(res?.gender || gender);
        setSpecialisation(res?.specialisation || specialisation);
        setEducation(res?.educationalQualifications || education);
        setExperienceYears(
          res?.yearsOfExperience !== undefined && res?.yearsOfExperience !== null
            ? String(res.yearsOfExperience)
            : experienceYears
        );
        setConsultationFee(
          res?.consultationFee !== undefined && res?.consultationFee !== null
            ? String(res.consultationFee)
            : consultationFee
        );
        setCertifications((res?.certifications && res.certifications[0]) || certifications);
        setLanguage(res?.languages || language);
        setBiography(res?.biography || biography);
        setLinks(res?.socialLinks || links);
      }
    } catch (error: any) {
      console.log("Get profile failed", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetUser = async () => {
    let storedUserInfo: any = await AsyncStorage.getItem("doctorInfo");
    storedUserInfo = await JSON.parse(storedUserInfo || "");
    if (storedUserInfo) {
      handlerGetProfile(storedUserInfo.email);
      setEmail(storedUserInfo.email);
    }
  };

  useEffect(() => {
    handleGetUser();
  }, []);

  const renderModal = (
    visible: boolean,
    onClose: () => void,
    data: string[], // List of options as strings
    onSelect: (item: string) => void // Function to handle selection
  ) => (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-[#0000006b] backdrop-blur-xl bg-opacity-50">
        <View className="bg-[#1E293B] rounded-t-lg p-6">
          <FlatList
            data={data}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                className="py-4"
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
              >
                <Text className="text-white text-lg">{item}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            className="bg-[#1FDCC7] py-3 rounded-lg items-center mt-4"
            onPress={onClose}
          >
            <Text className="text-black font-semibold">Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return showSkeleton ? (<FullScreenSkeleton />) : (
    <View className="flex-1 bg-[#0F172A] pt-7">
      {isLoading && <Loader />}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 20 }}
      >
        {/* Profile Picture Section */}
        <View className="items-center mb-8">
          <View className="relative">
            <Image
              source={profileImage}
              className="rounded-full sm:w-[200px] sm:h-[200px] w-[100px] h-[100px]"
            />
            <TouchableOpacity
              className="absolute bottom-2 right-2 bg-[#1FDCC7] p-2 rounded-full"
              onPress={pickImage}
            >
              <Feather name="camera" size={16} color="black" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Information */}
        <Text className="text-[#FFFFFF] sm:text-2xl text-lg font-semibold mb-4">
          Profile Information
        </Text>
        <CustomInput
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
        />
        {errors.fullName ? <Text className="text-red-500 text-sm mb-2">{errors.fullName}</Text> : null}
        <CustomInput
          label="Date of Birth"
          value={date ? String(date) : ""}
          editable={false}
          withDropdown={true}
          onPress={() => setShowDatePicker(true)} // Open date picker
        />
        <CustomInput
          label="Gender"
          value={gender}
          editable={false}
          withDropdown={true}
          onPress={() => setShowGenderModal(true)} // Open gender modal
        />
        {errors.gender ? <Text className="text-red-500 text-sm mb-2">{errors.gender}</Text> : null}

        {/* Additional Details */}
        <Text className="text-[#FFFFFF] sm:text-2xl text-lg font-semibold mb-4 mt-6">
          Additional Details
        </Text>
        <CustomInput
          label="Specialisation"
          value={specialisation}
          editable={false}
          withDropdown={true}
          onPress={() => setShowSpecialisationModal(true)} // Open specialisation modal
        />
        {errors.specialisation ? <Text className="text-red-500 text-sm mb-2">{errors.specialisation}</Text> : null}
        <CustomInput
          label="Years of Experience"
          value={experienceYears}
          onChangeText={setExperienceYears}
        />
        {errors.experienceYears ? <Text className="text-red-500 text-sm mb-2">{errors.experienceYears}</Text> : null}
        <CustomInput
          label="Consultation Fee"
          value={consultationFee}
          onChangeText={setConsultationFee}
        />
        {errors.consultationFee ? <Text className="text-red-500 text-sm mb-2">{errors.consultationFee}</Text> : null}
        <CustomInput
          label="Education Qualification"
          value={education}
          editable={false}
          withDropdown={true}
          onPress={() => setShowEducationModal(true)} // Open education modal
        />
        {errors.education ? <Text className="text-red-500 text-sm mb-2">{errors.education}</Text> : null}
        <CustomInput
          label="Certifications"
          value={certifications}
          editable={false}
          withDropdown={true}
          onPress={() => setShowCertificationModal(true)} // Open certification modal
        />
        <CustomInput
          label="Language Spoken"
          value={language}
          editable={false}
          withDropdown={true}
          onPress={() => setShowLanguageModal(true)} // Open language modal
        />
        <CustomInput
          label="Biography"
          value={biography}
          onChangeText={setBiography}
          multiline={true}
        />
        {errors.biography ? <Text className="text-red-500 text-sm mb-2">{errors.biography}</Text> : null}

        {/* Profile Links */}
        <Text className="text-[#FFFFFF] sm:text-2xl text-lg font-semibold mb-4 mt-6">
          Profile Links
        </Text>
        {links.map((link, index) => (
          <CustomInput
            key={`${link}-${index}`}
            label={`Link ${index + 1}`}
            value={link}
            onChangeText={(text) => setLinks([...links.slice(0, index), text, ...links.slice(index + 1)])}
            textColor="#1FDCC7"
          />
        ))}

        {/* Save Button */}
        <TouchableOpacity className={`bg-[#1FDCC7] max-w-[600px] w-full mx-auto 
          py-4 rounded-lg items-center mt-6 ${isLoading && "opacity-50"}`}
          onPress={handlerUpdateProfile}
          disabled={isLoading}
        >
          <Text className="text-black sm:text-2xl text-base font-semibold">
            Save
          </Text>
        </TouchableOpacity>

        {/* Modals */}
        {renderModal(
          showGenderModal,
          () => setShowGenderModal(false),
          options.gender,
          setGender
        )}
        {renderModal(
          showSpecialisationModal,
          () => setShowSpecialisationModal(false),
          options.specialisation,
          setSpecialisation
        )}
        {renderModal(
          showEducationModal,
          () => setShowEducationModal(false),
          options.education,
          setEducation
        )}
        {renderModal(
          showCertificationModal,
          () => setShowCertificationModal(false),
          options.certifications,
          setCertifications
        )}
        {renderModal(
          showLanguageModal,
          () => setShowLanguageModal(false),
          options.language,
          setLanguage
        )}

        {/* Date Picker */}
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="spinner"
            onChange={onDateChange}
          />
        )}
      </ScrollView>
    </View>
  );
};

const CustomInput = ({
  label,
  value,
  onChangeText,
  editable = true,
  withDropdown = false,
  multiline = false,
  onPress,
  textColor = "white", // Default to white
}: {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  editable?: boolean;
  withDropdown?: boolean;
  multiline?: boolean;
  onPress?: () => void;
  textColor?: string; // New prop for custom text color
}) => {
  const [isFocused, setIsFocused] = useState(false);

  // Determine screen width for responsiveness
  const screenWidth = Dimensions.get("window").width;
  const fontSize = screenWidth >= 500 ? 22 : 16; // Adjust font size based on screen width

  return (
    <View className="mb-4">
      <Text className="text-[#9CA3AF] sm:text-xl text-sm mb-2">{label}</Text>
      <TouchableOpacity
        activeOpacity={editable ? 1 : 0.8}
        onPress={onPress}
        className={`flex-row items-center bg-transparent border-[1px] ${isFocused ? "border-[#1FDCC7]" : "border-[#1E293B]"
          } rounded-[10px] px-4 py-3`}
      >
        <TextInput
          style={[styles.input, { color: textColor, fontSize }]} // Apply dynamic fontSize
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          multiline={multiline}
          placeholder=""
          placeholderTextColor="#9CA3AF"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {withDropdown && (
          <Ionicons name="caret-down-outline" size={20} color="#9CA3AF" />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    flex: 1,
    textAlignVertical: "top", // Align text for multiline inputs
  },
});
export default EditProfileScreen;
