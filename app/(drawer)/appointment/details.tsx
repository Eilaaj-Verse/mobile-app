/** @format */

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  RefreshControl,
  Modal,
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  GestureResponderHandlers,
  TextInput,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Href, router, useLocalSearchParams, useNavigation } from "expo-router";
import AppointmentService from "../../../lib/appointment";
import { CountdownTimer } from "@/components/countdown";
import { Link } from "expo-router";
import { ActivityIndicator } from "react-native-paper";
import { useGlobalContext } from "@/context/GlobalProvider";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import Toast from "react-native-toast-message";
import StarRating from "react-native-star-rating-widget";
import UserService from "@/lib/user";
import doctorApi from "@/lib/doctor";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import AzureService from "../../../utils/azure";
import { emitAppEvent } from "../../../lib/app-events";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import AppointmentDetailsSkeleton from "@/components/skeleton/AppointmentDetailsSkeleton";
import { useFocusEffect } from "@react-navigation/native";
import { cacheStore, computeVersion, useCachedEntity } from "@/lib/rest-cache";

const formatAgeFromDob = (dob?: string | null) => {
  if (!dob) return undefined;
  const parsed = new Date(dob);
  if (!Number.isFinite(parsed.getTime())) return undefined;
  const age = Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  return `${age} yrs`;
};

const displayValue = (value?: string | number | null) =>
  value !== undefined && value !== null && String(value).trim().length > 0
    ? String(value)
    : "—";
type NavigationProp = {
  goBack: () => void;
  setOptions: (options: { headerShown: boolean; header: () => JSX.Element }) => void;
};

