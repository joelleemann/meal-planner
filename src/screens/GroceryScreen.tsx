import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Share,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../AppContext";
import { DAYS, CAT_ORDER, STAPLES } from "../data/defaultMeals";
import { buildGrocery, groceryToText } from "../logic";
import { useTheme } from "../theme";
import { Button } from "../components/ui";

export default function GroceryScreen() {
  const insets = useSafeAreaInsets();
  const t = useTheme();
  const { meals, plan } = useApp();
  const grouped = useMemo(() => buildGrocery(plan, meals, DAYS), [plan, meals]);
  const total = Object.values(grouped).reduce((n, l) => n + l.length, 0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const checkedCount = Object.values(checked).filter(Boolean).length;

  const toggle = (item: string) =>
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));

  const clearAll = () => setChecked({});

  const share = () =>
    Share.share({ message: groceryToText(grouped, STAPLES) }).catch(
      () => undefined
    );

  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: insets.top }}>
      <ScrollView
        style={{ backgroundColor: t.paper }}
        contentContainerStyle={{ padding: 18 }}
      >
        <Text style={[styles.title, { color: t.ink }]}>Grocery list</Text>
        <Text style={[styles.sub, { color: t.muted }]}>
          {checkedCount} of {total} items checked off
        </Text>
        <View style={styles.btnRow}>
          <Button
            label="Share / copy list"
            kind="green"
            onPress={share}
            style={{ flex: 1 }}
          />
          {checkedCount > 0 && (
            <Button
              label="Clear checks"
              kind="ghost"
              onPress={clearAll}
              style={{ flex: 1 }}
            />
          )}
        </View>

        {CAT_ORDER.map((cat) => {
          const items = grouped[cat];
          if (!items || !items.length) return null;
          return (
            <View
              key={cat}
              style={[
                styles.cat,
                { backgroundColor: t.card, borderColor: t.line },
              ]}
            >
              <Text
                style={[
                  styles.catTitle,
                  { color: t.green, borderBottomColor: t.line },
                ]}
              >
                {cat.toUpperCase()}
              </Text>
              {items.map((g) => {
                const done = !!checked[g.item];
                return (
                  <Pressable
                    key={g.item}
                    style={styles.line}
                    onPress={() => toggle(g.item)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        { borderColor: t.line },
                        done && { backgroundColor: t.green, borderColor: t.green },
                      ]}
                    >
                      {done && <Text style={styles.check}>✓</Text>}
                    </View>
                    <Text
                      style={[
                        styles.item,
                        { color: t.ink },
                        done && { textDecorationLine: "line-through", color: t.muted },
                      ]}
                    >
                      {g.item}
                    </Text>
                    <Text
                      style={[
                        styles.qty,
                        { color: t.muted },
                        done && { textDecorationLine: "line-through" },
                      ]}
                    >
                      {g.qty}
                      {g.count > 1 ? `  ×${g.count}` : ""}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}

        <Text style={[styles.staples, { color: t.muted }]}>{STAPLES}</Text>
        <View style={{ height: 24 }} />
      </ScrollView>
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
  btnRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  cat: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  catTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
    borderBottomWidth: 1,
    paddingBottom: 6,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  check: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    marginTop: -1,
  },
  item: { fontSize: 14.5, flex: 1 },
  qty: { fontSize: 12.5 },
  staples: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 4,
  },
});
