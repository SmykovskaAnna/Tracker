import { useAppDispatch, useAppSelector } from "@/hooks/useAppDispatch";
import { useColors } from "@/hooks/useColors";
import { setUserName } from "@/store/habitsSlice";
import { toggleDarkMode } from "@/store/settingsSlice";
import { toDateString, todayString } from "@/utils/dateUtils";
import { sanitizeText } from "@/utils/sanitize";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const XP_PER_COMPLETION = 10;
const XP_PER_LEVEL = 500;

function calcXP(
  totalCompletions: number,
  totalTasks: number,
  waterDaysCount: number,
) {
  return (
    totalCompletions * XP_PER_COMPLETION + totalTasks * 5 + waterDaysCount * 8
  );
}

function xpLevel(xp: number) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function xpForNextLevel(xp: number) {
  const level = xpLevel(xp);
  return level * XP_PER_LEVEL;
}

function calcCurrentStreak(completions: string[]) {
  if (!completions.length) return 0;
  const set = new Set(completions);
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (set.has(toDateString(d))) streak++;
    else break;
  }
  return streak;
}

function MenuRow({
  icon,
  label,
  onPress,
  danger,
  C,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  danger?: boolean;
  C: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 14,
      }}
      onPress={onPress}
    >
      <Ionicons
        name={icon}
        size={20}
        color={danger ? C.danger : C.textSecondary}
        style={{ marginRight: 14, width: 22 }}
      />
      <Text
        style={{
          flex: 1,
          fontSize: 15,
          fontWeight: "500",
          color: danger ? C.danger : C.text,
        }}
      >
        {label}
      </Text>
      {!danger && (
        <Ionicons name="chevron-forward" size={16} color={C.textSecondary} />
      )}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { habits, userName, userAvatar } = useAppSelector((s) => s.habits);
  const { dailyGoal } = useAppSelector((s) => s.water);
  const waterLogs = useAppSelector((s) => s.water.logs);
  const tasks = useAppSelector((s) => s.tasks.tasks);
  const isDark = useAppSelector((s) => s.settings.darkMode);
  const C = useColors();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(userName);

  const today = todayString();

  const totalCompletions = habits.reduce(
    (sum, h) => sum + h.completions.length,
    0,
  );
  const totalTasksDone = tasks.filter((t) => t.completed).length;
  const waterDays = waterLogs.filter((l) => l.amount >= dailyGoal).length;
  const totalXP = calcXP(totalCompletions, totalTasksDone, waterDays);
  const level = xpLevel(totalXP);
  const nextLevelXP = xpForNextLevel(totalXP);
  const xpProgress = totalXP / nextLevelXP;
  const xpLeft = nextLevelXP - totalXP;

  const maxHabitStreak = habits.reduce(
    (max, h) => Math.max(max, calcCurrentStreak(h.completions)),
    0,
  );

  const badges = [
    {
      key: "habit",
      icon: "🔥",
      title: "Habit Master",
      sub: `${maxHabitStreak} day streak`,
      color: C.primary,
      unlocked: maxHabitStreak >= 3,
      progress: `${maxHabitStreak}/3 days`,
      hint: "Complete any habit 3 days in a row",
    },
    {
      key: "water",
      icon: "💧",
      title: "Hydro Hero",
      sub: `${waterDays} days goal hit`,
      color: isDark ? "#5B9BD5" : "#3B82F6",
      unlocked: waterDays >= 3,
      progress: `${waterDays}/3 days`,
      hint: "Reach your water goal 3 days",
    },
    {
      key: "tasks",
      icon: "⚡",
      title: "Task Crusher",
      sub: `${totalTasksDone} tasks done`,
      color: C.accent,
      unlocked: totalTasksDone >= 5,
      progress: `${totalTasksDone}/5 tasks`,
      hint: "Complete 5 tasks total",
    },
  ];

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    hero: {
      alignItems: "center",
      paddingTop: 14,
      paddingBottom: 14,
      paddingHorizontal: 20,
      backgroundColor: C.card,
      marginBottom: 8,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    avatarCircle: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 2.5,
      borderColor: C.primary,
      backgroundColor: C.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: C.primary,
      shadowOpacity: 0.2,
      shadowRadius: 6,
      elevation: 3,
    },
    nameInput: {
      borderWidth: 1,
      borderColor: C.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 4,
      fontSize: 17,
      color: C.text,
      minWidth: 120,
      backgroundColor: C.bg,
    },
    heroStats: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: C.bg,
      borderRadius: 14,
      paddingVertical: 10,
      paddingHorizontal: 16,
    },
    heroStat: { flex: 1, alignItems: "center" },
    heroStatValue: { fontSize: 20, fontWeight: "800", color: C.text },
    heroStatLabel: {
      fontSize: 11,
      color: C.textSecondary,
      fontWeight: "500",
      marginTop: 2,
    },
    heroStatDivider: { width: 1, height: 28, backgroundColor: C.border },
    xpCard: {
      backgroundColor: C.card,
      marginHorizontal: 16,
      borderRadius: 14,
      padding: 12,
      marginBottom: 8,
      shadowColor: "#000",
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    xpBar: {
      height: 6,
      backgroundColor: C.border,
      borderRadius: 3,
      marginBottom: 4,
      overflow: "hidden",
    },
    xpFill: { height: "100%", backgroundColor: C.primary, borderRadius: 3 },
    badgesRow: {
      flexDirection: "row",
      marginHorizontal: 16,
      gap: 8,
      marginBottom: 8,
    },
    badgeCard: {
      flex: 1,
      backgroundColor: C.card,
      borderRadius: 14,
      padding: 8,
      alignItems: "center",
      shadowColor: "#000",
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
    },
    badgeIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 2,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 5,
    },
    badgeSub: {
      fontSize: 10,
      color: C.textSecondary,
      textAlign: "center",
      marginBottom: 3,
    },
    menuCard: {
      backgroundColor: C.card,
      marginHorizontal: 16,
      borderRadius: 16,
      paddingHorizontal: 4,
      shadowColor: "#000",
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 1,
    },
    divider: { height: 1, backgroundColor: C.border, marginHorizontal: 14 },
    avatarPickerRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 6,
      marginBottom: 10,
      paddingHorizontal: 10,
    },
    avatarPickerBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 2,
      borderColor: "transparent",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: C.bg,
    },
    avatarPickerBtnActive: {
      borderColor: C.primary,
      backgroundColor: C.primaryLight,
    },
  });

  function saveName() {
    if (nameInput.trim()) dispatch(setUserName(sanitizeText(nameInput, 30)));
    setEditingName(false);
  }

  function handleLogOut() {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: () => {} },
    ]);
  }

  function handleAppearance() {
    dispatch(toggleDarkMode());
  }

  async function handleExportData() {
    const habitLines = habits
      .map((h) => {
        const streak = calcCurrentStreak(h.completions);
        return `  • ${h.name}: ${h.completions.length} completions, ${streak} day streak`;
      })
      .join("\n");

    const taskLines = tasks
      .filter((t) => t.completed)
      .slice(0, 10)
      .map((t) => `  • ${t.name}`)
      .join("\n");
    const todayWater = waterLogs.find((l) => l.date === today)?.amount ?? 0;
    const waterDaysCount = waterLogs.filter(
      (l) => l.amount >= dailyGoal,
    ).length;

    const text = [
      "📊 TrackerApp- My Progress Report",
      "=".repeat(40),
      "",
      `👤 User: ${userName}`,
      `⚡ Level: ${level}  |  XP: ${totalXP}`,
      "",
      `🔥 Habits (${habits.length} total):`,
      habitLines || "  No habits yet",
      "",
      `✅ Tasks Completed: ${totalTasksDone}`,
      taskLines ? `Recent completions:\n${taskLines}` : "",
      "",
      `💧 Water Tracker:`,
      `  Today: ${todayWater >= 1000 ? (todayWater / 1000).toFixed(1) + "L" : todayWater + "ml"} / ${dailyGoal >= 1000 ? dailyGoal / 1000 + "L" : dailyGoal + "ml"} goal`,
      `  Days goal reached: ${waterDaysCount}`,
      "",
      `🏆 Badges: ${
        badges
          .filter((b) => b.unlocked)
          .map((b) => b.title)
          .join(", ") || "None yet"
      }`,
      "",
      `Exported on ${new Date().toLocaleDateString()}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await Share.share({ message: text, title: "My TrackerApp Progress" });
    } catch {
      Alert.alert("Export", "Could not share data.");
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <View style={styles.hero}>
          <View style={[styles.avatarCircle, { marginBottom: 8 }]}>
            <Text style={{ fontSize: 34, fontWeight: "800", color: C.primary }}>
              {userName ? userName[0].toUpperCase() : "?"}
            </Text>
          </View>

          {editingName ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <TextInput
                style={styles.nameInput}
                value={nameInput}
                onChangeText={setNameInput}
                autoFocus
                maxLength={30}
                returnKeyType="done"
                onSubmitEditing={saveName}
                placeholderTextColor={C.textSecondary}
              />
              <Pressable
                style={{
                  backgroundColor: C.primary,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 10,
                }}
                onPress={saveName}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Save</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => {
                setNameInput(userName);
                setEditingName(true);
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 2,
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: "800", color: C.text }}>
                {userName}
              </Text>
              <Ionicons
                name="create-outline"
                size={15}
                color={C.textSecondary}
                style={{ marginLeft: 6, marginTop: 1 }}
              />
            </Pressable>
          )}

          <Text
            style={{
              fontSize: 13,
              color: C.textSecondary,
              fontWeight: "500",
              marginBottom: 10,
            }}
          >
            Level {level} · Pro Tracker
          </Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{habits.length}</Text>
              <Text style={styles.heroStatLabel}>Habits</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{totalTasksDone}</Text>
              <Text style={styles.heroStatLabel}>Tasks Done</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{totalXP}</Text>
              <Text style={styles.heroStatLabel}>XP</Text>
            </View>
          </View>
        </View>

        <View style={styles.xpCard}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 7,
            }}
          >
            <View>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: C.textSecondary,
                  letterSpacing: 1.2,
                }}
              >
                LEVEL {level}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: C.text,
                  marginTop: 1,
                }}
              >
                ⚡ {xpLeft} XP to next level
              </Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: "700", color: C.text }}>
              {totalXP} / {nextLevelXP}
            </Text>
          </View>
          <View style={styles.xpBar}>
            <View
              style={[
                styles.xpFill,
                { width: `${Math.min(xpProgress * 100, 100)}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.badgesRow}>
          {badges.map((b) => (
            <Pressable
              key={b.key}
              style={[
                styles.badgeCard,
                { borderColor: b.color, borderWidth: b.unlocked ? 2 : 1 },
              ]}
              onPress={() =>
                Alert.alert(
                  b.unlocked ? `${b.title} 🏆` : b.title,
                  b.unlocked
                    ? `Achieved! ${b.sub}`
                    : `${b.hint}\n\nProgress: ${b.progress}`,
                )
              }
            >
              <View
                style={[
                  styles.badgeIconWrap,
                  { backgroundColor: b.color + "22", borderColor: b.color },
                ]}
              >
                <Text style={{ fontSize: 18 }}>{b.icon}</Text>
              </View>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  textAlign: "center",
                  marginBottom: 1,
                  color: b.color,
                }}
              >
                {b.title}
              </Text>
              <Text style={styles.badgeSub}>
                {b.unlocked ? b.sub : b.progress}
              </Text>
              {b.unlocked && (
                <View
                  style={{
                    borderRadius: 6,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    marginTop: 2,
                    backgroundColor: b.color + "22",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "800",
                      letterSpacing: 0.5,
                      color: b.color,
                    }}
                  >
                    Earned
                  </Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        <View style={styles.menuCard}>
          <MenuRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() => router.push("/notifications")}
            C={C}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="radio-button-on-outline"
            label="Progress"
            onPress={() => router.push("/(tabs)/stats")}
            C={C}
          />
          <View style={styles.divider} />
          <MenuRow
            icon={isDark ? "moon" : "sunny-outline"}
            label={`Appearance  (${isDark ? "Dark" : "Light"})`}
            onPress={handleAppearance}
            C={C}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="download-outline"
            label="Export Data"
            onPress={handleExportData}
            C={C}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="log-out-outline"
            label="Log Out"
            onPress={handleLogOut}
            danger
            C={C}
          />
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