const AppointmentDetailsScreen: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalReviewVisible, setModalReviewVisible] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [didInitialFetch, setDidInitialFetch] = useState(false);
  const showSkeleton = useScreenSkeleton();
  const [isCancel, setIsCancel] = useState(false);
  const { user, doctorInfo } = useGlobalContext();
  const [comments, setComments] = useState("");
  const [isReview, setIsReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const screenHeight = Dimensions.get("window").height;
  const medicalTranslateY = useRef(new Animated.Value(screenHeight)).current;
  const reviewTranslateY = useRef(new Animated.Value(screenHeight)).current;
  const [loadError, setLoadError] = useState<string>("");
  const [isUploadingRecord, setIsUploadingRecord] = useState(false);
  const [medicalRecordAction, setMedicalRecordAction] = useState<"create" | "update">(
    "create"
  );
  const [appointmentPrescriptions, setAppointmentPrescriptions] = useState<any[]>([]);
  const cachedAppointment = useCachedEntity<any>("appointment", appointmentId);
  const cachedZoom = useCachedEntity<any>("zoom", appointmentId);
  const appointmentDetails = cachedAppointment
    ? { data: cachedAppointment, zoom: cachedZoom ?? undefined }
    : null;

  const viewerRole: "user" | "doctor" | null = doctorInfo
    ? "doctor"
    : user
      ? "user"
      : null;
  const viewerId = viewerRole === "doctor" ? doctorInfo?._id : user?._id;

  const ui = appointmentDetails?.data?.ui;
  const [nowTick, setNowTick] = useState(() => Date.now());
  const medicalRecordLocked = Boolean(ui?.medicalRecordLocked);

  const appointmentState = String(appointmentDetails?.data?.state ?? "").toUpperCase();
  const isCompletedLike = appointmentState === "COMPLETED" || appointmentState === "SHORT_CALL";
  const isFinalState = appointmentState === "CANCELLED" || isCompletedLike;
  const isUiStarted = String((ui as any)?.startsInLabel || (ui as any)?.statusLabel || "")
    .toLowerCase()
    .includes("started");
  const isStartedState =
    appointmentState === "STARTED" ||
    appointmentState === "IN_PROGRESS" ||
    appointmentState === "ONGOING" ||
    appointmentState === "LIVE" ||
    appointmentState === "RUNNING" ||
    isUiStarted;
  const canUserCancelNow = Boolean(ui?.canCancelUser);
  const canCancelNow =
    viewerRole === "doctor" ? Boolean(ui?.canCancelDoctor) : viewerRole === "user" ? canUserCancelNow : false;
  const showCancelCta = viewerRole != null && !isFinalState;
  const medicalRecordUrl = appointmentDetails?.data?.medicalRecord?.files?.[0] as
    | string
    | undefined;
  const hasMedicalRecord = Boolean(medicalRecordUrl);
  const isDoctorViewer = viewerRole === "doctor";
  const canAttachMedicalRecord = viewerRole === "user" && appointmentState === "UPCOMING";
  const hasPrescription = appointmentPrescriptions.length > 0;
  const prescriptionUrl =
    appointmentPrescriptions?.[0]?.files?.[0]?.url ||
    appointmentPrescriptions?.[0]?.prescriptionImage;
  // Extract patient profile from appointment data
  // Backend enriches appointments with user object containing: userName, image, dob, gender, bloodGroup
  const patientProfile = appointmentDetails?.data?.user ?? null;

  const patientLocationParts = [
    patientProfile?.city,
    patientProfile?.country,
  ].filter(Boolean) as string[];
  const patientLocationLabel =
    patientLocationParts.length > 0 ? patientLocationParts.join(", ") : undefined;

  // Calculate age from dob field
  const computedPatientAge = formatAgeFromDob(patientProfile?.dob);
  const patientAgeLabel = computedPatientAge;

  const profilePerson = isDoctorViewer
    ? patientProfile
    : appointmentDetails?.data?.doctor;
  const profileImageSource =
    profilePerson?.image && typeof profilePerson?.image === "string"
      ? { uri: profilePerson.image }
      : require("../../../assets/images/dr-ahmed-profile.png");
  const profileName =
    profilePerson?.userName || (isDoctorViewer ? "Patient" : "Doctor");

  // Patient detail rows for display
  const patientDetailRows = [
    { label: "Age", value: patientAgeLabel },
    { label: "Gender", value: patientProfile?.gender },
    { label: "Blood Group", value: patientProfile?.bloodGroup },
  ];

  const startUtcRaw =
    appointmentDetails?.data?.availibility?.startTime ||
    appointmentDetails?.data?.availibilityDisplay?.startTime ||
    appointmentDetails?.data?.appointmentDate;
  const endUtcRaw =
    appointmentDetails?.data?.availibility?.endTime ||
    appointmentDetails?.data?.availibilityDisplay?.endTime;
  const startMs = startUtcRaw ? new Date(startUtcRaw as any).getTime() : NaN;
  const endMs = endUtcRaw ? new Date(endUtcRaw as any).getTime() : NaN;

  // Mirrors backend windows without changing scheduling behavior.
  const PATIENT_EARLY_WINDOW_MS = 10 * 60 * 1000;
  const JOIN_LATE_WINDOW_MS = 15 * 60 * 1000;
  const canJoinByTime =
    appointmentState === "UPCOMING" &&
    Number.isFinite(startMs) &&
    nowTick >= startMs - PATIENT_EARLY_WINDOW_MS &&
    (!Number.isFinite(endMs) || nowTick <= endMs + JOIN_LATE_WINDOW_MS);

  const meetingUrl =
    viewerRole === "doctor"
      ? appointmentDetails?.zoom?.start_url
      : viewerRole === "user"
        ? appointmentDetails?.zoom?.join_url
        : undefined;

  const canJoinByStateOrTime =
    !isFinalState &&
    Boolean(meetingUrl) &&
    (isStartedState ||
      canJoinByTime ||
      Boolean((ui as any)?.canJoinNow || (ui as any)?.appointmentStarted || (ui as any)?.hasStarted));

  const showMeetingButtons = Boolean(canJoinByStateOrTime);

  useEffect(() => {
    if (!Number.isFinite(startMs) || appointmentState !== "UPCOMING") return;
    const id = setInterval(() => setNowTick(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [appointmentState, startMs]);

  const closeReviewModal = () => {
    Animated.timing(reviewTranslateY, {
      toValue: screenHeight,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setModalReviewVisible(false);
    });
  };

  const openReviewModal = () => {
    setModalReviewVisible(true);
    setIsEditingReview(false);
    setRating(0);
    setComments("");
    Animated.spring(reviewTranslateY, {
      toValue: 0,
      damping: 15,
      mass: 0.8,
      stiffness: 100,
      useNativeDriver: true,
    }).start();

    (async () => {
      if (!appointmentId) return;
      const existing: any = await UserService.getMyReview(appointmentId);
      if (existing && typeof existing === "object" && (existing as any)?._id) {
        setIsEditingReview(true);
        setRating(Number((existing as any)?.rating ?? 0) || 0);
        setComments(String((existing as any)?.comment ?? ""));
      }
    })();
  };

  const openModal = () => {
    setModalVisible(true);
    Animated.spring(medicalTranslateY, {
      toValue: 0,
      damping: 15,
      mass: 0.8,
      stiffness: 100,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(medicalTranslateY, {
      toValue: screenHeight,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
    });
  };

  const openMedicalRecordModal = (action: "create" | "update") => {
    if (medicalRecordLocked) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "Medical record is locked after the appointment starts.",
      });
      return;
    }

    if (!canAttachMedicalRecord) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "You can add medical records after the appointment is booked.",
      });
      return;
    }

    if (action === "create" && hasMedicalRecord) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "Medical record already added. You can edit it before the appointment starts.",
      });
      return;
    }

    if (action === "update" && !hasMedicalRecord) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "No medical record found to edit.",
      });
      return;
    }

    setMedicalRecordAction(action);
    openModal();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          medicalTranslateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 50) {
          closeModal();
        } else {
          Animated.spring(medicalTranslateY, {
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

  const reviewPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          reviewTranslateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 50) {
          closeReviewModal();
        } else {
          Animated.spring(reviewTranslateY, {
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

  const handleGetAppointment = useCallback(async () => {
    try {
      if (!appointmentId) return;
      setLoadError("");
      setIsLoading(true);
      const roleToUse = viewerRole ?? "user";
      const response = await AppointmentService.getAppointments({
        user: String(appointmentId),
        role: roleToUse,
      });
      if (response) {
        const container: any = response;
        const appt = container?.data ?? container;
        if (appt?._id) {
          cacheStore.upsertEntity("appointment", String(appt._id), appt, computeVersion(appt));
        }
        if (container?.zoom) {
          cacheStore.upsertEntity(
            "zoom",
            String(appointmentId),
            container.zoom,
            computeVersion(container.zoom)
          );
        }
      } else {
        setLoadError("Unable to load appointment details. Please try again.");
      }
    } catch (error) {
      console.error("Error fetching appointment details:", error);
      setLoadError("Unable to load appointment details. Please try again.");
    } finally {
      setIsLoading(false);
      setDidInitialFetch(true);
    }
  }, [appointmentId, viewerRole]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await handleGetAppointment();
    } finally {
      setIsRefreshing(false);
    }
  }, [handleGetAppointment]);

  const handlerReview = async () => {
    try {
      if (!appointmentId) {
        return;
      }
      if (!rating || !comments) {
        Toast.show({
          type: "error",
          text1: "Review",
          text2: "Please enter your review!",
        });
        return;
      }
      setIsReview(true);
      const payload = {
        appointmentId: String(appointmentId),
        rating: rating,
        comment: comments,
      };
      const res: any = isEditingReview
        ? await UserService.updateReview(payload)
        : await UserService.addReview(payload);

      if (res === 409) {
        Toast.show({
          type: "error",
          text1: "Review",
          text2: "Review already submitted. You can edit it.",
        });
        const existing: any = await UserService.getMyReview(appointmentId);
        if (existing && typeof existing === "object" && (existing as any)?._id) {
          setIsEditingReview(true);
          setRating(Number((existing as any)?.rating ?? 0) || 0);
          setComments(String((existing as any)?.comment ?? ""));
        }
        setIsReview(false);
        return;
      }
      if (res) {
        Toast.show({
          type: "success",
          text1: "Review",
          text2: isEditingReview ? "Review updated successfully" : "Review added successfully",
        });
        setRating(0);
        setComments("");
        setIsReview(false);
        closeReviewModal();
        return;
      }
      Toast.show({
        type: "error",
        text1: "Review",
        text2: "Please try again!",
      });
      setIsReview(false);
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Review",
        text2: "Please try again!",
      });
      setIsReview(false);
      return;
    }
  };

  const handlerCancelMeeting = async () => {
    try {
      setIsCancel(true);
      const zoomId = appointmentDetails?.zoom?.zoomId || "";
      if (!appointmentId) {
        Toast.show({
          type: "error",
          text1: "Appointment",
          text2: "Unable to cancel: missing appointment information.",
        });
        return;
      }
      if (!viewerId) {
        Toast.show({
          type: "error",
          text1: "Appointment",
          text2: "Unable to cancel: missing user information.",
        });
        return;
      }

      const res: any = await AppointmentService.cancelAppointment({
        zoomId,
        appointmentId: String(appointmentId),
        id: viewerId,
        role: viewerRole ?? "user",
      });

      const message = res?.message;
      if (message) {
        Toast.show({
          type: "error",
          text1: "Appointment",
          text2: message,
        });
        return;
      }

      Toast.show({
        type: "success",
        text1: "Appointment",
        text2: "Appointment cancelled successfully",
      });
      emitAppEvent("appointment:cancelled", { appointmentId });
      await handleGetAppointment();
      navigation.goBack();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Appointment",
        text2: "Please try again!",
      });
    } finally {
      setIsCancel(false);
    }
  };

  const openMeetingUrl = useCallback(async () => {
    const url = String(meetingUrl || "").trim();
    if (!url) {
      Toast.show({
        type: "error",
        text1: "Appointment",
        text2: "Join link is not available yet.",
      });
      return;
    }

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
    } catch {
      // fall back to browser
    }

    await WebBrowser.openBrowserAsync(url);
  }, [meetingUrl]);

  const handleCameraNavigation = (route: Href<string | object>) => {
    router.push(route);
  };

  const fetchAppointmentPrescriptions = useCallback(async () => {
    try {
      if (!appointmentId || !isCompletedLike) {
        setAppointmentPrescriptions([]);
        return;
      }
      const res: any = await doctorApi.getPrescription({ appointmentId });
      setAppointmentPrescriptions(Array.isArray(res) ? res : []);
    } catch {
      setAppointmentPrescriptions([]);
    }
  }, [appointmentId, isCompletedLike]);

  useFocusEffect(
    useCallback(() => {
      // On-focus verification (no background polling).
      const existing = appointmentId ? cacheStore.getEntity("appointment", appointmentId) : undefined;
      const existingZoom = appointmentId ? cacheStore.getEntity("zoom", appointmentId) : undefined;
      const appt: any = (existing as any)?.data;
      const zoom: any = (existingZoom as any)?.data;

      const lastFetchedAt = (existing as any)?.fetchedAt || 0;
      const isStale = !existing || Date.now() - lastFetchedAt > 20_000;
      const apptState = String(appt?.state || "").toUpperCase();
      const apptUiStarted = String(appt?.ui?.startsInLabel || appt?.ui?.statusLabel || "")
        .toLowerCase()
        .includes("started");

      // Appointment lists cache the appointment entity but not the zoom links; ensure we
      // fetch details at least once for UPCOMING/STARTED appointments so Join/Start is available.
      const needsZoomLink =
        (apptState === "UPCOMING" ||
          apptState === "STARTED" ||
          apptState === "IN_PROGRESS" ||
          apptState === "ONGOING" ||
          apptState === "LIVE" ||
          apptState === "RUNNING" ||
          apptUiStarted) &&
        (viewerRole === "doctor"
          ? !String(zoom?.start_url || "").trim()
          : viewerRole === "user"
            ? !String(zoom?.join_url || "").trim()
            : false);

      if (isStale || needsZoomLink) {
        void handleGetAppointment();
      } else {
        setDidInitialFetch(true);
      }
      void fetchAppointmentPrescriptions();
      return () => { };
    }, [appointmentId, fetchAppointmentPrescriptions, handleGetAppointment, viewerRole])
  );

  useEffect(() => {
    fetchAppointmentPrescriptions();
  }, [fetchAppointmentPrescriptions]);

  const openCameraForMedicalRecord = () => {
    if (!appointmentId) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "Appointment information is missing.",
      });
      return;
    }
    closeModal();
    handleCameraNavigation(
      `/camera?appointmentId=${appointmentId}&action=${medicalRecordAction}`
    );
  };

  const uploadUriToAzure = async (uri: string, fileName: string, contentType?: string) => {
    return AzureService.uploadFromUri({
      uri,
      fileName,
      contentType,
      fallbackContentType: "application/octet-stream",
    });
  };

  const confirmMedicalRecordUpload = (fileName: string) => {
    return new Promise<"upload" | "change" | "cancel">((resolve) => {
      const title =
        medicalRecordAction === "create" ? "Upload medical record?" : "Update medical record?";
      const message = `Selected: ${fileName}\n\nYou can change the file before uploading.`;
      Alert.alert(title, message, [
        { text: "Cancel", style: "cancel", onPress: () => resolve("cancel") },
        { text: "Change", onPress: () => resolve("change") },
        { text: "Upload", style: "default", onPress: () => resolve("upload") },
      ]);
    });
  };

  const saveAppointmentMedicalRecord = async (fileUrl: string) => {
    if (!appointmentId) return false;
    const res =
      medicalRecordAction === "create"
        ? await AppointmentService.createAppointmentMedicalRecord({
          appointmentId,
          fileUrl,
        })
        : await AppointmentService.updateAppointmentMedicalRecord({
          appointmentId,
          fileUrl,
        });

    if (res && typeof res === "object" && "message" in (res as any)) return false;
    return Boolean(res);
  };

  const selectFromGallery = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Toast.show({
          type: "error",
          text1: "Medical Record",
          text2: "Permission to access gallery is required.",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        quality: 1,
      });

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      const uri = asset.uri;
      const fileName =
        asset.fileName || uri.split("/").pop() || `image-${Math.random().toString(16).slice(2)}.jpg`;

      const confirmation = await confirmMedicalRecordUpload(fileName);
      if (confirmation === "cancel") return;
      if (confirmation === "change") {
        return void selectFromGallery();
      }

      setIsUploadingRecord(true);
      const uploadedUrl = await uploadUriToAzure(uri, fileName, asset.mimeType);
      const created = await saveAppointmentMedicalRecord(uploadedUrl);

      if (created) {
        Toast.show({
          type: "success",
          text1: "Medical Record",
          text2:
            medicalRecordAction === "create"
              ? "Medical record added successfully"
              : "Medical record updated successfully",
        });
        await handleGetAppointment();
        closeModal();
      } else {
        Toast.show({
          type: "error",
          text1: "Medical Record",
          text2: "Please try again!",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "Please try again!",
      });
    } finally {
      setIsUploadingRecord(false);
    }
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

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      const fileName = asset.name || `document-${Math.random().toString(16).slice(2)}`;

      const confirmation = await confirmMedicalRecordUpload(fileName);
      if (confirmation === "cancel") return;
      if (confirmation === "change") {
        return void selectDocument();
      }

      setIsUploadingRecord(true);
      const uploadedUrl = await uploadUriToAzure(
        asset.uri,
        fileName,
        asset.mimeType
      );
      const created = await saveAppointmentMedicalRecord(uploadedUrl);

      if (created) {
        Toast.show({
          type: "success",
          text1: "Medical Record",
          text2:
            medicalRecordAction === "create"
              ? "Medical record added successfully"
              : "Medical record updated successfully",
        });
        await handleGetAppointment();
        closeModal();
      } else {
        Toast.show({
          type: "error",
          text1: "Medical Record",
          text2: "Please try again!",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Medical Record",
        text2: "Please try again!",
      });
    } finally {
      setIsUploadingRecord(false);
    }
  };

  const handleDeleteMedicalRecord = async () => {
    try {
      if (medicalRecordLocked) {
        Toast.show({
          type: "error",
          text1: "Medical Record",
          text2: "Medical record is locked after the appointment starts.",
        });
        return;
      }
      if (!appointmentId || !hasMedicalRecord) return;

      setIsUploadingRecord(true);
      const res = await AppointmentService.deleteAppointmentMedicalRecord({ appointmentId });
      if (res && typeof res === "object" && "message" in (res as any)) return;

      Toast.show({
        type: "success",
        text1: "Medical Record",
        text2: "Medical record deleted successfully",
      });
      await handleGetAppointment();
    } finally {
      setIsUploadingRecord(false);
    }
  };

  const handleViewMedicalRecord = async () => {
    if (!medicalRecordUrl) return;
    await WebBrowser.openBrowserAsync(String(medicalRecordUrl));
  };

  const handleViewPrescription = async () => {
    if (!prescriptionUrl) return;
    await WebBrowser.openBrowserAsync(String(prescriptionUrl));
  };

  const hasAppointmentDetails = Boolean(appointmentDetails?.data);
  const showLoadingSkeleton =
    showSkeleton || !didInitialFetch || (isLoading && !hasAppointmentDetails);

  return (
    <SafeAreaView className="flex-1 bg-[#0C1320]">
      {showLoadingSkeleton ? (
        <AppointmentDetailsSkeleton />
      ) : (
        <>
          {isLoading && hasAppointmentDetails && !isRefreshing ? (
            <View className="py-3 items-center">
              <ActivityIndicator size="small" color="#fff" />
            </View>
          ) : null}
          <ScrollView
            className="flex-1 px-4"
            contentContainerStyle={{ paddingBottom: 24 }}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={onRefresh}
                tintColor="#fff"
                colors={["#1FDCC7"]}
              />
            }
          >
            {loadError ? (
              <View className="bg-[#1E293B] rounded-lg p-4 mb-4">
                <Text className="text-white mb-3">{loadError}</Text>
                <TouchableOpacity
                  className="bg-[#1FDCC7] rounded-lg p-3"
                  onPress={handleGetAppointment}
                >
                  <Text className="text-[#0C1320] text-center font-semibold">
                    Retry
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
            {/* Timer */}
            <CountdownTimer
              startTimeMs={Number.isFinite(startMs) ? startMs : undefined}
              endTimeMs={Number.isFinite(endMs) ? endMs : undefined}
              state={appointmentState}
              label={String(appointmentDetails?.data?.ui?.startsInLabel || "")}
            />

            {/* Appointment Details */}
            <View className="bg-[#1E293B] rounded-lg p-4 mb-4">
              <Text className="text-white border-[#475569] border-b-2 pb-4 mb-4">
                {String(appointmentDetails?.data?.whenLabel || "")}
              </Text>
              <View className="flex-row items-center mb-4">
                <Image
                  source={profileImageSource}
                  className="w-16 h-16 rounded-lg"
                />
                <View className="ml-4 flex-1">
                  <Text className="text-white font-semibold">{profileName}</Text>
                  {isDoctorViewer ? (
                    <Text className="text-[#838383] text-xs">
                      {patientLocationLabel ??
                        patientProfile?.gender ??
                        "Patient Profile"}
                    </Text>
                  ) : (
                    <>
                      {appointmentDetails?.data?.doctor?.specialisation && (
                        <Text className="text-[#838383]">
                          {appointmentDetails?.data?.doctor?.specialisation}
                        </Text>
                      )}
                      {appointmentDetails?.data?.doctor?._id && (
                        <Link
                          href={`/appointment/review?doctorId=${appointmentDetails?.data?.doctor?._id}`}
                        >
                          <View className="flex-row items-center mt-1 gap-1">
                            <Text className="text-[#1FDCC7]">View Profile</Text>
                            <Ionicons
                              name="chevron-forward-outline"
                              size={14}
                              color="#1FDCC7"
                            />
                          </View>
                        </Link>
                      )}
                    </>
                  )}
                </View>
              </View>

              {isDoctorViewer ? (
                <View className="bg-[#0F172A] rounded-2xl p-4 mb-4 space-y-2">
                  <Text className="text-[#1FDCC7] font-semibold">
                    Patient Profile
                  </Text>
                  {patientDetailRows.map((row, index) => (
                    <DetailRow
                      key={row.label}
                      label={row.label}
                      value={row.value}
                      isLast={index === patientDetailRows.length - 1}
                    />
                  ))}
                </View>
              ) : null}

              <Text className="text-white font-semibold mb-2">
                Appointment Details
              </Text>
              <View className="flex-row justify-between mb-2">
                <Text className="text-[#838383]">Fee in PKR</Text>
                <Text className="text-white">
                  {appointmentDetails?.data?.doctor?.consultationFee != null
                    ? `Rs. ${appointmentDetails?.data?.doctor?.consultationFee}/-`
                    : "—"}
                </Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-[#838383]">Consultation Type</Text>
                <Text className="text-white">Video Consultation</Text>
              </View>
              <View className="flex-row justify-between mb-4">
                <Text className="text-[#838383]">Booking for</Text>
                <Text className="text-white">Myself</Text>
              </View>

              {/* Medical Record / E-Prescription Section */}
              {viewerRole === "doctor" && appointmentDetails?.data?.user?._id && (
                <View className="gap-3">
                  <TouchableOpacity
                    className={`flex-row justify-between items-center bg-[#475569] rounded-lg p-3 ${hasMedicalRecord ? "" : "opacity-70"
                      }`}
                    onPress={hasMedicalRecord ? handleViewMedicalRecord : undefined}
                    disabled={!hasMedicalRecord}
                  >
                    <View className="flex-row items-center">
                      <View className="flex-row justify-center items-center bg-[#7688A1] w-[52px] h-[52px] rounded-xl">
                        <Ionicons
                          name="document-text-outline"
                          size={24}
                          color="#1FDCC7"
                        />
                      </View>
                      <View className="ml-2">
                        <Text className="text-white">Medical Record</Text>
                        <Text className="text-[#838383] text-xs">
                          {hasMedicalRecord ? "View uploaded record" : "Not uploaded yet"}
                        </Text>
                      </View>
                    </View>
                    <View className="px-5 py-2 bg-[#1FDCC7] rounded-full">
                      <Text className="text-[#020617] font-semibold">
                        {hasMedicalRecord ? "View" : "None"}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {isCompletedLike ? (
                    <TouchableOpacity
                      className={`flex-row justify-between items-center bg-[#475569] rounded-lg p-3 ${hasPrescription ? "" : "opacity-70"
                        }`}
                      onPress={
                        hasPrescription
                          ? handleViewPrescription
                          : () =>
                            handleCameraNavigation(
                              `/camera?appointmentId=${appointmentId}&action=prescription`,
                            )
                      }
                    >
                      <View className="flex-row items-center">
                        <View className="flex-row justify-center items-center bg-[#7688A1] w-[52px] h-[52px] rounded-xl">
                          <Ionicons
                            name="document-text-outline"
                            size={24}
                            color="#1FDCC7"
                          />
                        </View>
                        <View className="ml-2">
                          <Text className="text-white">E-prescription</Text>
                          <Text className="text-[#838383] text-xs">
                            {hasPrescription ? "View prescription" : "Add prescription"}
                          </Text>
                        </View>
                      </View>
                      <View className="px-5 py-2 bg-[#1FDCC7] rounded-full">
                        <Text className="text-[#020617] font-semibold">
                          {hasPrescription ? "View" : "Add"}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ) : null}

                  {isCompletedLike && hasPrescription ? (
                    <TouchableOpacity
                      className="flex-row justify-between items-center bg-[#475569] rounded-lg p-3"
                      onPress={() =>
                        handleCameraNavigation(
                          `/camera?appointmentId=${appointmentId}&action=prescription`,
                        )
                      }
                    >
                      <Text className="text-white font-semibold">Add another prescription</Text>
                      <Ionicons name="add-outline" size={18} color="#1FDCC7" />
                    </TouchableOpacity>
                  ) : null}
                </View>
              )}
              {viewerRole === "user" &&
                appointmentDetails?.data?.doctor?._id &&
                (isCompletedLike ? (
                  <View className="gap-3">
                    <TouchableOpacity
                      className={`flex-row justify-between items-center bg-[#475569] rounded-lg p-3 ${hasMedicalRecord ? "" : "opacity-70"
                        }`}
                      onPress={hasMedicalRecord ? handleViewMedicalRecord : undefined}
                      disabled={!hasMedicalRecord}
                    >
                      <View className="flex-row items-center">
                        <View className="flex-row justify-center items-center bg-[#7688A1] w-[52px] h-[52px] rounded-xl">
                          <Ionicons name="document-text-outline" size={24} color="#1FDCC7" />
                        </View>
                        <View className="ml-2">
                          <Text className="text-white">Medical Record</Text>
                          <Text className="text-[#838383] text-xs">
                            {hasMedicalRecord ? "View medical record" : "Not uploaded"}
                          </Text>
                        </View>
                      </View>
                      <View className="px-5 py-2 bg-[#1FDCC7] rounded-full">
                        <Text className="text-[#020617] font-semibold">
                          {hasMedicalRecord ? "View" : "None"}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className={`flex-row justify-between items-center bg-[#475569] rounded-lg p-3 ${hasPrescription ? "" : "opacity-70"
                        }`}
                      onPress={hasPrescription ? handleViewPrescription : undefined}
                      disabled={!hasPrescription}
                    >
                      <View className="flex-row items-center">
                        <View className="flex-row justify-center items-center bg-[#7688A1] w-[52px] h-[52px] rounded-xl">
                          <Ionicons
                            name="document-text-outline"
                            size={24}
                            color="#1FDCC7"
                          />
                        </View>
                        <View className="ml-2">
                          <Text className="text-white">E-prescription</Text>
                          <Text className="text-[#838383] text-xs">
                            {hasPrescription ? "View prescription" : "Not added yet"}
                          </Text>
                        </View>
                      </View>
                      <View className="px-5 py-2 bg-[#1FDCC7] rounded-full">
                        <Text className="text-[#020617] font-semibold">
                          {hasPrescription ? "View" : "None"}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className="flex-row justify-between items-center bg-[#475569] rounded-lg p-3"
                      onPress={openReviewModal}
                    >
                      <View className="flex-row items-center">
                        <View className="flex-row justify-center items-center bg-[#7688A1] w-[52px] h-[52px] rounded-xl">
                          <Ionicons
                            name="document-text-outline"
                            size={24}
                            color="#1FDCC7"
                          />
                        </View>
                        <View className="ml-2">
                          <Text className="text-white">Review</Text>
                        </View>
                      </View>
                      <View className="px-5 py-2 bg-[#1FDCC7] rounded-full">
                        <Text className="text-[#020617] font-semibold">Add</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View className="gap-3">
                    <TouchableOpacity
                      className="flex-row justify-between items-center bg-[#475569] rounded-lg p-3"
                      onPress={
                        hasMedicalRecord
                          ? handleViewMedicalRecord
                          : isDoctorViewer
                            ? undefined
                            : () => openMedicalRecordModal("create")
                      }
                      disabled={
                        !hasMedicalRecord &&
                        (medicalRecordLocked || !canAttachMedicalRecord || isDoctorViewer)
                      }
                    >
                      <View className="flex-row items-center">
                        <View className="flex-row justify-center items-center bg-[#7688A1] w-[52px] h-[52px] rounded-xl">
                          <Ionicons
                            name="document-text-outline"
                            size={24}
                            color="#1FDCC7"
                          />
                        </View>
                        <View className="ml-2">
                          <Text className="text-white">Medical Record</Text>
                          <Text className="text-[#838383] text-xs">
                            {hasMedicalRecord
                              ? medicalRecordLocked
                                ? "Locked"
                                : "You can edit/delete before start"
                              : isDoctorViewer
                                ? "Not uploaded"
                                : !canAttachMedicalRecord
                                  ? "Available after booking"
                                  : medicalRecordLocked
                                    ? "Locked (not uploaded)"
                                    : "Add once, then edit/delete"}
                          </Text>
                        </View>
                      </View>
                      <View className="px-5 py-2 bg-[#1FDCC7] rounded-full">
                        <Text className="text-[#020617] font-semibold">
                          {hasMedicalRecord ? "View" : "Add"}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {hasMedicalRecord && canAttachMedicalRecord ? (
                      <View className="flex-row gap-3">
                        <TouchableOpacity
                          className={`flex-1 flex-row justify-between items-center bg-[#475569] rounded-lg p-3 ${medicalRecordLocked ? "opacity-50" : ""
                            }`}
                          onPress={() => openMedicalRecordModal("update")}
                          disabled={medicalRecordLocked || isUploadingRecord}
                        >
                          <Text className="text-white font-semibold">Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`flex-1 flex-row justify-between items-center bg-[#475569] rounded-lg p-3 ${medicalRecordLocked ? "opacity-50" : ""
                            }`}
                          onPress={handleDeleteMedicalRecord}
                          disabled={medicalRecordLocked || isUploadingRecord}
                        >
                          <Text className="text-white font-semibold">Delete</Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </View>
                ))}
            </View>
            {showMeetingButtons &&
              viewerRole === "user" &&
              appointmentDetails?.zoom?.join_url && (
                <TouchableOpacity onPress={openMeetingUrl}>
                  <View className="flex w-full justify-center items-center bg-[#1FDCC7] rounded-lg p-3">
                    <Text className="text-[#fff]">Join Appointment</Text>
                  </View>
                </TouchableOpacity>
              )}
            {showMeetingButtons &&
              viewerRole === "doctor" &&
              appointmentDetails?.zoom?.start_url && (
                <TouchableOpacity onPress={openMeetingUrl}>
                  <View className="flex w-full justify-center items-center bg-[#1FDCC7] rounded-lg p-3">
                    <Text className="text-[#fff]">
                      {isStartedState ? "Join Appointment" : "Start Appointment"}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            {showCancelCta ? (
              <View className="mt-4">
                <TouchableOpacity
                  onPress={() => {
                    if (!canCancelNow && viewerRole === "user") {
                      Toast.show({
                        type: "error",
                        text1: "Appointment",
                        text2:
                          "Cancellation is only allowed up to 1 hour before the scheduled start time.",
                      });
                      return;
                    }
                    handlerCancelMeeting();
                  }}
                  disabled={isCancel}
                >
                  <View
                    className={`flex w-full justify-center items-center rounded-lg p-3 ${canCancelNow ? "bg-[#1FDCC7]" : "bg-[#475569]"
                      } ${isCancel ? "opacity-50" : ""}`}
                  >
                    <Text className="text-[#fff]">
                      {isCancel
                        ? "Cancelling..."
                        : canCancelNow
                          ? "Cancel Appointment"
                          : "Cancellation Closed"}
                    </Text>
                  </View>
                </TouchableOpacity>
                {viewerRole === "user" && !canUserCancelNow ? (
                  <Text className="text-xs text-slate-400 mt-2 text-center">
                    You can cancel only up to 1 hour before the start time.
                  </Text>
                ) : null}
              </View>
            ) : null}
          </ScrollView>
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
                    transform: [{ translateY: medicalTranslateY }],
                  },
                ]}
              >
                <View
                  {...(panResponder.panHandlers as GestureResponderHandlers)}
                >
                  <View style={styles.dragIndicator} />
                </View>

                <Text className="sm:text-2xl text-lg text-white font-medium mb-4">
                  {medicalRecordAction === "create"
                    ? "Add Medical Record"
                    : "Edit Medical Record"}
                </Text>

                <TouchableOpacity
                  style={styles.option}
                  onPress={openCameraForMedicalRecord}
                  className="bg-[#475569] px-4 rounded-[15px]"
                  disabled={isUploadingRecord}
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
                  disabled={isUploadingRecord}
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
                  disabled={isUploadingRecord}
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

                {isUploadingRecord ? (
                  <View className="mt-2">
                    <ActivityIndicator size="small" color="#1FDCC7" />
                    <Text className="text-[#fff] mt-2 text-center">
                      Uploading...
                    </Text>
                  </View>
                ) : null}
              </Animated.View>
            </View>
          </Modal>
          <Modal
            transparent={true}
            visible={modalReviewVisible}
            onRequestClose={closeReviewModal}
            animationType="none"
          >
            <View style={styles.modalContainer}>
              <Animated.View
                style={[
                  styles.modalContent,
                  {
                    transform: [{ translateY: reviewTranslateY }],
                  },
                ]}
              >
                <View
                  {...(reviewPanResponder.panHandlers as GestureResponderHandlers)}
                >
                  <View style={styles.dragIndicator} />
                </View>

                <Text className="sm:text-2xl text-lg text-white font-medium mb-4">
                  {isEditingReview ? "Edit Review" : "Add Review"}
                </Text>

                <View className="flex-1 justify-between items-center  mb-5">
                  <StarRating rating={rating} onChange={setRating} />
                  <TextInput
                    value={comments}
                    onChangeText={setComments}
                    className="w-full text-[#fff] bg-[#475569] rounded-lg p-3"
                    multiline={true}
                    numberOfLines={4}
                    textAlignVertical="top"
                    placeholderTextColor="#fff"
                    placeholder="Enter Comments here..."
                  />
                  <TouchableOpacity
                    style={styles.option}
                    className={`bg-[#1FDCC7] w-full flex justify-center rounded-[15px]
                      ${isReview && "opacity-50"}`}
                    onPress={handlerReview}
                    disabled={isReview}
                  >
                    {isReview ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text className="sm:text-xl text-white">
                        {isEditingReview ? "Update" : "Submit"}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </View>
          </Modal>
        </>
      )}
    </SafeAreaView>
  );
};

const DetailRow = ({
  label,
  value,
  isLast = false,
}: {
  label: string;
  value?: string | number | null;
  isLast?: boolean;
}) => (
  <View
    className={`flex-row justify-between items-center py-2 ${isLast ? "" : "border-b border-[#475569]/50"
      }`}
  >
    <Text className="text-[#9CA3AF] text-xs">{label}</Text>
    <Text className="text-white text-sm font-semibold">{displayValue(value)}</Text>
  </View>
);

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
    height: "70%",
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

export default AppointmentDetailsScreen;
