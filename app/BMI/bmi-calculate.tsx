import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import { useNavigation } from "expo-router";
import ProgressCharts from "@/components/progress-chart";
import FullScreenSkeleton from "@/components/skeleton/FullScreenSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import { DrawerCapableNavigation } from "@/components/navigation/toggleDrawer";
import HealthHeader from "@/components/navigation/HealthHeader";

const BMICalculator = () => {
  const [genderModalVisible, setGenderModalVisible] = useState(false);
  const [selectedGender, setSelectedGender] = useState("");
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState("");
  const [bmiCal,setBmiCal] = useState<any>(null);
  const [bmiResult, setBmiResult] = useState("");

  const navigation = useNavigation<DrawerCapableNavigation>();
  const showSkeleton = useScreenSkeleton();
  const genderOptions = ["Male", "Female", "Other"];

  const onGenderSelect = (gender: string) => {
    setSelectedGender(gender);
    setGenderModalVisible(false);
  };

  const calculateBMI = () => {
    // Convert height to meters
    const feet = parseFloat(heightFeet) || 0;
    const inches = parseFloat(heightInches) || 0;
    const totalHeightInMeters = (feet * 12 + inches) * 0.0254;

    const weightInKg = parseFloat(weight);

    if (!selectedGender || !totalHeightInMeters || !weightInKg || !age) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    const bmi = weightInKg / (totalHeightInMeters * totalHeightInMeters);
    let status = "";

    if (bmi < 18.5) {
      status = "Underweight";
    } else if (bmi >= 18.5 && bmi < 24.9) {
      status = "Normal weight";
    } else if (bmi >= 25 && bmi < 29.9) {
      status = "Overweight";
    } else {
      status = "Obesity";
    }
    setBmiCal(bmi.toFixed(2));
    setBmiResult(`Your BMI is ${bmi.toFixed(2)}. Status: ${status}`);
  };

   useEffect(() => {
      navigation.setOptions({
        headerShown: false,
      });
    }, [navigation]);

  if (showSkeleton) {
    return <FullScreenSkeleton />;
  }

  return (
    <View className="flex-1 bg-[#0C1320] px-6 pt-10">
      {/* Header */}
      <HealthHeader title="BMI Calculator" className="mb-6 mt-4" />

      {/* Gender Selector */}
      <View className="bg-transparent border-[1px] border-[#1E293B] rounded-md mb-4">
        <TouchableOpacity
          onPress={() => setGenderModalVisible(true)}
          className="flex-row items-center"
        >
          <TextInput
            placeholder="Gender"
            placeholderTextColor="#A0AEC0"
            editable={false}
            value={selectedGender}
            className="flex-1 text-white p-4 sm:text-2xl"
          />
          <Ionicons
            name="chevron-down-outline"
            size={24}
            color="#fff"
            style={{ marginRight: 12 }}
          />
        </TouchableOpacity>
      </View>

      {/* Height Inputs */}
      <View className="flex-row gap-x-4 mb-4">
        <TextInput
          placeholder="Height (feet)"
          placeholderTextColor="#64748B"
          keyboardType="numeric"
          value={heightFeet}
          onChangeText={setHeightFeet}
          className="flex-1 bg-transparent border-[1px] border-[#1E293B] rounded-md p-4 text-white sm:text-2xl"
        />
        <TextInput
          placeholder="Inches"
          placeholderTextColor="#64748B"
          keyboardType="numeric"
          value={heightInches}
          onChangeText={setHeightInches}
          className="flex-1 bg-transparent border-[1px] border-[#1E293B] rounded-md p-4 text-white sm:text-2xl"
        />
      </View>

      {/* Weight Input */}
      <View className="mb-4">
        <TextInput
          placeholder="Weight (kg)"
          placeholderTextColor="#64748B"
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
          className="bg-transparent border-[1px] border-[#1E293B] rounded-md p-4 text-white sm:text-2xl"
        />
      </View>

      {/* Age Input */}
      <View className="mb-6">
        <TextInput
          placeholder="Age (years)"
          placeholderTextColor="#64748B"
          keyboardType="numeric"
          value={age}
          onChangeText={setAge}
          className="bg-transparent border-[1px] border-[#1E293B] rounded-md p-4 text-white sm:text-2xl"
        />
      </View>

      {/* Calculate Button */}
      <TouchableOpacity
        onPress={calculateBMI}
        className="bg-blue-500 rounded-md p-4"
      >
        <Text className="text-white text-center font-bold sm:text-2xl">
          Calculate BMI
        </Text>
      </TouchableOpacity>

      {/* BMI Result */}
      {bmiResult && bmiCal ? (
        <View className="mt-6 p-4 bg-[#1E293B] rounded-md">
          <Text className="text-white text-center mb-5">{bmiResult}</Text>
          {bmiCal && <ProgressCharts data={bmiCal}/>}
        </View>
      ) : null}
      {/* Gender Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={genderModalVisible}
        onRequestClose={() => setGenderModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-[#00000063] backdrop-blur-lg">
          <View className="bg-transparent border-[1px] border-[#1E293B] rounded-t-lg p-4">
            <Text className="text-white sm:text-2xl text-center text-xl font-bold mb-4">
              Select Gender
            </Text>
            {genderOptions.map((gender) => (
              <TouchableOpacity
                key={gender}
                onPress={() => onGenderSelect(gender)}
                className="p-4 border-b border-gray-700 "
              >
                <Text className="text-white text-center sm:text-xl">
                  {gender}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => setGenderModalVisible(false)}
              className="p-4"
            >
              <Text className="text-center text-red-500 sm:text-xl">
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default BMICalculator;
