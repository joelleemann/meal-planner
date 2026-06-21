import { useColorScheme } from "react-native";
import { createContext, useContext } from "react";

interface ThemeColors {
  paper: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  green: string;
  greenSoft: string;
  clay: string;
  danger: string;
  radius: number;
}

const light: ThemeColors = {
  paper: "#f4f3ee",
  card: "#ffffff",
  ink: "#23271f",
  muted: "#6c7065",
  line: "#e4e1d6",
  green: "#35694a",
  greenSoft: "#eaf1eb",
  clay: "#c9772f",
  danger: "#b23b3b",
  radius: 16,
};

const dark: ThemeColors = {
  paper: "#1a1c1e",
  card: "#26292d",
  ink: "#e8e6df",
  muted: "#9a9d95",
  line: "#3a3d42",
  green: "#4a9e6b",
  greenSoft: "#1e2e24",
  clay: "#d99040",
  danger: "#d15555",
  radius: 16,
};

export const ThemeContext = createContext<ThemeColors>(light);

export function useTheme(): ThemeColors {
  return useContext(ThemeContext);
}

export function useThemeValue(): { colors: ThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return { colors: isDark ? dark : light, isDark };
}

export const theme = light;
