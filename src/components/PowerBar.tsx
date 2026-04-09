import { View, Text } from "react-native";
import { formatPower } from "../lib/formatters";
import { useTheme } from "../lib/theme";

interface Props { label: string; value: number; max: number; color: string; }

export function PowerBar({ label, value, max, color }: Props) {
  const { colors } = useTheme();
  const pct = Math.min(100, (Math.abs(value) / max) * 100);

  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 12, color: colors.textSecondary }}>{label}</Text>
        <Text style={{ fontSize: 12, fontWeight: "600", color: colors.text }}>{formatPower(value)}</Text>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.cardBorder }}>
        <View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: color }} />
      </View>
    </View>
  );
}
