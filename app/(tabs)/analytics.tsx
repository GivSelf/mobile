import { ScrollView, Text, View, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions } from "react-native";
import { useState } from "react";
import { CartesianChart, Bar, Line } from "victory-native";
import { useFont } from "@shopify/react-native-skia";
import { useEnergyFlows, type FlowBar } from "../../src/hooks/use-energy-flows";
import { formatEnergy } from "../../src/lib/formatters";
import { useTheme, Colors } from "../../src/lib/theme";

const PERSPECTIVES = ["home", "solar", "battery", "all"];
const SCREEN_WIDTH = Dimensions.get("window").width;

type FlowKey = "pvToHome" | "pvToBattery" | "pvToGrid" | "gridToHome" | "gridToBattery" | "batteryToHome" | "batteryToGrid";

const PERSPECTIVE_KEYS: Record<string, { key: FlowKey; color: string; label: string }[]> = {
  home: [
    { key: "pvToHome", color: Colors.solar, label: "Solar → Home" },
    { key: "gridToHome", color: Colors.gridImport, label: "Grid → Home" },
    { key: "batteryToHome", color: Colors.battery, label: "Battery → Home" },
  ],
  solar: [
    { key: "pvToHome", color: Colors.solar, label: "Solar → Home" },
    { key: "pvToBattery", color: Colors.pvToBattery, label: "Solar → Battery" },
    { key: "pvToGrid", color: Colors.pvToGrid, label: "Solar → Grid" },
  ],
  battery: [
    { key: "pvToBattery", color: Colors.pvToBattery, label: "PV → Battery" },
    { key: "gridToBattery", color: Colors.gridToBattery, label: "Grid → Battery" },
    { key: "batteryToHome", color: Colors.battery, label: "Battery → Home" },
    { key: "batteryToGrid", color: Colors.batteryToGrid, label: "Battery → Grid" },
  ],
  all: [
    { key: "pvToHome", color: Colors.solar, label: "Solar → Home" },
    { key: "pvToBattery", color: Colors.pvToBattery, label: "PV → Battery" },
    { key: "pvToGrid", color: Colors.pvToGrid, label: "PV → Grid" },
    { key: "gridToHome", color: Colors.gridImport, label: "Grid → Home" },
    { key: "gridToBattery", color: Colors.gridToBattery, label: "Grid → Battery" },
    { key: "batteryToHome", color: Colors.battery, label: "Battery → Home" },
    { key: "batteryToGrid", color: Colors.batteryToGrid, label: "Battery → Grid" },
  ],
};

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function getBarTime(bar: FlowBar): string {
  const parts = bar.start.split(" ");
  return parts[1]?.slice(0, 5) || bar.start.slice(11, 16) || "";
}

