import PhotoPreviewSection from "@/components/PhotoPreviewSection";
import { AntDesign } from "@expo/vector-icons";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useRef, useState } from "react";
import { Alert, Button, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";
import AzureService from "../utils/azure";
import { useGlobalContext } from "@/context/GlobalProvider";
import MedicalReportService from "../lib/medical-report";
import { router, useLocalSearchParams } from "expo-router";
import doctor from "@/lib/doctor";
import AppointmentService from "../lib/appointment";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

export default function Camera() {
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<any>(null);
  const cameraRef = useRef<CameraView | null>(null);
  const { user } = useGlobalContext();
  const [loading, setLoading] = useState<boolean>(false);
  const showSkeleton = useScreenSkeleton();
  const { userId, doctorId, appointmentId, action } = useLocalSearchParams<{
    userId: string;
    doctorId: string;
    appointmentId: string;
    action: string;
  }>();

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  if (!permission) {
    // Camera permissions are still loading.
    return <FullScreenSkeleton />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center", color: "white", marginBottom: 20 }}>
          We need your permission to show the camera
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-[#1FDCC7] py-4 sm:max-w-[600px] w-full max-w-[80%] rounded-lg mx-auto"
        >
          <Text className="text-white text-center sm:text-2xl text-lg">
            Grant Permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  const handleTakePhoto = async () => {
    if (cameraRef.current) {
      const options = {
        quality: 1,
        base64: false,
        exif: false,
      };
      const takedPhoto = await cameraRef.current.takePictureAsync(options);

      setPhoto(takedPhoto);
    }
  };

  const handleRetakePhoto = () => setPhoto(null);

  const handleSavePhoto = async () => {
    try {
      const isPrescription = action === "prescription";
      const timestamp = Date.now();
      const shouldConfirmAppointmentRecord = Boolean(appointmentId) && !isPrescription;

      if (shouldConfirmAppointmentRecord) {
        const fileNamePreview = `camera_photo_${timestamp}.jpg`;
        const confirmed = await new Promise<boolean>((resolve) => {
          Alert.alert(
            action === "update" ? "Update medical record?" : "Upload medical record?",
            `Selected: ${fileNamePreview}\n\nYou can retake/change before uploading.`,
            [
              { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
              { text: "Upload", style: "default", onPress: () => resolve(true) },
            ]
          );
        });
        if (!confirmed) return;
      }

      setLoading(true);

      const imgUri = photo.uri;
      const fileName = `camera_photo_${timestamp}.jpg`;

      const uploadedImageUrl = await AzureService.uploadFromUri({
        uri: imgUri,
        fileName,
        contentType: "image/jpeg",
        fallbackContentType: "image/jpeg",
      });

      if (appointmentId && !isPrescription) {
        const mode = action === "update" ? "update" : "create";
        const res =
          mode === "create"
            ? await AppointmentService.createAppointmentMedicalRecord({
                appointmentId,
                fileUrl: uploadedImageUrl,
              })
            : await AppointmentService.updateAppointmentMedicalRecord({
                appointmentId,
                fileUrl: uploadedImageUrl,
              });

        if (res && typeof res === "object" && "message" in (res as any)) {
          setLoading(false);
          return;
        }

        Toast.show({
          type: "success",
          text1: "Medical Record",
          text2:
            mode === "create"
              ? "Medical record added successfully"
              : "Medical record updated successfully",
        });
        setLoading(false);
        router.back();
        return;
      }

      if (isPrescription && appointmentId) {
        const obj = {
          appointmentId,
          files: [uploadedImageUrl],
        };
        const res = await doctor.createPrescription(obj);
        if (typeof res === "number" && res >= 400) {
          Toast.show({
            type: "error",
            text1: "Prescription",
            text2: "Please try again!",
          });
          setLoading(false);
          return;
        }
        if (res) {
          Toast.show({
            type: "success",
            text1: "Prescription",
            text2: "Prescription added successfully",
          });
          setLoading(false);
          router.back();
          return;
        }
      }

      if (userId) {
        // Backwards-compatible path (older navigation routes)
        const obj = {
          user: userId,
          prescriptionImage: uploadedImageUrl,
        };
        const res = await doctor.createPrescription(obj);
        if (typeof res === "number" && res >= 400) {
          Toast.show({
            type: "error",
            text1: "Prescription",
            text2: "Please try again!",
          });
          setLoading(false);
          return;
        }
        if (res) {
          Toast.show({
            type: "success",
            text1: "Prescription",
            text2: "Prescription added successfully",
          });
          setLoading(false);
          router.back();
          return;
        }
      }

      if (doctorId) {
        const obj : any = {
          doctor: doctorId,
          files: [uploadedImageUrl],
        };
        const res = await MedicalReportService.create(obj);
        if (res === 400) {
          Toast.show({
            type: "error",
            text1: "Medical Record",
            text2: "Please try again!",
          });
          setLoading(false);
          return;
        }
        if (res) {
          Toast.show({
            type: "success",
            text1: "Medical Record",
            text2: "Medical Record added successfully",
          });
          setLoading(false);
          router.back();
          return;
        }
      }

      const obj = {
        _id: user?._id,
        files: [uploadedImageUrl],
      };

      const res = await MedicalReportService.create(obj);

      if (res) {
        // await loadUserRecord();
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Photo uploaded successfully",
        });
      }
      setPhoto(null);
      setLoading(false);
    } catch (error: any) {
      const message =
        error?.message || "Failed to upload photo. Please try again.";
      console.error("Error saving photo:", message);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: message,
      });
      setLoading(false);
    }
  };

  if (photo)
    return (
      <PhotoPreviewSection
        photo={photo}
        handleSavePhoto={handleSavePhoto}
        handleRetakePhoto={handleRetakePhoto}
        loading={loading}
      />
    );

  //   useEffect(() => {
  //     requestPermission();
  //   }, []);

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
            <AntDesign name="retweet" size={44} color="black" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleTakePhoto}>
            <AntDesign name="camera" size={44} color="black" />
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#020617",
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "transparent",
    margin: 64,
  },
  button: {
    flex: 1,
    alignSelf: "flex-end",
    alignItems: "center",
    marginHorizontal: 10,
    backgroundColor: "gray",
    borderRadius: 10,
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
});
