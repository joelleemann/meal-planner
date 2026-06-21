import React, { useState, useLayoutEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useApp } from "../AppContext";
import { FORMATS, EFFORTS, SEASONS, CAT_ORDER } from "../data/defaultMeals";
import { makeId } from "../logic";
import { useTheme } from "../theme";
import { Chip, Button } from "../components/ui";
import type {
  RootStackParamList,
  Meal,
  Format,
  Effort,
  SeasonOrAll,
  Category,
  Ingredient,
} from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "EditMeal">;

interface MealForm {
  name: string;
  protein: string;
  blurb: string;
  kid: string;
  format: Format;
  effort: Effort;
  seasons: SeasonOrAll[];
  ing: Ingredient[];
}

const EMPTY: MealForm = {
  name: "",
  protein: "",
  blurb: "",
  kid: "",
  format: "taco",
  effort: "standard",
  seasons: ["all"],
  ing: [{ item: "", qty: "", cat: "Produce" }],
};

function cloneForm(source: Meal | MealForm): MealForm {
  return JSON.parse(JSON.stringify(source)) as MealForm;
}

export default function EditMealScreen({ route, navigation }: Props) {
  const { meals, upsertMeal, deleteMeal } = useApp();
  const t = useTheme();
  const editingId = route.params?.id;
  const existing = editingId
    ? meals.find((m) => m.id === editingId) ?? null
    : null;
  const [form, setForm] = useState<MealForm>(() =>
    existing ? cloneForm(existing) : cloneForm(EMPTY)
  );

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? "Edit meal" : "New meal" });
  }, [navigation, existing]);

  const set = <K extends keyof MealForm>(k: K, v: MealForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const toggleSeason = (s: SeasonOrAll) => {
    setForm((f) => {
      if (s === "all") return { ...f, seasons: ["all"] };
      let next = f.seasons.filter((x) => x !== "all");
      next = next.includes(s)
        ? next.filter((x) => x !== s)
        : [...next, s];
      return { ...f, seasons: next.length ? next : ["all"] };
    });
  };

  const setIng = (i: number, k: keyof Ingredient, v: string) =>
    setForm((f) => {
      const ing = f.ing.slice();
      const current = ing[i];
      if (!current) return f;
      ing[i] = { ...current, [k]: v };
      return { ...f, ing };
    });

  const addIng = () =>
    setForm((f) => ({
      ...f,
      ing: [...f.ing, { item: "", qty: "", cat: "Produce" as Category }],
    }));

  const removeIng = (i: number) =>
    setForm((f) => ({ ...f, ing: f.ing.filter((_, idx) => idx !== i) }));

  const onSave = () => {
    if (!form.name.trim()) {
      Alert.alert("Name required", "Give the meal a name first.");
      return;
    }
    const cleanIng: Ingredient[] = form.ing
      .map((g) => ({
        item: g.item.trim(),
        qty: g.qty.trim() || "1",
        cat: g.cat,
      }))
      .filter((g) => g.item);
    if (!cleanIng.length) {
      Alert.alert(
        "Add an ingredient",
        "A meal needs at least one ingredient for the grocery list."
      );
      return;
    }
    const meal: Meal = {
      ...form,
      id: existing ? existing.id : makeId(form.name),
      name: form.name.trim(),
      protein: form.protein.trim() || "—",
      blurb: form.blurb.trim(),
      kid: form.kid.trim(),
      seasons: form.seasons.length ? form.seasons : ["all"],
      ing: cleanIng,
    };
    upsertMeal(meal);
    navigation.goBack();
  };

  const onDelete = () => {
    if (!existing) return;
    Alert.alert(
      "Delete meal?",
      `Remove "${form.name}" from your library?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteMeal(existing.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: t.paper }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Field label="Name">
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: t.card,
                borderColor: t.line,
                color: t.ink,
              },
            ]}
            value={form.name}
            onChangeText={(v) => set("name", v)}
            placeholder="e.g. Crispy Chickpea Tacos"
            placeholderTextColor={t.muted}
          />
        </Field>

        <Field label="Night / format">
          <View style={styles.wrap}>
            {FORMATS.map((f) => (
              <Chip
                key={f.key}
                label={`${f.label} · ${f.day}`}
                small
                active={form.format === f.key}
                onPress={() => set("format", f.key)}
              />
            ))}
          </View>
        </Field>

        <Field label="Effort">
          <View style={styles.wrap}>
            {EFFORTS.map((e) => (
              <Chip
                key={e.key}
                label={`${e.icon} ${e.label}`}
                small
                active={form.effort === e.key}
                onPress={() => set("effort", e.key)}
              />
            ))}
          </View>
        </Field>

        <Field label="Seasons">
          <View style={styles.wrap}>
            <Chip
              label="all year"
              small
              active={form.seasons.includes("all")}
              onPress={() => toggleSeason("all")}
            />
            {SEASONS.map((s) => (
              <Chip
                key={s}
                label={s}
                small
                active={form.seasons.includes(s)}
                onPress={() => toggleSeason(s)}
              />
            ))}
          </View>
        </Field>

        <Field label="Main protein">
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: t.card,
                borderColor: t.line,
                color: t.ink,
              },
            ]}
            value={form.protein}
            onChangeText={(v) => set("protein", v)}
            placeholder="e.g. Chickpeas"
            placeholderTextColor={t.muted}
          />
        </Field>

        <Field label="One-line description">
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: t.card,
                borderColor: t.line,
                color: t.ink,
              },
            ]}
            value={form.blurb}
            onChangeText={(v) => set("blurb", v)}
            placeholder="Short note about the meal"
            placeholderTextColor={t.muted}
          />
        </Field>

        <Field label="Little-ones note">
          <TextInput
            style={[
              styles.input,
              styles.multiline,
              {
                backgroundColor: t.card,
                borderColor: t.line,
                color: t.ink,
              },
            ]}
            value={form.kid}
            onChangeText={(v) => set("kid", v)}
            placeholder="How to serve it for the toddler / baby"
            placeholderTextColor={t.muted}
            multiline
          />
        </Field>

        <Text style={[styles.fieldLabel, { color: t.muted }]}>INGREDIENTS</Text>
        {form.ing.map((g, i) => (
          <View key={i} style={styles.ingBlock}>
            <View style={styles.ingRow}>
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 2,
                    backgroundColor: t.card,
                    borderColor: t.line,
                    color: t.ink,
                  },
                ]}
                value={g.item}
                onChangeText={(v) => setIng(i, "item", v)}
                placeholder="Item"
                placeholderTextColor={t.muted}
              />
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 1,
                    backgroundColor: t.card,
                    borderColor: t.line,
                    color: t.ink,
                  },
                ]}
                value={g.qty}
                onChangeText={(v) => setIng(i, "qty", v)}
                placeholder="Qty"
                placeholderTextColor={t.muted}
              />
              <Pressable onPress={() => removeIng(i)} style={styles.del}>
                <Text style={{ color: t.danger, fontSize: 18 }}>✕</Text>
              </Pressable>
            </View>
            <View style={styles.wrap}>
              {CAT_ORDER.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  small
                  active={g.cat === c}
                  onPress={() => setIng(i, "cat", c)}
                />
              ))}
            </View>
          </View>
        ))}
        <Button
          label="＋ Add ingredient"
          kind="ghost"
          onPress={addIng}
          style={{ marginTop: 4 }}
        />

        <View style={{ height: 18 }} />
        <Button label="Save meal" kind="green" onPress={onSave} />
        {existing && (
          <Button
            label="Delete meal"
            kind="danger"
            onPress={onDelete}
            style={{ marginTop: 10 }}
          />
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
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
    <View style={{ marginBottom: 16 }}>
      <Text style={[styles.fieldLabel, { color: t.muted }]}>
        {label.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  multiline: { minHeight: 64, textAlignVertical: "top" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  ingBlock: { marginBottom: 10 },
  ingRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginBottom: 6,
  },
  del: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
});
