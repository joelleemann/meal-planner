import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Meal, PlanState } from "./types";

const MEALS_KEY = "mealRotation.meals.v1";
const PLAN_KEY = "mealRotation.plan.v1";

export async function loadMeals(): Promise<Meal[] | null> {
  try {
    const raw = await AsyncStorage.getItem(MEALS_KEY);
    return raw ? (JSON.parse(raw) as Meal[]) : null;
  } catch {
    return null;
  }
}

export async function saveMeals(meals: Meal[]): Promise<void> {
  try {
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(meals));
  } catch {
    // storage write failures are silently ignored
  }
}

export async function loadPlanState(): Promise<PlanState | null> {
  try {
    const raw = await AsyncStorage.getItem(PLAN_KEY);
    return raw ? (JSON.parse(raw) as PlanState) : null;
  } catch {
    return null;
  }
}

export async function savePlanState(state: PlanState): Promise<void> {
  try {
    await AsyncStorage.setItem(PLAN_KEY, JSON.stringify(state));
  } catch {
    // storage write failures are silently ignored
  }
}

export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([MEALS_KEY, PLAN_KEY]);
  } catch {
    // storage write failures are silently ignored
  }
}
