import { View, Text } from "react-native";
import type { LiveEnergy } from "../hooks/use-live-data";
import { formatEnergy } from "../lib/formatters";
import { useTheme } from "../lib/theme";

interface Props { data: LiveEnergy; }

export function EnergySummary({ data }: Props) {
  const { colors } = useTheme();
  const items = [
    { label: "Solar Generation", value: data.pvGenerationKwh, color: colors.solar },
    { label: "Grid Import", value: data.gridImportKwh, color: colors.gridImport },
    { label: "Grid Export", value: data.gridExportKwh, color: colors.battery },
    { label: "Battery Charge", value: data.batteryChargeKwh, color: colors.house },
    { label: "Battery Discharge", value: data.batteryDischargeKwh, color: colors.pvToGrid },
    { label: "Consumption", value: data.consumptionKwh, color: "#A855F7" },
  ];

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {items.map((item) => (
        <View key={item.label} style={{ width: "31%", backgroundColor: colors.card, borderRadius: 8, borderWidth: 1, borderColor: colors.cardBorder, padding: 10 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted }}>{item.label}</Text>
          <Text style={{ fontSize: 16, fontWeight: "bold", marginTop: 2, color: item.color }}>{formatEnergy(item.value)}</Text>
        </View>
      ))}
    </View>
  );
}
