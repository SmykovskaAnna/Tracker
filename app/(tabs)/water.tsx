import { useAppDispatch, useAppSelector } from "@/hooks/useAppDispatch";
import { useColors } from "@/hooks/useColors";
import {
    addWater,
    removeWater,
    setDailyGoal,
    setWaterReminder,
} from "@/store/waterSlice";
import { toDateString, todayString } from "@/utils/dateUtils";
import {
    cancelHabitReminder,
    requestPermissions,
    scheduleHabitReminder,
} from "@/utils/notifications";
import React, { useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    useWindowDimensions,
    View,
} from "react-native";

const QUICK_AMOUNTS = [150, 250, 350, 500];

export default function WaterScreen() {
  const dispatch = useAppDispatch();
  const { logs, dailyGoal, reminderEnabled } = useAppSelector((s) => s.water);
  const isDark = useAppSelector((s) => s.settings.darkMode);
  const C = useColors();
  const { width } = useWindowDimensions();
  const CIRCLE_SIZE = Math.min(width * 0.42, 180);
  const CHART_HEIGHT = Math.min(width * 0.28, 110);
  const WATER_BLUE = isDark ? "#5B9BD5" : "#3B82F6";
  const WATER_BG = isDark ? "#1A2A3A" : "#DBEAFE";

  const today = todayString();
  const todayAmount = logs.find((l) => l.date === today)?.amount ?? 0;
  const progress = Math.min(todayAmount / dailyGoal, 1);
  const progressPct = Math.round(progress * 100);

  const [customAmount, setCustomAmount] = useState("");
  const [editGoal, setEditGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(dailyGoal));

  function handleAdd(amount: number) {
    dispatch(addWater({ date: today, amount }));
  }

  function handleRemove(amount: number) {
    if (todayAmount <= 0) return;
    dispatch(removeWater({ date: today, amount }));
  }

  function handleCustomAdd() {
    const val = parseInt(customAmount);
    if (!val || val <= 0 || val > 5000) {
      setCustomAmount("");
      return;
    }
    dispatch(addWater({ date: today, amount: val }));
    setCustomAmount("");
  }

  function handleSaveGoal() {
    const val = parseInt(goalInput);
    if (!val || val < 100 || val > 10000) {
      Alert.alert("Invalid goal", "Please enter a value between 100 and 10 000 ml.");
      return;
    }
    dispatch(setDailyGoal(val));
    setEditGoal(false);
  }

  async function handleReminderToggle(val: boolean) {
    if (val) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          "Permission required",
          "Please enable notifications in your device settings to use reminders.",
        );
        return;
      }
      await scheduleHabitReminder("water-reminder", "Drink water! 💧", "10:00");
    } else {
      await cancelHabitReminder("water-reminder");
    }
    dispatch(setWaterReminder(val));
  }

  const last7: { date: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = toDateString(d);
    const amount = logs.find((l) => l.date === dateStr)?.amount ?? 0;
    last7.push({ date: dateStr, amount });
  }
  const maxAmount = Math.max(...last7.map((d) => d.amount), dailyGoal);

  function displayAmount(ml: number) {
    return ml >= 1000 ? `${(ml / 1000).toFixed(1)}L` : `${ml}ml`;
  }

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 16,
      marginBottom: 16,
      gap: 10,
    },
    screenTitle: { fontSize: 26, fontWeight: "700", color: C.text },
    doneBadge: {
      backgroundColor: C.success + "22",
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: C.success,
    },
    doneBadgeText: {
      fontSize: 12,
      fontWeight: "800",
      color: C.success,
      letterSpacing: 0.5,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: C.text,
      paddingHorizontal: 20,
      marginBottom: 10,
      marginTop: 4,
    },
    quickRow: {
      flexDirection: "row",
      paddingHorizontal: 20,
      gap: 8,
      marginBottom: 12,
    },
    quickBtn: {
      flex: 1,
      backgroundColor: C.card,
      borderRadius: 14,
      paddingVertical: 12,
      alignItems: "center",
      shadowColor: "#000",
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
      borderWidth: 1,
      borderColor: WATER_BLUE + "55",
    },
    quickEmoji: { fontSize: 20, marginBottom: 3 },
    quickAmount: { fontSize: 12, fontWeight: "600", color: WATER_BLUE },
    customRow: {
      flexDirection: "row",
      paddingHorizontal: 20,
      gap: 8,
      marginBottom: 16,
    },
    customInput: {
      flex: 1,
      backgroundColor: C.card,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 15,
      color: C.text,
      borderWidth: 1,
      borderColor: C.border,
    },
    customAddBtn: {
      backgroundColor: WATER_BLUE,
      borderRadius: 12,
      paddingHorizontal: 16,
      justifyContent: "center",
    },
    customAddText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    undoBtn: {
      backgroundColor: C.danger + "22",
      borderRadius: 12,
      paddingHorizontal: 12,
      justifyContent: "center",
    },
    undoText: { color: C.danger, fontWeight: "700", fontSize: 14 },
    settingCard: {
      backgroundColor: C.card,
      marginHorizontal: 20,
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      shadowColor: "#000",
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 1,
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    settingLabel: { fontSize: 15, fontWeight: "600", color: C.text },
    settingValue: { fontSize: 13, color: C.textSecondary, marginTop: 2 },
    editLink: { fontSize: 14, color: C.primary, fontWeight: "600" },
    goalEditRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 10,
      gap: 8,
    },
    goalInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: C.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      fontSize: 15,
      color: C.text,
    },
    goalUnit: { fontSize: 14, color: C.textSecondary },
    goalSaveBtn: {
      backgroundColor: C.primary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
    },
    goalSaveText: { color: "#fff", fontWeight: "600", fontSize: 14 },
    reminderSub: { fontSize: 12, color: C.textSecondary, marginTop: 2 },
    chartCard: {
      backgroundColor: C.card,
      marginHorizontal: 20,
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      shadowColor: "#000",
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 1,
    },
    chart: {
      flexDirection: "row",
      alignItems: "flex-end",
      height: CHART_HEIGHT,
      gap: 6,
      marginBottom: 6,
    },
    chartCol: {
      flex: 1,
      alignItems: "center",
      height: "100%",
      justifyContent: "flex-end",
    },
    chartAmount: { fontSize: 8, color: C.textSecondary, marginBottom: 2 },
    barTrack: {
      width: "80%",
      height: CHART_HEIGHT * 0.73,
      justifyContent: "flex-end",
      position: "relative",
    },
    barFill: { width: "100%", borderRadius: 4, minHeight: 2 },
    goalLine: {
      position: "absolute",
      left: 0,
      right: 0,
      height: 1.5,
      backgroundColor: C.accent,
      opacity: 0.6,
    },
    chartDay: { fontSize: 11, color: C.textSecondary, marginTop: 4 },
    chartDayToday: { color: WATER_BLUE, fontWeight: "700" },
    chartLegend: { fontSize: 10, color: C.textSecondary, textAlign: "center" },
    progressSection: {
      alignItems: "center",
      marginBottom: 20,
      paddingHorizontal: 20,
    },
    circleContainer: {
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      borderRadius: CIRCLE_SIZE / 2,
      backgroundColor: WATER_BG,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
      shadowColor: WATER_BLUE,
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 4,
    },
    ringFill: { alignItems: "center" },
    circleAmount: { fontSize: 24, fontWeight: "800", color: WATER_BLUE },
    circleGoal: { fontSize: 12, color: WATER_BLUE + "AA", marginTop: 2 },
    circlePct: {
      fontSize: 18,
      fontWeight: "700",
      color: WATER_BLUE,
      marginTop: 4,
    },
    progressBarOuter: {
      width: "100%",
      height: 10,
      backgroundColor: WATER_BG,
      borderRadius: 5,
      marginBottom: 6,
    },
    progressBarInner: {
      height: "100%",
      backgroundColor: WATER_BLUE,
      borderRadius: 5,
    },
    progressLabel: { fontSize: 14, color: WATER_BLUE, fontWeight: "500" },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <Text style={styles.screenTitle}>Water Tracker 💧</Text>
          {todayAmount >= dailyGoal && (
            <View style={styles.doneBadge}>
              <Text style={styles.doneBadgeText}>✓ DONE</Text>
            </View>
          )}
        </View>

        <View style={styles.progressSection}>
          <View style={styles.circleContainer}>
            <View style={styles.ringFill}>
              <Text style={styles.circleAmount}>
                {displayAmount(todayAmount)}
              </Text>
              <Text style={styles.circleGoal}>
                of {displayAmount(dailyGoal)}
              </Text>
              <Text style={styles.circlePct}>{progressPct}%</Text>
            </View>
          </View>
          <View style={styles.progressBarOuter}>
            <View
              style={[styles.progressBarInner, { width: `${progressPct}%` }]}
            />
          </View>
          <Text style={styles.progressLabel}>
            {progressPct >= 100
              ? "🎉 Daily goal reached!"
              : `${displayAmount(dailyGoal - todayAmount)} remaining`}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Quick Add</Text>
        <View style={styles.quickRow}>
          {QUICK_AMOUNTS.map((amt) => (
            <Pressable
              key={amt}
              style={styles.quickBtn}
              onPress={() => handleAdd(amt)}
            >
              <Text style={styles.quickEmoji}>💧</Text>
              <Text style={styles.quickAmount}>{amt}ml</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.customRow}>
          <TextInput
            style={styles.customInput}
            placeholder="Custom ml..."
            value={customAmount}
            onChangeText={setCustomAmount}
            keyboardType="numeric"
            returnKeyType="done"
            onSubmitEditing={handleCustomAdd}
            placeholderTextColor={C.textSecondary}
          />
          <Pressable style={styles.customAddBtn} onPress={handleCustomAdd}>
            <Text style={styles.customAddText}>Add</Text>
          </Pressable>
          <Pressable style={styles.undoBtn} onPress={() => handleRemove(250)}>
            <Text style={styles.undoText}>−250</Text>
          </Pressable>
        </View>

        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Daily Goal</Text>
              <Text style={styles.settingValue}>
                {displayAmount(dailyGoal)}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setGoalInput(String(dailyGoal));
                setEditGoal(!editGoal);
              }}
            >
              <Text style={styles.editLink}>
                {editGoal ? "Cancel" : "Edit"}
              </Text>
            </Pressable>
          </View>
          {editGoal && (
            <View style={styles.goalEditRow}>
              <TextInput
                style={styles.goalInput}
                value={goalInput}
                onChangeText={setGoalInput}
                keyboardType="numeric"
                placeholder="ml"
                placeholderTextColor={C.textSecondary}
                autoFocus
              />
              <Text style={styles.goalUnit}>ml</Text>
              <Pressable style={styles.goalSaveBtn} onPress={handleSaveGoal}>
                <Text style={styles.goalSaveText}>Save</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Daily Reminder</Text>
              <Text style={styles.reminderSub}>
                Remind me to drink water at 10:00
              </Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={handleReminderToggle}
              trackColor={{ true: WATER_BLUE }}
              thumbColor={Platform.OS === "android" ? C.card : undefined}
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Last 7 Days</Text>
        <View style={styles.chartCard}>
          <View style={styles.chart}>
            {last7.map(({ date, amount }) => {
              const barH =
                maxAmount > 0
                  ? (amount / maxAmount) * (CHART_HEIGHT * 0.73)
                  : 0;
              const isToday = date === today;
              const reached = amount >= dailyGoal;
              return (
                <View key={date} style={styles.chartCol}>
                  <Text style={styles.chartAmount}>
                    {amount > 0
                      ? amount >= 1000
                        ? `${(amount / 1000).toFixed(1)}`
                        : `${amount}`
                      : ""}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: barH,
                          backgroundColor: reached ? C.success : WATER_BLUE,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.goalLine,
                        {
                          bottom:
                            maxAmount > 0 ? (dailyGoal / maxAmount) * 80 : 80,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.chartDay, isToday && styles.chartDayToday]}
                  >
                    {new Date(date + "T00:00").toLocaleDateString("en-US", {
                      weekday: "narrow",
                    })}
                  </Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.chartLegend}>
            - Goal line · Green = reached goal
          </Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
