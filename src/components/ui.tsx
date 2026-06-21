import React from "react";
import {
  Text,
  Pressable,
  View,
  StyleSheet,
  type ViewStyle,
} from "react-native";
import { useTheme } from "../theme";
import { EFFORT_MAP } from "../data/defaultMeals";
import type { Effort } from "../types";

interface ChipProps {
  label: string;
  active: boolean;
  onPress?: () => void;
  small?: boolean;
}

export function Chip({ label, active, onPress, small }: ChipProps) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: t.line, backgroundColor: t.card },
        small && styles.chipSmall,
        active && { backgroundColor: t.green, borderColor: t.green },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: t.muted },
          active && styles.chipTextActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface EffortBadgeProps {
  effort: Effort;
}

export function EffortBadge({ effort }: EffortBadgeProps) {
  const t = useTheme();
  const e = EFFORT_MAP[effort];
  if (!e) return null;
  return (
    <View
      style={[styles.badge, { borderColor: e.color, backgroundColor: t.card }]}
    >
      <Text style={[styles.badgeText, { color: e.color }]}>
        {e.icon} {e.label}
      </Text>
    </View>
  );
}

type ButtonKind = "primary" | "green" | "danger" | "ghost";

interface ButtonProps {
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  style?: ViewStyle;
}

export function Button({
  label,
  onPress,
  kind = "primary",
  style,
}: ButtonProps) {
  const t = useTheme();
  const bg =
    kind === "primary"
      ? t.ink
      : kind === "green"
        ? t.green
        : kind === "danger"
          ? t.danger
          : t.card;
  const fg = kind === "ghost" ? t.ink : "#fff";
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: pressed ? 0.85 : 1 },
        kind === "ghost" && { borderWidth: 1, borderColor: t.line },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipSmall: { paddingVertical: 6, paddingHorizontal: 11 },
  chipText: {
    fontSize: 14,
    textTransform: "capitalize" as const,
  },
  chipTextActive: { color: "#fff", fontWeight: "600" as const },
  badge: {
    alignSelf: "flex-start" as const,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  badgeText: { fontSize: 12, fontWeight: "600" as const },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center" as const,
  },
  btnText: { fontSize: 15, fontWeight: "600" as const },
});
