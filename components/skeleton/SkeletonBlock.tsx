import React from "react";
import { View, ViewProps } from "react-native";

type SkeletonBlockProps = ViewProps & {
  className?: string;
};

export default function SkeletonBlock({ className, ...props }: SkeletonBlockProps) {
  return (
    <View
      {...props}
      className={`bg-slate-800/70 ${className ?? ""}`}
      accessibilityRole="none"
      accessibilityLabel="Loading"
    />
  );
}

