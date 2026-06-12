import { AddHabitModal } from "@/components/AddHabitModal";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppDispatch";
import { useColors } from "@/hooks/useColors";
import {
    addHabit,
    deleteHabit,
    editHabit,
    Habit,
    toggleCompletion,
} from "@/store/habitsSlice";
import { addTask, deleteTask, toggleTask } from "@/store/tasksSlice";
import {
    calcStreak,
    getGreeting,
    toDateString,
    todayString,
} from "@/utils/dateUtils";
import {
    cancelHabitReminder,
    scheduleHabitReminder,
} from "@/utils/notifications";
import { isValidTime, sanitizeText } from "@/utils/sanitize";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    Animated,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";

// memo prevents re-rendering every TaskRow when unrelated state changes (e.g. typing in the task input).
const TaskRow = memo(function TaskRow({
  task,
  getDateLabel,
  onToggle,
  onDelete,
}: {
  task: {
    id: string;
    name: string;
    date: string;
    dueTime?: string;
    completed: boolean;
  };
  getDateLabel: (d: string) => string;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const swipeRef = useRef<Swipeable>(null);
  const C = useColors();

  function renderLeftActions(
    _: unknown,
    dragX: Animated.AnimatedInterpolation<number>,
  ) {
    const scale = dragX.interpolate({
      inputRange: [0, 80],
      outputRange: [0.7, 1],
      extrapolate: "clamp",
    });
    return (
      <Pressable
        style={{
          backgroundColor: C.success,
          justifyContent: "center",
          alignItems: "center",
          width: 80,
          marginBottom: 8,
          borderRadius: 14,
          marginLeft: 16,
        }}
        onPress={() => {
          swipeRef.current?.close();
          onToggle();
        }}
      >
        <Animated.Text style={[{ fontSize: 20 }, { transform: [{ scale }] }]}>
          ✓
        </Animated.Text>
        <Animated.Text
          style={[
            { fontSize: 11, fontWeight: "700", color: "#fff", marginTop: 2 },
            { transform: [{ scale }] },
          ]}
        >
          Done
        </Animated.Text>
      </Pressable>
    );
  }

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
        style={{
          backgroundColor: C.danger,
          justifyContent: "center",
          alignItems: "center",
          width: 80,
          marginBottom: 8,
          borderRadius: 14,
          marginRight: 16,
        }}
        onPress={() => {
          swipeRef.current?.close();
          onDelete();
        }}
      >
        <Animated.Text style={[{ fontSize: 20 }, { transform: [{ scale }] }]}>
          🗑️
        </Animated.Text>
        <Animated.Text
          style={[
            { fontSize: 11, fontWeight: "700", color: "#fff", marginTop: 2 },
            { transform: [{ scale }] },
          ]}
        >
          Delete
        </Animated.Text>
      </Pressable>
    );
  }

  return (
    <Swipeable
      ref={swipeRef}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
    >
      <Pressable
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: C.card,
          marginHorizontal: 16,
          marginBottom: 8,
          borderRadius: 14,
          paddingVertical: 12,
          paddingHorizontal: 14,
          shadowColor: "#000",
          shadowOpacity: 0.04,
          shadowRadius: 4,
          elevation: 1,
        }}
        onPress={onToggle}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flex: 1,
            marginRight: 8,
          }}
        >
          <Text
            style={{
              fontSize: 20,
              color: C.textSecondary,
              marginRight: 6,
              lineHeight: 22,
            }}
          >
            ·
          </Text>
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 5,
              borderWidth: 2,
              borderColor: task.completed ? C.success : C.border,
              backgroundColor: task.completed ? C.success : "transparent",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 10,
            }}
          >
            {task.completed && (
              <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>
                ✓
              </Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600",
                color: C.text,
                textDecorationLine: task.completed ? "line-through" : "none",
                opacity: task.completed ? 0.6 : 1,
              }}
              numberOfLines={1}
            >
              {task.name}
            </Text>
            <Text
              style={{ fontSize: 11, color: C.textSecondary, marginTop: 1 }}
            >
              {task.completed
                ? "Completed"
                : task.dueTime
                  ? `Due ${task.dueTime}`
                  : getDateLabel(task.date)}
            </Text>
          </View>
        </View>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
            backgroundColor: task.completed ? C.success + "22" : C.primaryLight,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              letterSpacing: 0.3,
              color: task.completed ? C.success : C.primary,
            }}
          >
            {task.completed ? "Done" : "Todo"}
          </Text>
        </View>
      </Pressable>
    </Swipeable>
  );
});

