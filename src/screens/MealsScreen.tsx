import React from "react";
import {
  View,
  Text,
  SectionList,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useApp } from "../AppContext";
import { FORMATS, EFFORT_MAP } from "../data/defaultMeals";
import { useTheme } from "../theme";
import { Button } from "../components/ui";
import type { RootStackParamList, TabParamList, Meal } from "../types";

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, "Meals">,
  NativeStackScreenProps<RootStackParamList>
>;

export default function MealsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const t = useTheme();
  const { meals, resetLibrary } = useApp();

  const sections = FORMATS.map((f) => ({
    title: `${f.label}  ·  ${f.day}`,
    data: meals
      .filter((m) => m.format === f.key)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((s) => s.data.length);

  const confirmReset = () =>
    Alert.alert(
      "Reset library?",
      "This restores the original meals and discards your edits and added meals.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetLibrary },
      ]
    );

  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: insets.top }}>
      <SectionList<Meal>
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 18 }}
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={[styles.title, { color: t.ink }]}>Meals</Text>
            <Text style={[styles.sub, { color: t.muted }]}>
              {meals.length} in your library. Tap to edit, or add your own.
            </Text>
            <Button
              label="＋  Add a meal"
              kind="green"
              onPress={() => navigation.navigate("EditMeal", {})}
            />
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={[styles.section, { color: t.green }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => {
          const e = EFFORT_MAP[item.effort];
          return (
            <Pressable
              style={[
                styles.row,
                {
                  backgroundColor: t.card,
                  borderColor: t.line,
                },
              ]}
              onPress={() =>
                navigation.navigate("EditMeal", { id: item.id })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowName, { color: t.ink }]}>
                  {item.name}
                </Text>
                <Text style={[styles.rowMeta, { color: t.muted }]}>
                  {e?.icon} {item.protein} · {item.seasons.join(", ")}
                </Text>
              </View>
              <Text style={[styles.chev, { color: t.muted }]}>›</Text>
            </Pressable>
          );
        }}
        renderSectionFooter={() => <View style={{ height: 10 }} />}
        ListFooterComponent={
          <View style={{ marginTop: 14 }}>
            <Button
              label="Reset to original library"
              kind="ghost"
              onPress={confirmReset}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sub: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 14,
  },
  section: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 10,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  rowName: { fontSize: 16, fontWeight: "600" },
  rowMeta: {
    fontSize: 12.5,
    marginTop: 3,
    textTransform: "capitalize",
  },
  chev: { fontSize: 24, marginLeft: 8 },
});
