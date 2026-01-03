import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  Image,
  Modal,
  Animated,
  TextInput,
  GestureResponderHandlers,
  StyleSheet,
  PanResponder,
  Dimensions,
  FlatList,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Href, Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import AppointmentService from "../../../lib/appointment";
import { useGlobalContext } from "@/context/GlobalProvider";
import { ActivityIndicator } from "react-native-paper";
import StarRating from "react-native-star-rating-widget";
import Toast from "react-native-toast-message";
import UserService from "../../../lib/user";
import { useCachedListQuery } from "@/hooks/useCachedQuery";
import AppointmentListSkeleton from "@/components/skeleton/AppointmentListSkeleton";
import { onAppEvent } from "@/lib/app-events";
import { cacheStore, computeVersion } from "@/lib/rest-cache";

const getAppointmentId = (a: any) => String(a?._id || "");
const getAppointmentVersion = (a: any) => {
  const d = a?.updatedAt || a?.createdAt;
  const ms = d ? new Date(d).getTime() : 0;
  return Number.isNaN(ms) ? 0 : ms;
};

const tabToApiState = (
  tab: "Upcoming" | "Completed" | "Cancelled" | "Other",
): string => {
  if (tab === "Upcoming") return "UPCOMING";
  // Fetch ALL for "Completed" so we can include final non-COMPLETED states like SHORT_CALL.
  if (tab === "Completed") return "";
  if (tab === "Cancelled") return "CANCELLED";
  return "";
};

const getUserInitials = (name?: string | null) => {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
};

