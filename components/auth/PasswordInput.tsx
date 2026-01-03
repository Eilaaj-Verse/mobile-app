import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useRef, useState } from "react";
import {
  TextInput,
  TouchableOpacity,
  View,
  type TextInputProps,
} from "react-native";

export type PasswordInputProps = Omit<TextInputProps, "secureTextEntry"> & {
  containerClassName?: string;
  inputClassName?: string;
  iconColor?: string;
  iconSize?: number;
  defaultVisible?: boolean;
};

export default function PasswordInput({
  containerClassName,
  inputClassName,
  iconColor = "#94a3b8",
  iconSize = 22,
  defaultVisible = false,
  autoCapitalize,
  autoCorrect,
  ...props
}: PasswordInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [isVisible, setIsVisible] = useState(defaultVisible);

  const toggle = useCallback(() => {
    setIsVisible((v) => !v);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  return (
    <View
      className={`flex-row items-center bg-[#1E293B] rounded-[30px] ${containerClassName ?? ""}`}
    >
      <TextInput
        ref={inputRef}
        secureTextEntry={!isVisible}
        autoCapitalize={autoCapitalize ?? "none"}
        autoCorrect={autoCorrect ?? false}
        className={`flex-1 text-white px-4 py-4 sm:py-5 sm:text-xl ${inputClassName ?? ""}`}
        {...props}
      />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={isVisible ? "Hide password" : "Show password"}
        onPress={toggle}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        className="px-4"
      >
        <Ionicons
          name={isVisible ? "eye" : "eye-off"}
          size={iconSize}
          color={iconColor}
        />
      </TouchableOpacity>
    </View>
  );
}

