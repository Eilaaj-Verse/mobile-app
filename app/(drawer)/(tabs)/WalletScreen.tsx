import React from "react";
import {
  View,
  Text,
  ScrollView,
} from "react-native";
// import {
//   BellIcon,
//   HomeIcon,
//   VideoCameraIcon,
//   WalletIcon,
// } from "react-native-heroicons/outline";
// import { ScrollView } from "react-native";
import { useGlobalContext } from "@/context/GlobalProvider";
import QRCode from "react-native-qrcode-svg";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import WalletSkeleton from "@/components/skeleton/WalletSkeleton";
import UserAvatar from "@/components/UserAvatar";
import { formatDob, getAgeFromDob } from "@/utils/profile";

const WalletScreen = () => {
  const { user } = useGlobalContext();
  const showSkeleton = useScreenSkeleton();

  const age = getAgeFromDob(user?.dob);
  const formattedDob = formatDob(user?.dob);

  if (showSkeleton) return <WalletSkeleton />;

  return (
    <View className="flex-1 bg-[#020617]">
      <View>
        <Text className="text-white text-1xl  font-semibold mb-1  pl-4 pt-2 ">Balance</Text>
        <Text className="text-white text-4xl font-semibold  pt-2  pl-4">
          500 EV <Text className="text-2xl font-normal">Points</Text>
        </Text>
      </View>


      <ScrollView>
        <View className="mx-5 mt-5 bg-[#1E293B] rounded-2xl p-5 ">

          <View className="flex-row items-center justify-start gap-x-4 bg-[#475569] px-4 py-3 rounded-2xl w-full">
            <UserAvatar
              uri={user?.image ?? null}
              name={user?.userName}
              shape="rounded"
              className="sm:w-[150px] sm:h-[150px] w-[90px] h-[90px]"
            />
            <View>
              <Text className="text-[#7688A1] sm:text-lg text-base">Name</Text>
              <Text className="text-white sm:text-2xl text-xl font-semibold">
                {user?.userName}
              </Text>
            </View>
          </View>

          {/* user info  */}

          <View className="flex-row justify-between items-center mt-6">
            <View>
              <Text className="text-[#7688A1] sm:text-lg text-base">
                User ID
              </Text>
              <Text className="text-white sm:text-2xl text-xl font-semibold">
                {user?._id?.slice(0, 7) + "..."}
              </Text>
            </View>
            <View className="sm:w-[150px] w-[90px]">
              <Text className="text-[#7688A1] sm:text-lg text-base">Age</Text>
              <Text className="text-white sm:text-2xl text-xl font-semibold">
                {age ?? "-"}
              </Text>
            </View>
          </View>

          {/* date of birth  */}

          <View className="flex-row justify-between items-center mt-6">
            <View>
              <Text className="text-[#7688A1] sm:text-lg text-base">
                Date of Birth
              </Text>
              <Text className="text-white sm:text-2xl text-xl font-semibold">
                {formattedDob}
              </Text>
            </View>
            {user?.bloodGroup && (
              <View className="sm:w-[150px] w-[90px]">
                <Text className="text-[#7688A1] sm:text-lg text-base">
                  Blood Group
                </Text>
                <Text className="text-white sm:text-2xl text-xl font-semibold">
                  {user?.bloodGroup}
                </Text>
              </View>
            )}
          </View>

          {/* QR code box */}

          <View className="bg-[#475569] flex items-center justify-center gap-y-2 px-4 py-3 rounded-2xl w-full mt-7">
            <Text className="text-white sm:text-xl text-base">
              QR Code for Med. History
            </Text>
            {/* <Image source={QrCode} alt="QR code" className="mx-auto mt-10" /> */}
            <QRCode value="https://www.google.com/" size={120} />
            <Text className="text-center text-[#1FDCC7] sm:text-base text-sm mt-3">
              Scan QR Code
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default WalletScreen;
