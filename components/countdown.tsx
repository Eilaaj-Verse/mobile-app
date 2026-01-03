import React, { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";

type CountdownTimerProps = {
  label?: string;
  startTimeMs?: number;
  endTimeMs?: number;
  state?: string;
  nowMs?: number;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

const formatCountdown = (msRemaining: number) => {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const time =
    hours > 0 || days > 0
      ? `${hours + days * 24}:${pad2(minutes)}:${pad2(seconds)}`
      : `${minutes}:${pad2(seconds)}`;

  return days > 0 ? `${days}d ${time}` : time;
};

export const CountdownTimer = ({
  label,
  startTimeMs,
  endTimeMs,
  state,
  nowMs,
}: CountdownTimerProps) => {
  const [tickNow, setTickNow] = useState(() => Date.now());

  useEffect(() => {
    if (typeof nowMs === "number") return;
    const normalizedState = String(state || "").toUpperCase();
    if (
      normalizedState === "CANCELLED" ||
      normalizedState === "COMPLETED" ||
      normalizedState === "SHORT_CALL"
    )
      return;
    if (!Number.isFinite(startTimeMs) && !Number.isFinite(endTimeMs)) return;

    const id = setInterval(() => setTickNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [endTimeMs, nowMs, startTimeMs, state]);

  const computedLabel = useMemo(() => {
    const currentMs = typeof nowMs === "number" ? nowMs : tickNow;
    const normalizedState = String(state || "").toUpperCase();
    const isFinal =
      normalizedState === "CANCELLED" ||
      normalizedState === "COMPLETED" ||
      normalizedState === "SHORT_CALL";

    if (isFinal) return "";

    if (Number.isFinite(startTimeMs)) {
      if (currentMs < (startTimeMs as number)) {
        return `Starts in ${formatCountdown(
          (startTimeMs as number) - currentMs
        )}`;
      }

      if (Number.isFinite(endTimeMs) && currentMs < (endTimeMs as number)) {
        return `Ends in ${formatCountdown((endTimeMs as number) - currentMs)}`;
      }

      return "Started";
    }

    return String(label || "").trim();
  }, [endTimeMs, label, nowMs, startTimeMs, state, tickNow]);

  if (!computedLabel) return null;

  return (
    <View className="flex-row justify-center items-center bg-[#1FDCC7] rounded-lg py-2 mb-4">
      <Text className="text-[#0C1320] font-bold">{computedLabel}</Text>
    </View>
  );
};
