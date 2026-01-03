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
import { useGlobalContext } from "@/context/GlobalProvider";
import Loader from "@/components/loader";
import HealthTrackerService from "../../lib/health-tracker";
import { ActivityIndicator } from "react-native-paper";
import Chart from "@/components/graph";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import HealthTrackerScreenSkeleton from "@/components/skeleton/HealthTrackerScreenSkeleton";
import HealthHeader from "@/components/navigation/HealthHeader";
import { useSafeBottom } from "@/utils/safe-area";

const BloodPressureScreen = () => {
  const [currentText, setCurrentText] = useState<string>("Latest");
  const [modalVisible, setModalVisible] = useState(false);
  const [upperPressure, setUpperPressure] = useState<string>("0");
  const [lowerPressure, setLowerPressure] = useState<string>("0");
  const [tempUpper, setTempUpper] = useState<string>("");
  const [tempLower, setTempLower] = useState<string>("");
  const [date, setDate] = useState(new Date());
  const [hasPickedDate, setHasPickedDate] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [time, setTime] = useState<Date>(new Date());
  const [hasPickedTime, setHasPickedTime] = useState(false);
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const { user } = useGlobalContext();
  const [bloodPressure, setBloodPressure] = useState<any>([]);
  const [isBloodPressure, setIsBloodPressure] = useState(false);
  const navigation = useNavigation();
  const showSkeleton = useScreenSkeleton();
  const showLoadingSkeleton = showSkeleton || (isBloodPressure && !bloodPressure?.values);
  const { offset: fabBottom } = useSafeBottom(40);
  const { padding: sheetPadding } = useSafeBottom(16);
  const resetStates = () => {
    setDate(new Date());
    setTime(new Date());
    setHasPickedDate(false);
    setHasPickedTime(false);
    setTempUpper("");
    setTempLower("");
  };

  const handleArrowClick = (direction: "left" | "right") => {
    if (direction === "left") {
      setCurrentText("Latest");
      setUpperPressure(bloodPressure?.values?.latestUpperPressure);
      setLowerPressure(bloodPressure?.values?.latestLowerPressure);
    } else if (direction === "right") {
      if (currentText === "Latest") {
        setCurrentText("Maximum");
        setUpperPressure(bloodPressure?.values?.maxupperPressure);
        setLowerPressure(bloodPressure?.values?.maxlowerPressure);
      } else if (currentText === "Maximum") {
        setCurrentText("Minimum");
        setUpperPressure(bloodPressure?.values?.minupperPressure);
        setLowerPressure(bloodPressure?.values?.minlowerPressure);
      } else {
        setCurrentText("Latest");
        setUpperPressure(bloodPressure?.values?.latestUpperPressure);
        setLowerPressure(bloodPressure?.values?.latestLowerPressure);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      if (!hasPickedDate || !hasPickedTime) {
        alert("Please select date and time.");
        return;
      }
      setUpperPressure(tempUpper);
      setLowerPressure(tempLower);
      setModalVisible(false);
      setLoading(true);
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
        upperPressure: tempUpper,
        lowerPressure: tempLower,
      };
      const res = await HealthTrackerService.createBloodPressure(obj);
      if(res){
        setLoading(false);
        resetStates();
        handlerGetBloodPressue();
      }
    } catch (error) {
      console.log("handleSubmit error", error);
      setLoading(false);
      resetStates();
      setLoading(false);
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

  const onChange = (event: DateTimePickerEvent, selectedTime?: Date) => {
    setShowPicker(false); // Hide the picker
    if (selectedTime) {
      setTime(selectedTime); // Update the state with the selected time
      setHasPickedTime(true);
    }
  };

  useEffect(() => {
    handlerGetBloodPressue();
  }, []);

  const handlerGetBloodPressue = async () => {
    try {
      setIsBloodPressure(true);
      const res: any = await HealthTrackerService.getBloodPressure();
      if (res) {
        setBloodPressure(res);
        setIsBloodPressure(false);
        if (currentText === "Latest") {
          setUpperPressure(res?.values?.latestUpperPressure);
          setLowerPressure(res?.values?.latestLowerPressure);
        }
      }
    } catch (error) {
      console.log("error", error);
      setIsBloodPressure(false);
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
        <HealthHeader title="Blood Pressure" className="mb-4" />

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
            <Text className="text-white text-base sm:text-2xl">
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
            <Text className="text-[#475569] sm:text-lg mb-1">
              Blood Pressure
            </Text>
            <Text className="text-[#1FDCC7] sm:text-3xl text-2xl">
              {upperPressure} - {lowerPressure} (mmHg)
            </Text>
          </View>
        </View>
        {isBloodPressure ? (
          <ActivityIndicator size="small" color="#fff" />
        ):(
          bloodPressure?.bloodPressures?.length >= 1 && (
            <View className="bg-[#1E293B] rounded-xl p-4 h-[280px] mb-4">
              {bloodPressure?.bloodPressures && bloodPressure?.bloodPressures?.length > 0 && <Chart details={bloodPressure?.bloodPressures}/>}
            </View>
          )
        )}

        <View className="flex-row space-x-4 px-4 justify-between">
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
            <Text className="text-white sm:text-lg">Upper Pressure</Text>
          </View>
          <View className="flex-row items-center">
            <View className="mr-2">
              <Ionicons
                name="arrow-down-outline"
                color="#5E1FDC"
                size={20}
                className="sm:hidden"
              />
              <Ionicons
                name="arrow-down-outline"
                color="#5E1FDC"
                size={30}
                className="max-sm:hidden"
              />
            </View>
            <Text className="text-white sm:text-lg">Lower Pressure</Text>
          </View>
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
              Add Blood Pressure Level
            </Text>

            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              className="flex-row items-center border-[1px] border-[#475569] rounded-lg mb-3 w-full min-w-[200px]"
            >
              <TextInput
                placeholder="Date of Birth"
                placeholderTextColor="#475569"
                editable={false}
                value={hasPickedDate ? "Selected" : ""}
                className="flex-1 text-white p-3 sm:py-5 py-4 sm:text-2xl text-xl max-[475px]:text-base w-full min-w-[200px]"
              />
              <Ionicons
                name="calendar"
                size={24}
                color="#fff"
                style={{ marginRight: 12 }}
              />
            </TouchableOpacity>

            {/* Time Display Button */}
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
              className="bg-transparent sm:text-2xl border-2 border-[#475569] rounded-[10px] p-4 mb-4 text-white"
              placeholder="Upper Pressure"
              placeholderTextColor="#475569"
              keyboardType="numeric"
              value={tempUpper}
              onChangeText={setTempUpper}
            />
            <TextInput
              className="bg-transparent sm:text-2xl border-2 border-[#475569] rounded-[10px] p-4 mb-4 text-white"
              placeholder="Lower Pressure"
              placeholderTextColor="#475569"
              keyboardType="numeric"
              value={tempLower}
              onChangeText={setTempLower}
            />
            <TouchableOpacity
              onPress={handleSubmit}
              className="bg-[#1FDCC7] rounded-full py-4 items-center mb-10"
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

export default BloodPressureScreen;
