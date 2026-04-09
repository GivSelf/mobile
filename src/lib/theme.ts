import React, { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Accent colors — same in both themes
export const Accent = {
  solar: "#FBBF24",
  house: "#3B82F6",
  battery: "#22C55E",
  grid: "#6B7280",
  gridImport: "#EF4444",
  pvToBattery: "#A3E635",
  pvToGrid: "#FB923C",
  gridToBattery: "#60A5FA",
  batteryToGrid: "#14B8A6",
  accent: "#3B82F6",
  success: "#22C55E",
  danger: "#EF4444",
  warning: "#FBBF24",
};

const DarkTheme = {
  ...Accent,
  bg: "#0F172A",
  card: "#1E293B",
  cardBorder: "#334155",
  text: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  inputBg: "#0F172A",
};

const LightTheme = {
  ...Accent,
  bg: "#F8FAFC",
  card: "#FFFFFF",
  cardBorder: "#E2E8F0",
  text: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  inputBg: "#F1F5F9",
};

export type ThemeColors = typeof DarkTheme;
export type ThemePreference = "system" | "dark" | "light";

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: DarkTheme,
  isDark: true,
  preference: "system",
  setPreference: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("theme_preference").then((val) => {
      if (val === "dark" || val === "light" || val === "system") {
        setPreferenceState(val);
      }
      setLoaded(true);
    });
  }, []);

  const setPreference = (pref: ThemePreference) => {
    setPreferenceState(pref);
    AsyncStorage.setItem("theme_preference", pref);
  };

  const isDark =
    preference === "dark" ? true :
    preference === "light" ? false :
    systemScheme === "dark";

  const colors = isDark ? DarkTheme : LightTheme;

  if (!loaded) return null;

  return React.createElement(
    ThemeContext.Provider,
    { value: { colors, isDark, preference, setPreference } },
    children,
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Legacy export for components not yet migrated — defaults to dark
export const Colors = DarkTheme;