export default function AnalyticsScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [perspective, setPerspective] = useState("home");
  const { data, summary, forecast, loading } = useEnergyFlows(date, "half-hourly");
  const today = new Date().toISOString().split("T")[0];
  const flows = PERSPECTIVE_KEYS[perspective] || PERSPECTIVE_KEYS.home;
  const font = useFont(require("../../assets/fonts/SpaceMono-Regular.ttf"), 10);

  // Build chart data with index for x-axis
  const flowKeys = flows.map((f) => f.key);
  // Build forecast lookup by raw HH:MM string extraction (no Date parsing)
  // Both forecast and bar times represent the same local hour, just formatted differently:
  //   forecast: "2026-04-09 08:00:00+00" → extract "08:00"
  //   bar:      "2026-04-09 08:00"       → extract "08:00"
  const forecastMap = new Map<string, number>();
  for (const f of forecast) {
    // Extract HH:MM from "2026-04-09 08:00:00+00" — take chars after the space
    const spaceIdx = f.periodEnd.indexOf(" ");
    if (spaceIdx < 0) continue;
    const hhmm = f.periodEnd.slice(spaceIdx + 1, spaceIdx + 6);
    forecastMap.set(hhmm, f.pvEstimateKw / 2); // kW → kWh per half hour
    // Also fill the :30 slot for hourly data
    if (hhmm.endsWith(":00")) {
      forecastMap.set(hhmm.replace(":00", ":30"), f.pvEstimateKw / 2);
    }
  }

  // Build lookup of existing bars by HH:MM
  const barsByTime = new Map<string, FlowBar>();
  for (const bar of data) {
    barsByTime.set(getBarTime(bar), bar);
  }

  // Always show full 48 half-hour slots so forecast extends into the future
  const EMPTY_BAR: FlowBar = { start: "", end: "", pvToHome: 0, pvToBattery: 0, pvToGrid: 0, gridToHome: 0, gridToBattery: 0, batteryToHome: 0, batteryToGrid: 0 };
  const chartData = Array.from({ length: 48 }, (_, i) => {
    const hh = Math.floor(i / 2).toString().padStart(2, "0");
    const mm = (i % 2) * 30 === 0 ? "00" : "30";
    const time = `${hh}:${mm}`;
    const bar = barsByTime.get(time) || EMPTY_BAR;
    return { x: i, forecastKwh: forecastMap.get(time) ?? 0, ...bar };
  });
  const hasForecast = forecast.length > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Date nav */}
      <View style={styles.dateRow}>
        <TouchableOpacity onPress={() => setDate(addDays(date, -1))} style={styles.navBtn}>
          <Text style={styles.navBtnText}>◀</Text>
        </TouchableOpacity>
        <Text style={styles.dateText}>{date}</Text>
        <TouchableOpacity onPress={() => setDate(addDays(date, 1))} style={styles.navBtn}>
          <Text style={styles.navBtnText}>▶</Text>
        </TouchableOpacity>
        {date !== today && (
          <TouchableOpacity onPress={() => setDate(today)} style={styles.todayBtn}>
            <Text style={styles.todayText}>Today</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Perspective */}
      <View style={styles.perspectiveRow}>
        {PERSPECTIVES.map((p) => (
          <TouchableOpacity
            key={p}
            onPress={() => setPerspective(p)}
            style={[styles.perspectiveBtn, perspective === p && styles.perspectiveBtnActive]}
          >
            <Text style={[styles.perspectiveText, perspective === p && styles.perspectiveTextActive]}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Stacked bar chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Energy Flows</Text>
            {data.length === 0 && !hasForecast ? (
              <Text style={styles.noData}>No data for this date</Text>
            ) : (
              <View style={{ height: 250 }}>
                <CartesianChart
                  data={chartData}
                  xKey="x"
                  yKeys={[...flowKeys, ...(hasForecast ? ["forecastKwh"] : [])] as any}
                  domainPadding={{ left: 4, right: 4 }}
                  axisOptions={{
                    font,
                    formatXLabel: (val) => {
                      const idx = Math.round(val as number);
                      if (idx % 6 !== 0 || idx >= 48) return "";
                      const hh = Math.floor(idx / 2).toString().padStart(2, "0");
                      const mm = (idx % 2) * 30 === 0 ? "00" : "30";
                      return `${hh}:${mm}`;
                    },
                    formatYLabel: (val) => `${(val as number).toFixed(1)}`,
                    labelColor: Colors.textMuted,
                    lineColor: Colors.cardBorder,
                  }}
                >
                  {({ points, chartBounds }) => (
                    <>
                      {flows.map((f) => (
                        <Bar
                          key={f.key}
                          points={(points as any)[f.key]}
                          chartBounds={chartBounds}
                          color={f.color}
                        />
                      ))}
                      {hasForecast && (points as any).forecastKwh && (
                        <Line
                          points={(points as any).forecastKwh}
                          color={Colors.solar}
                          strokeWidth={2}
                          curveType="natural"
                        />
                      )}
                    </>
                  )}
                </CartesianChart>
              </View>
            )}

            {/* Legend */}
            <View style={styles.legendRow}>
              {flows.map((f) => (
                <View key={f.key} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: f.color }]} />
                  <Text style={styles.legendText}>{f.label}</Text>
                </View>
              ))}
              {hasForecast && (
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: Colors.solar, borderRadius: 4, borderWidth: 1, borderColor: Colors.solar }]} />
                  <Text style={styles.legendText}>Solar Forecast</Text>
                </View>
              )}
            </View>
          </View>

          {/* Pie / Summary */}
          {summary && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Breakdown</Text>
              <Text style={styles.totalValue}>{summary.total.toFixed(1)} kWh</Text>
              <Text style={styles.totalLabel}>Total</Text>
              <View style={styles.summaryGrid}>
                {flows.map((f) => (
                  <SummaryItem key={f.key} label={f.label} value={summary[f.key] || 0} color={f.color} />
                ))}
              </View>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

function SummaryItem({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: color }} />
        <Text style={{ fontSize: 12, color: Colors.textSecondary }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 12, fontWeight: "600", color: Colors.text }}>{formatEnergy(value)}</Text>
    </View>
  );
}

function useStyles() {
  const { colors } = useTheme();
  return {
    container: { flex: 1, backgroundColor: colors.bg } as const,
    content: { padding: 16, gap: 12, paddingBottom: 32 } as const,
    dateRow: { flexDirection: "row", alignItems: "center", gap: 8 } as const,
    navBtn: { padding: 8, backgroundColor: colors.card, borderRadius: 8 } as const,
    navBtnText: { color: colors.text, fontSize: 16 } as const,
    dateText: { fontSize: 16, fontWeight: "600" as const, color: colors.text },
    todayBtn: { backgroundColor: colors.accent, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 } as const,
    todayText: { color: "white", fontSize: 12, fontWeight: "600" as const },
    perspectiveRow: { flexDirection: "row", gap: 6 } as const,
    perspectiveBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: colors.card } as const,
    perspectiveBtnActive: { backgroundColor: colors.accent } as const,
    perspectiveText: { fontSize: 12, color: colors.textSecondary } as const,
    perspectiveTextActive: { color: "white" } as const,
    card: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 } as const,
    cardTitle: { fontSize: 16, fontWeight: "600" as const, color: colors.text, marginBottom: 8 },
    totalValue: { fontSize: 28, fontWeight: "bold" as const, color: colors.text, textAlign: "center" as const },
    totalLabel: { fontSize: 12, color: colors.textMuted, textAlign: "center" as const, marginBottom: 12 },
    summaryGrid: { gap: 4 } as const,
    noData: { color: colors.textMuted, textAlign: "center" as const, paddingVertical: 20 },
    legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 } as const,
    legendItem: { flexDirection: "row", alignItems: "center", gap: 4 } as const,
    legendDot: { width: 8, height: 8, borderRadius: 2 } as const,
    legendText: { fontSize: 10, color: colors.textMuted } as const,
  };
}
