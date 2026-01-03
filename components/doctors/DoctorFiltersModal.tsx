import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export type DoctorFiltersValue = {
  category: "All" | "General Physician" | "Specialist";
  specialisation: string | null;
  minYears: number | null;
  maxYears: number | null;
};

type Props = {
  visible: boolean;
  value: DoctorFiltersValue;
  onChange: (next: DoctorFiltersValue) => void;
  onRequestClose: () => void;
  specialisations: string[];
};

const experiencePresets: Array<{
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { label: "Any", min: null, max: null },
  { label: "0–2", min: 0, max: 2 },
  { label: "3–5", min: 3, max: 5 },
  { label: "6–10", min: 6, max: 10 },
  { label: "10+", min: 10, max: null },
];

const Chip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={onPress}
    className={`rounded-full border px-3 py-2 ${
      selected ? "bg-[#1FDCC7] border-[#1FDCC7]" : "bg-[#0B1220] border-[#1E293B]"
    }`}
  >
    <Text className={`${selected ? "text-[#020617]" : "text-slate-200"} font-semibold text-sm`}>
      {label}
    </Text>
  </TouchableOpacity>
);

export default function DoctorFiltersModal({
  visible,
  value,
  onChange,
  onRequestClose,
  specialisations,
}: Props) {
  const [draft, setDraft] = useState<DoctorFiltersValue>(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  const specialistOptions = useMemo(
    () => specialisations.filter((s) => s !== "General Physician"),
    [specialisations]
  );

  const appliedPreset = useMemo(() => {
    return (
      experiencePresets.find(
        (p) => p.min === draft.minYears && p.max === draft.maxYears
      )?.label || null
    );
  }, [draft.minYears, draft.maxYears]);

  const setCategory = (category: DoctorFiltersValue["category"]) => {
    setDraft((prev) => {
      if (category === "General Physician") {
        return { ...prev, category, specialisation: "General Physician" };
      }
      if (category === "All") {
        return { ...prev, category, specialisation: null };
      }
      // Specialist
      return { ...prev, category, specialisation: prev.specialisation === "General Physician" ? null : prev.specialisation };
    });
  };

  const onApply = () => {
    onChange(draft);
    onRequestClose();
  };

  const onClear = () => {
    const cleared: DoctorFiltersValue = {
      category: "All",
      specialisation: null,
      minYears: null,
      maxYears: null,
    };
    setDraft(cleared);
    onChange(cleared);
    onRequestClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onRequestClose}
      statusBarTranslucent
    >
      <Pressable
        className="flex-1 justify-end"
        style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        onPress={onRequestClose}
      >
        <Pressable
          className="rounded-t-3xl border border-[#1E293B] bg-[#020617] px-5 pt-3 pb-6"
          onPress={(e) => e.stopPropagation()}
          style={{ maxHeight: "84%" }}
        >
          <View className="items-center pb-2">
            <View className="h-1.5 w-12 rounded-full bg-[#1E293B]" />
          </View>

          <View className="flex-row items-center justify-between py-2">
            <Text className="text-white text-lg font-bold">Filters</Text>
            <TouchableOpacity onPress={onClear} activeOpacity={0.85} className="px-3 py-2">
              <Text className="text-[#60A5FA] font-semibold">Clear</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text className="text-slate-300 font-semibold mt-3 mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {(["All", "General Physician", "Specialist"] as const).map((c) => (
                <Chip
                  key={c}
                  label={c}
                  selected={draft.category === c}
                  onPress={() => setCategory(c)}
                />
              ))}
            </View>

            <Text className="text-slate-300 font-semibold mt-5 mb-2">Specialisation</Text>
            {draft.category === "General Physician" ? (
              <View className="rounded-2xl border border-[#1E293B] bg-[#0B1220] px-4 py-4">
                <Text className="text-slate-200 font-semibold">General Physician</Text>
                <Text className="text-slate-400 text-sm mt-1">
                  Fixed by category.
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap gap-2">
                {(draft.category === "Specialist" ? specialistOptions : specialisations).map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    selected={draft.specialisation === s}
                    onPress={() =>
                      setDraft((prev) => ({
                        ...prev,
                        specialisation: prev.specialisation === s ? null : s,
                      }))
                    }
                  />
                ))}
              </View>
            )}

            <Text className="text-slate-300 font-semibold mt-5 mb-2">
              Experience (Years)
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {experiencePresets.map((p) => (
                <Chip
                  key={p.label}
                  label={p.label}
                  selected={appliedPreset === p.label}
                  onPress={() => setDraft((prev) => ({ ...prev, minYears: p.min, maxYears: p.max }))}
                />
              ))}
            </View>

            <View className="mt-3 flex-row gap-3">
              <View className="flex-1">
                <Text className="text-slate-400 text-xs mb-2">Min</Text>
                <View className="flex-row items-center rounded-2xl border border-[#1E293B] bg-[#0B1220] px-3">
                  <Ionicons name="trending-up-outline" size={16} color="#94A3B8" />
                  <TextInput
                    value={draft.minYears === null ? "" : String(draft.minYears)}
                    onChangeText={(t) => {
                      const next = t.replace(/[^\d]/g, "");
                      setDraft((prev) => ({ ...prev, minYears: next ? Number(next) : null }));
                    }}
                    placeholder="0"
                    placeholderTextColor="#475569"
                    keyboardType="number-pad"
                    className="flex-1 text-slate-100 px-2 py-3"
                  />
                </View>
              </View>
              <View className="flex-1">
                <Text className="text-slate-400 text-xs mb-2">Max</Text>
                <View className="flex-row items-center rounded-2xl border border-[#1E293B] bg-[#0B1220] px-3">
                  <Ionicons name="trending-down-outline" size={16} color="#94A3B8" />
                  <TextInput
                    value={draft.maxYears === null ? "" : String(draft.maxYears)}
                    onChangeText={(t) => {
                      const next = t.replace(/[^\d]/g, "");
                      setDraft((prev) => ({ ...prev, maxYears: next ? Number(next) : null }));
                    }}
                    placeholder="Any"
                    placeholderTextColor="#475569"
                    keyboardType="number-pad"
                    className="flex-1 text-slate-100 px-2 py-3"
                  />
                </View>
              </View>
            </View>
          </ScrollView>

          <View className="mt-5 flex-row gap-3">
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onRequestClose}
              className="flex-1 rounded-2xl border border-[#1E293B] bg-[#0B1220] py-4 items-center"
            >
              <Text className="text-slate-200 font-semibold">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={onApply}
              className="flex-1 rounded-2xl bg-[#1FDCC7] py-4 items-center"
            >
              <Text className="text-[#020617] font-bold">Apply</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

