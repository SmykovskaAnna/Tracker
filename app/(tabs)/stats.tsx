import { useAppDispatch, useAppSelector } from "@/hooks/useAppDispatch";
import { useColors } from "@/hooks/useColors";
import { deleteHabit, toggleCompletion } from "@/store/habitsSlice";
import { calcStreak, toDateString, todayString } from "@/utils/dateUtils";
import { cancelHabitReminder } from "@/utils/notifications";
import * as Haptics from "expo-haptics";
import React, { memo, useCallback, useRef, useState } from "react";
import {
    Animated,
    Pressable,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 0; i <= 6; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(toDateString(d));
  }
  return days;
}

function formatHeaderDate(): string {
  const now = new Date();
  const weekday = now
    .toLocaleDateString("en-US", { weekday: "long" })
    .toUpperCase();
  const day = now.getDate();
  const month = now
    .toLocaleDateString("en-US", { month: "long" })
    .toUpperCase();
  return `${weekday}, ${day} ${month}`;
}

const HabitRow = memo(function HabitRow({
  habit,
  today,
  last7,
  onToggle,
  onDelete,
}: {
  habit: {
    id: string;
    name: string;
    emoji: string;
    color: string;
    completions: string[];
  };
  today: string;
  last7: string[];
  onToggle: () => void;
  onDelete: () => void;
}) {
  const swipeRef = useRef<Swipeable>(null);
  const done = habit.completions.includes(today);
  const streak = calcStreak(habit.completions);
  const C = useColors();

  const styles = StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: C.card,
      marginHorizontal: 16,
      marginBottom: 10,
      borderRadius: 18,
      padding: 16,
      shadowColor: "#000",
      shadowOpacity: 0.05,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    cardDone: { backgroundColor: C.primaryLight },
    iconBox: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    iconEmoji: { fontSize: 24 },
    info: { flex: 1 },
    habitName: {
      fontSize: 16,
      fontWeight: "700",
      color: C.text,
      marginBottom: 2,
    },
    habitNameDone: { color: C.primaryDark },
    streakText: { fontSize: 12, color: C.textSecondary, marginBottom: 8 },
    dots: { flexDirection: "row", gap: 5 },
    dot: { width: 20, height: 4, borderRadius: 2 },
    dotEmpty: { backgroundColor: C.border },
    circle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: C.border,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 12,
    },
    circleMark: { color: "#fff", fontSize: 14, fontWeight: "700" },
    deleteAction: {
      backgroundColor: C.danger,
      justifyContent: "center",
      alignItems: "center",
      width: 80,
      marginBottom: 10,
      borderRadius: 18,
      marginRight: 16,
    },
    deleteActionText: { fontSize: 22 },
    deleteActionLabel: {
      fontSize: 11,
      fontWeight: "700",
      color: "#fff",
      marginTop: 2,
    },
  });

  function renderRightActions(
    _: unknown,
    dragX: Animated.AnimatedInterpolation<number>,
  ) {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.7],
      extrapolate: "clamp",
    });
    return (
      <Pressable
        style={styles.deleteAction}
        onPress={() => {
          swipeRef.current?.close();
          onDelete();
        }}
      >
        <Animated.Text
          style={[styles.deleteActionText, { transform: [{ scale }] }]}
        >
          🗑️
        </Animated.Text>
        <Animated.Text
          style={[styles.deleteActionLabel, { transform: [{ scale }] }]}
        >
          Delete
        </Animated.Text>
      </Pressable>
    );
  }

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      overshootRight={false}
    >
      <Pressable
        style={[styles.card, done && styles.cardDone]}
        onPress={onToggle}
      >
        <View style={[styles.iconBox, { backgroundColor: habit.color + "22" }]}>
          <Text style={styles.iconEmoji}>{habit.emoji}</Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.habitName, done && styles.habitNameDone]}>
            {habit.name}
          </Text>
          <Text style={styles.streakText}>
            {streak > 0 ? `${streak} day streak` : "No streak yet"}
          </Text>
          <View style={styles.dots}>
            {last7.map((d) => (
              <View
                key={d}
                style={[
                  styles.dot,
                  habit.completions.includes(d)
                    ? { backgroundColor: habit.color }
                    : styles.dotEmpty,
                ]}
              />
            ))}
          </View>
        </View>
        <View
          style={[
            styles.circle,
            done && { borderColor: habit.color, backgroundColor: habit.color },
          ]}
        >
          {done && <Text style={styles.circleMark}>✓</Text>}
        </View>
      </Pressable>
    </Swipeable>
  );
});

export default function HabitsScreen() {
  const dispatch = useAppDispatch();
  const { habits, userName } = useAppSelector((s) => s.habits);
  const today = todayString();
  const last7 = getLast7Days();
  const [refreshing, setRefreshing] = useState(false);
  const C = useColors();

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    scroll: { paddingBottom: 20 },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 20,
    },
    headerDate: {
      fontSize: 11,
      fontWeight: "600",
      color: C.textSecondary,
      letterSpacing: 1.2,
    },
    headerTitle: {
      fontSize: 32,
      fontWeight: "800",
      color: C.text,
      letterSpacing: 1,
      marginTop: 2,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: C.primaryLight,
      borderWidth: 2,
      borderColor: C.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 18, fontWeight: "700", color: C.primary },
    empty: { paddingHorizontal: 24, paddingTop: 60, alignItems: "center" },
    emptyText: {
      fontSize: 14,
      color: C.textSecondary,
      textAlign: "center",
      fontStyle: "italic",
    },
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  function handleToggle(habitId: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch(toggleCompletion({ habitId, date: today }));
  }

  async function handleDelete(habit: { id: string; name: string }) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await cancelHabitReminder(habit.id);
    dispatch(deleteHabit(habit.id));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={C.primary}
            colors={[C.primary]}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerDate}>{formatHeaderDate()}</Text>
            <Text style={styles.headerTitle}>HABITS</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userName ? userName[0].toUpperCase() : "?"}
            </Text>
          </View>
        </View>

        {habits.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No habits yet- add them on the Home screen
            </Text>
          </View>
        ) : (
          habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              today={today}
              last7={last7}
              onToggle={() => handleToggle(habit.id)}
              onDelete={() => handleDelete(habit)}
            />
          ))
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
