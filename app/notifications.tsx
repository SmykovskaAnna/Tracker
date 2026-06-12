import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Switch,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { editHabit } from '@/store/habitsSlice';
import { setWaterReminder, setWaterReminderTime } from '@/store/waterSlice';
import { scheduleHabitReminder, cancelHabitReminder, requestPermissions } from '@/utils/notifications';

function isValidTime(t: string) {
  if (!/^\d{1,2}:\d{2}$/.test(t)) return false;
  const [h, m] = t.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

async function ensurePermission(): Promise<boolean> {
  const ok = await requestPermissions();
  if (!ok) {
    Alert.alert('Permission Denied', 'Please enable notifications in your device Settings.');
  }
  return ok;
}

export default function NotificationsScreen() {
  const dispatch = useAppDispatch();
  const { habits } = useAppSelector((s) => s.habits);
  const waterReminder = useAppSelector((s) => s.water.reminderEnabled);
  const waterReminderTime = useAppSelector((s) => s.water.reminderTime);
  const C = useColors();
  const isDark = useAppSelector((s) => s.settings.darkMode);
  const WATER_BLUE = isDark ? '#5B9BD5' : '#3B82F6';

  // id of habit whose time is being edited, or 'water' for water reminder
  const [editingId, setEditingId] = useState<string | null>(null);
  const [timeInput, setTimeInput] = useState('');

  function handleTimeChange(val: string) {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) {
      setTimeInput(digits);
    } else {
      setTimeInput(digits.slice(0, 2) + ':' + digits.slice(2));
    }
  }

  async function toggleHabitReminder(habit: typeof habits[0]) {
    const next = !habit.reminderEnabled;
    if (next) {
      const ok = await ensurePermission();
      if (!ok) return;
      await scheduleHabitReminder(habit.id, habit.name, habit.reminderTime);
    } else {
      await cancelHabitReminder(habit.id);
      setEditingId(null);
    }
    dispatch(editHabit({ id: habit.id, reminderEnabled: next }));
  }

  async function saveHabitTime(habit: typeof habits[0]) {
    if (!isValidTime(timeInput)) {
      Alert.alert('Invalid time', 'Please enter a valid time in HH:MM format (e.g. 08:30)');
      return;
    }
    dispatch(editHabit({ id: habit.id, reminderTime: timeInput }));
    if (habit.reminderEnabled) {
      await scheduleHabitReminder(habit.id, habit.name, timeInput);
    }
    setEditingId(null);
  }

  async function toggleWaterReminder(val: boolean) {
    if (val) {
      const ok = await ensurePermission();
      if (!ok) return;
      await scheduleHabitReminder('water-reminder', 'Drink water! 💧', waterReminderTime);
    } else {
      await cancelHabitReminder('water-reminder');
      setEditingId(null);
    }
    dispatch(setWaterReminder(val));
  }

  async function saveWaterTime() {
    if (!isValidTime(timeInput)) {
      Alert.alert('Invalid time', 'Please enter a valid time in HH:MM format (e.g. 09:00)');
      return;
    }
    dispatch(setWaterReminderTime(timeInput));
    if (waterReminder) {
      await scheduleHabitReminder('water-reminder', 'Drink water! 💧', timeInput);
    }
    setEditingId(null);
  }

  function startEdit(id: string, currentTime: string) {
    setEditingId(id);
    setTimeInput(currentTime);
  }

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
    backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border },
    title: { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: 1 },
    scroll: { paddingHorizontal: 16, paddingBottom: 32 },
    sectionLabel: { fontSize: 11, fontWeight: '700', color: C.textSecondary, letterSpacing: 1.5, marginBottom: 8, marginTop: 20 },
    card: { backgroundColor: C.card, borderRadius: 16, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1, overflow: 'hidden' },
    row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
    divider: { height: 1, backgroundColor: C.border, marginLeft: 70 },
    iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
    iconEmoji: { fontSize: 20 },
    rowInfo: { flex: 1 },
    rowTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 2 },
    rowSub: { fontSize: 12, color: C.textSecondary },
    timeChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.primaryLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 4, gap: 4 },
    timeChipText: { fontSize: 13, fontWeight: '700', color: C.primary },
    timeEditBox: { paddingHorizontal: 16, paddingBottom: 14 },
    timeEditRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    timeInput: { flex: 1, backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 20, fontWeight: '700', color: C.text, letterSpacing: 2, textAlign: 'center' },
    saveBtn: { backgroundColor: C.primary, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
    saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    cancelBtn: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
    cancelBtnText: { color: C.textSecondary, fontWeight: '600', fontSize: 14 },
    tipCard: { backgroundColor: C.primaryLight, borderRadius: 14, padding: 14, marginBottom: 4, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    tipText: { flex: 1, fontSize: 13, color: C.primary, lineHeight: 18, fontWeight: '500' },
    emptyBox: { paddingVertical: 24, alignItems: 'center' },
    emptyText: { fontSize: 13, color: C.textSecondary, fontStyle: 'italic', textAlign: 'center', lineHeight: 20 },
  });

  const enabledCount = habits.filter((h) => h.reminderEnabled).length + (waterReminder ? 1 : 0);

  function renderTimeEdit(id: string, onSave: () => void) {
    if (editingId !== id) return null;
    return (
      <View style={styles.timeEditBox}>
        <View style={styles.timeEditRow}>
          <TextInput
            style={styles.timeInput}
            value={timeInput}
            onChangeText={handleTimeChange}
            placeholder="HH:MM"
            placeholderTextColor={C.textSecondary}
            keyboardType="number-pad"
            maxLength={5}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={onSave}
          />
          <Pressable style={styles.saveBtn} onPress={onSave}>
            <Text style={styles.saveBtnText}>Save</Text>
          </Pressable>
          <Pressable style={styles.cancelBtn} onPress={() => setEditingId(null)}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </Pressable>
        <Text style={styles.title}>REMINDERS</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        <View style={styles.tipCard}>
          <Text style={{ fontSize: 18 }}>🔔</Text>
          <Text style={styles.tipText}>
            {enabledCount === 0
              ? 'No reminders set. Toggle the switch to enable daily push notifications.'
              : `${enabledCount} reminder${enabledCount > 1 ? 's' : ''} active. Tap the time chip to change the time.`}
          </Text>
        </View>

        {/* HABIT REMINDERS */}
        <Text style={styles.sectionLabel}>HABIT REMINDERS</Text>
        {habits.length === 0 ? (
          <View style={styles.card}>
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No habits yet.{'\n'}Add habits on the Home screen first.</Text>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            {habits.map((habit, i) => (
              <View key={habit.id}>
                <View style={styles.row}>
                  <View style={[styles.iconBox, { backgroundColor: habit.color + '22' }]}>
                    <Text style={styles.iconEmoji}>{habit.emoji}</Text>
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowTitle}>{habit.name}</Text>
                    {habit.reminderEnabled ? (
                      <Pressable
                        style={styles.timeChip}
                        onPress={() =>
                          editingId === habit.id
                            ? setEditingId(null)
                            : startEdit(habit.id, habit.reminderTime)
                        }
                      >
                        <Ionicons name="time-outline" size={13} color={C.primary} />
                        <Text style={styles.timeChipText}>{habit.reminderTime}</Text>
                        <Text style={[styles.timeChipText, { fontSize: 11 }]}>Edit</Text>
                      </Pressable>
                    ) : (
                      <Text style={styles.rowSub}>No reminder</Text>
                    )}
                  </View>
                  <Switch
                    value={habit.reminderEnabled}
                    onValueChange={() => toggleHabitReminder(habit)}
                    trackColor={{ true: habit.color, false: C.border }}
                    thumbColor={Platform.OS === 'android' ? C.card : undefined}
                  />
                </View>
                {renderTimeEdit(habit.id, () => saveHabitTime(habit))}
                {i < habits.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        )}

        {/* WATER REMINDER */}
        <Text style={styles.sectionLabel}>WATER REMINDER</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: WATER_BLUE + '22' }]}>
              <Text style={styles.iconEmoji}>💧</Text>
            </View>
            <View style={styles.rowInfo}>
              <Text style={styles.rowTitle}>Daily water reminder</Text>
              {waterReminder ? (
                <Pressable
                  style={styles.timeChip}
                  onPress={() =>
                    editingId === 'water'
                      ? setEditingId(null)
                      : startEdit('water', waterReminderTime)
                  }
                >
                  <Ionicons name="time-outline" size={13} color={C.primary} />
                  <Text style={styles.timeChipText}>{waterReminderTime}</Text>
                  <Text style={[styles.timeChipText, { fontSize: 11 }]}>Edit</Text>
                </Pressable>
              ) : (
                <Text style={styles.rowSub}>No reminder</Text>
              )}
            </View>
            <Switch
              value={waterReminder}
              onValueChange={toggleWaterReminder}
              trackColor={{ true: WATER_BLUE, false: C.border }}
              thumbColor={Platform.OS === 'android' ? C.card : undefined}
            />
          </View>
          {renderTimeEdit('water', saveWaterTime)}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
