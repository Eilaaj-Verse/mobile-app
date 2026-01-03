import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  ScrollView,
  Switch,
  ActivityIndicator,
  Animated,
  LayoutAnimation,
  UIManager,
  Modal,
} from "react-native";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

import doctor from "@/lib/doctor";
import { useGlobalContext } from "@/context/GlobalProvider";
import DoctorAvailabilitySkeleton from "@/components/skeleton/DoctorAvailabilitySkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

// ----- Types -----
type TimeRange = { start: string; end: string };

type WeeklyDay = { day: number; enabled: boolean; ranges: TimeRange[] };
type Override = {
  type: "off" | "custom";
  dayStartUtc: string;
  dayEndUtc: string;
  rangeLocal?: TimeRange;
};

// ----- Constants -----
const DAY_ORDER: Array<{ day: number; label: string }> = [
  { day: 1, label: "MONDAY" },
  { day: 2, label: "TUESDAY" },
  { day: 3, label: "WEDNESDAY" },
  { day: 4, label: "THURSDAY" },
  { day: 5, label: "FRIDAY" },
  { day: 6, label: "SATURDAY" },
  { day: 0, label: "SUNDAY" },
];

const OVERRIDE_DAYS_PAGE = 60;
const OVERRIDE_DAYS_MAX = 365;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ----- Helpers -----
const pad2 = (n: number) => n.toString().padStart(2, "0");
const formatHHmm = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const isValidHHmm = (t: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t || ""));
const parseMinutes = (t: string) => {
  if (!isValidHHmm(t)) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const formatMinutes = (mins: number) => `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`;

const normalizeWeekly = (weekly: any): WeeklyDay[] => {
  const base: WeeklyDay[] = Array.from({ length: 7 }).map((_, day) => ({
    day,
    enabled: false,
    ranges: [],
  }));
  const arr = Array.isArray(weekly) ? weekly : [];
  for (const d of arr) {
    const day = Number(d?.day);
    if (!Number.isFinite(day) || day < 0 || day > 6) continue;
    base[day] = {
      day,
      enabled: Boolean(d?.enabled),
      ranges: Array.isArray(d?.ranges)
        ? d.ranges
          .map((r: any) => ({ start: String(r?.start || ""), end: String(r?.end || "") }))
          .filter((r: TimeRange) => isValidHHmm(r.start) && isValidHHmm(r.end))
        : [],
    };
  }
  return base;
};

const dayKey = (d: any) => {
  const start = String(d?.dayStartUtc ?? "");
  const end = String(d?.dayEndUtc ?? "");
  if (!start || !end) return "";
  return `${start}__${end}`;
};

const DEFAULT_DAY_RANGE: TimeRange = { start: "09:00", end: "17:00" };

const createDefaultWeeklySchedule = (): WeeklyDay[] =>
  Array.from({ length: 7 }).map((_, day) => ({
    day,
    enabled: true,
    ranges: [{ ...DEFAULT_DAY_RANGE }],
  }));

const hasActiveScheduleRanges = (week: WeeklyDay[]) =>
  week.some((d) => Boolean(d?.enabled) && Array.isArray(d.ranges) && d.ranges.length > 0);

// ----- Component -----
const DoctorAvailabilityScreen = () => {
  const { setDoctorInfo } = useGlobalContext();
  const showSkeleton = useScreenSkeleton();
  // Weekly schedule uses explicit Save, no auto-save debouncing.

  // Global Availability State
  const [isAvailable, setIsAvailable] = useState(false);
  const [isGlobalLoading, setIsGlobalLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);

  // Schedule State
  const [weekly, setWeekly] = useState<WeeklyDay[]>(normalizeWeekly([]));
  const [slotDurationMins, setSlotDurationMins] = useState<number>(30);
  const [isScheduleLoading, setIsScheduleLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const savedScheduleRef = useRef<{ weekly: WeeklyDay[]; slotDurationMins: number } | null>(null);
  const [scheduleDirty, setScheduleDirty] = useState(false);
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>({});
  const [isScheduleSaving, setIsScheduleSaving] = useState(false);

  // Info Modal State
  const [showInfoModal, setShowInfoModal] = useState(false);

  // Time Picker State
  const [pickerConfig, setPickerConfig] = useState<{
    visible: boolean;
    day: number | null;
    rangeIndex: number | null;
    field: "start" | "end" | null;
    value: Date;
  }>({
    visible: false,
    day: null,
    rangeIndex: null,
    field: null,
    value: new Date(),
  });

  // Overrides State
  const [overrides, setOverrides] = useState<Override[]>([]);
  const [availabilityDays, setAvailabilityDays] = useState<any[]>([]);
  const [overrideDaysAhead, setOverrideDaysAhead] = useState<number>(OVERRIDE_DAYS_PAGE);
  const [isLoadingMoreOverrideDays, setIsLoadingMoreOverrideDays] = useState(false);
  const loadMoreOverrideDaysLock = useRef(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [overrideMode, setOverrideMode] = useState<"off" | "custom">("off");
  // Default override range
  const [overrideRange, setOverrideRange] = useState<TimeRange>({ start: "10:00", end: "14:00" });
  const [isOverrideSaving, setIsOverrideSaving] = useState(false);

  // Computed
  const selectedDay = availabilityDays[selectedDayIndex];
  const selectedDayStartUtc = selectedDay?.dayStartUtc ? String(selectedDay.dayStartUtc) : "";
  const selectedDayEndUtc = selectedDay?.dayEndUtc ? String(selectedDay.dayEndUtc) : "";
  const existingOverride = overrides.find(
    (o) => String(o.dayStartUtc) === selectedDayStartUtc && String(o.dayEndUtc) === selectedDayEndUtc
  );
  const todayDay = availabilityDays.find((d: any) => d?.isToday) || availabilityDays[0];
  const todayOverride = todayDay
    ? overrides.find(
      (o) =>
        String(o.dayStartUtc) === String(todayDay?.dayStartUtc || "") &&
        String(o.dayEndUtc) === String(todayDay?.dayEndUtc || "")
    )
    : undefined;
  // availableToday logic: if today is marked "off", false. Else, technically follows weekly, but for this simple toggle we check "off".
  // Note: The specific requirement implies an explicit "Available Today" status.
  // If global isAvailable is false, they are not available. If true, check overrides.
  const isTodayOff = todayOverride?.type === "off";
  // The user wants a toggle "Mark Today Unavailable".
  // If it's NOT explicitly OFF, we consider it "Available" (assuming global is ON).

  // Load Initial Data
  useEffect(() => {
    loadGlobalAvailability();
    loadScheduleSettings();
  }, []);

  const loadGlobalAvailability = async () => {
    try {
      setIsGlobalLoading(true);
      const stored = await AsyncStorage.getItem("doctorInfo");
      if (stored) {
        const parsed = JSON.parse(stored);
        setIsAvailable(parsed.isAvailable ?? false);
      }
    } catch (e) {
      console.log("Error loading global availability", e);
    } finally {
      setIsGlobalLoading(false);
    }
  };

  const loadScheduleSettings = async () => {
    try {
      setIsScheduleLoading(true);
      const [res, daysRes]: any = await Promise.all([
        doctor.getAvailabilitySettings(),
        doctor.getAvailabilityDays(OVERRIDE_DAYS_PAGE),
      ]);
      const normWeekly = normalizeWeekly(res?.weekly);
      const normDuration = Number(res?.slotDurationMins ?? 30);
      setSlotDurationMins(normDuration);
      setWeekly(normWeekly);
      setOverrides(Array.isArray(res?.overrides) ? res.overrides : []);

      savedScheduleRef.current = {
        weekly: normWeekly.map((d) => ({ ...d, ranges: (d.ranges || []).map((r) => ({ ...r })) })),
        slotDurationMins: normDuration,
      };
      setScheduleDirty(false);
      setScheduleErrors({});
      if (Array.isArray(daysRes)) {
        setAvailabilityDays(daysRes);
        setOverrideDaysAhead(OVERRIDE_DAYS_PAGE);
        const idx = Math.max(0, daysRes.findIndex((d: any) => d?.isToday));
        setSelectedDayIndex(idx >= 0 ? idx : 0);
      } else {
        setAvailabilityDays([]);
        setOverrideDaysAhead(OVERRIDE_DAYS_PAGE);
        setSelectedDayIndex(0);
      }
    } catch (e) {
      console.log("Error loading schedule", e);
    } finally {
      setIsScheduleLoading(false);
      setIsInitialLoad(false);
    }
  };

  const loadMoreOverrideDays = useCallback(async () => {
    if (isLoadingMoreOverrideDays) return;
    if (loadMoreOverrideDaysLock.current) return;
    if (overrideDaysAhead >= OVERRIDE_DAYS_MAX) return;

    loadMoreOverrideDaysLock.current = true;
    setIsLoadingMoreOverrideDays(true);

    const selectedKey = dayKey(availabilityDays[selectedDayIndex]);
    const nextDaysAhead = Math.min(overrideDaysAhead + OVERRIDE_DAYS_PAGE, OVERRIDE_DAYS_MAX);

    try {
      const moreDays: any = await doctor.getAvailabilityDays(nextDaysAhead);
      if (!Array.isArray(moreDays)) return;

      setAvailabilityDays((prev) => {
        const seen = new Set<string>();
        const merged = [...prev, ...moreDays].filter((d) => {
          const k = dayKey(d);
          if (!k || seen.has(k)) return false;
          seen.add(k);
          return true;
        });

        const nextIdx = merged.findIndex((d) => dayKey(d) === selectedKey);
        if (nextIdx >= 0) setSelectedDayIndex(nextIdx);
        return merged;
      });
      setOverrideDaysAhead(nextDaysAhead);
    } catch (e) {
      console.log("Error loading more override days", e);
    } finally {
      setIsLoadingMoreOverrideDays(false);
      loadMoreOverrideDaysLock.current = false;
    }
  }, [
    availabilityDays,
    isLoadingMoreOverrideDays,
    overrideDaysAhead,
    selectedDayIndex,
  ]);

  const handleOverrideDaysScroll = useCallback(
    (e: any) => {
      if (isLoadingMoreOverrideDays) return;
      if (overrideDaysAhead >= OVERRIDE_DAYS_MAX) return;

      const native = e?.nativeEvent;
      const x = Number(native?.contentOffset?.x ?? 0);
      const visibleW = Number(native?.layoutMeasurement?.width ?? 0);
      const contentW = Number(native?.contentSize?.width ?? 0);
      const distanceFromEnd = contentW - (x + visibleW);

      if (distanceFromEnd < 120) {
        loadMoreOverrideDays();
      }
    },
    [isLoadingMoreOverrideDays, loadMoreOverrideDays, overrideDaysAhead],
  );

  const scheduleSnapshot = useCallback(
    (value: { weekly: WeeklyDay[]; slotDurationMins: number }) =>
      JSON.stringify(value),
    [],
  );

  const validateSchedule = useCallback((week: WeeklyDay[]) => {
    const errors: Record<string, string> = {};

    for (const d of week) {
      const day = Number(d?.day);
      if (!Number.isFinite(day) || day < 0 || day > 6) continue;
      if (!d.enabled) continue;

      const ranges = Array.isArray(d.ranges) ? d.ranges : [];
      if (ranges.length === 0) {
        errors[`day.${day}.ranges`] = "Add at least one time range.";
        continue;
      }

      const mins = ranges.map((r) => ({
        s: parseMinutes(r.start),
        e: parseMinutes(r.end),
      }));

      mins.forEach((r, idx) => {
        if (r.s == null) errors[`day.${day}.range.${idx}.start`] = "Select a valid start time.";
        if (r.e == null) errors[`day.${day}.range.${idx}.end`] = "Select a valid end time.";
        if (r.s != null && r.e != null && r.e <= r.s) {
          errors[`day.${day}.range.${idx}.end`] = "End time must be after start time.";
        }
      });

      const concrete = mins
        .map((r, idx) => (r.s != null && r.e != null ? { idx, s: r.s, e: r.e } : null))
        .filter(Boolean) as Array<{ idx: number; s: number; e: number }>;

      const sorted = [...concrete].sort((a, b) => a.s - b.s);
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].s < sorted[i - 1].e) {
          errors[`day.${day}.ranges`] = "Time ranges overlap. Adjust them so they don't overlap.";
          break;
        }
      }

      const totalMinutes = concrete.reduce((acc, r) => acc + (r.e - r.s), 0);
      if (totalMinutes > 480) {
        errors[`day.${day}.ranges`] = "Max 8 hours per day allowed.";
      }
    }

    return errors;
  }, []);

  const validateScheduleForDay = useCallback(
    (week: WeeklyDay[], day: number) => {
      const subset = week.filter((d) => Number(d?.day) === day);
      if (!subset.length) return {};
      const dayErrors = validateSchedule(subset as any);
      const normalized: Record<string, string> = {};
      for (const [k, v] of Object.entries(dayErrors) as [string, string][]) {
        if (k.startsWith(`day.${day}.`)) normalized[k] = v;
      }
      return normalized;
    },
    [validateSchedule],
  );

  const setWeeklyWithMeta = useCallback(
    (updater: (prev: WeeklyDay[]) => WeeklyDay[], touchedDay?: number) => {
      setWeekly((prev) => {
        const next = updater(prev);
        const saved = savedScheduleRef.current;
        const dirty =
          !saved ||
          scheduleSnapshot({ weekly: next, slotDurationMins }) !==
          scheduleSnapshot({ weekly: saved.weekly, slotDurationMins: saved.slotDurationMins });
        setScheduleDirty(dirty);

        if (typeof touchedDay === "number") {
          setScheduleErrors((prevErrors) => {
            const prefix = `day.${touchedDay}.`;
            const pruned: Record<string, string> = {};
            for (const [k, v] of Object.entries(prevErrors)) {
              if (!k.startsWith(prefix)) pruned[k] = v;
            }
            const nextDayErrors = validateScheduleForDay(next, touchedDay);
            return { ...pruned, ...nextDayErrors };
          });
        }

        return next;
      });
    },
    [scheduleSnapshot, slotDurationMins, validateScheduleForDay],
  );

  const handleResetSchedule = useCallback(() => {
    const saved = savedScheduleRef.current;
    if (!saved) return;
    setWeekly(saved.weekly.map((d) => ({ ...d, ranges: (d.ranges || []).map((r) => ({ ...r })) })));
    setSlotDurationMins(saved.slotDurationMins);
    setScheduleDirty(false);
    setScheduleErrors({});
  }, []);

  const handleSaveSchedule = useCallback(async () => {
    const errors = validateSchedule(weekly);
    setScheduleErrors(errors);
    if (Object.keys(errors).length) {
      Toast.show({
        type: "error",
        text1: "Fix schedule errors",
        text2: "Please correct the highlighted fields and try again.",
        position: "bottom",
      });
      return;
    }

    setIsScheduleSaving(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const payload = {
        slotDurationMins,
        timezone,
        weekly,
      };
      const res: any = await doctor.saveAvailabilitySettings(payload);
      if (res?.message) {
        Toast.show({
          type: "error",
          text1: "Not saved",
          text2: String(res.message),
          position: "bottom",
        });
        return;
      }

      savedScheduleRef.current = {
        weekly: weekly.map((d) => ({ ...d, ranges: (d.ranges || []).map((r) => ({ ...r })) })),
        slotDurationMins,
      };
      setScheduleDirty(false);
      setScheduleErrors({});
      Toast.show({
        type: "success",
        text1: "Saved",
        text2: "Weekly schedule updated",
        position: "bottom",
      });
    } catch (e) {
      const msg =
        (e as any)?.response?.data?.message ||
        (e as any)?.message ||
        "Failed to save schedule";
      Toast.show({
        type: "error",
        text1: "Not saved",
        text2: String(msg),
        position: "bottom",
      });
    } finally {
      setIsScheduleSaving(false);
    }
  }, [slotDurationMins, validateSchedule, weekly]);

  // ----- Actions -----

  // 1. Toggle Global Availability
  const handleToggleGlobal = async (val: boolean) => {
    if (val && !hasActiveScheduleRanges(weekly)) {
      setWeeklyWithMeta(() => createDefaultWeeklySchedule());
    }

    // Optimistic Update
    const prev = isAvailable;
    setIsAvailable(val);
    setIsToggling(true);

    try {
      // API Call
      const res: any = await doctor.setAvailability(val);
      if (res) {
        await AsyncStorage.setItem("doctorInfo", JSON.stringify(res));
        setDoctorInfo(res); // Update global context
        Toast.show({
          type: 'success',
          text1: val ? 'You are now Visible' : 'You are now Hidden',
          position: 'bottom'
        });
      }
    } catch (error) {
      // Revert
      setIsAvailable(prev);
      Toast.show({ type: "error", text1: "Failed to update status" });
    } finally {
      setIsToggling(false);
    }
  };

  // 3. Update Specific Day
  const handleDayToggle = (dayIndex: number, enabled: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setWeeklyWithMeta((prev) => {
      const next = [...prev];
      const currentDay = next[dayIndex];

      let newRanges = currentDay.ranges;
      // If enabling and no ranges, add default.
      if (enabled && (!newRanges || newRanges.length === 0)) {
        newRanges = [{ start: "09:00", end: "17:00" }];
      }

      next[dayIndex] = {
        ...currentDay,
        enabled,
        ranges: enabled ? newRanges : [],
      };
      return next;
    }, dayIndex);
  };

  const handleTimeChange = (dayIndex: number, rangeIndex: number, field: "start" | "end", timeStr: string) => {
    setWeeklyWithMeta((prev) => {
      const next = [...prev];
      const ranges = [...next[dayIndex].ranges];
      ranges[rangeIndex] = { ...ranges[rangeIndex], [field]: timeStr };
      next[dayIndex] = { ...next[dayIndex], ranges };
      return next;
    }, dayIndex);
  };

  const addRange = (dayIndex: number) => {
    setWeeklyWithMeta((prev) => {
      const next = [...prev];
      const currentDay = next[dayIndex];
      const baseRange = currentDay.ranges?.[0];
      const baseEndMinutes = baseRange ? parseMinutes(baseRange.end) : null;
      const startMinutes =
        baseEndMinutes !== null ? baseEndMinutes : parseMinutes(baseRange?.start || "") ?? null;
      const safeStart = startMinutes !== null ? startMinutes : 14 * 60;
      const safeEnd = Math.min(safeStart + 4 * 60, 23 * 60 + 59);
      const newRange = { start: formatMinutes(safeStart), end: formatMinutes(safeEnd) };

      if (currentDay.ranges.length < 2) {
        next[dayIndex] = {
          ...currentDay,
          ranges: [...currentDay.ranges, newRange],
        };
      }
      return next;
    }, dayIndex);
  };

  const removeRange = (dayIndex: number, rangeIndex: number) => {
    setWeeklyWithMeta((prev) => {
      const next = [...prev];
      const currentDay = next[dayIndex];
      const newRanges = currentDay.ranges.filter((_, idx) => idx !== rangeIndex);

      next[dayIndex] = {
        ...currentDay,
        ranges: newRanges,
      };
      return next;
    }, dayIndex);
  };

  const openTimePicker = (dayIndex: number, rangeIndex: number, field: "start" | "end", initTimeStr: string) => {
    // Parse current time string to Date object for picker
    let date = new Date();
    if (isValidHHmm(initTimeStr)) {
      const [h, m] = initTimeStr.split(':').map(Number);
      date.setHours(h);
      date.setMinutes(m);
    }

    setPickerConfig({
      visible: true,
      day: dayIndex,
      rangeIndex,
      field,
      value: date
    });
  };

  const onConfirmTime = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setPickerConfig(prev => ({ ...prev, visible: false }));
    }

    if (date && pickerConfig.day !== null && pickerConfig.rangeIndex !== null && pickerConfig.field) {
      const timeStr = formatHHmm(date);
      if (pickerConfig.day === -1) {
        handleOverrideTimeChange(pickerConfig.field, timeStr);
      } else {
        handleTimeChange(pickerConfig.day, pickerConfig.rangeIndex, pickerConfig.field, timeStr);
      }
    }

    if (Platform.OS === 'ios') {
      // iOS picker stays open until closed manually or state change logic
      // But here we might want to close it? Usually iOS users expect a "Done" button or inline.
      // For simplicity, we'll keep it inline or use a modal.
      // Since we use the same component logic, let's just close it for now or rely on specific UI.
      // The "DateTimePicker" behavior depends on display prop.
    }
  };

  // ----- Overrides Logic -----
  useEffect(() => {
    if (!existingOverride) {
      setOverrideMode("off");
    } else {
      if (existingOverride.type === "off") {
        setOverrideMode("off");
      } else {
        setOverrideMode("custom");
        if (existingOverride.rangeLocal?.start && existingOverride.rangeLocal?.end) {
          setOverrideRange(existingOverride.rangeLocal);
        }
      }
    }
  }, [selectedDayIndex, overrides]);

  const handleApplyOverride = async () => {
    try {
      setIsOverrideSaving(true);
      if (!selectedDayStartUtc || !selectedDayEndUtc) {
        Toast.show({ type: "error", text1: "Override", text2: "Select a day first" });
        return;
      }

      const payload =
        overrideMode === "off"
          ? { type: "off", dayStartUtc: selectedDayStartUtc, dayEndUtc: selectedDayEndUtc }
          : {
            type: "custom",
            dayStartUtc: selectedDayStartUtc,
            dayEndUtc: selectedDayEndUtc,
            rangeLocal: overrideRange,
          };

      const res: any = await doctor.setAvailabilityOverride(payload);
      if (res?.message) {
        Toast.show({ type: "error", text1: "Error", text2: res.message });
      } else {
        Toast.show({ type: "success", text1: "Saved", text2: "Override updated" });
        // Update overrides locally from response to avoid overwriting pending weekly edits
        if (res?.overrides) setOverrides(res.overrides);
      }
    } catch (e) {
      Toast.show({ type: "error", text1: "Failed to save override" });
    } finally {
      setIsOverrideSaving(false);
    }
  };

  const handleRemoveOverride = async () => {
    try {
      setIsOverrideSaving(true);
      if (!selectedDayStartUtc || !selectedDayEndUtc) return;
      const res: any = await doctor.deleteAvailabilityOverride(selectedDayStartUtc, selectedDayEndUtc);
      Toast.show({ type: "success", text1: "Removed", text2: "Override deleted" });
      if (res?.overrides) setOverrides(res.overrides);
    } catch (e) {
      Toast.show({ type: "error", text1: "Failed to remove" });
    } finally {
      setIsOverrideSaving(false);
    }
  };

  const toggleTodayUnavailable = async () => {
    try {
      setIsOverrideSaving(true);
      let res: any;
      if (isTodayOff) {
        // It is OFF, remove the override to make it Available (revert to weekly)
        res = await doctor.deleteAvailabilityOverride(String(todayDay.dayStartUtc), String(todayDay.dayEndUtc));
        Toast.show({ type: "success", text1: "Available", text2: "Today is now available" });
      } else {
        // It is Available (or not OFF), mark it OFF
        res = await doctor.setAvailabilityOverride({
          type: "off",
          dayStartUtc: String(todayDay.dayStartUtc),
          dayEndUtc: String(todayDay.dayEndUtc),
        });
        Toast.show({ type: "success", text1: "Unavailable", text2: "Today marked as unavailable" });
      }
      if (res?.overrides) setOverrides(res.overrides);
    } catch (e) {
      Toast.show({ type: "error", text1: "Failed to update today" });
    } finally {
      setIsOverrideSaving(false);
    }
  };

  // Specific handler/picker for overrides
  const openOverridePicker = (field: "start" | "end") => {
    // Reuse the picker config but mark it specially if needed, 
    // or just use a flag. Since we only have one picker, let's use a "dummy" day index -1
    // or add a type to pickerConfig.
    // For simplicity, let's extend pickerConfig or hack day index.
    // Actually, let's add `type: 'override'` to pickerConfig to be clean.
    // Integrating directly into existing pickerConfig structure might be messy if types don't match.
    // Let's modify pickerConfig type locally or just use day=-1 to signal override.
    openTimePicker(-1, 0, field, overrideRange[field]);
  };

  // Intercept onConfirm for overrides
  const handleOverrideTimeChange = (field: "start" | "end", timeStr: string) => {
    setOverrideRange(prev => ({ ...prev, [field]: timeStr }));
  };

  const showLoadingSkeleton = showSkeleton || isGlobalLoading || isScheduleLoading || isInitialLoad;

  const renderInfoModal = () => (
    <Modal
      transparent
      visible={showInfoModal}
      animationType="fade"
      onRequestClose={() => setShowInfoModal(false)}
    >
      <View className="flex-1 bg-[#00000080] justify-center items-center px-6">
        <View className="bg-[#1E293B] rounded-2xl p-6 w-full max-w-md border border-[#334155]">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-xl font-bold">How Scheduling Works</Text>
            <TouchableOpacity onPress={() => setShowInfoModal(false)}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <View className="space-y-4">
            <View className="flex-row gap-3">
              <View className="bg-[#1FDCC7] w-2 h-2 rounded-full mt-2" />
              <View className="flex-1">
                <Text className="text-white font-semibold mb-1">Weekly Schedule</Text>
                <Text className="text-slate-400 text-sm leading-5">
                  Set your recurring availability for each day. These are the general hours you are willing to work.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="bg-[#1FDCC7] w-2 h-2 rounded-full mt-2" />
              <View className="flex-1">
                <Text className="text-white font-semibold mb-1">Slot Generation</Text>
                <Text className="text-slate-400 text-sm leading-5">
                  Availability slots are automatically generated based on these time ranges and your configured slot duration (default 30 mins).
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="bg-[#1FDCC7] w-2 h-2 rounded-full mt-2" />
              <View className="flex-1">
                <Text className="text-white font-semibold mb-1">Patient Visibility</Text>
                <Text className="text-slate-400 text-sm leading-5">
                  Patients can only see and book appointments within these active time ranges.
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            className="bg-[#1FDCC7] mt-6 py-3 rounded-xl items-center"
            onPress={() => setShowInfoModal(false)}
          >
            <Text className="text-[#0F172A] font-bold">Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return showLoadingSkeleton ? (<DoctorAvailabilitySkeleton />) : (
    <ScrollView className="flex-1 bg-[#0F172A]" contentContainerStyle={{ paddingBottom: 100 }}>
      {renderInfoModal()}
      {/* 1. Primary Control */}
      <View className="bg-[#1E293B] mx-4 mt-6 rounded-2xl p-6 border border-[#334155]">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-white text-2xl font-bold">{isAvailable ? "Available" : "Not Available"}</Text>
            <Text className={`text-sm mt-1 ${isAvailable ? "text-[#1FDCC7]" : "text-slate-400"}`}>
              {isAvailable ? "You are visible to patients" : "You are hidden from patient listings"}
            </Text>
          </View>
          <Switch
            trackColor={{ false: "#334155", true: "#1FDCC7" }}
            thumbColor={isAvailable ? "#0F172A" : "#94A3B8"}
            onValueChange={handleToggleGlobal}
            value={isAvailable}
            disabled={isToggling}
          />
        </View>
      </View>

      {/* 2. Schedule Section - Only if Available */}
      {isAvailable ? (
        <View className="mt-8 px-4">
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <View className="flex-row items-center gap-2">
                <Text className="text-white text-lg font-semibold">Weekly Schedule</Text>
                <TouchableOpacity onPress={() => setShowInfoModal(true)}>
                  <Ionicons name="information-circle-outline" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>
              <Text className="text-slate-400 text-xs mt-1">
                {scheduleDirty ? "Review changes and press Save." : "No unsaved changes."}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              {isScheduleSaving ? (
                <ActivityIndicator size="small" color="#94A3B8" />
              ) : null}
              <TouchableOpacity
                onPress={handleResetSchedule}
                disabled={!scheduleDirty || isScheduleSaving}
                className={`px-4 py-2 rounded-xl border ${!scheduleDirty || isScheduleSaving
                  ? "border-[#334155] bg-[#0F172A]"
                  : "border-[#334155] bg-[#1E293B]"
                  }`}
              >
                <Text className={`${!scheduleDirty || isScheduleSaving ? "text-slate-600" : "text-slate-200"} font-semibold`}>
                  Reset
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveSchedule}
                disabled={!scheduleDirty || isScheduleSaving}
                className={`px-5 py-2 rounded-xl ${!scheduleDirty || isScheduleSaving ? "bg-slate-700" : "bg-[#1FDCC7]"
                  }`}
              >
                <Text className="text-[#0F172A] font-bold">Save</Text>
              </TouchableOpacity>
            </View>
          </View>

          {DAY_ORDER.map(({ day, label }) => {
            const dayData = weekly[day] || { day, enabled: false, ranges: [] };
            const dayError = scheduleErrors[`day.${day}.ranges`];

            return (
              <View key={day} className="bg-[#1E293B] mb-3 rounded-xl overflow-hidden border border-[#334155]">
                <View className="flex-row items-center justify-between p-4">
                  <Text className={`font-semibold text-lg ${dayData.enabled ? "text-white" : "text-slate-500"}`}>
                    {label}
                  </Text>
                  <Switch
                    trackColor={{ false: "#0F172A", true: "#1FDCC7" }}
                    thumbColor={dayData.enabled ? "#0F172A" : "#94A3B8"}
                    onValueChange={(val) => handleDayToggle(day, val)}
                    value={dayData.enabled}
                  />
                </View>

                {dayData.enabled && (
                  <View className="px-4 pb-4">
                    {dayData.ranges.map((range, idx) => {
                      const startError = scheduleErrors[`day.${day}.range.${idx}.start`];
                      const endError = scheduleErrors[`day.${day}.range.${idx}.end`];

                      return (
                        <View key={idx} className="mb-3">
                          <View className="flex-row items-start gap-3">
                            <Text className="text-slate-500 font-medium w-4 text-center mt-3">{idx + 1}</Text>

                            <View className="flex-1">
                              <TouchableOpacity
                                onPress={() => openTimePicker(day, idx, "start", range.start)}
                                className="bg-[#0F172A] rounded-lg p-3 flex-row items-center justify-between border border-[#334155]"
                              >
                                <Text className="text-slate-400 text-xs">START</Text>
                                <Text className="text-white font-medium">{range.start}</Text>
                              </TouchableOpacity>
                              {startError ? (
                                <Text className="text-red-400 text-xs mt-1">{startError}</Text>
                              ) : null}
                            </View>

                            <Text className="text-slate-500 mt-3">-</Text>

                            <View className="flex-1">
                              <TouchableOpacity
                                onPress={() => openTimePicker(day, idx, "end", range.end)}
                                className="bg-[#0F172A] rounded-lg p-3 flex-row items-center justify-between border border-[#334155]"
                              >
                                <Text className="text-slate-400 text-xs">END</Text>
                                <Text className="text-white font-medium">{range.end}</Text>
                              </TouchableOpacity>
                              {endError ? (
                                <Text className="text-red-400 text-xs mt-1">{endError}</Text>
                              ) : null}
                            </View>

                            {dayData.ranges.length > 1 ? (
                              <TouchableOpacity onPress={() => removeRange(day, idx)} className="p-2 mt-2">
                                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                              </TouchableOpacity>
                            ) : null}
                          </View>
                        </View>
                      );
                    })}

                    {/* Add Slot Button */}
                    {dayData.ranges.length < 2 && (
                      <TouchableOpacity
                        onPress={() => addRange(day)}
                        className="flex-row items-center justify-center py-3 border border-dashed border-[#334155] rounded-xl mt-1 active:bg-[#1E293B]"
                      >
                        <Ionicons name="add" size={20} color="#1FDCC7" />
                        <Text className="text-[#1FDCC7] font-semibold ml-2">Add Shift</Text>
                      </TouchableOpacity>
                    )}
                    {dayError ? (
                      <Text className="text-red-400 text-xs mt-2">{dayError}</Text>
                    ) : null}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      ) : (
        <View className="mt-10 items-center justify-center px-10">
          <Ionicons name="moon-outline" size={64} color="#334155" />
          <Text className="text-slate-500 text-center mt-4">
            Set your status to <Text className="text-[#1FDCC7] font-bold">Available</Text> to configure your schedule.
          </Text>
        </View>
      )}

      {/* TEMPORARY: Overrides UI/logic hidden for now */}
      {/* 3. Temporary Overrides Section */}
      {isAvailable && (
        <View className="mx-4 mt-6 mb-8">
          <Text className="text-white text-lg font-semibold mb-4">Temporary Overrides</Text>

          <View className="bg-[#1E293B] rounded-2xl p-4 border border-[#334155]">
            {/* Select a day (backend-provided) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row"
              onScroll={handleOverrideDaysScroll}
              scrollEventThrottle={16}
            >
              {availabilityDays.map((d: any, idx: number) => {
                const selected = idx === selectedDayIndex;
                const overrideForDay = overrides.find(
                  (o) =>
                    String(o.dayStartUtc) === String(d?.dayStartUtc || "") &&
                    String(o.dayEndUtc) === String(d?.dayEndUtc || "")
                );
                const dotColor =
                  overrideForDay?.type === "off"
                    ? "#ef4444"
                    : overrideForDay
                      ? "#1FDCC7"
                      : null;

                return (
                  <TouchableOpacity
                    key={String(d?.dayStartUtc || idx)}
                    onPress={() => setSelectedDayIndex(idx)}
                    className={`mr-2 px-4 py-3 rounded-xl border ${selected ? "bg-[#1FDCC7] border-[#1FDCC7]" : "bg-[#0F172A] border-[#334155]"}`}
                  >
                    <View className="flex-row items-center">
                      {dotColor ? (
                        <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: dotColor }} />
                      ) : null}
                      <Text className={`${selected ? "text-[#0F172A]" : "text-slate-200"} font-semibold text-xs`}>
                        {String(d?.label || "")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
              {overrideDaysAhead < OVERRIDE_DAYS_MAX ? (
                <View className="justify-center items-center pr-3">
                  {isLoadingMoreOverrideDays ? (
                    <ActivityIndicator size="small" color="#94A3B8" />
                  ) : (
                    <Text className="text-slate-500 text-xs">Drag →</Text>
                  )}
                </View>
              ) : null}
            </ScrollView>

            {/* Controls for Selected Date */}
            <View className="mt-6 border-t border-[#334155] pt-4">
              <Text className="text-white font-medium mb-3">
                Settings for {String(selectedDay?.label || "")}
              </Text>

              {/* Radio Options */}
              <View className="gap-3">
                <TouchableOpacity
                  className="flex-row items-center"
                  onPress={() => setOverrideMode("off")}
                >
                  <View className={`w-5 h-5 rounded-full border items-center justify-center mr-3 ${overrideMode === 'off' ? 'border-[#1FDCC7]' : 'border-slate-500'}`}>
                    {overrideMode === 'off' && <View className="w-3 h-3 rounded-full bg-[#1FDCC7]" />}
                  </View>
                  <Ionicons name="calendar-outline" size={20} color={overrideMode === 'off' ? 'white' : '#94A3B8'} />
                  <Text className={`ml-2 text-base ${overrideMode === 'off' ? 'text-white' : 'text-slate-400'}`}>Mark full day OFF</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-row items-center"
                  onPress={() => setOverrideMode("custom")}
                >
                  <View className={`w-5 h-5 rounded-full border items-center justify-center mr-3 ${overrideMode === 'custom' ? 'border-[#1FDCC7]' : 'border-slate-500'}`}>
                    {overrideMode === 'custom' && <View className="w-3 h-3 rounded-full bg-[#1FDCC7]" />}
                  </View>
                  <Ionicons name="time-outline" size={20} color={overrideMode === 'custom' ? 'white' : '#94A3B8'} />
                  <Text className={`ml-2 text-base ${overrideMode === 'custom' ? 'text-white' : 'text-slate-400'}`}>Custom time</Text>
                </TouchableOpacity>
              </View>

              {/* Custom Time Inputs */}
              {overrideMode === "custom" && (
                <View className="flex-row items-center gap-3 mt-4 ml-8">
                  <TouchableOpacity
                    onPress={() => openOverridePicker("start")}
                    className="flex-1 bg-[#0F172A] rounded-lg p-3 flex-row items-center justify-between border border-[#334155]"
                  >
                    <Text className="text-white font-medium">{overrideRange.start}</Text>
                  </TouchableOpacity>
                  <Text className="text-white">-</Text>
                  <TouchableOpacity
                    onPress={() => openOverridePicker("end")}
                    className="flex-1 bg-[#0F172A] rounded-lg p-3 flex-row items-center justify-between border border-[#334155]"
                  >
                    <Text className="text-white font-medium">{overrideRange.end}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Action Buttons */}
              <View className="flex-row gap-4 mt-6">
                <TouchableOpacity
                  onPress={handleApplyOverride}
                  disabled={isOverrideSaving}
                  className={`flex-1 py-3 rounded-xl items-center justify-center ${isOverrideSaving ? 'bg-slate-700' : 'bg-[#1FDCC7]'}`}
                >
                  <Text className="text-[#0F172A] font-bold font-lg">
                    {isOverrideSaving ? "Saving..." : "Apply Override"}
                  </Text>
                </TouchableOpacity>

                {existingOverride && (
                  <TouchableOpacity
                    onPress={handleRemoveOverride}
                    disabled={isOverrideSaving}
                    className="w-12 items-center justify-center bg-red-500/10 rounded-xl border border-red-500/20"
                  >
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Today Quick Action Widget */}
            <View className="mt-8 bg-[#0F172A] rounded-xl p-4 flex-row items-center justify-between border border-[#334155]">
              <View className="flex-row items-center">
                <View className={`w-3 h-3 rounded-full mr-3 ${!isTodayOff ? "bg-green-500" : "bg-red-500"}`} />
                <Text className="text-white font-semibold">{!isTodayOff ? "Available Today" : "Unavailable Today"}</Text>
              </View>

              <TouchableOpacity
                onPress={toggleTodayUnavailable}
                className="bg-[#1E293B] px-4 py-2 rounded-lg border border-[#334155]"
              >
                <Text className="text-white text-xs font-semibold">
                  {!isTodayOff ? "Mark Today Unavailable" : "Mark Today Available"}
                </Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      )}

      {/* Date Picker Modal */}
      {pickerConfig.visible && (
        Platform.OS === 'ios' ? (
          <Modal transparent animationType="slide" visible={pickerConfig.visible}>
            <View className="flex-1 justify-end bg-black/50">
              <View className="bg-[#0F172A] border-t border-[#334155] p-4">
                <View className="items-end mb-2">
                  <TouchableOpacity
                    onPress={() => setPickerConfig(prev => ({ ...prev, visible: false }))}
                    className="bg-[#1FDCC7] px-6 py-2 rounded-full"
                  >
                    <Text className="text-[#0F172A] font-bold">Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={pickerConfig.value}
                  mode="time"
                  is24Hour={true}
                  display="spinner"
                  onChange={onConfirmTime}
                  textColor="white"
                  themeVariant="dark"
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={pickerConfig.value}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={onConfirmTime}
          />
        )
      )}

    </ScrollView>
  );
};

export default DoctorAvailabilityScreen;
