import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { DEFAULT_MEALS, DAYS } from "./data/defaultMeals";
import { rollDayId } from "./logic";
import { loadMeals, saveMeals, loadPlanState, savePlanState } from "./storage";
import type { Meal, Season, Day, DayKey, Plan, BoolFlags } from "./types";

interface AppContextValue {
  ready: boolean;
  meals: Meal[];
  season: Season;
  plan: Plan;
  locked: BoolFlags;
  tight: BoolFlags;
  rerollAll: () => void;
  rerollDay: (day: Day) => void;
  changeSeason: (s: Season) => void;
  toggleLock: (key: string) => void;
  toggleTight: (day: Day) => void;
  swapDays: (a: DayKey, b: DayKey) => void;
  upsertMeal: (meal: Meal) => void;
  deleteMeal: (id: string) => void;
  resetLibrary: () => void;
}

const Ctx = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

function freshPlan(meals: Meal[], season: Season): Plan {
  const plan = {} as Plan;
  DAYS.forEach((day) => {
    plan[day.key] = rollDayId(day, meals, season, false);
  });
  return plan;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [meals, setMeals] = useState<Meal[]>(DEFAULT_MEALS);
  const [season, setSeason] = useState<Season>("summer");
  const [plan, setPlan] = useState<Plan>({} as Plan);
  const [locked, setLocked] = useState<BoolFlags>({});
  const [tight, setTight] = useState<BoolFlags>({});
  const didLoad = useRef(false);

  useEffect(() => {
    (async () => {
      const savedMeals = await loadMeals();
      const savedPlan = await loadPlanState();
      const m = savedMeals && savedMeals.length ? savedMeals : DEFAULT_MEALS;
      setMeals(m);
      const s = savedPlan?.season || "summer";
      setSeason(s);
      if (savedPlan?.plan) {
        const patched = { ...savedPlan.plan };
        DAYS.forEach((day) => {
          const id = patched[day.key];
          if (id && !m.some((meal) => meal.id === id)) {
            patched[day.key] = rollDayId(day, m, s, false);
          }
        });
        setPlan(patched);
        setLocked(savedPlan.locked || {});
        setTight(savedPlan.tight || {});
      } else {
        setPlan(freshPlan(m, s));
      }
      didLoad.current = true;
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (didLoad.current) saveMeals(meals);
  }, [meals]);

  useEffect(() => {
    if (didLoad.current) savePlanState({ season, plan, locked, tight });
  }, [season, plan, locked, tight]);

  const rerollAll = useCallback(() => {
    setPlan((prev) => {
      const next = { ...prev };
      DAYS.forEach((day) => {
        if (!locked[day.key])
          next[day.key] = rollDayId(
            day,
            meals,
            season,
            tight[day.key],
            prev[day.key]
          );
      });
      return next;
    });
  }, [meals, season, locked, tight]);

  const rerollDay = useCallback(
    (day: Day) => {
      if (locked[day.key]) return;
      setPlan((prev) => ({
        ...prev,
        [day.key]: rollDayId(
          day,
          meals,
          season,
          tight[day.key],
          prev[day.key]
        ),
      }));
    },
    [meals, season, locked, tight]
  );

  const changeSeason = useCallback(
    (s: Season) => {
      setSeason(s);
      setPlan((prev) => {
        const next = { ...prev };
        DAYS.forEach((day) => {
          if (locked[day.key]) return;
          const cur = meals.find((m) => m.id === prev[day.key]);
          const inSeason =
            cur &&
            (cur.seasons.includes("all") || cur.seasons.includes(s));
          if (!inSeason)
            next[day.key] = rollDayId(
              day,
              meals,
              s,
              tight[day.key],
              prev[day.key]
            );
        });
        return next;
      });
    },
    [meals, locked, tight]
  );

  const toggleLock = useCallback((key: string) => {
    setLocked((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const toggleTight = useCallback(
    (day: Day) => {
      const nt = !tight[day.key];
      setTight((p) => ({ ...p, [day.key]: nt }));
      if (!locked[day.key]) {
        setPlan((prev) => ({
          ...prev,
          [day.key]: rollDayId(day, meals, season, nt, prev[day.key]),
        }));
      }
    },
    [meals, season, locked, tight]
  );

  const upsertMeal = useCallback((meal: Meal) => {
    setMeals((prev) => {
      const idx = prev.findIndex((m) => m.id === meal.id);
      if (idx === -1) return [...prev, meal];
      const copy = prev.slice();
      copy[idx] = meal;
      return copy;
    });
  }, []);

  const deleteMeal = useCallback(
    (id: string) => {
      setMeals((prev) => prev.filter((m) => m.id !== id));
      setPlan((prev) => {
        const next = { ...prev };
        DAYS.forEach((day) => {
          if (next[day.key] === id) {
            const remaining = meals.filter((m) => m.id !== id);
            next[day.key] = rollDayId(
              day,
              remaining,
              season,
              tight[day.key],
              id
            );
          }
        });
        return next;
      });
    },
    [meals, season, tight]
  );

  const swapDays = useCallback((a: DayKey, b: DayKey) => {
    setPlan((prev) => ({
      ...prev,
      [a]: prev[b],
      [b]: prev[a],
    }));
    setLocked((prev) => {
      const next = { ...prev };
      const tmp = next[a];
      next[a] = next[b] ?? false;
      next[b] = tmp ?? false;
      return next;
    });
    setTight((prev) => {
      const next = { ...prev };
      const tmp = next[a];
      next[a] = next[b] ?? false;
      next[b] = tmp ?? false;
      return next;
    });
  }, []);

  const resetLibrary = useCallback(() => {
    setMeals(DEFAULT_MEALS);
    setLocked({});
    setTight({});
    setPlan(freshPlan(DEFAULT_MEALS, season));
  }, [season]);

  const value: AppContextValue = {
    ready,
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
    upsertMeal,
    deleteMeal,
    resetLibrary,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
