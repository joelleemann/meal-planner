import { CAT_ORDER } from "./data/defaultMeals";
import type {
  Day,
  Meal,
  SeasonOrAll,
  GroceryItem,
  GroupedGrocery,
  Plan,
} from "./types";

export function pickRandom(arr: Meal[], avoidId?: string | null): Meal | null {
  if (!arr || arr.length === 0) return null;
  const pool =
    arr.length > 1 && avoidId ? arr.filter((m) => m.id !== avoidId) : arr;
  const src = pool.length ? pool : arr;
  return src[Math.floor(Math.random() * src.length)] ?? null;
}

export function candidatesFor(
  day: Day,
  meals: Meal[],
  season: SeasonOrAll,
  tight: boolean | undefined
): Meal[] {
  let c = meals.filter(
    (m) =>
      day.formats.includes(m.format) &&
      (m.seasons.includes("all") || m.seasons.includes(season))
  );
  if (tight) {
    const fast = c.filter((m) => m.effort === "quick" || m.effort === "slow");
    if (fast.length) c = fast;
  }
  return c;
}

export function rollDayId(
  day: Day,
  meals: Meal[],
  season: SeasonOrAll,
  tight: boolean | undefined,
  avoidId?: string | null
): string | null {
  const m = pickRandom(candidatesFor(day, meals, season, tight), avoidId);
  return m ? m.id : avoidId ?? null;
}

export function buildGrocery(
  plan: Plan,
  meals: Meal[],
  days: Day[]
): GroupedGrocery {
  const byId = new Map(meals.map((m) => [m.id, m]));
  const map = new Map<string, GroceryItem>();
  days.forEach((day) => {
    const meal = byId.get(plan[day.key] ?? "");
    if (!meal) return;
    meal.ing.forEach((g) => {
      const key = g.item.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { ...g, count: 1 });
      }
    });
  });
  const grouped: GroupedGrocery = {};
  CAT_ORDER.forEach((c) => (grouped[c] = []));
  for (const g of map.values()) {
    const list = grouped[g.cat];
    if (!list) {
      grouped[g.cat] = [g];
    } else {
      list.push(g);
    }
  }
  Object.values(grouped).forEach((list) =>
    list.sort((a, b) => a.item.localeCompare(b.item))
  );
  return grouped;
}

export function groceryToText(
  grouped: GroupedGrocery,
  staples: string
): string {
  let text = "GROCERY LIST\n";
  CAT_ORDER.forEach((cat) => {
    const items = grouped[cat];
    if (!items || !items.length) return;
    text += `\n${cat.toUpperCase()}\n`;
    items.forEach((g) => {
      text += `  - ${g.item} (${g.qty})${g.count > 1 ? ` x${g.count}` : ""}\n`;
    });
  });
  if (staples) text += `\n${staples}`;
  return text;
}

export function makeId(name: string): string {
  const base = (name || "meal")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  return `${base || "meal"}_${Math.random().toString(36).slice(2, 7)}`;
}
