import React, { useCallback, useEffect, useState } from "react";
import { View, Text, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { ListStar } from "@/assets/images";
import UserService from "@/lib/user";
import { ActivityIndicator } from "react-native-paper";
import { StarRatingDisplay } from "react-native-star-rating-widget";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const AllReviewsScreen = () => {
  const { doctorId, id } = useLocalSearchParams<{ doctorId?: string; id?: string }>();
  const effectiveDoctorId = doctorId || id || "";
  const [isReviewLoading, setIsLoadingReview] = useState(false);
  const [review, setReviews] = useState<any[]>([]);
  const showSkeleton = useScreenSkeleton();
  const [didInitialFetch, setDidInitialFetch] = useState(false);
  const showLoadingSkeleton =
    showSkeleton || !didInitialFetch || (isReviewLoading && review.length === 0);

  const handleGetReview = useCallback(async () => {
    try {
      if (!effectiveDoctorId) return;
      setIsLoadingReview(true);
      const page = 1;
      const limit = 10;
      const res: any = await UserService.getReviews(effectiveDoctorId, page, limit);
      if (res) {
        setReviews(Array.isArray(res?.reviews) ? res.reviews : []);
      }
    } catch (error) {
      console.error("Failed to load reviews:", error);
      setReviews([]);
    } finally {
      setIsLoadingReview(false);
      setDidInitialFetch(true);
    }
  }, [effectiveDoctorId]);

  useEffect(() => {
    void handleGetReview();
  }, [handleGetReview]);

  return showLoadingSkeleton ? (<FullScreenSkeleton />) : (
    <SafeAreaView className="flex-1 bg-[#0C1320]">
      {/* Reviews List */}
      <ScrollView className="px-4 mt-6">
        {isReviewLoading && Array.isArray(review) && review.length > 0 ? (
          <View className="py-3 items-center">
            <ActivityIndicator size="small" color="#fff" />
          </View>
        ) : null}
        {review.length === 0 ? (
          <View>
            <Text className="text-white text-center">
              No review found
            </Text>
          </View>
        ) : (
          review.map((review: any, index: number) => (
            <View
              key={index}
              className="bg-[#1E293B] rounded-lg p-4 mb-4 flex-row items-start"
            >
              <Image source={ListStar} className="w-10 h-10" />
              <View className="ml-4 flex-1">
                <Text className="text-[#1FDCC7] font-semibold text-xl">
                  Recommended
                </Text>
                <StarRatingDisplay rating={Number(review?.rating ?? 0)} starSize={16} />
                <Text className="text-white mt-1">{`"${review.comment}"`}</Text>
                <Text className="text-[#838383] mt-5 self-end">{`by ${
                  review?.user?.userName ?? "Unknown"
                } ${String(review.createdAt || "")}`}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AllReviewsScreen;
