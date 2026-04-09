import { ScrollView, Text, View, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch, apiPost } from "../../src/lib/api-client";
import { getApiUrlSync, setApiUrl } from "../../src/lib/api-config";
import { useTheme, type ThemePreference } from "../../src/lib/theme";

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function SettingsScreen() {
  const { colors, isDark, preference, setPreference } = useTheme();
  const [serverUrl, setServerUrl] = useState(getApiUrlSync());
  const [saved, setSaved] = useState(false);
  const [systemInfo, setSystemInfo] = useState<Record<string, any> | null>(null);
  const [solcastKey, setSolcastKey] = useState("");
  const [solcastSiteId, setSolcastSiteId] = useState("");
  const [solcastSaved, setSolcastSaved] = useState(false);

  useEffect(() => {
    apiFetch<Record<string, any>>("/api/system/info").then(setSystemInfo).catch(() => {});
    AsyncStorage.getItem("solcast_api_key").then((v) => v && setSolcastKey(v));
    AsyncStorage.getItem("solcast_site_id").then((v) => v && setSolcastSiteId(v));
  }, []);

  const saveUrl = async () => {
    await setApiUrl(serverUrl);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    apiFetch<Record<string, any>>("/api/system/info").then(setSystemInfo).catch(() => {});
  };

  const saveSolcast = async () => {
    await AsyncStorage.setItem("solcast_api_key", solcastKey);
    await AsyncStorage.setItem("solcast_site_id", solcastSiteId);
    try { await apiPost("/api/settings/solcast", { apiKey: solcastKey, siteId: solcastSiteId }); } catch {}
    setSolcastSaved(true);
    setTimeout(() => setSolcastSaved(false), 2000);
  };

  const inv = systemInfo?.inverter as Record<string, any> | undefined;
  const card = { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 } as const;
  const input = { backgroundColor: colors.inputBg, borderRadius: 8, borderWidth: 1, borderColor: colors.cardBorder, color: colors.text, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 } as const;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
      {/* Theme */}
      <View style={card}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>Appearance</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {THEME_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setPreference(opt.value)}
              style={{
                flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center",
                borderWidth: 1,
                borderColor: preference === opt.value ? colors.accent : colors.cardBorder,
                backgroundColor: preference === opt.value ? colors.accent + "20" : "transparent",
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: preference === opt.value ? colors.accent : colors.textSecondary }}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Server Connection */}
      <View style={card}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>Server Connection</Text>
        <Text style={{ fontSize: 10, color: colors.textMuted, marginBottom: 4 }}>Server URL</Text>
        <TextInput style={input} value={serverUrl} onChangeText={setServerUrl} placeholder="http://192.168.1.100:3002" placeholderTextColor={colors.textMuted} autoCapitalize="none" autoCorrect={false} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 }}>
          <TouchableOpacity style={{ backgroundColor: colors.accent, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 }} onPress={saveUrl}>
            <Text style={{ color: "white", fontWeight: "600", fontSize: 14 }}>Save</Text>
          </TouchableOpacity>
          {saved && <Text style={{ color: colors.battery, fontSize: 12 }}>Saved!</Text>}
        </View>
      </View>

      {/* System Info */}
      <View style={card}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>System Info</Text>
        {inv ? (
          <>
            <InfoRow c={colors} label="Model" value={inv.info?.model} />
            <InfoRow c={colors} label="Serial" value={inv.serial} />
            <InfoRow c={colors} label="Status" value={inv.status} />
            <InfoRow c={colors} label="Firmware" value={`ARM ${inv.firmware_version?.ARM} / DSP ${inv.firmware_version?.DSP}`} />
            <InfoRow c={colors} label="Max Charge" value={`${inv.info?.max_charge_rate} W`} />
            <InfoRow c={colors} label="Max Discharge" value={`${inv.info?.max_discharge_rate} W`} />
            <InfoRow c={colors} label="Battery Type" value={inv.info?.battery_type} />
            <InfoRow c={colors} label="Batteries" value={inv.connections?.batteries?.length} />
            {inv.connections?.batteries?.map((bat: any, i: number) => (
              <View key={i} style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.cardBorder }}>
                <Text style={{ fontSize: 11, color: colors.accent, fontWeight: "600", marginBottom: 4 }}>Pack {bat.module_number}: {bat.serial}</Text>
                <InfoRow c={colors} label="Capacity" value={`${bat.capacity?.full} Ah`} />
                <InfoRow c={colors} label="Health" value={`${Math.round((bat.capacity?.full / bat.capacity?.design) * 100)}%`} />
                <InfoRow c={colors} label="Cells" value={bat.cell_count} />
              </View>
            ))}
          </>
        ) : (
          <ActivityIndicator color={colors.accent} />
        )}
      </View>

      {/* Solar Forecasting */}
      <View style={card}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>Solar Forecasting</Text>
        <Text style={{ fontSize: 11, color: colors.textMuted, lineHeight: 16 }}>Solcast provides solar generation forecasts. Free tier: 10 API calls/day.</Text>
        <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 8, marginBottom: 4 }}>Solcast API Key</Text>
        <TextInput style={input} value={solcastKey} onChangeText={setSolcastKey} placeholder="Your Solcast API key" placeholderTextColor={colors.textMuted} autoCapitalize="none" autoCorrect={false} secureTextEntry />
        <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 8, marginBottom: 4 }}>Site ID</Text>
        <TextInput style={input} value={solcastSiteId} onChangeText={setSolcastSiteId} placeholder="e.g. fc7f-0659-4a40-f307" placeholderTextColor={colors.textMuted} autoCapitalize="none" autoCorrect={false} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 }}>
          <TouchableOpacity style={{ backgroundColor: colors.accent, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 }} onPress={saveSolcast}>
            <Text style={{ color: "white", fontWeight: "600", fontSize: 14 }}>Save</Text>
          </TouchableOpacity>
          {solcastSaved && <Text style={{ color: colors.battery, fontSize: 12 }}>Saved!</Text>}
        </View>
        <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 6, lineHeight: 16 }}>Forecast.Solar also runs automatically — no config needed.</Text>
      </View>

      {/* About */}
      <View style={card}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 10 }}>About</Text>
        <InfoRow c={colors} label="App" value="GivSelf Mobile" />
        <InfoRow c={colors} label="Version" value="0.1.0" />
        <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 8, lineHeight: 16 }}>
          Self-hosted home energy management. Connect to your GivSelf server to monitor and control your inverter.
        </Text>
      </View>
    </ScrollView>
  );
}

function InfoRow({ c, label, value }: { c: any; label: string; value: string | number | undefined }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: c.cardBorder }}>
      <Text style={{ fontSize: 13, color: c.textSecondary }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: "500", color: c.text }}>{value ?? "—"}</Text>
    </View>
  );
}
