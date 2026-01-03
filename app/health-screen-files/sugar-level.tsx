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
  ScrollView,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useNavigation } from "expo-router";
import { useGlobalContext } from "@/context/GlobalProvider";
import HealthTrackerService from "../../lib/health-tracker";
import Loader from "@/components/loader";
import { ActivityIndicator } from "react-native-paper";
import Chart from "@/components/graph";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import HealthTrackerScreenSkeleton from "@/components/skeleton/HealthTrackerScreenSkeleton";
import HealthHeader from "@/components/navigation/HealthHeader";
import { useSafeBottom } from "@/utils/safe-area";

const SugarLevelScreen = () => {
  const [time, setTime] = useState<Date>(new Date());
  const [hasPickedTime, setHasPickedTime] = useState(false);
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<"Before Meal" | "After Meal">(
    "Before Meal"
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState<"before" | "after">(
    "before"
  );
  const [sugarLevel, setSugarLevel] = useState<string>("");

  const [beforeMealLevels, setBeforeMealLevels] = useState({
    morning: "",
    evening: "",
    afternoon: "",
  });

  const [afterMealLevels, setAfterMealLevels] = useState({
    morning: "",
    evening: "",
    afternoon: "",
  });
  const [date, setDate] = useState(new Date());
  const [hasPickedDate, setHasPickedDate] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [currentText, setCurrentText] = useState<string>("Latest");
  const [loading, setLoading] = useState<boolean>(false);
  const { user } = useGlobalContext();
  const [sugar, setSugar] = useState<any>([]);
  const [isSugar, setIsSugar] = useState(false);
  const showSkeleton = useScreenSkeleton();
  const showLoadingSkeleton = showSkeleton || (isSugar && !sugar?.values);
  const { offset: fabBottom } = useSafeBottom(40);
  const { padding: sheetPadding } = useSafeBottom(16);

  const handleArrowClick = (direction: "left" | "right") => {
    if (direction === "left") {
      setCurrentText("Latest");
      setSugarLevel(sugar?.values?.latestSugar);
    } else if (direction === "right") {
      if (currentText === "Latest") {
        setCurrentText("Maximum");
        setSugarLevel(sugar?.values?.maxSugar);
      } else if (currentText === "Maximum") {
        setCurrentText("Minimum");
        setSugarLevel(sugar?.values?.minSugar);
      } else {
        setCurrentText("Latest");
        setSugarLevel(sugar?.values?.latestSugar);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      if (!hasPickedDate || !hasPickedTime) {
        alert("Please select date and time.");
        return;
      }
      if (currentTab === "Before Meal") {
        setBeforeMealLevels(beforeMealLevels);
      } else {
        setAfterMealLevels(afterMealLevels);
      }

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
        beforeEating: currentTab === "Before Meal" ? true : false,
        sugarLevel: sugarLevel,
      };
      const res : any = await HealthTrackerService.createSugarLevel(obj);
      if(res){
        handlerGetSugar()
        setModalVisible(false);
        setLoading(false);
        setSugarLevel(res?.values?.latestSugar)
        setHasPickedDate(false);
        setHasPickedTime(false);
      }
    } catch (error) {
      console.log("handleSubmit error", error);
      setLoading(false);
    }
  };

  const convertToMgDl = (value: string) => {
    const numberValue = parseFloat(value);
    if (!isNaN(numberValue)) {
      return (numberValue * 18).toFixed(0); // Convert mmol/L to mg/dL (assuming mmol/L input)
    }
    return "0";
  };

  const calculateSugarLevels = (mealType: "beforeMeal" | "afterMeal") => {
    const levels =
      mealType === "beforeMeal" ? beforeMealLevels : afterMealLevels;
    const morning = convertToMgDl(levels.morning);
    const evening = convertToMgDl(levels.evening);
    const afternoon = convertToMgDl(levels.afternoon);

    const total =
      parseFloat(morning) + parseFloat(evening) + parseFloat(afternoon);
    const average = total > 0 ? (total / 3).toFixed(0) : "0"; // average calculation
    return average;
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (event.type === "set") {
      const currentDate = selectedDate || date;
      setDate(currentDate);
      setHasPickedDate(true);
    }
    setShowDatePicker(false);
  };

  // time picker

  const onChange = (event: DateTimePickerEvent, selectedTime?: Date) => {
    setShowPicker(false); // Hide the picker
    if (selectedTime) {
      setTime(selectedTime); // Update the state with the selected time
      setHasPickedTime(true);
    }
  };

  useEffect(() => {
    handlerGetSugar();
  }, []);

  const handlerGetSugar = async () => {
    try {
      setIsSugar(true);
      const res: any = await HealthTrackerService.getSugarLevel();
      if (res) {
        setSugar(res);
        setIsSugar(false);
        currentText === "Latest" && setSugarLevel(res?.values?.latestWeight);
      }
    } catch (error) {
      console.log("error", error);
      setIsSugar(false);
    }
  };

  const navigation = useNavigation();
 useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);
  return showLoadingSkeleton ? (<HealthTrackerScreenSkeleton />) : (
    <SafeAreaView className="flex-1 bg-gray-900 justify-between flex-col pt-4 pb-12">
      <View className="px-4 py-2 mt-4">
        <HealthHeader title="Sugar Level" className="mb-4" />

        <View className="bg-gray-800 rounded-xl p-4 mb-4">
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
            <Text className="text-[#475569] mb-1 sm:text-xl">Sugar Level</Text>
            <Text className="text-teal-400 sm:text-3xl text-2xl">
              {/* {currentTab === "Before Meal"
                ? calculateSugarLevels("beforeMeal")
                : calculateSugarLevels("afterMeal")} */}
                {sugarLevel}
              (mg/dL)
            </Text>
          </View>
        </View>

        <View className="bg-gray-800 rounded-xl p-4 h-96 mb-4">
          <View className="flex-row justify-between items-center mb-2 bg-[#475569] rounded-full sm:w-[300px] w-[200px]  p-1">
            <TouchableOpacity
              onPress={() => setCurrentTab("Before Meal")}
              className={`flex-1 items-center sm:py-2 py-1 rounded-full ${
                currentTab === "Before Meal" ? "bg-teal-400" : ""
              }`}
            >
              <Text
                className={` sm:text-xl text-sm font-semibold ${
                  currentTab === "Before Meal" ? "text-black" : "text-white"
                }`}
              >
                Before Meal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setCurrentTab("After Meal")}
              className={`flex-1 items-center sm:py-2 py-1 rounded-full ${
                currentTab === "After Meal" ? "bg-teal-400" : ""
              }`}
            >
              <Text
                className={`sm:text-xl text-sm font-semibold ${
                  currentTab === "After Meal" ? "text-black" : "text-white"
                }`}
              >
                After Meal
              </Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row justify-between px-4">
            <View className="flex-row items-center">
              <View className="w-4 h-4 mr-2 sm:hidden">
                <Ionicons name="sunny-outline" color="#7688A1" />
              </View>
              <View className="w-10 h-10 mr-2 max-sm:hidden">
                <Ionicons name="sunny-outline" color="#7688A1" size={34} />
              </View>
              <Text className="text-white sm:text-xl">Morning</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-4 h-4 mr-2 sm:hidden">
                <Ionicons name="moon-outline" color="#7688A1" />
              </View>
              <View className="w-10 h-10 mr-2 max-sm:hidden">
                <Ionicons name="moon-outline" color="#7688A1" size={34} />
              </View>
              <Text className="text-white sm:text-xl">Evening</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-4 h-4 mr-2 sm:hidden">
                <Ionicons name="sunny-outline" color="#7688A1" />
              </View>
              <View className="w-10 h-10 mr-2 max-sm:hidden">
                <Ionicons name="sunny-outline" color="#7688A1" size={34} />
              </View>
              <Text className="text-white sm:text-xl">Afternoon</Text>
            </View>
          </View>
          {isSugar ? (
            <ActivityIndicator size='small' color="#fff" />
          ):(
            sugar?.sugars?.length >= 1 && (
              <View className='h-full'>
								{sugar?.sugars && sugar?.sugars?.length > 0 && <Chart details={sugar?.sugars} />}
							</View>
            )
          )}
        </View>
      </View>

      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="bg-teal-400 w-12 h-12 rounded-full items-center justify-center absolute right-6"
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
            className="w-full h-[55%] mt-auto bg-gray-800 rounded-t-2xl p-4"
            style={{ paddingBottom: sheetPadding }}
          >
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
              <View className="h-1 w-16 bg-gray-500 rounded-full self-center mb-4" />
              <Text className="text-white sm:text-2xl text-lg font-semibold mb-4">
                Add Sugar Level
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
                <Text className="text-white sm:text-2xl  text-lg font-medium">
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

              {/* Radio Buttons */}
              <View className="flex-row items-center mb-4">
                {/* Before Eating */}
                <Pressable
                  onPress={() => setSelectedOption("before")}
                  className="flex-row items-center mr-4"
                >
                  <View
                    className={`w-5 h-5 rounded-full border-2 mr-2 ${
                      selectedOption === "before"
                        ? "border-white"
                        : "border-gray-500"
                    } justify-center items-center`}
                  >
                    {selectedOption === "before" && (
                      <View className="w-3 h-3 rounded-full bg-[#1FDCC7]" />
                    )}
                  </View>
                  <Text className="text-white">Before Eating</Text>
                </Pressable>

                {/* After Eating */}
                <Pressable
                  onPress={() => setSelectedOption("after")}
                  className="flex-row items-center"
                >
                  <View
                    className={`w-5 h-5 rounded-full border-2 mr-2 ${
                      selectedOption === "after"
                        ? "border-white"
                        : "border-gray-500"
                    } justify-center items-center`}
                  >
                    {selectedOption === "after" && (
                      <View className="w-3 h-3 rounded-full bg-[#1FDCC7]" />
                    )}
                  </View>
                  <Text className="text-white">After Eating</Text>
                </Pressable>
              </View>

              {/* Input Field */}
              <View>
                <TextInput
                  value={sugarLevel}
                  onChangeText={setSugarLevel}
                  placeholder="Sugar level (mg/dL)"
                  keyboardType="numeric"
                  placeholderTextColor="#7688A1"
                  className="bg-transparent border-[1px] border-[#475569] rounded-lg mb-3 w-full min-w-[200px] py-4 px-3 text-white"
                />
              </View>

              <TouchableOpacity
                onPress={handleSubmit}
                className="bg-teal-400 py-4 rounded-full items-center mb-10"
              >
                <Text className="text-black sm:text-2xl font-medium">Save</Text>
              </TouchableOpacity>
            </ScrollView>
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

export default SugarLevelScreen;
