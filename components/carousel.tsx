/** @format */

import * as React from "react";
import {
  Dimensions,
  Image,
  Pressable,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { UnKnown } from "@/assets/images";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useGlobalContext } from "@/context/GlobalProvider";

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const RatingStars = ({
  rating,
  totalRatings,
}: {
  rating: number;
  totalRatings?: number;
}) => {
  const safeRating = clamp(Number.isFinite(rating) ? rating : 0, 0, 5);
  const full = Math.floor(safeRating);
  const hasHalf = safeRating - full >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);

  const starColor = "#FBBF24";
  const starSize = 14;

  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
      {Array.from({ length: full }).map((_, idx) => (
        <Ionicons key={`full-${idx}`} name="star" size={starSize} color={starColor} />
      ))}
      {hasHalf && <Ionicons name="star-half" size={starSize} color={starColor} />}
      {Array.from({ length: empty }).map((_, idx) => (
        <Ionicons key={`empty-${idx}`} name="star-outline" size={starSize} color={starColor} />
      ))}
      <Text style={{ color: "#94A3B8", fontSize: 12, marginLeft: 6 }}>
        {safeRating.toFixed(1)}
        {Number.isFinite(totalRatings) ? ` (${totalRatings})` : ""}
      </Text>
    </View>
  );
};

import { DoctorInfo } from "@/types";

const DoctorCarousel = ({ details }: { details: DoctorInfo[] }) => {
  const screenWidth = Dimensions.get("window").width;
  const carouselWidth = Math.min(320, Math.max(260, screenWidth - 80));
  // Keep cards compact so the CTA doesn't float far from the profile content.
  const carouselHeight = clamp(Math.round(carouselWidth * 1.02), 310, 360);
  const router = useRouter();
  const { setAppointmentData } = useGlobalContext();
  const visibleDoctors = React.useMemo(
    () => (Array.isArray(details) ? details.filter((d: any) => d?.isAvailable !== false) : []),
    [details],
  );

  const handleBookNow = (doctor: any) => {
    const doctorId = doctor?._id;
    if (!doctorId) {
      console.warn("Doctor ID is missing!");
      return;
    }
    setAppointmentData({ doctor });
    router.push("/doctors/bookappointment");
  };

  const handleOpenDoctorProfile = (doctor: any) => {
    const doctorId = doctor?._id;
    if (!doctorId) {
      console.warn("Doctor profile cannot open without an ID.");
      return;
    }
    router.push(`/appointment/review?doctorId=${encodeURIComponent(doctorId)}`);
  };


  return (
    <View style={{ flex: 1 }} id="carousel-component">
      <Carousel
        key={visibleDoctors.length}
        autoPlay={true} // ✅ Enable auto-play
        autoPlayInterval={2000} // ✅ Auto-scroll every 3 sec
        width={carouselWidth}
        height={carouselHeight}
        loop={true} // ✅ Continuous looping
        data={visibleDoctors}
        pagingEnabled
        snapEnabled
        scrollAnimationDuration={1000} // ✅ Smooth transition
        mode="parallax"
        modeConfig={{
          parallaxScrollingScale: 0.92,
          parallaxScrollingOffset: 50,
        }}
        renderItem={({ item }) => (
          <Pressable
            key={item._id}
            onPress={() => handleOpenDoctorProfile(item)}
            style={({ pressed }) => [
              {
                backgroundColor: "#1E293B",
                borderRadius: 20,
                padding: 16,
                width: "100%",
                height: "100%",
                alignItems: "center",
                justifyContent: "flex-start",
                elevation: 5,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 5,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <View style={{ alignItems: "center" }}>
              <Image
                source={item?.image ? { uri: item.image } : UnKnown}
                style={{
                  width: 128,
                  height: 128,
                  borderRadius: 18,
                  marginBottom: 12,
                }}
                resizeMode="cover"
              />

              <Text style={{ color: "#1FDCC7", fontSize: 18, fontWeight: "bold" }}>
                {item?.userName}
              </Text>
              <Text style={{ color: "#94A3B8", fontSize: 14 }}>{item?.specialisation}</Text>
              <Text style={{ color: "#94A3B8", fontSize: 13, marginTop: 2 }}>
                Experience:{" "}
                {Number.isFinite(item?.yearsOfExperience)
                  ? `${item?.yearsOfExperience} yrs`
                  : "N/A"}
              </Text>
              <RatingStars
                rating={Number(item?.averageRating ?? item?.rating ?? 0)}
                totalRatings={
                  Number.isFinite(item?.totalRatings) ? Number(item?.totalRatings) : undefined
                }
              />
              <Text
                style={{
                  color: "#94A3B8",
                  fontSize: 14,
                  fontWeight: "bold",
                  marginBottom: 8,
                }}>
                Fee: {item?.consultationFee ?? "Not specified"}
              </Text>
            </View>

            <TouchableOpacity
              key={`${item._id}-book`}
              style={{
                marginTop: 6,
                backgroundColor: "#0f172a",
                paddingVertical: 12,
                paddingHorizontal: 24,
                borderRadius: 8,
                alignItems: "center",
              }}
              onPress={() => handleBookNow(item)}>
              <Text style={{ color: "white", fontWeight: "bold" }}>Book Now</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      />
    </View>
  );
};

export default DoctorCarousel;