// memo prevents re-rendering every DashHabitRow when unrelated state changes (e.g. typing in the task input).
const DashHabitRow = memo(function DashHabitRow({
  habit,
  done,
  onToggle,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  done: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const swipeRef = useRef<Swipeable>(null);
  const C = useColors();

  function renderLeftActions(
    _: unknown,
    dragX: Animated.AnimatedInterpolation<number>,
  ) {
    const scale = dragX.interpolate({
      inputRange: [0, 80],
      outputRange: [0.7, 1],
      extrapolate: "clamp",
    });
    return (
      <Pressable
        style={{
          backgroundColor: C.primary,
          justifyContent: "center",
          alignItems: "center",
          width: 80,
          marginBottom: 8,
          borderRadius: 14,
          marginLeft: 16,
        }}
        onPress={() => {
          swipeRef.current?.close();
          onEdit();
        }}
      >
        <Animated.Text style={[{ fontSize: 18 }, { transform: [{ scale }] }]}>
          ✏️
        </Animated.Text>
        <Animated.Text
          style={[
            { fontSize: 11, fontWeight: "700", color: "#fff", marginTop: 2 },
            { transform: [{ scale }] },
          ]}
        >
          Edit
        </Animated.Text>
      </Pressable>
    );
  }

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
        style={{
          backgroundColor: C.danger,
          justifyContent: "center",
          alignItems: "center",
          width: 80,
          marginBottom: 8,
          borderRadius: 14,
          marginRight: 16,
        }}
        onPress={() => {
          swipeRef.current?.close();
          onDelete();
        }}
      >
        <Animated.Text style={[{ fontSize: 18 }, { transform: [{ scale }] }]}>
          🗑️
        </Animated.Text>
        <Animated.Text
          style={[
            { fontSize: 11, fontWeight: "700", color: "#fff", marginTop: 2 },
            { transform: [{ scale }] },
          ]}
        >
          Delete
        </Animated.Text>
      </Pressable>
    );
  }

  return (
    <Swipeable
      ref={swipeRef}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
    >
      <Pressable
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: C.card,
          marginHorizontal: 16,
          marginBottom: 8,
          borderRadius: 14,
          paddingVertical: 12,
          paddingHorizontal: 14,
          shadowColor: "#000",
          shadowOpacity: 0.04,
          shadowRadius: 4,
          elevation: 1,
        }}
        onPress={onToggle}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: habit.color + "22",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Text style={{ fontSize: 22 }}>{habit.emoji}</Text>
        </View>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: done ? habit.color : C.border,
            marginRight: 10,
          }}
        />
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: C.text,
              textDecorationLine: done ? "line-through" : "none",
              opacity: done ? 0.7 : 1,
            }}
            numberOfLines={1}
          >
            {habit.name}
          </Text>
          {habit.description ? (
            <Text
              style={{ fontSize: 11, color: C.textSecondary, marginTop: 1 }}
              numberOfLines={1}
            >
              {habit.description}
            </Text>
          ) : null}
        </View>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
            backgroundColor: done ? C.success + "22" : C.border,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              letterSpacing: 0.3,
              color: done ? C.success : C.textSecondary,
            }}
          >
            {done ? "Done" : "Today"}
          </Text>
        </View>
      </Pressable>
    </Swipeable>
  );
});

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { habits, userName } = useAppSelector((s) => s.habits);
  const tasks = useAppSelector((s) => s.tasks.tasks);
  const waterLogs = useAppSelector((s) => s.water.logs);
  const waterGoal = useAppSelector((s) => s.water.dailyGoal);
  const C = useColors();

  const taskInputRef = useRef<TextInput>(null);
  const [habitModalVisible, setHabitModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [newTaskText, setNewTaskText] = useState("");
  const [taskDueDate, setTaskDueDate] = useState(todayString());
  const [taskDueTime, setTaskDueTime] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [quote, setQuote] = useState<{
    content: string;
    author: string;
  } | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(true);
  const [taskFilter, setTaskFilter] = useState<"today" | "other">("today");

  useEffect(() => {
    fetchQuote();
  }, []);

  const FALLBACK_QUOTES = [
    {
      content: "Small steps every day lead to big results.",
      author: "Unknown",
    },
    {
      content:
        "You don't have to be great to start, but you have to start to be great.",
      author: "Zig Ziglar",
    },
    {
      content: "The secret of getting ahead is getting started.",
      author: "Mark Twain",
    },
    {
      content: "It always seems impossible until it's done.",
      author: "Nelson Mandela",
    },
    {
      content: "Discipline is the bridge between goals and accomplishment.",
      author: "Jim Rohn",
    },
    {
      content:
        "Success is the sum of small efforts repeated day in and day out.",
      author: "Robert Collier",
    },
    {
      content: "Don't watch the clock; do what it does. Keep going.",
      author: "Sam Levenson",
    },
    {
      content: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
    },
    {
      content: "Believe you can and you're halfway there.",
      author: "Theodore Roosevelt",
    },
    {
      content: "Your habits will determine your future.",
      author: "Jack Canfield",
    },
    {
      content:
        "We are what we repeatedly do. Excellence is not an act, but a habit.",
      author: "Aristotle",
    },
    {
      content:
        "The difference between who you are and who you want to be is what you do.",
      author: "Unknown",
    },
  ];

  const fetchQuote = useCallback(async () => {
    setQuoteLoading(true);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch("https://zenquotes.io/api/random", {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setQuote({ content: data[0].q, author: data[0].a });
    } catch {
      const idx = Math.floor(Math.random() * FALLBACK_QUOTES.length);
      setQuote(FALLBACK_QUOTES[idx]);
    } finally {
      setQuoteLoading(false);
    }
  }, []);

  const today = todayString();
  // useMemo avoids re-filtering the full tasks array on every render (e.g. every keystroke in the text input).
  const todayTasks = useMemo(
    () => tasks.filter((t) => t.date === today),
    [tasks, today],
  );
  const otherTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.date !== today)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [tasks, today],
  );
  const visibleTasks = taskFilter === "today" ? todayTasks : otherTasks;
  const completedTasks = useMemo(
    () => todayTasks.filter((t) => t.completed).length,
    [todayTasks],
  );
  const completedHabits = habits.filter((h) =>
    h.completions.includes(today),
  ).length;
  const todayWater = waterLogs.find((l) => l.date === today)?.amount ?? 0;
  const maxStreak = habits.reduce(
    (max, h) => Math.max(max, calcStreak(h.completions)),
    0,
  );

  async function handleHabitSave(
    data: Omit<Habit, "id" | "createdAt" | "completions">,
  ) {
    if (editingHabit) {
      dispatch(editHabit({ id: editingHabit.id, ...data }));
      if (data.reminderEnabled) {
        await scheduleHabitReminder(
          editingHabit.id,
          data.name,
          data.reminderTime,
        );
      } else {
        await cancelHabitReminder(editingHabit.id);
      }
    } else {
      const newId = Date.now().toString();
      dispatch(addHabit({ ...data, id: newId }));
      if (data.reminderEnabled) {
        await scheduleHabitReminder(newId, data.name, data.reminderTime);
      }
    }
  }

  function getDateLabel(dateStr: string): string {
    if (dateStr === today) return "Today";
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === toDateString(tomorrow)) return "Tomorrow";
    const [, m, d] = dateStr.split("-");
    return `${d}/${m}`;
  }

  function getDateOffset(offset: number): string {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return toDateString(d);
  }

  // Auto-insert colon so the user types "1430" and gets "14:30"- number-pad keyboard has no colon key.
  function handleTaskTimeChange(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) setTaskDueTime(digits);
    else setTaskDueTime(digits.slice(0, 2) + ":" + digits.slice(2));
  }

  function handleAddTask() {
    if (!newTaskText.trim()) return;
    const validTime =
      taskDueTime && isValidTime(taskDueTime) ? taskDueTime : undefined;
    dispatch(
      addTask({
        name: sanitizeText(newTaskText, 100),
        date: taskDueDate,
        dueTime: validTime,
      }),
    );
    setNewTaskText("");
    setTaskDueTime("");
    setTaskDueDate(today);
    setShowDatePicker(false);
    taskInputRef.current?.blur();
  }

  function handleToggleTask(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch(toggleTask(id));
  }

  function handleToggleHabit(habitId: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch(toggleCompletion({ habitId, date: today }));
  }

  function handleDeleteTask(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    dispatch(deleteTask(id));
  }

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    fetchQuote().finally(() => setRefreshing(false));
  }, [fetchQuote]);

  const greetingWord = getGreeting().toUpperCase();
  const waterLabel =
    todayWater >= 1000
      ? `${(todayWater / 1000).toFixed(1)}L`
      : `${todayWater}ml`;
  const goalLabel =
    waterGoal >= 1000 ? `${waterGoal / 1000}L` : `${waterGoal}ml`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={C.primary}
              colors={[C.primary]}
            />
          }
        >
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: 16,
            }}
          >
            <View>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: C.textSecondary,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                }}
              >
                {greetingWord} 👋
              </Text>
              <Text
                style={{
                  fontSize: 28,
                  fontWeight: "800",
                  color: C.text,
                  letterSpacing: 1,
                  marginTop: 2,
                }}
              >
                DASHBOARD
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <Pressable
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: C.primaryLight,
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() => router.push("/notifications")}
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={C.primary}
                />
              </Pressable>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: C.primaryLight,
                  borderWidth: 2,
                  borderColor: C.primary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontSize: 18, fontWeight: "700", color: C.primary }}
                >
                  {userName ? userName[0].toUpperCase() : "?"}
                </Text>
              </View>
            </View>
          </View>

          {/* Quote card */}
          <Pressable
            style={{
              marginHorizontal: 16,
              marginBottom: 20,
              backgroundColor: C.primaryLight,
              borderRadius: 18,
              padding: 16,
              borderWidth: 1.5,
              borderColor: C.primary + "44",
              shadowColor: C.primary,
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 2,
            }}
            onPress={fetchQuote}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 16, marginRight: 6 }}>✨</Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: 10,
                  fontWeight: "800",
                  color: C.primary,
                  letterSpacing: 1.5,
                }}
              >
                DAILY MOTIVATION
              </Text>
              <Ionicons name="sparkles-outline" size={16} color={C.primary} />
            </View>
            {quoteLoading ? (
              <Text
                style={{
                  fontSize: 13,
                  color: C.textSecondary,
                  fontStyle: "italic",
                }}
              >
                Loading inspiration...
              </Text>
            ) : (
              <>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: C.text,
                    lineHeight: 21,
                    marginBottom: 8,
                  }}
                >
                  "{quote?.content}"
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: C.primary,
                    textAlign: "right",
                  }}
                >
                  - {quote?.author}
                </Text>
              </>
            )}
          </Pressable>

          {/* Stats row */}
          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 16,
              gap: 8,
              marginBottom: 24,
            }}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: C.card,
                borderRadius: 16,
                padding: 12,
                shadowColor: "#000",
                shadowOpacity: 0.06,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: "700",
                  color: C.textSecondary,
                  letterSpacing: 1.2,
                  marginBottom: 4,
                }}
              >
                TASKS
              </Text>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: C.text,
                  lineHeight: 26,
                }}
              >
                {todayTasks.length}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: C.textSecondary,
                  marginTop: 2,
                  marginBottom: 6,
                }}
              >
                {completedTasks} done · {todayTasks.length - completedTasks}{" "}
                left
              </Text>
              <View
                style={{
                  height: 3,
                  backgroundColor: C.border,
                  borderRadius: 2,
                }}
              >
                <View
                  style={{
                    height: "100%",
                    backgroundColor: C.primary,
                    borderRadius: 2,
                    width: todayTasks.length
                      ? `${(completedTasks / todayTasks.length) * 100}%`
                      : "0%",
                  }}
                />
              </View>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: C.card,
                borderRadius: 16,
                padding: 12,
                shadowColor: "#000",
                shadowOpacity: 0.06,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: "700",
                  color: C.textSecondary,
                  letterSpacing: 1.2,
                  marginBottom: 4,
                }}
              >
                HABITS
              </Text>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: C.text,
                  lineHeight: 26,
                }}
              >
                {completedHabits}/{habits.length}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: C.textSecondary,
                  marginTop: 2,
                  marginBottom: 6,
                }}
              >
                {maxStreak > 0 ? `${maxStreak} streak` : "no streak"}
              </Text>
              <View
                style={{
                  height: 3,
                  backgroundColor: C.border,
                  borderRadius: 2,
                }}
              >
                <View
                  style={{
                    height: "100%",
                    backgroundColor: C.primary,
                    borderRadius: 2,
                    width: habits.length
                      ? `${(completedHabits / habits.length) * 100}%`
                      : "0%",
                  }}
                />
              </View>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: C.card,
                borderRadius: 16,
                padding: 12,
                shadowColor: "#000",
                shadowOpacity: 0.06,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
                borderWidth: todayWater >= waterGoal ? 1.5 : 0,
                borderColor:
                  todayWater >= waterGoal ? C.success : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: "700",
                  color: C.textSecondary,
                  letterSpacing: 1.2,
                  marginBottom: 4,
                }}
              >
                WATER
              </Text>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: C.text,
                  lineHeight: 26,
                }}
              >
                {waterLabel}
              </Text>
              {todayWater >= waterGoal ? (
                <View
                  style={{
                    backgroundColor: C.success + "22",
                    borderRadius: 6,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    alignSelf: "flex-start",
                    marginTop: 2,
                    marginBottom: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "800",
                      color: C.success,
                      letterSpacing: 0.5,
                    }}
                  >
                    ✓ DONE
                  </Text>
                </View>
              ) : (
                <Text
                  style={{
                    fontSize: 10,
                    color: C.textSecondary,
                    marginTop: 2,
                    marginBottom: 6,
                  }}
                >
                  Goal {goalLabel}
                </Text>
              )}
              <View
                style={{
                  height: 3,
                  backgroundColor: C.border,
                  borderRadius: 2,
                }}
              >
                <View
                  style={{
                    height: "100%",
                    backgroundColor:
                      todayWater >= waterGoal ? C.success : C.primary,
                    borderRadius: 2,
                    width: `${Math.min((todayWater / waterGoal) * 100, 100)}%`,
                  }}
                />
              </View>
            </View>
          </View>

          {/* Tasks section */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 20,
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: C.textSecondary,
                letterSpacing: 1.5,
              }}
            >
              TASKS
            </Text>
            <View
              style={{
                flexDirection: "row",
                backgroundColor: C.border,
                borderRadius: 10,
                padding: 2,
              }}
            >
              <Pressable
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 5,
                  borderRadius: 8,
                  backgroundColor:
                    taskFilter === "today" ? C.card : "transparent",
                }}
                onPress={() => setTaskFilter("today")}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: taskFilter === "today" ? C.primary : C.textSecondary,
                  }}
                >
                  Today {todayTasks.length > 0 ? `(${todayTasks.length})` : ""}
                </Text>
              </Pressable>
              <Pressable
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 5,
                  borderRadius: 8,
                  backgroundColor:
                    taskFilter === "other" ? C.card : "transparent",
                }}
                onPress={() => setTaskFilter("other")}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: taskFilter === "other" ? C.primary : C.textSecondary,
                  }}
                >
                  Other {otherTasks.length > 0 ? `(${otherTasks.length})` : ""}
                </Text>
              </Pressable>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 20,
              marginBottom: 10,
              gap: 8,
            }}
          >
            <TextInput
              ref={taskInputRef}
              style={{
                flex: 1,
                backgroundColor: C.card,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
                fontSize: 15,
                color: C.text,
                borderWidth: 1,
                borderColor: C.border,
              }}
              placeholder="Add a task..."
              placeholderTextColor={C.textSecondary}
              value={newTaskText}
              onChangeText={(t) => {
                setNewTaskText(t);
                if (t) setShowDatePicker(true);
              }}
              onFocus={() => setShowDatePicker(true)}
              returnKeyType="done"
              onSubmitEditing={handleAddTask}
            />
            <Pressable
              style={[
                {
                  backgroundColor: C.primary,
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                },
                !newTaskText.trim() && { opacity: 0.4 },
              ]}
              onPress={handleAddTask}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: 26,
                  lineHeight: 30,
                  fontWeight: "400",
                }}
              >
                +
              </Text>
            </Pressable>
          </View>

          {showDatePicker && (
            <View
              style={{
                marginHorizontal: 16,
                marginBottom: 10,
                backgroundColor: C.card,
                borderRadius: 14,
                padding: 12,
                borderWidth: 1,
                borderColor: C.border,
                gap: 10,
              }}
            >
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[0, 1, 2].map((offset) => {
                  const d = getDateOffset(offset);
                  const active = taskDueDate === d;
                  return (
                    <Pressable
                      key={offset}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 20,
                        borderWidth: 1.5,
                        borderColor: C.primary,
                        backgroundColor: active ? C.primary : C.primaryLight,
                      }}
                      onPress={() => setTaskDueDate(d)}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={12}
                        color={active ? "#fff" : C.primary}
                        style={{ marginRight: 4 }}
                      />
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "600",
                          color: active ? "#fff" : C.primary,
                        }}
                      >
                        {getDateLabel(d)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  paddingHorizontal: 4,
                }}
              >
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={C.textSecondary}
                />
                <TextInput
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: C.text,
                    paddingVertical: 4,
                    borderBottomWidth: 1,
                    borderColor: C.border,
                  }}
                  placeholder="Time  (e.g. 14:30)"
                  placeholderTextColor={C.textSecondary}
                  value={taskDueTime}
                  onChangeText={handleTaskTimeChange}
                  keyboardType="number-pad"
                  maxLength={5}
                />
              </View>
            </View>
          )}

          {visibleTasks.length === 0 ? (
            <View style={{ paddingHorizontal: 20, paddingVertical: 14 }}>
              <Text
                style={{
                  fontSize: 13,
                  color: C.textSecondary,
                  fontStyle: "italic",
                }}
              >
                {taskFilter === "today"
                  ? "No tasks for today- add one above"
                  : "No tasks for other days"}
              </Text>
            </View>
          ) : (
            visibleTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                getDateLabel={getDateLabel}
                onToggle={() => handleToggleTask(task.id)}
                onDelete={() => handleDeleteTask(task.id)}
              />
            ))
          )}

          {/* Habits section */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 20,
              marginBottom: 10,
              marginTop: 20,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: C.textSecondary,
                letterSpacing: 1.5,
              }}
            >
              HABITS · TODAY
            </Text>
            <Pressable
              style={{
                backgroundColor: C.primaryLight,
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 10,
              }}
              onPress={() => {
                setEditingHabit(null);
                setHabitModalVisible(true);
              }}
            >
              <Text
                style={{ fontSize: 13, fontWeight: "700", color: C.primary }}
              >
                + Add
              </Text>
            </Pressable>
          </View>

          {habits.length === 0 ? (
            <View style={{ paddingHorizontal: 20, paddingVertical: 14 }}>
              <Text
                style={{
                  fontSize: 13,
                  color: C.textSecondary,
                  fontStyle: "italic",
                }}
              >
                No habits yet- tap + Add
              </Text>
            </View>
          ) : (
            habits.map((habit) => {
              const done = habit.completions.includes(today);
              return (
                <DashHabitRow
                  key={habit.id}
                  habit={habit}
                  done={done}
                  onToggle={() => handleToggleHabit(habit.id)}
                  onEdit={() => {
                    setEditingHabit(habit);
                    setHabitModalVisible(true);
                  }}
                  onDelete={async () => {
                    await cancelHabitReminder(habit.id);
                    dispatch(deleteHabit(habit.id));
                  }}
                />
              );
            })
          )}

          <View style={{ height: 32 }} />
        </ScrollView>

        <AddHabitModal
          visible={habitModalVisible}
          onClose={() => setHabitModalVisible(false)}
          onSave={handleHabitSave}
          initial={editingHabit}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
