import React, { useMemo, useState } from "react";
import { Image, ImageProps, View } from "react-native";
import SkeletonBlock from "./SkeletonBlock";

type SkeletonImageProps = ImageProps & {
  className?: string;
};

export default function SkeletonImage({ className, onLoadStart, onLoadEnd, ...props }: SkeletonImageProps) {
  const [loading, setLoading] = useState(true);
  const containerClassName = useMemo(() => `relative overflow-hidden ${className ?? ""}`, [className]);

  return (
    <View className={containerClassName}>
      <Image
        {...props}
        className="h-full w-full"
        onLoadStart={() => {
          setLoading(true);
          onLoadStart?.();
        }}
        onLoadEnd={() => {
          setLoading(false);
          onLoadEnd?.();
        }}
      />
      {loading ? <SkeletonBlock className="absolute inset-0" /> : null}
    </View>
  );
}
