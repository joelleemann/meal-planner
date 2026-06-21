import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../AppContext";
import { FORMATS, CAT_ORDER } from "../data/defaultMeals";
import { useTheme } from "../theme";
import { EffortBadge, Chip, Button } from "../components/ui";
import type { RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "MealDetail">;

export default function MealDetailScreen({ route, navigation }: Props) {
  const { meals } = useApp();
  const t = useTheme();
  const meal = meals.find((m) => m.id === route.params.id);

  if (!meal) {
    return (
      <View style={[styles.empty, { backgroundColor: t.paper }]}>
        <Text style={{ color: t.muted, fontSize: 16 }}>Meal not found.</Text>
      </View>
    );
  }

  const fmt = FORMATS.find((f) => f.key === meal.format);

  return (
    <ScrollView
      style={{ backgroundColor: t.paper }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.name, { color: t.ink }]}>{meal.name}</Text>

      <View style={styles.tagRow}>
        {fmt && <Chip label={`${fmt.label} · ${fmt.day}`} small active />}
        <EffortBadge effort={meal.effort} />
      </View>

      {meal.protein !== "—" && (
        <Field label="PROTEIN">
          <Text style={[styles.body, { color: t.ink }]}>{meal.protein}</Text>
        </Field>
      )}

      <Field label="DESCRIPTION">
        <Text style={[styles.body, { color: t.ink }]}>{meal.blurb}</Text>
      </Field>

      <Field label="LITTLE ONES">
        <Text style={[styles.body, { color: t.ink }]}>{meal.kid}</Text>
      </Field>

      <Field label="SEASONS">
        <View style={styles.wrap}>
          {meal.seasons.map((s) => (
            <Chip key={s} label={s} small active />
          ))}
        </View>
      </Field>

      <Text style={[styles.sectionLabel, { color: t.muted }]}>
        INGREDIENTS
      </Text>
      {CAT_ORDER.map((cat) => {
        const items = meal.ing.filter((g) => g.cat === cat);
        if (!items.length) return null;
        return (
          <View
            key={cat}
            style={[
              styles.catBlock,
              { backgroundColor: t.card, borderColor: t.line },
            ]}
          >
            <Text
              style={[
                styles.catTitle,
                { color: t.green, borderBottomColor: t.line },
              ]}
            >
              {cat}
            </Text>
            {items.map((g) => (
              <View key={g.item} style={styles.ingRow}>
                <Text style={[styles.ingItem, { color: t.ink }]}>
                  {g.item}
                </Text>
                <Text style={[styles.ingQty, { color: t.muted }]}>
                  {g.qty}
                </Text>
              </View>
            ))}
          </View>
        );
      })}

      <Button
        label="Edit meal"
        kind="green"
        onPress={() => navigation.replace("EditMeal", { id: meal.id })}
        style={{ marginTop: 20 }}
      />
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: t.muted }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
    marginBottom: 18,
  },
  field: { marginBottom: 16 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  body: { fontSize: 15, lineHeight: 22 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 6,
    marginBottom: 10,
  },
  catBlock: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  catTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
    borderBottomWidth: 1,
    paddingBottom: 6,
  },
  ingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    gap: 10,
  },
  ingItem: { fontSize: 14.5, flex: 1 },
  ingQty: { fontSize: 12.5 },
});
