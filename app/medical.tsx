import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  PanResponder,
  Animated,
  Dimensions,
  GestureResponderHandlers,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Href, router, useNavigation } from "expo-router";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import AzureService from "../utils/azure";
import { useGlobalContext } from "@/context/GlobalProvider";
import MedicalReportService from "../lib/medical-report";
import Loader from "@/components/loader";
import * as DocumentPicker from "expo-document-picker";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import MedicalRecordsListSkeleton from "@/components/skeleton/MedicalRecordsListSkeleton";
import { useSafeBottom } from "@/utils/safe-area";

interface Record {
  id: string;
  date: string;
  monthYear: string;
  time: string;
  title: string;
  files: string[];
  fileLabel: string;
}

const MedicalRecordScreen: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const screenHeight = Dimensions.get("window").height;
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFetchingRecords, setIsFetchingRecords] = useState(true);
  const [error, setError] = useState<string>("");

  const { user } = useGlobalContext();
  const showSkeleton = useScreenSkeleton();
  const { offset: floatingBottom } = useSafeBottom(40);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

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

  const openCamera = () => {
    console.log("Open Camera");
  };

  const selectFromGallery = async () => {
    setError("");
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

    console.log("Full result object:", result);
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
      } catch (uploadError) {
        setLoading(false);
        setError("Failed to upload image. Please try again.");
        return;
      }

      const obj = {
        // doctor: user?._id,
        files: [uploadedImageUrl],
      };
      try {
        const res = await MedicalReportService.create(obj);
        if (res) {
          await loadUserRecord();
        }
      } catch (error: any) {
        const message =
          error?.message || "Failed to save record. Please try again.";
        setError(message);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
      console.log("Image selection was canceled.");
    }
  };

  const selectDocument = async () => {
    setError("");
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

          try {
            const res = await MedicalReportService.create(obj);
            if (res) {
              await loadUserRecord();
            }
          } catch (error: any) {
            const message =
              error?.message || "Failed to save document. Please try again.";
            setError(message);
          } finally {
            setLoading(false);
          }
        } catch (uploadError) {
          setLoading(false);
          setError("Failed to upload document. Please try again.");
          return;
        }
      } else {
        console.log("No document was selected or selection was canceled");
        setLoading(false);
      }
    } catch (error) {
      console.error("Detailed error in document selection:", error);
      setLoading(false);
      setError("Failed to select or upload document. Please try again.");
    }
  };

  const loadUserRecord = async () => {
    try {
      setIsFetchingRecords(true);
      if (!user?._id) return;
      const res = await MedicalReportService.getUserReports({
        _id: user._id,
      });

      if (res) {
        const list = Array.isArray(res) ? res : [];
        const mappedRecords: Record[] = list.map((item: any, index) => {
          const createdAtRaw = item?.createdAt ? new Date(item.createdAt) : new Date();
          const monthYearLabel = createdAtRaw.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          });
          const dateLabel = createdAtRaw.toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
          });
          const timeLabel = createdAtRaw.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
          const normalizedFirstFile =
            Array.isArray(item?.files) && item.files.length > 0 ? item.files[0] : "";
          const fileName = normalizedFirstFile
            ? normalizedFirstFile.split("/").pop()?.split("?")[0] ?? "Medical document"
            : "Medical document";
          const titleFromData = String(item?.title || item?.name || fileName).trim() || "Medical record";
          const fileCount = Array.isArray(item?.files) ? item.files.length : 0;
          const fileLabel = `${fileCount} file${fileCount === 1 ? "" : "s"}`;

          return {
            id: String(item?._id ?? index),
            date: dateLabel,
            monthYear: monthYearLabel,
            time: timeLabel,
            title: titleFromData,
            files: item.files || [],
            fileLabel,
          };
        });

        setRecords(mappedRecords);
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsFetchingRecords(false);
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

  const handleCameraNavigation = (route: any) => {
    router.push(route);
  };

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <View className="flex-1 bg-[#020617] px-4 pt-10">
      {loading && <Loader />}
      {error ? (
        <Text className="text-red-500 text-sm mb-3 text-center">{error}</Text>
      ) : null}

      <View className="flex-row items-center mb-5 mt-4 justify-between">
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
        <Text className="text-white sm:text-3xl text-lg font-bold">
          Medical Record
        </Text>
        <View />
      </View>

      <ScrollView className="mt-7">
        {isFetchingRecords ? (
          <MedicalRecordsListSkeleton />
        ) : records.length === 0 ? (
          <View className="mt-10 items-center">
            <Text className="text-[#94A3B8] text-lg text-center">
              No medical records yet.
            </Text>
            <Text className="text-[#94A3B8] text-sm text-center mt-2">
              Upload your document and it will appear here for easy access.
            </Text>
          </View>
        ) : (
          records.map((item) => (
            <TouchableOpacity key={item.id} onPress={() => handleNavigation(item)}>
              <View className="flex-row bg-[#1E293B] rounded-lg mb-4 items-center">
                <View className="bg-[#1FDCC7] rounded-l-lg p-2 w-[105px] h-[89px] items-center justify-center">
                  <Text className="text-[#020617] sm:text-2xl text-lg font-medium">
                    {item.date}
                  </Text>
                  <Text className="text-[#020617] sm:text-lg text-base">
                    {item.monthYear}
                  </Text>
                </View>

                <View className="flex-1 ml-3">
                  <Text className="text-white sm:text-2xl text-base font-semibold">
                    {item.title}
                  </Text>
                  <Text className="text-[#94A3B8] sm:text-sm text-xs mt-1">
                    {item.time} · {item.fileLabel}
                  </Text>
                  <Text className="text-[#475569] sm:text-lg text-xs mt-1">
                    {user?.userName}
                  </Text>
                </View>

                <TouchableOpacity className="items-center justify-center p-2 ">
                  <View className="bg-[#334155] p-1 rounded-lg w-[54px] h-[77px] justify-center items-center">
                    <MaterialCommunityIcons
                      name="file-pdf-box"
                      size={24}
                      color="#7688A1"
                      className="sm:hidden"
                    />
                    <MaterialCommunityIcons
                      name="file-pdf-box"
                      size={34}
                      color="#7688A1"
                      className="max-sm:hidden"
                    />
                    <Text className="text-[#7688A1] sm:text-lg text-xs">PDF</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        className="bg-[#1FDCC7] p-3 rounded-full items-center justify-center absolute right-6 self-center flex-row"
        onPress={openModal}
        style={{ bottom: floatingBottom }}
      >
        <Text className="text-[#020617] font-bold mr-2 sm:text-xl">
          Add Medical Record
        </Text>
        <Ionicons name="add" size={18} color="#020617" className="sm:hidden" />
        <Ionicons
          name="add"
          size={26}
          color="#020617"
          className="max-sm:hidden"
        />
      </TouchableOpacity>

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
            <View {...(panResponder.panHandlers as GestureResponderHandlers)}>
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
              <Text className="ml-2 sm:text-xl text-white">Open Camera</Text>
            </TouchableOpacity>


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

export default MedicalRecordScreen;
