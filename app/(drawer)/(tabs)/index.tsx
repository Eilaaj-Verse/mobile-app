/** @format */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "expo-router";
import {
  BackHandler,
} from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";

import { useGlobalContext } from "@/context/GlobalProvider";
import doctor from "@/lib/doctor";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { cacheStore, computeVersion, useCachedEntity } from "@/lib/rest-cache";

import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import PatientDashboardSkeleton from "@/components/skeleton/PatientDashboardSkeleton";
import DoctorDashboardSkeleton from "@/components/skeleton/DoctorDashboardSkeleton";
import { DrHafiz } from "@/assets/images";

import PatientDashboard from "@/components/PatientDashboard";
import DoctorDashboard from "@/components/DoctorDashboard";



const HomeScreen = () => {
  const showSkeleton = useScreenSkeleton();
  const { user, doctorInfo, loading } = useGlobalContext();

  const homeKey = useMemo(() => {
    if (doctorInfo?._id) return `home:doctor:${doctorInfo._id}`;
    if (user?._id) return `home:user:${user._id}`;
    return "home:none";
  }, [doctorInfo?._id, user?._id]);

  const cachedDetails = useCachedEntity<any>("home", homeKey);
  const details = cachedDetails ?? null;
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isDoctor = Boolean(doctorInfo?._id);

  const displayName = useMemo(() => {
    return doctorInfo?.userName || user?.userName || "";
  }, [doctorInfo?.userName, user?.userName]);

  const avatarSource = useMemo(() => {
    if (doctorInfo?._id) return doctorInfo?.image ? { uri: doctorInfo.image } : DrHafiz;
    if (user?.image) return { uri: user.image };
    return null;
  }, [doctorInfo?._id, doctorInfo?.image, user?.image]);

  const fetchHomeDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = isDoctor
        ? await doctor.getAppointment(String(doctorInfo?._id), "upcoming")
        : await doctor.getPopularDoctor();
      if (response) {
        cacheStore.upsertEntity("home", homeKey, response, computeVersion(response));
      }
    } catch (error) {
      console.error("Error fetching home details:", error);
    } finally {
      setIsLoading(false);
    }
  }, [doctorInfo?._id, homeKey, isDoctor]);

  const onRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      await fetchHomeDetails();
    } catch (error) {
      console.error("Error refreshing home details:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchHomeDetails]);

  const pushToken = useCallback(async (data: any) => {
    try {
      await doctor.pushToken(data);
    } catch (error) {
      console.error("Error pushing token:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        BackHandler.exitApp();
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction
      );

      return () => backHandler.remove();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      const existing = cacheStore.getEntity("home", homeKey);
      const lastFetchedAt = (existing as any)?.fetchedAt || 0;
      const isStale = !existing || Date.now() - lastFetchedAt > 20_000;
      if (isStale) {
        fetchHomeDetails();
      }
      return () => { };
    }, [fetchHomeDetails])
  );

  // Push notifications disabled temporarily:
  // - avoids Expo push token registration warnings/errors during local/dev builds
  // - avoids backend token sync calls
  // Re-enable by restoring `usePushNotifications()` usage and this effect.

  if (loading || showSkeleton || (isLoading && !details)) {
    if (isDoctor) return <DoctorDashboardSkeleton />;
    if (user) return <PatientDashboardSkeleton />;
    return <FullScreenSkeleton />;
  }

  const showDoctorHome = Boolean(doctorInfo);
  const showPatientHome = Boolean(user && !doctorInfo);
  const showFallback = !showDoctorHome && !showPatientHome;

  return (
    <>
      {showPatientHome && (
        <PatientDashboard
          isLoading={isLoading}
          details={details}
          refreshing={isRefreshing}
          onRefresh={onRefresh}
        />
      )}

      {showDoctorHome && (
        <DoctorDashboard
          isLoading={isLoading}
          details={details}
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          doctorInfo={doctorInfo}
        />
      )}

      {showFallback && <FullScreenSkeleton />}
    </>
  );
};

export default HomeScreen;
