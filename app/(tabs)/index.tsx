import { ScrollView, Text, View, ActivityIndicator } from "react-native";
import { useLiveData } from "../../src/hooks/use-live-data";
import { StatusBanner } from "../../src/components/StatusBanner";
import { SocGauge } from "../../src/components/SocGauge";
import { PowerBar } from "../../src/components/PowerBar";
import { EnergySummary } from "../../src/components/EnergySummary";
import { BoostControls } from "../../src/components/BoostControls";
import { useTheme } from "../../src/lib/theme";

export default function DashboardScreen() {
  const { power, energy, boostState, connected } = useLiveData();
  const { colors } = useTheme();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: connected ? colors.battery : colors.danger }} />
        <Text style={{ fontSize: 12, color: colors.textMuted }}>{connected ? "Connected" : "Disconnected"}</Text>
      </View>

      {!power ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 }}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={{ color: colors.textMuted, marginTop: 12 }}>Waiting for data...</Text>
        </View>
      ) : (
        <>
          <StatusBanner power={power} energy={energy} />

          <View style={{ backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14, alignItems: "center" }}>
            <SocGauge soc={power.batterySoc} capacityKwh={power.batterySocKwh} />
          </View>

          <View style={{ backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>Power</Text>
            <View style={{ gap: 10 }}>
              <PowerBar label="Solar" value={power.pvPowerW} max={5000} color={colors.solar} />
              <PowerBar label="Battery" value={power.batteryPowerW} max={3600} color={colors.battery} />
              <PowerBar label="Grid" value={power.gridPowerW} max={7000} color={colors.grid} />
              <PowerBar label="House" value={power.loadPowerW} max={5000} color={colors.house} />
            </View>
          </View>

          <BoostControls boostState={boostState} />

          {energy && (
            <View style={{ backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>Today&apos;s Energy</Text>
              <EnergySummary data={energy} />
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}
