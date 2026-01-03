import {
  Image,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Dimensions,
  Animated,
  Modal,
  PanResponder,
  StyleSheet,
  GestureResponderHandlers,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useRef, useState } from "react";
import AzureService from "../../utils/azure";
import { DetailsImg } from "@/assets/images";
import MedicalReportService from "../../lib/medical-report";
import { useGlobalContext } from "@/context/GlobalProvider";
import { router, useNavigation, useLocalSearchParams, Href } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Loader from "@/components/loader";
import SkeletonImage from "@/components/skeleton/SkeletonImage";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

interface Record {
  date: string;
  monthYear: string;
  files: string[];
  time: string;
}

const MedicalDetails = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<Record[]>([]);
  const [error, setError] = useState<string>("");
  const { files } = params;
  const showSkeleton = useScreenSkeleton();

  // const itemDetails = params.itemDetails
  //   ? JSON.parse(params.itemDetails as string)
  //   : null;

  const { user } = useGlobalContext();

  const handleDelete = () => {
    Alert.alert("Delete", "Are you sure you want to delete this record?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", onPress: () => console.log("Record deleted") },
    ]);
    setDropdownVisible(false); // Hide dropdown after deletion
  };
  const screenHeight = Dimensions.get("window").height;
  const translateY = useRef(new Animated.Value(screenHeight)).current;

  const openModal = () => {
    setModalVisible(true);
    Animated.spring(translateY, {
      toValue: 0,
      damping: 15,
      mass: 0.8,
      stiffness: 100,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(translateY, {
      toValue: screenHeight,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 50) {
          closeModal();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            damping: 15,
            mass: 0.8,
            stiffness: 100,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const selectFromGallery = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      setError("Permission to access gallery is required.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      quality: 1,
    });


    let uploadedImageUrl = null;

    if (!result.canceled) {
      setLoading(true);
      setModalVisible(false);
      console.log("Selected file URI:", result.assets[0].uri);
      const imgUri = result.assets[0].uri;

      try {
        const fileName = imgUri.split("/").pop() ?? `image-${Date.now()}`;
        uploadedImageUrl = await AzureService.uploadFromUri({
          uri: imgUri,
          fileName,
          fallbackContentType: "image/jpeg",
        });

        const obj = {
          // _id: user?._id,
          files: [uploadedImageUrl],
        };
        const res = await MedicalReportService.create(obj);
        if (res) {
          await loadUserRecord();
        }
      } catch (error: any) {
        const message =
          error?.message || "Failed to upload record. Please try again.";
        setError(message);
      } finally {
        setLoading(false);
      }

    } else {
      setLoading(false);
      console.log("Image selection was canceled.");
    }
  };

  const loadUserRecord = async () => {
    if (!user?._id) return;
    try {
      setLoading(true);
      const res = await MedicalReportService.getUserReports({
        _id: user._id,
      });

      if (res) {
        const list = Array.isArray(res) ? res : [];
        // Map the data to the desired structure
        const mappedRecords: Record[] = list.map((item: any) => {
          const createdAt = String(item?.createdAt || "");
          return {
            date: createdAt,
            monthYear: "",
            files: item.files || [],
            time: "",
          };
        });

        setRecords(mappedRecords);
        setLoading(false);
      }
    } catch (error) {
      console.log("error", error);
      setLoading(false);
    }
  };
  useEffect(() => {
    if (user) {
      loadUserRecord();
    }
  }, [user]);

  const handleNavigation = (item: any) => {
    router.push({
      pathname: "/Medical/medical-details",
      params: { ...item },
    });
  };

  const selectDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "image/*",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        copyToCacheDirectory: true,
      });

      console.log(
        "Full document picker result:",
        JSON.stringify(result, null, 2)
      );

      // Check if the selection was canceled
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedFile = result.assets[0]; // Get the first file
        const { uri, name, mimeType } = selectedFile;

        console.log("Selected document URI:", uri);
        console.log("Selected document name:", name);

        setLoading(true);
        setModalVisible(false);

        try {
          const fileName = name;
          const uploadedFileUrl = await AzureService.uploadFromUri({
            uri,
            fileName,
            contentType: mimeType || undefined,
            fallbackContentType: "application/octet-stream",
          });

          const obj = {
            _id: user?._id,
            files: [uploadedFileUrl],
          };

          const res = await MedicalReportService.create(obj);
          if (res) {
            await loadUserRecord();
          }
        } catch (error: any) {
          const message =
            error?.message || "Failed to upload document. Please try again.";
          setError(message);
        } finally {
          setLoading(false);
        }
      } else {
        console.log("No document was selected or selection was canceled");
        setLoading(false);
      }
    } catch (error) {
      console.error("Detailed error in document selection:", error);
      setLoading(false);
    }
  };

  const handleCameraNavigation = (route: Href<string | object>) => {
    router.push(route);
  };

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617] min-h-screen relative pt-5">
      {loading && <Loader />}
      {error ? (
        <Text className="text-red-500 text-center text-sm mb-2">{error}</Text>
      ) : null}
      <ScrollView>
        <View className="flex flex-col justify-between min-h-screen pb-20">
          <View>
            <View className="flex-row items-center justify-between mt-5 mx-5 ">
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons
                  name="chevron-back-outline"
                  size={24}
                  color="#fff"
                  className="sm:hidden"
                />
                <Ionicons
                  name="chevron-back-outline"
                  size={34}
                  color="#fff"
                  className="max-sm:hidden"
                />
              </TouchableOpacity>
              <Text className="text-white sm:text-3xl text-lg font-bold ">
                Add Medical Records
              </Text>
              <TouchableOpacity
                onPress={() => setDropdownVisible(!dropdownVisible)}
              >
                <Ionicons
                  name="ellipsis-vertical-outline"
                  size={28}
                  color="#FFFFFF"
                  className="sm:hidden"
                />
                <Ionicons
                  name="ellipsis-vertical-outline"
                  size={38}
                  color="#FFFFFF"
                  className="max-sm:hidden"
                />
              </TouchableOpacity>
              {/* Dropdown Menu */}
              {dropdownVisible && (
                <View
                  style={{
                    position: "absolute",
                    top: 40, // Adjust this value to place the menu below the icon
                    right: 0,
                    backgroundColor: "#1E293B",
                    borderRadius: 8,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    padding: 8,
                    zIndex: 10,
                  }}
                >
                  <TouchableOpacity
                    onPress={handleDelete}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 16,
                      backgroundColor: "#EF4444",
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontSize: 14,
                        fontWeight: "bold",
                      }}
                    >
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
            <View>
              <Text>Details</Text>
            </View>
            <SkeletonImage
              source={{ uri: files as string }}
              className="w-screen h-[70vh]"
              resizeMode="cover"
            />
          </View>
          <View>
            <TouchableOpacity onPress={openModal}>
              <View className="p-7 mt-4 max-w-[80px] rounded-[10px] bg-gray-400 ms-4">
                <Ionicons name="documents-outline" size={32}></Ionicons>
              </View>
            </TouchableOpacity>
            <View className="bg-[#1FDCC7] w-[80%] rounded-full mt-4 py-4 flex-row justify-center items-center gap-3 mx-auto">
              <Ionicons name="cloud-upload-outline" size={24} />
              <Text className="text-2xl">Upload</Text>
            </View>
          </View>
          <Modal
            transparent={true}
            visible={modalVisible}
            onRequestClose={closeModal}
            animationType="none"
          >
            <View style={styles.modalContainer}>
              <Animated.View
                style={[
                  styles.modalContent,
                  {
                    transform: [{ translateY: translateY }],
                  },
                ]}
              >
                <View
                  {...(panResponder.panHandlers as GestureResponderHandlers)}
                >
                  <View style={styles.dragIndicator} />
                </View>

                <Text className="sm:text-2xl text-lg text-white font-medium mb-4">
                  Add Medical Record
                </Text>

                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleCameraNavigation("/camera")}
                  className="bg-[#475569] px-4 rounded-[15px]"
                >
                  <View className="bg-[#1E293B] w-[52px] h-[52px] justify-center items-center rounded-xl">
                    <Ionicons name="camera" size={24} color="#1FDCC7" />
                  </View>
                  <Text className="ml-2 sm:text-xl text-white">
                    Open Camera
                  </Text>
                </TouchableOpacity>

                {/* <TouchableOpacity
                  style={styles.option}
                  onPress={selectFromGallery}
                  className="bg-[#475569] px-4 rounded-[15px]"
                >
                  <View className="bg-[#1E293B] w-[52px] h-[52px] justify-center items-center rounded-xl">
                    <Ionicons name="image" size={24} color="#1FDCC7" />
                  </View>
                  <Text className="ml-2 sm:text-xl text-white">
                    Select from Gallery
                  </Text>
                </TouchableOpacity> */}

                <TouchableOpacity
                  style={styles.option}
                  onPress={selectDocument}
                  className="bg-[#475569] px-4 rounded-[15px]"
                >
                  <View className="bg-[#1E293B] w-[52px] h-[52px] justify-center items-center rounded-xl">
                    <MaterialCommunityIcons
                      name="file-document"
                      size={24}
                      color="#1FDCC7"
                    />
                  </View>
                  <Text className="ml-2 sm:text-xl text-white">
                    Select Document
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </Modal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "#1E293B",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    flexDirection: "column",
    gap: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
});

export default MedicalDetails;
