import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Pressable,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useNavigation } from "expo-router";
import Loader from "@/components/loader";
import HealthTrackerService from "../../lib/health-tracker";
import { useGlobalContext } from "@/context/GlobalProvider";
import { ActivityIndicator } from "react-native-paper";
import Chart from "@/components/graph";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import HealthTrackerScreenSkeleton from "@/components/skeleton/HealthTrackerScreenSkeleton";
import HealthHeader from "@/components/navigation/HealthHeader";
import { useSafeBottom } from "@/utils/safe-area";

const BloodOxygenScreen = () => {
  const [currentText, setCurrentText] = useState<string>("Latest");
  const [modalVisible, setModalVisible] = useState(false);
  const [pressure, setpressure] = useState<string>("0");
  const [tempUpper, setTempUpper] = useState<string>("");
  const [date, setDate] = useState(new Date());
  const [hasPickedDate, setHasPickedDate] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [time, setTime] = useState<Date>(new Date());
  const [hasPickedTime, setHasPickedTime] = useState(false);
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [bloodSaturation, setBloodSaturation] = useState<any>([]);
  const [isBloodSaturation, setIsBloodSaturation] = useState(false);
  const { user } = useGlobalContext();
  const showSkeleton = useScreenSkeleton();
  const showLoadingSkeleton = showSkeleton || (isBloodSaturation && !bloodSaturation?.values);
  const { offset: fabBottom } = useSafeBottom(40);
  const { padding: sheetPadding } = useSafeBottom(16);

  const handleArrowClick = (direction: "left" | "right") => {
    if (direction === "left") {
      setCurrentText("Latest");
      setpressure(bloodSaturation?.values?.latestbloodSaturation);
    } else if (direction === "right") {
      if (currentText === "Latest") {
        setCurrentText("Maximum");
        setpressure(bloodSaturation?.values?.maxbloodSaturation);
      } else if (currentText === "Maximum") {
        setCurrentText("Minimum");
        setpressure(bloodSaturation?.values?.minbloodSaturation);
      } else {
        setCurrentText("Latest");
        setpressure(bloodSaturation?.values?.latestbloodSaturation);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      if (!hasPickedDate || !hasPickedTime) {
        alert("Please select date and time.");
        return;
      }
      setLoading(true);
      setpressure(tempUpper);
      setModalVisible(false);
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const selectedTimeLocal = {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
        hour: time.getHours(),
        minute: time.getMinutes(),
      };
      const obj = {
        user: user?._id,
        timeZone,
        selectedTimeLocal,
        bloodSaturation: tempUpper,
      };
      const res = await HealthTrackerService.createBloodOxygen(obj);
      if(res){
        handlerGetBloodSaturation();
        setLoading(false);
        setHasPickedDate(false);
        setHasPickedTime(false);
      }
    } catch (error) {
      console.log("handleSubmit error", error);
      setLoading(false);
      // resetStates()
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (event.type === "set") {
      const currentDate = selectedDate || date;
      setDate(currentDate);
      setHasPickedDate(true);
    }
    setShowDatePicker(false);
  };

  const navigation = useNavigation();

  const onChange = (event: DateTimePickerEvent, selectedTime?: Date) => {
    setShowPicker(false); // Hide the picker
    if (selectedTime) {
      setTime(selectedTime); // Update the state with the selected time
      setHasPickedTime(true);
    }
  };

  useEffect(() => {
    handlerGetBloodSaturation();
  }, []);

  const handlerGetBloodSaturation = async () => {
    try {
      setIsBloodSaturation(true);
      const res: any = await HealthTrackerService.getBloodOxygen();
      console.log('res',res);
      if (res) {
        setBloodSaturation(res);
        setIsBloodSaturation(false);
        currentText === "Latest" &&
          setpressure(res?.values?.latestbloodSaturation);
      }
    } catch (error) {
      console.log("error", error);
      setIsBloodSaturation(false);
    }
  };

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  return showLoadingSkeleton ? (<HealthTrackerScreenSkeleton />) : (
    <SafeAreaView className="flex-1 bg-gray-900 justify-between flex-col pt-4 pb-12">
      <View className="px-4 py-2 mt-5">
        <HealthHeader title="Blood Oxygen Saturation" className="mb-4" />

        <View className="bg-[#1E293B] rounded-xl p-4 mb-4">
          <View className="flex-row justify-between items-center mb-2 bg-[#475569] rounded-full w-[200px] mx-auto px-3 py-1">
            <TouchableOpacity onPress={() => handleArrowClick("left")}>
              <Ionicons
                name="chevron-back-outline"
                color="white"
                size={20}
                className="sm:hidden"
              />
              <Ionicons
                name="chevron-back-outline"
                color="white"
                size={30}
                className="max-sm:hidden"
              />
            </TouchableOpacity>
            <Text className="text-white sm:text-2xl text-base">
              {currentText}
            </Text>
            <TouchableOpacity onPress={() => handleArrowClick("right")}>
              <Ionicons
                name="chevron-forward-outline"
                color="white"
                size={20}
                className="sm:hidden"
              />
              <Ionicons
                name="chevron-forward-outline"
                color="white"
                size={30}
                className="max-sm:hidden"
              />
            </TouchableOpacity>
          </View>
          <View className="items-center">
            <Text className="text-[#475569] sm:text-xl mb-1">
              Blood Oxygen Saturation
            </Text>
            <Text className="text-[#1FDCC7] sm:text-3xl text-2xl">
              {pressure} (%)
            </Text>
          </View>
        </View>

        <View className="bg-[#1E293B] rounded-xl p-4 h-[280px] mb-4">
          <View className="flex-row items-center ">
            <View className="mr-2">
              <Ionicons
                name="arrow-up-outline"
                color="#DC1F1F"
                size={20}
                className="sm:hidden"
              />
              <Ionicons
                name="arrow-up-outline"
                color="#DC1F1F"
                size={30}
                className="max-sm:hidden"
              />
            </View>
            <Text className="text-white sm:text-xl">
              Blood Oxygen Saturation
            </Text>
          </View>
          {isBloodSaturation ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            bloodSaturation?.bloodSaturations?.length >= 1 && (
              <View className="h-full">
                {bloodSaturation?.bloodSaturations && bloodSaturation?.bloodSaturations?.length > 0 && <Chart details={bloodSaturation?.bloodSaturations} />}
              </View>
            )
          )}
        </View>
      </View>

      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="bg-[#1FDCC7] w-12 h-12 rounded-full items-center justify-center absolute right-6"
        style={{
          bottom: fabBottom,
          elevation: 5,
        }}
      >
        <Ionicons name="add-outline" size={24} color="black" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          className="flex-1"
          onPress={() => setModalVisible(false)}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <KeyboardAvoidingView
            behavior="padding"
            className="absolute bottom-0 left-0 right-0 bg-[#1E293B] rounded-t-2xl p-4"
            style={{ paddingBottom: sheetPadding }}
          >
            <View className="h-1 w-16 bg-gray-500 rounded-full self-center mb-4" />
            <Text className="text-white sm:text-2xl text-lg font-semibold mt-4 mb-8">
              Add Blood Oxygen Saturation
            </Text>

            {/* date  */}

            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              className="flex-row items-center border-[1px] border-[#475569] rounded-lg mb-3 w-full min-w-[200px]"
            >
              <TextInput
                placeholder="Date of Birth"
                placeholderTextColor="#475569"
                editable={false}
                value={hasPickedDate ? "Selected" : ""}
                className="flex-1 text-white sm:text-2xl p-3 sm:py-5 py-4 text-xl max-[475px]:text-base w-full min-w-[200px]"
              />
              <Ionicons
                name="calendar"
                size={24}
                color="#fff"
                style={{ marginRight: 12 }}
              />
            </TouchableOpacity>

            <Pressable
              className="border-[1px] border-[#475569] rounded-lg mb-3 w-full min-w-[200px] py-4 px-3"
              onPress={() => setShowPicker(true)}
            >
              <Text className="text-white sm:text-2xl text-lg font-medium">
                {hasPickedTime ? "Selected" : "Select time"}
              </Text>
            </Pressable>

            {/* Time Picker */}
            {showPicker && (
              <DateTimePicker
                value={time}
                mode="time"
                display="default"
                onChange={onChange}
              />
            )}

            <TextInput
              className="bg-transparent sm:text-2xl border-[1px] border-[#475569] rounded-[10px] p-4 mb-4 text-white "
              placeholder="Blood Oxygen Saturation"
              placeholderTextColor="#475569"
              keyboardType="numeric"
              value={tempUpper}
              onChangeText={setTempUpper}
            />

            <TouchableOpacity
              onPress={handleSubmit}
              className="bg-[#1FDCC7] rounded-full py-4 items-center mb-10 mt-40"
            >
              <Text className="text-black sm:text-2xl font-semibold text-lg">
                Submit
              </Text>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="spinner"
          onChange={onDateChange}
        />
      )}
      {loading && <Loader />}
    </SafeAreaView>
  );
};

export default BloodOxygenScreen;
