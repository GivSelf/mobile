import { View, Text, TouchableOpacity } from "react-native";
import { useState } from "react";
import { apiPost } from "../lib/api-client";
import type { BoostState } from "../hooks/use-live-data";
import { useTheme } from "../lib/theme";

interface Props { boostState: BoostState | null; }
const DURATIONS = [15, 30, 60];

export function BoostControls({ boostState }: Props) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);

  const startBoost = async (kind: "charge" | "export", minutes: number) => {
    setLoading(true);
    try { await apiPost(`/api/control/boost/${kind}`, { durationMinutes: minutes }); } catch {}
    setLoading(false);
  };
  const cancelBoost = async () => {
    setLoading(true);
    try { await apiPost("/api/control/boost/cancel"); } catch {}
    setLoading(false);
  };
  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  if (boostState?.active) {
    return (
      <View style={{ backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.warning + "60", padding: 14 }}>
        <Text style={{ fontSize: 14, color: colors.warning, fontWeight: "600" }}>Force {boostState.kind === "charge" ? "Charge" : "Export"} Active</Text>
        <Text style={{ fontSize: 32, fontWeight: "bold", color: colors.warning, marginVertical: 8 }}>{fmtTime(boostState.remainingSeconds)}</Text>
        <TouchableOpacity style={{ backgroundColor: colors.danger, borderRadius: 8, paddingVertical: 10, alignItems: "center" }} onPress={cancelBoost} disabled={loading}>
          <Text style={{ color: "white", fontWeight: "600" }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 }}>
      <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>Quick Actions</Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted, marginBottom: 6 }}>Force Charge</Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {DURATIONS.map((d) => (
              <TouchableOpacity key={d} style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center", backgroundColor: colors.battery }} onPress={() => startBoost("charge", d)} disabled={loading}>
                <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>{d}m</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted, marginBottom: 6 }}>Force Export</Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {DURATIONS.map((d) => (
              <TouchableOpacity key={d} style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center", backgroundColor: colors.pvToGrid }} onPress={() => startBoost("export", d)} disabled={loading}>
                <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>{d}m</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