const AppointmentsScreen: React.FC = () => {
  const tabs = ["Upcoming", "Completed", "Cancelled", "Other"] as const;
  // State to manage the selected tab
  const [selectedTab, setSelectedTab] = useState<
    "Upcoming" | "Completed" | "Cancelled" | "Other"
  >("Upcoming");
  const [didInitialFetch, setDidInitialFetch] = useState(false);
  const { user, doctorInfo, authRole } = useGlobalContext();
  const [modalReviewVisible, setModalReviewVisible] = useState(false);
  const [comments, setComments] = useState("");
  const [isReview, setIsReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewAppointmentId, setReviewAppointmentId] = useState<string | null>(null);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const screenHeight = Dimensions.get("window").height;
  const reviewTranslateY = useRef(new Animated.Value(screenHeight)).current;
  const selectedTabIndex = tabs.indexOf(selectedTab);

  const openAppointmentDetails = (rawAppointmentId: unknown) => {
    const appointmentId = String(rawAppointmentId || "").trim();
    if (!appointmentId) {
      Toast.show({
        type: "error",
        text1: "Appointment",
        text2: "Unable to open details. Please try again.",
      });
      return;
    }
    router.push(
      `/appointment/details?appointmentId=${encodeURIComponent(appointmentId)}` as Href
    );
  };

  const viewerRole: "doctor" | "user" = authRole === "doctor" ? "doctor" : "user";
  const viewerId =
    (viewerRole === "doctor" ? doctorInfo?._id : user?._id) || "";
  const apiState = tabToApiState(selectedTab);
  const queryKey = viewerId
    ? `appointments:list:${viewerRole}:${viewerId}:state:${apiState || "ALL"}`
    : "appointments:list:none";
  const fetchAppointmentsFromApi = useCallback(async () => {
    if (!viewerId) return [];
    const queryParams =
      viewerRole === "doctor"
        ? { doctor: viewerId }
        : { user: viewerId };
    const body = apiState ? { ...queryParams, state: apiState } : queryParams;
    const appointments: any = await AppointmentService.getUserAppointments(body);
    return Array.isArray(appointments) ? appointments : [];
  }, [apiState, viewerId, viewerRole]);

  const { data, isLoading, error: listError, ensureFresh } = useCachedListQuery<any>({
    queryKey,
    entityType: "appointment",
    fetcher: fetchAppointmentsFromApi,
    getId: getAppointmentId,
    getVersion: getAppointmentVersion,
    options: { staleTimeMs: 20_000 },
  });

  useEffect(() => {
    // Ensure we always leave the initial skeleton state even if navigation focus
    // events don't fire as expected in some router stacks.
    const escape = setTimeout(() => setDidInitialFetch(true), 5000);
    return () => clearTimeout(escape);
  }, []);

  useEffect(() => {
    // Listen for cancellation events from details screen
    return onAppEvent("appointment:cancelled", ({ appointmentId }) => {
      const id = String(appointmentId || "").trim();
      if (id && viewerId) {
        const existing = cacheStore.getEntity<any>("appointment", id)?.data;
        if (existing) {
          const next = { ...existing, state: "CANCELLED", updatedAt: new Date().toISOString() };
          cacheStore.upsertEntity("appointment", id, next, computeVersion(next));
        }
        const cancelledKey = `appointments:list:${viewerRole}:${viewerId}:state:CANCELLED`;
        const upcomingKey = `appointments:list:${viewerRole}:${viewerId}:state:UPCOMING`;
        cacheStore.addIdToQuery(cancelledKey, "appointment", id, { prepend: true });
        cacheStore.removeIdFromQuery(upcomingKey, id);
      }
      void ensureFresh({ force: true });
    });
  }, [ensureFresh, viewerId, viewerRole]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        if (!viewerId) {
          setDidInitialFetch(true);
          return;
        }
        // Loads once per tab selection (queryKey includes state), not on every render.
        await ensureFresh();
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        if (!cancelled) setDidInitialFetch(true);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [apiState, ensureFresh, viewerId]);

  const onRefresh = useCallback(async () => {
    try {
      if (!viewerId) return;
      setIsRefreshing(true);
      await ensureFresh({ force: true });
    } catch (error) {
      console.error("Error refreshing appointments:", error);
    } finally {
      setIsRefreshing(false);
      setDidInitialFetch(true);
    }
  }, [ensureFresh, viewerId]);

  const handlerReview = async () => {
    try {
      if (!reviewAppointmentId) {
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
        appointmentId: reviewAppointmentId,
        rating: rating,
        comment: comments,
      };

      const res = isEditingReview
        ? await UserService.updateReview(payload)
        : await UserService.addReview(payload);

      if (res === 409) {
        Toast.show({
          type: "error",
          text1: "Review",
          text2: "Review already submitted. You can edit it.",
        });
        const existing: any = await UserService.getMyReview(reviewAppointmentId);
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
        setIsReview(false);
        closeReviewModal();
        return;
      }
    } catch {
      Toast.show({
        type: "error",
        text1: "Review",
        text2: "Please try again!",
      });
      setIsReview(false);
      return;
    }
  };

  const closeReviewModal = () => {
    Animated.timing(reviewTranslateY, {
      toValue: screenHeight,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setModalReviewVisible(false);
    });
  };

  const openReviewModal = (id: string) => {
    setModalReviewVisible(true);
    setReviewAppointmentId(id);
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
      const existing: any = await UserService.getMyReview(id);
      if (existing && typeof existing === "object" && (existing as any)?._id) {
        setIsEditingReview(true);
        setRating(Number((existing as any)?.rating ?? 0) || 0);
        setComments(String((existing as any)?.comment ?? ""));
      }
    })();
  };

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
  const tabsPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) => {
          const { dx, dy } = gestureState;
          return Math.abs(dx) > 20 && Math.abs(dx) > Math.abs(dy) * 1.2;
        },
        onPanResponderRelease: (_, gestureState) => {
          if (Math.abs(gestureState.dx) < 50) return;
          const direction = gestureState.dx < 0 ? 1 : -1;
          const nextIndex = Math.min(
            tabs.length - 1,
            Math.max(0, selectedTabIndex + direction),
          );
          if (nextIndex !== selectedTabIndex) {
            setSelectedTab(tabs[nextIndex]);
          }
        },
      }),
    [selectedTabIndex, tabs],
  );

  const currentAppointments = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    if (selectedTab === "Other") {
      // Backend doesn't provide a single filter for these states, so fetch ALL and filter locally.
      return list.filter((a: any) => {
        const s = String(a?.state).toUpperCase();
        return (
          s === "PATIENT_NO_SHOW" ||
          s === "DOCTOR_NO_SHOW" ||
          s === "TECHNICAL_FAILURE"
        );
      });
    }

    if (selectedTab === "Completed") {
      return list.filter((a: any) => {
        const s = String(a?.state).toUpperCase();
        return s === "COMPLETED" || s === "SHORT_CALL";
      });
    }

    if (selectedTab === "Upcoming") {
      return list.filter((a: any) => {
        const s = String(a?.state).toUpperCase();
        return (
          s === "UPCOMING" ||
          s === "STARTED" ||
          s === "IN_PROGRESS" ||
          s === "ONGOING" ||
          s === "LIVE" ||
          s === "RUNNING"
        );
      });
    }

    return list;
  }, [data, selectedTab]);

  const showLoadingSkeleton =
    !didInitialFetch ||
    (isLoading && (!currentAppointments || currentAppointments.length === 0));

  return (
    <SafeAreaView className="flex-1 min-h-screen bg-[#0C1320]" edges={["bottom", "left", "right"]}>
      <View
        {...tabsPanResponder.panHandlers}
        className="flex-1 bg-[#0C1320] px-4 mb-0 mt-3"
      >
        {/* Tabs */}
        <View className="flex-row justify-around border-b border-[#1FDCC7] mb-4">
          <TouchableOpacity
            onPress={() => setSelectedTab("Upcoming")}
            className="pb-2"
          >
            <Text
              className={`sm:text-2xl font-semibold`}
              style={{ color: selectedTab === "Upcoming" ? "#1FDCC7" : "#838383" }}
            >
              Upcoming
            </Text>
            {selectedTab === "Upcoming" && (
              <View className="h-1 bg-[#1FDCC7] mt-1" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedTab("Completed")}
            className="pb-2"
          >
            <Text
              className={`sm:text-2xl ${selectedTab === "Completed"
                ? "text-[#1FDCC7]"
                : "text-[#838383]"
                } font-semibold`}
            >
              Completed
            </Text>
            {selectedTab === "Completed" && (
              <View className="h-1 bg-[#1FDCC7] mt-1" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedTab("Cancelled")}
            className="pb-2"
          >
            <Text
              className={`sm:text-2xl ${selectedTab === "Cancelled"
                ? "text-[#1FDCC7]"
                : "text-[#838383]"
                } font-semibold`}
            >
              Cancelled
            </Text>
            {selectedTab === "Cancelled" && (
              <View className="h-1 bg-[#1FDCC7] mt-1" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedTab("Other")}
            className="pb-2"
          >
            <Text
              className={`sm:text-2xl font-semibold`}
              style={{ color: selectedTab === "Other" ? "#1FDCC7" : "#838383" }}
            >
              Other
            </Text>
            {selectedTab === "Other" && (
              <View className="h-1 bg-[#1FDCC7] mt-1" />
            )}
          </TouchableOpacity>
        </View>

        <View className="flex-1">
          {showLoadingSkeleton ? (
            <AppointmentListSkeleton />
          ) : (
            <FlatList
              data={Array.isArray(currentAppointments) ? currentAppointments : []}
              keyExtractor={(item, index) => String(item?._id ?? index)}
              contentContainerStyle={{ paddingBottom: 100 }}
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  onRefresh={onRefresh}
                  colors={["#1FDCC7"]}
                  tintColor="#1FDCC7"
                />
              }
              ListHeaderComponent={
                isLoading && Array.isArray(currentAppointments) && currentAppointments.length > 0 ? (
                  <View className="py-3 items-center">
                    <ActivityIndicator size="small" color="#fff" />
                  </View>
                ) : null
              }
              ListEmptyComponent={
                <View className="mt-10 items-center">
                  <Text className="text-[#838383] text-lg">
                    {listError
                      ? "Unable to load appointments. Please try again."
                      : `No ${selectedTab.toLowerCase()} appointments found.`}
                  </Text>
                  {listError ? (
                    <TouchableOpacity
                      onPress={() => {
                        void ensureFresh({ force: true });
                      }}
                      className="mt-4 rounded-full bg-[#1FDCC7] px-6 py-3"
                    >
                      <Text className="text-[#0C1320] font-semibold">Retry</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              }
              renderItem={({ item }: { item: any }) => {
                const isDoctorViewer = viewerRole === "doctor";
                const patientInfo = item?.user;
                const patientAvatar =
                  patientInfo?.image && typeof patientInfo.image === "string"
                    ? { uri: patientInfo.image }
                    : undefined;
                const fallbackAvatar = require("../../../assets/images/dr-ahmed-profile.png");
                const avatarSource = isDoctorViewer
                  ? patientAvatar
                  : item?.doctor?.image
                    ? { uri: item.doctor.image }
                    : patientAvatar || fallbackAvatar;
                const displayName = isDoctorViewer
                  ? patientInfo?.userName || patientInfo?.name || "Patient"
                  : item?.doctor?.userName || patientInfo?.userName || "Patient";
                const showInitials = isDoctorViewer && !avatarSource;
                const avatarInitials = getUserInitials(
                  patientInfo?.userName || patientInfo?.name,
                );

                return (
                  <Pressable
                    onPress={() => openAppointmentDetails(item?._id)}
                    className="bg-[#1E293B] rounded-lg p-4 mb-4"
                    style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
                  >
                    <View className="flex-row items-center mb-2">
                      {showInitials ? (
                        <View
                          className="w-16 h-16 rounded-[10px] bg-[#1FDCC7] justify-center items-center"
                          style={{ width: 64, height: 64 }}
                        >
                          <Text className="text-[#0C1320] text-lg font-semibold">
                            {avatarInitials || "?"}
                          </Text>
                        </View>
                      ) : (
                        <Image
                          source={avatarSource || fallbackAvatar}
                          style={{ width: 64, height: 64, borderRadius: 10 }}
                        />
                      )}
                      <View className="ml-4 flex-1">
                        <Text className="text-white font-semibold sm:text-2xl">
                          {displayName}
                        </Text>
                        {!isDoctorViewer && (
                          <Text className="text-[#838383] sm:text-xl">
                            {item?.doctor?.specialisation}
                          </Text>
                        )}
                        {!isDoctorViewer &&
                          (selectedTab === "Upcoming" || selectedTab === "Completed") && (
                            <Link href={`/appointment/details?appointmentId=${item?._id}`}>
                              <View className="flex-row items-center mt-1 gap-1">
                                <Text className="text-[#1FDCC7] sm:text-lg">
                                  View Details
                                </Text>
                                <Ionicons
                                  name="chevron-forward-outline"
                                  size={14}
                                  color="#1FDCC7"
                                />
                              </View>
                            </Link>
                          )}
                      </View>
                      <View
                        className={`ml-auto px-3 py-1 rounded-full ${selectedTab === "Cancelled"
                          ? "bg-[#EB0000]"
                          : selectedTab === "Completed"
                            ? "bg-[#00C968]"
                            : "bg-[#1FDCC7]"
                          }`}
                      >
                        <Text className="text-[#0C1320] font-semibold sm:text-lg">
                          {item?.state}
                        </Text>
                      </View>
                    </View>

                    {selectedTab === "Upcoming" && (
                      <View className="border-t border-[#475569] mt-2 pt-2">
                        <Text className="text-white sm:text-2xl">
                          {String(item?.whenLabel || "")}
                        </Text>
                      </View>
                    )}

                    {selectedTab === "Completed" && (
                      <>
                        <Text className="text-[#00C968] text-center mt-2 sm:text-lg">
                          Your appointment is Completed
                        </Text>
                        {viewerRole === "user" && item?.doctor?._id && (
                          <TouchableOpacity
                            className="bg-[#1FDCC7] rounded-full mt-4"
                            onPress={() => openReviewModal(item?._id)}
                          >
                            <View className="text-center py-4">
                              <Text className="text-[#0C1320] text-center sm:text-2xl text-base font-semibold">
                                Add Review
                              </Text>
                            </View>
                          </TouchableOpacity>
                        )}
                      </>
                    )}

                    {selectedTab === "Cancelled" && (
                      <Text className="text-[#EB0000] text-center mt-2 sm:text-lg">
                        Your appointment is cancelled
                      </Text>
                    )}
                  </Pressable>
                );
              }}
            />
          )}
        </View>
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
      </View>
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

export default AppointmentsScreen;
