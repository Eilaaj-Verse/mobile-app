import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigation } from "expo-router";

const ComingSoonScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f8f9fa" }}>
      <Text style={{ fontSize: 28, fontWeight: "bold", color: "#007AFF" }}>Coming Soon</Text>
      <Text style={{ fontSize: 18, marginTop: 10, color: "#555" }}>Stay Tuned</Text>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20, padding: 10, backgroundColor: "#007AFF", borderRadius: 5 }}>
        <Text style={{ color: "white", fontSize: 16 }}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ComingSoonScreen;