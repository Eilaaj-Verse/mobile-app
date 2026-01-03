import { Fontisto } from "@expo/vector-icons";
import { CameraCapturedPicture } from "expo-camera";
import React from "react";
import {
  TouchableOpacity,
  SafeAreaView,
  Image,
  StyleSheet,
  View,
} from "react-native";

const PhotoPreviewSection = ({
  photo,
  handleSavePhoto,
  handleRetakePhoto,
  loading
}: {
  photo: CameraCapturedPicture;
  handleSavePhoto: () => void;
  handleRetakePhoto: () => void;
  loading: boolean
}) => (
  <SafeAreaView style={styles.container}>
    <View style={styles.box}>
      <Image
        style={styles.previewConatiner}
        source={{ uri: photo.uri }}
      />
    </View>

    <View style={styles.buttonContainer}>
      <TouchableOpacity style={styles.button} onPress={handleRetakePhoto}>
        <Fontisto name="trash" size={36} color="black" />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={handleSavePhoto}
        className={`${loading ? "opacity-50" : ""}`}
        disabled={loading}
      >
        <Fontisto name="check" size={26} color="black" />
      </TouchableOpacity>
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
  },
  box: {
    borderRadius: 15,
    padding: 1,
    width: "95%",
    backgroundColor: "darkgray",
    justifyContent: "center",
    alignItems: "center",
  },
  previewConatiner: {
    width: "95%",
    height: "85%",
    borderRadius: 15,
  },
  buttonContainer: {
    marginTop: "4%",
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  button: {
    backgroundColor: "gray",
    borderRadius: 25,
    padding: 10,
    width: 120,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default PhotoPreviewSection;
