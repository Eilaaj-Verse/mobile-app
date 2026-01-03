import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Variant = "success" | "error" | "info";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  primaryLabel?: string;
  onPrimary: () => void;
  onRequestClose?: () => void;
  dismissible?: boolean;
  variant?: Variant;
};

const variantStyles: Record<
  Variant,
  { icon: keyof typeof Ionicons.glyphMap; ring: string; fill: string }
> = {
  success: { icon: "checkmark", ring: "#1FDCC7", fill: "rgba(31, 220, 199, 0.15)" },
  error: { icon: "close", ring: "#EF4444", fill: "rgba(239, 68, 68, 0.15)" },
  info: { icon: "information", ring: "#60A5FA", fill: "rgba(96, 165, 250, 0.15)" },
};

export default function StatusModal({
  visible,
  title,
  message,
  primaryLabel = "OK",
  onPrimary,
  onRequestClose,
  dismissible = true,
  variant = "success",
}: Props) {
  const v = variantStyles[variant];

  const handleRequestClose = dismissible ? (onRequestClose ?? onPrimary) : () => {};
  const handleBackdropPress = dismissible ? (onRequestClose ?? onPrimary) : undefined;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={handleRequestClose}
      statusBarTranslucent
    >
      <Pressable
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        onPress={handleBackdropPress}
      >
        <Pressable
          className="w-full max-w-[420px] rounded-2xl border border-[#1E293B] bg-[#0B1220] p-6"
          style={{
            shadowColor: "#000",
            shadowOpacity: 0.35,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 10 },
            elevation: 12,
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-start gap-4">
            <View
              className="h-12 w-12 items-center justify-center rounded-full border"
              style={{ borderColor: v.ring, backgroundColor: v.fill }}
            >
              <Ionicons name={v.icon} size={22} color={v.ring} />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xl font-semibold">{title}</Text>
              <Text className="mt-2 text-base leading-5 text-white">
                {message}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onPrimary}
            className="mt-6 rounded-full bg-[#1FDCC7] py-3"
          >
            <Text className="text-center text-[#020617] text-base font-semibold">
              {primaryLabel}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
