import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "../lib/theme";

interface Props { soc: number; capacityKwh?: number; }

export function SocGauge({ soc, capacityKwh }: Props) {
  const { colors } = useTheme();
  const radius = 50;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const progress = (soc / 100) * circumference;
  const color = soc > 50 ? colors.battery : soc > 20 ? colors.warning : colors.danger;

  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={130} height={130} viewBox="0 0 130 130">
        <Circle cx={65} cy={65} r={radius} fill="none" strokeWidth={strokeWidth} stroke={colors.cardBorder} />
        <Circle cx={65} cy={65} r={radius} fill="none" strokeWidth={strokeWidth} stroke={color} strokeLinecap="round" strokeDasharray={`${circumference}`} strokeDashoffset={circumference - progress} rotation={-90} origin="65,65" />
      </Svg>
      <View style={{ position: "absolute", top: 45, alignItems: "center" }}>
        <Text style={{ fontSize: 22, fontWeight: "bold", color }}>{Math.round(soc)}%</Text>
        {capacityKwh !== undefined && capacityKwh > 0 && (
          <Text style={{ fontSize: 10, color: colors.textMuted }}>{capacityKwh.toFixed(1)} kWh</Text>
        )}
      </View>
      <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>Battery</Text>
    </View>
  );
}
