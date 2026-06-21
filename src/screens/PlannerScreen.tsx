import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useApp } from "../AppContext";
import { DAYS, SEASONS } from "../data/defaultMeals";
import { useTheme } from "../theme";
import { Chip, EffortBadge, Button } from "../components/ui";
import type {
  Season,
  DayKey,
  RootStackParamList,
  TabParamList,
} from "../types";

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, "Planner">,
  NativeStackScreenProps<RootStackParamList>
>;

export default function PlannerScreen({ navigation }: Props) {
  const {
    meals,
    season,
    plan,
    locked,
    tight,
    rerollAll,
    rerollDay,
    changeSeason,
    toggleLock,
    toggleTight,
    swapDays,
  } = useApp();

  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [swapFrom, setSwapFrom] = useState<DayKey | null>(null);

  const handleSwap = (key: DayKey) => {
    if (!swapFrom) {
      setSwapFrom(key);
    } else if (swapFrom === key) {
      setSwapFrom(null);
    } else {
      swapDays(swapFrom, key);
      setSwapFrom(null);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: insets.top }}>
    <ScrollView
      style={{ backgroundColor: t.paper }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.eyebrow, { color: t.green }]}>
        DAIRY-FREE · FAMILY OF FOUR
      </Text>
      <Text style={[styles.title, { color: t.ink }]}>The Rotation</Text>
      <Text style={[styles.sub, { color: t.muted }]}>
        Each night's format is fixed — only the filling changes. Lock what
        lands, reroll the rest, flag a tight night for quick or slow-cooker
        meals.
      </Text>

      <Text style={[styles.ctlLabel, { color: t.muted }]}>SEASON</Text>
      <View style={styles.seasonRow}>
        {SEASONS.map((s) => (
          <Chip
            key={s}
            label={s}
            active={season === s}
            onPress={() => changeSeason(s as Season)}
            small
          />
        ))}
      </View>

      <Button
        label="🎲  Reroll the week"
        kind="primary"
        onPress={rerollAll}
        style={{ marginBottom: 18 }}
      />

      {swapFrom && (
        <View style={[styles.swapBanner, { backgroundColor: t.clay }]}>
          <Text style={styles.swapBannerText}>
            Tap another day to swap, or tap again to cancel
          </Text>
        </View>
      )}

      {DAYS.map((day) => {
        const meal = meals.find((m) => m.id === plan[day.key]);
        const isLocked = !!locked[day.key];
        const isTight = !!tight[day.key];
        const isSwapSource = swapFrom === day.key;
        const isSwapTarget = swapFrom !== null && swapFrom !== day.key;
        return (
          <Pressable
            key={day.key}
            onPress={isSwapTarget ? () => handleSwap(day.key) : undefined}
            style={[
              styles.card,
              {
                backgroundColor: t.card,
                borderColor: t.line,
                borderRadius: t.radius,
              },
              isLocked && { borderColor: t.green },
              isSwapSource && {
                borderColor: t.clay,
                borderWidth: 2,
                backgroundColor: t.greenSoft,
              },
              isSwapTarget && {
                borderStyle: "dashed" as const,
                borderColor: t.clay,
              },
            ]}
          >
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.day, { color: t.ink }]}>{day.name}</Text>
                <Text style={[styles.format, { color: t.green }]}>
                  {day.label}
                </Text>
              </View>
              <View style={styles.iconRow}>
                <IconBtn
                  glyph="↕"
                  on={isSwapSource}
                  onPress={() => handleSwap(day.key)}
                />
                <IconBtn
                  glyph="⏱"
                  on={isTight}
                  onPress={() => toggleTight(day)}
                />
                <IconBtn
                  glyph="🎲"
                  disabled={isLocked}
                  onPress={() => rerollDay(day)}
                />
                <IconBtn
                  glyph={isLocked ? "🔒" : "🔓"}
                  on={isLocked}
                  onPress={() => toggleLock(day.key)}
                />
              </View>
            </View>

            {meal ? (
              <Pressable
                onPress={() =>
                  navigation.navigate("MealDetail", { id: meal.id })
                }
              >
                <Text style={[styles.meal, { color: t.ink }]}>{meal.name}</Text>
                <EffortBadge effort={meal.effort} />
                <Text style={[styles.blurb, { color: t.ink }]}>
                  {meal.blurb}
                </Text>
                <Text style={[styles.kid, { color: t.muted }]}>
                  <Text style={[styles.kidTag, { color: t.clay }]}>
                    LITTLE ONES{" "}
                  </Text>
                  {meal.kid}
                </Text>
              </Pressable>
            ) : (
              <Text style={[styles.blurb, { color: t.ink }]}>
                No meal for this season yet — add one in Meals.
              </Text>
            )}
          </Pressable>
        );
      })}
      <View style={{ height: 24 }} />
    </ScrollView>
    </View>
  );
}

interface IconBtnProps {
  glyph: string;
  on?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

function IconBtn({ glyph, on, disabled, onPress }: IconBtnProps) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.icon,
        { borderColor: t.line, backgroundColor: t.paper },
        on && { backgroundColor: t.greenSoft, borderColor: t.green },
        disabled && { opacity: 0.35 },
      ]}
    >
      <Text style={styles.iconGlyph}>{glyph}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingTop: 8 },
  eyebrow: { fontSize: 12, fontWeight: "700", letterSpacing: 1 },
  title: {
    fontSize: 40,
    fontWeight: "800",
    marginTop: 2,
    letterSpacing: -0.5,
  },
  sub: { fontSize: 14, marginTop: 6, marginBottom: 18, lineHeight: 20 },
  ctlLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  seasonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
  },
  card: { borderWidth: 1, padding: 16, marginBottom: 12 },
  swapBanner: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    alignItems: "center" as const,
  },
  swapBannerText: { color: "#fff", fontSize: 13, fontWeight: "600" as const },
  cardTop: { flexDirection: "row", alignItems: "flex-start" },
  day: { fontSize: 17, fontWeight: "700" },
  format: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 1,
  },
  iconRow: { flexDirection: "row", gap: 6 },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconGlyph: { fontSize: 15 },
  meal: { fontSize: 20, fontWeight: "700", marginTop: 12, marginBottom: 8 },
  blurb: { fontSize: 14, marginTop: 10 },
  kid: { fontSize: 12.5, marginTop: 8, lineHeight: 18 },
  kidTag: { fontWeight: "700", fontSize: 10.5, letterSpacing: 0.5 },
});
