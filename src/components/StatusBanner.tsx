import { View, Text } from "react-native";
import type { LivePower, LiveEnergy } from "../hooks/use-live-data";
import { formatPower, formatEnergy } from "../lib/formatters";
import { useTheme } from "../lib/theme";

interface Props {
  power: LivePower;
  energy: LiveEnergy | null;
}

export function StatusBanner({ power, energy }: Props) {
  const { colors } = useTheme();

  const cards = [
    {
      label: "Solar", power: power.pvPowerW,
      status: power.pvPowerW > 10 ? "Generating" : "Idle",
      daily: energy ? formatEnergy(energy.pvGenerationKwh) : "--",
      color: colors.solar,
    },
    {
      label: "House", power: power.loadPowerW, status: "Consuming",
      daily: energy ? formatEnergy(energy.consumptionKwh) : "--",
      color: colors.house,
    },
    {
      label: "Battery", power: Math.abs(power.batteryPowerW),
      status: power.batteryPowerW > 50 ? `Charging ${power.batterySoc}%` :
              power.batteryPowerW < -50 ? `Discharging ${power.batterySoc}%` : `Idle ${power.batterySoc}%`,
      daily: energy ? `+${formatEnergy(energy.batteryChargeKwh)} / -${formatEnergy(energy.batteryDischargeKwh)}` : "--",
      color: colors.battery,
    },
    {
      label: "Grid", power: Math.abs(power.gridPowerW),
      status: power.gridPowerW > 50 ? "Importing" : power.gridPowerW < -50 ? "Exporting" : "Idle",
      daily: energy ? `${formatEnergy(energy.gridImportKwh)} in` : "--",
      color: colors.gridImport,
    },
  ];

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {cards.map((card) => (
        <View key={card.label} style={{ flex: 1, minWidth: "45%", backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: card.color + "40", padding: 12, alignItems: "center" }}>
          <Text style={{ fontSize: 20, fontWeight: "bold", color: card.color }}>{formatPower(card.power)}</Text>
          <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{card.label}</Text>
          <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{card.status}</Text>
          <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>{card.daily}</Text>
        </View>
      ))}
    </View>
  );
}
