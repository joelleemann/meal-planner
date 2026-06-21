import React, { useMemo } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  type Theme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import { AppProvider, useApp } from "./src/AppContext";
import { ThemeContext, useTheme, useThemeValue } from "./src/theme";
import PlannerScreen from "./src/screens/PlannerScreen";
import MealsScreen from "./src/screens/MealsScreen";
import GroceryScreen from "./src/screens/GroceryScreen";
import MealDetailScreen from "./src/screens/MealDetailScreen";
import EditMealScreen from "./src/screens/EditMealScreen";
import type { RootStackParamList, TabParamList } from "./src/types";

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const tabIcon =
  (glyph: string) =>
  ({ color }: { color: string }) => (
    <Text style={{ fontSize: 20, color }}>{glyph}</Text>
  );

function Tabs() {
  const t = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.green,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: {
          backgroundColor: t.card,
          borderTopColor: t.line,
        },
      }}
    >
      <Tab.Screen
        name="Planner"
        component={PlannerScreen}
        options={{ tabBarIcon: tabIcon("🗓") }}
      />
      <Tab.Screen
        name="Meals"
        component={MealsScreen}
        options={{ tabBarIcon: tabIcon("🍴") }}
      />
      <Tab.Screen
        name="Grocery"
        component={GroceryScreen}
        options={{ tabBarIcon: tabIcon("🛒") }}
      />
    </Tab.Navigator>
  );
}

function Root() {
  const { ready } = useApp();
  const t = useTheme();
  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: t.paper,
        }}
      >
        <ActivityIndicator color={t.green} />
        <Text style={{ color: t.muted, marginTop: 10 }}>
          Loading your rotation…
        </Text>
      </View>
    );
  }
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: t.paper },
        headerShadowVisible: false,
        headerTintColor: t.ink,
        contentStyle: { backgroundColor: t.paper },
      }}
    >
      <Stack.Screen
        name="Tabs"
        component={Tabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MealDetail"
        component={MealDetailScreen}
        options={{ title: "Meal details" }}
      />
      <Stack.Screen
        name="EditMeal"
        component={EditMealScreen}
        options={{ title: "Edit meal" }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  const { colors, isDark } = useThemeValue();

  const navTheme: Theme = useMemo(
    () => ({
      ...(isDark ? DarkTheme : DefaultTheme),
      colors: {
        ...(isDark ? DarkTheme : DefaultTheme).colors,
        primary: colors.green,
        background: colors.paper,
        card: colors.card,
        text: colors.ink,
        border: colors.line,
        notification: colors.clay,
      },
    }),
    [colors, isDark]
  );

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={colors}>
        <AppProvider>
          <NavigationContainer theme={navTheme}>
            <Root />
          </NavigationContainer>
        </AppProvider>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}
