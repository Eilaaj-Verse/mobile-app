import React, { useMemo } from "react";
import { Image, Text, View } from "react-native";

type AvatarShape = "circle" | "rounded";

type UserAvatarProps = {
  uri?: string | null;
  name?: string | null;
  size?: number;
  shape?: AvatarShape;
  className?: string;
};

function getInitials(name?: string | null) {
  const cleaned = (name ?? "").trim();
  if (!cleaned) return "?";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  const initials = (first + second).toUpperCase();
  return initials || cleaned.slice(0, 1).toUpperCase() || "?";
}

export default function UserAvatar({
  uri,
  name,
  size,
  shape = "circle",
  className,
}: UserAvatarProps) {
  const initials = useMemo(() => getInitials(name), [name]);
  const radius =
    shape === "circle" ? (typeof size === "number" ? size / 2 : 9999) : 18;
  const fontSize =
    typeof size === "number" ? Math.max(14, Math.floor(size * 0.34)) : 20;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          typeof size === "number" ? { width: size, height: size } : null,
          { borderRadius: radius },
        ]}
        className={className}
      />
    );
  }

  return (
    <View
      style={[
        typeof size === "number" ? { width: size, height: size } : null,
        { borderRadius: radius },
      ]}
      className={`items-center justify-center bg-[#0F172A] border border-[#1E293B] ${className ?? ""}`}
    >
      <Text
        className="text-white font-bold"
        style={{ fontSize }}
      >
        {initials}
      </Text>
    </View>
  );
}
