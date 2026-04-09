import { ScrollView, Text, View, TouchableOpacity, TextInput, Switch, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { apiFetch, apiPut, apiPost } from "../../src/lib/api-client";
import { useTheme } from "../../src/lib/theme";

interface TimeSlot {
  start: string;
  end: string;
  targetSoc: number;
}

interface ScheduleState {
  chargeEnabled: boolean;
  dischargeEnabled: boolean;
  chargeSlots: TimeSlot[];
  dischargeSlots: TimeSlot[];
  chargeTargetSoc: number;
  batteryReserveSoc: number;
  batteryMode: number;
}

const MODES = [
  { value: 1, label: "ECO", desc: "Match demand" },
  { value: 2, label: "Timed Demand", desc: "Scheduled discharge" },
  { value: 3, label: "Timed Export", desc: "Export to grid" },
];

const EMPTY_SLOT: TimeSlot = { start: "00:00", end: "00:00", targetSoc: 100 };

function isSlotActive(slot: TimeSlot): boolean {
  return slot.start !== "00:00" || slot.end !== "00:00";
}

function SlotRow({ slot, index, type, schedule, setSchedule, save, saving }: {
  slot: TimeSlot;
  index: number;
  type: "charge" | "discharge";
  schedule: ScheduleState;
  setSchedule: (s: ScheduleState) => void;
  save: (fn: () => Promise<unknown>) => Promise<void>;
  saving: boolean;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const slotsKey = type === "charge" ? "chargeSlots" : "dischargeSlots";
  const active = isSlotActive(slot);

  const updateSlot = (field: keyof TimeSlot, value: string | number) => {
    const slots = [...schedule[slotsKey]];
    slots[index] = { ...slot, [field]: value };
    setSchedule({ ...schedule, [slotsKey]: slots });
  };

  return (
    <View style={[styles.slotRow, !active && index > 0 && { opacity: 0.4 }]}>
      <Text style={styles.slotIndex}>{index + 1}</Text>
      <View style={styles.slotField}>
        <TextInput
          style={styles.input}
          value={slot.start}
          onChangeText={(v) => updateSlot("start", v)}
          placeholder="HH:MM"
          placeholderTextColor={colors.textMuted}
        />
      </View>
      <View style={styles.slotField}>
        <TextInput
          style={styles.input}
          value={slot.end}
          onChangeText={(v) => updateSlot("end", v)}
          placeholder="HH:MM"
          placeholderTextColor={colors.textMuted}
        />
      </View>
      <View style={{ width: 50 }}>
        <TextInput
          style={styles.input}
          value={String(slot.targetSoc)}
          onChangeText={(v) => updateSlot("targetSoc", parseInt(v) || 0)}
          keyboardType="numeric"
          placeholder="%"
          placeholderTextColor={colors.textMuted}
        />
      </View>
      <TouchableOpacity
        style={styles.saveBtn}
        onPress={() => save(() => apiPut(`/api/schedules/${type}/${index}`, { slot: schedule[slotsKey][index] }))}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
}

function SlotGroup({ title, type, schedule, setSchedule, save, saving }: {
  title: string;
  type: "charge" | "discharge";
  schedule: ScheduleState;
  setSchedule: (s: ScheduleState) => void;
  save: (fn: () => Promise<unknown>) => Promise<void>;
  saving: boolean;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
  const slotsKey = type === "charge" ? "chargeSlots" : "dischargeSlots";
  const enabledKey = type === "charge" ? "chargeEnabled" : "dischargeEnabled";
  const slots = schedule[slotsKey];
  const visibleSlots = expanded ? slots : slots.slice(0, 1);
  const activeCount = slots.filter(isSlotActive).length;

  return (
    <View style={styles.card}>
      <View style={styles.slotHeader}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Switch
          value={schedule[enabledKey]}
          onValueChange={(v) => {
            setSchedule({ ...schedule, [enabledKey]: v });
            save(() => apiPut(`/api/schedules/${type}/enable`, { enabled: v }));
          }}
          trackColor={{ true: colors.accent }}
        />
      </View>

      {/* Column headers */}
      <View style={styles.slotRow}>
        <Text style={[styles.slotIndex, { color: colors.textMuted }]}>#</Text>
        <View style={styles.slotField}><Text style={styles.colHeader}>Start</Text></View>
        <View style={styles.slotField}><Text style={styles.colHeader}>End</Text></View>
        <View style={{ width: 50 }}><Text style={styles.colHeader}>SOC</Text></View>
        <View style={{ width: 52 }} />
      </View>

      {visibleSlots.map((slot, i) => (
        <SlotRow
          key={i}
          slot={slot}
          index={i}
          type={type}
          schedule={schedule}
          setSchedule={setSchedule}
          save={save}
          saving={saving}
        />
      ))}

      {slots.length > 1 && (
        <TouchableOpacity onPress={() => setExpanded(!expanded)} style={styles.expandBtn}>
          <Text style={styles.expandText}>
            {expanded
              ? "Hide additional slots"
              : `Show ${slots.length - 1} other slots (${Math.max(0, activeCount - 1)} active)`}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function SchedulesScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const [schedule, setSchedule] = useState<ScheduleState | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<ScheduleState>("/api/schedules").then((data) => {
      while (data.chargeSlots.length < 10) data.chargeSlots.push({ ...EMPTY_SLOT });
      while (data.dischargeSlots.length < 10) data.dischargeSlots.push({ ...EMPTY_SLOT, targetSoc: 10 });
      setSchedule(data);
    }).catch(console.error);
  }, []);

  const save = async (fn: () => Promise<unknown>) => {
    setSaving(true);
    try {
      await fn();
      const updated = await apiFetch<ScheduleState>("/api/schedules");
      while (updated.chargeSlots.length < 10) updated.chargeSlots.push({ ...EMPTY_SLOT });
      while (updated.dischargeSlots.length < 10) updated.dischargeSlots.push({ ...EMPTY_SLOT, targetSoc: 10 });
      setSchedule(updated);
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  if (!schedule) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Battery Mode */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Battery Mode</Text>
        <View style={styles.modeRow}>
          {MODES.map((m) => (
            <TouchableOpacity
              key={m.value}
              style={[styles.modeBtn, schedule.batteryMode === m.value && styles.modeBtnActive]}
              onPress={() => {
                setSchedule({ ...schedule, batteryMode: m.value });
                save(() => apiPut("/api/schedules/mode", { mode: m.value }));
              }}
            >
              <Text style={[styles.modeLabel, schedule.batteryMode === m.value && styles.modeLabelActive]}>{m.label}</Text>
              <Text style={styles.modeDesc}>{m.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <SlotGroup title="Charge Schedule" type="charge" schedule={schedule} setSchedule={setSchedule} save={save} saving={saving} />
      <SlotGroup title="Discharge Schedule" type="discharge" schedule={schedule} setSchedule={setSchedule} save={save} saving={saving} />

      {/* Battery Limits */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Battery Limits</Text>
        <View style={styles.limitRow}>
          <Text style={styles.fieldLabel}>Reserve SOC: {schedule.batteryReserveSoc}%</Text>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => save(() => apiPost("/api/control/reserve", { socPercent: schedule.batteryReserveSoc }))}
          >
            <Text style={styles.saveBtnText}>Set</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.limitRow}>
          <Text style={styles.fieldLabel}>Charge Target: {schedule.chargeTargetSoc}%</Text>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => save(() => apiPost("/api/control/target", { socPercent: schedule.chargeTargetSoc }))}
          >
            <Text style={styles.saveBtnText}>Set</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function useStyles() {
  const { colors } = useTheme();
  return {
    container: { flex: 1, backgroundColor: colors.bg } as const,
    content: { padding: 16, gap: 12, paddingBottom: 32 } as const,
    loading: { flex: 1, backgroundColor: colors.bg, justifyContent: "center" as const, alignItems: "center" as const },
    card: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, padding: 14 } as const,
    cardTitle: { fontSize: 16, fontWeight: "600" as const, color: colors.text, marginBottom: 8 },
    modeRow: { flexDirection: "row", gap: 8 } as const,
    modeBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: colors.cardBorder } as const,
    modeBtnActive: { borderColor: colors.accent, backgroundColor: colors.accent + "20" } as const,
    modeLabel: { fontSize: 12, fontWeight: "600" as const, color: colors.textSecondary },
    modeLabelActive: { color: colors.accent } as const,
    modeDesc: { fontSize: 9, color: colors.textMuted, marginTop: 2 } as const,
    slotHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 } as const,
    slotRow: { flexDirection: "row", gap: 6, alignItems: "center", marginBottom: 6 } as const,
    slotIndex: { width: 16, fontSize: 11, color: colors.textMuted, textAlign: "center" as const },
    slotField: { flex: 1 } as const,
    colHeader: { fontSize: 9, color: colors.textMuted } as const,
    fieldLabel: { fontSize: 12, color: colors.textSecondary } as const,
    input: { backgroundColor: colors.inputBg, borderRadius: 6, borderWidth: 1, borderColor: colors.cardBorder, color: colors.text, paddingHorizontal: 8, paddingVertical: 6, fontSize: 13 } as const,
    saveBtn: { backgroundColor: colors.accent, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 8 } as const,
    saveBtnText: { color: "white", fontSize: 11, fontWeight: "600" as const },
    expandBtn: { marginTop: 8 } as const,
    expandText: { fontSize: 12, color: colors.accent } as const,
    limitRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 } as const,
  };
}
