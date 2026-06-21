export type Season = "spring" | "summer" | "fall" | "winter";
export type SeasonOrAll = Season | "all";
export type Effort = "quick" | "standard" | "slow";
export type Format =
  | "stirfry"
  | "soup"
  | "bowl"
  | "pasta"
  | "leftovers"
  | "taco"
  | "comfort";
export type Category = "Produce" | "Protein" | "Frozen" | "Grains" | "Pantry";
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface Ingredient {
  item: string;
  qty: string;
  cat: Category;
}

export interface Meal {
  id: string;
  format: Format;
  effort: Effort;
  seasons: SeasonOrAll[];
  name: string;
  protein: string;
  blurb: string;
  kid: string;
  ing: Ingredient[];
}

export interface Day {
  key: DayKey;
  name: string;
  label: string;
  formats: Format[];
}

export interface FormatInfo {
  key: Format;
  label: string;
  day: string;
}

export interface EffortInfo {
  key: Effort;
  label: string;
  icon: string;
  color: string;
}

export type Plan = Record<DayKey, string | null>;
export type BoolFlags = Record<string, boolean>;

export interface PlanState {
  season: Season;
  plan: Plan;
  locked: BoolFlags;
  tight: BoolFlags;
}

export interface GroceryItem extends Ingredient {
  count: number;
}

export type GroupedGrocery = Record<string, GroceryItem[]>;

export type RootStackParamList = {
  Tabs: undefined;
  MealDetail: { id: string };
  EditMeal: { id?: string };
};

export type TabParamList = {
  Planner: undefined;
  Meals: undefined;
  Grocery: undefined;
};
