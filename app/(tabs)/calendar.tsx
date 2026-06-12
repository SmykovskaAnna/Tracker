import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useAppSelector } from '@/hooks/useAppDispatch';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { toggleTask } from '@/store/tasksSlice';
import {
  getDaysInMonth,
  getFirstWeekday,
  formatMonthYear,
  toDateString,
  todayString,
} from '@/utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(todayString());
  const C = useColors();

  const dispatch = useAppDispatch();
  const { habits } = useAppSelector((s) => s.habits);
  const allTasks = useAppSelector((s) => s.tasks.tasks);

  const days = getDaysInMonth(year, month);
  const firstWeekday = getFirstWeekday(year, month);
  const todayStr = todayString();

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); } else { setMonth((m) => m - 1); }
    setSelectedDate(null);
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); } else { setMonth((m) => m + 1); }
    setSelectedDate(null);
  }

  function getCompletionsForDate(dateStr: string) {
    return habits.filter((h) => h.completions.includes(dateStr));
  }

  function getTasksForDate(dateStr: string) {
    return allTasks.filter((t) => t.date === dateStr).sort((a, b) => {
      if (!a.dueTime && !b.dueTime) return 0;
      if (!a.dueTime) return 1;
      if (!b.dueTime) return -1;
      return a.dueTime.localeCompare(b.dueTime);
    });
  }

  const selectedHabits = selectedDate ? getCompletionsForDate(selectedDate) : [];
  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  const cells: (string | null)[] = [...Array(firstWeekday).fill(null), ...days];

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    screenTitle: { fontSize: 26, fontWeight: '700', color: C.text, paddingHorizontal: 20, paddingTop: 16, marginBottom: 10 },
    monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 12 },
    navBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
    navArrow: { fontSize: 22, color: C.primary, lineHeight: 28 },
    monthLabel: { fontSize: 17, fontWeight: '600', color: C.text },
    weekHeader: { flexDirection: 'row', paddingHorizontal: 10, marginBottom: 4 },
    weekDay: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: C.textSecondary },
    grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10 },
    cell: { width: `${100 / 7}%`, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 10, position: 'relative' },
    cellToday: { backgroundColor: C.primaryLight },
    cellSelected: { backgroundColor: C.primary },
    cellText: { fontSize: 14, color: C.text, fontWeight: '500' },
    cellTextToday: { color: C.primary, fontWeight: '700' },
    cellTextSelected: { color: '#fff', fontWeight: '700' },
    dotsRow: { flexDirection: 'row', gap: 2, position: 'absolute', bottom: 5, alignSelf: 'center' },
    dot: { width: 5, height: 5, borderRadius: 3 },
    detail: { marginHorizontal: 20, marginTop: 8, marginBottom: 20, backgroundColor: C.card, borderRadius: 20, padding: 18, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
    detailTitle: { fontSize: 17, fontWeight: '700', color: C.text, marginBottom: 4 },
    detailEmpty: { fontSize: 14, color: C.textSecondary, textAlign: 'center', paddingVertical: 10 },
    detailSectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, marginTop: 4 },
    detailSectionDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    detailSectionLabel: { fontSize: 11, fontWeight: '700', color: C.textSecondary, letterSpacing: 1 },
    detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderColor: C.border },
    detailCheckbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    detailCheckMark: { color: '#fff', fontSize: 12, fontWeight: '700' },
    detailDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
    detailHabit: { flex: 1, fontSize: 15, color: C.text },
    detailHabitMissed: { textDecorationLine: 'line-through', color: C.textSecondary },
    detailTime: { fontSize: 12, color: C.textSecondary, marginTop: 1 },
    detailStatus: { fontSize: 16, color: C.success, fontWeight: '600' },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>Calendar</Text>

        <View style={styles.monthNav}>
          <Pressable onPress={prevMonth} style={styles.navBtn}>
            <Text style={styles.navArrow}>‹</Text>
          </Pressable>
          <Text style={styles.monthLabel}>{formatMonthYear(year, month)}</Text>
          <Pressable onPress={nextMonth} style={styles.navBtn}>
            <Text style={styles.navArrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.weekHeader}>
          {WEEKDAYS.map((d) => <Text key={d} style={styles.weekDay}>{d}</Text>)}
        </View>

        <View style={styles.grid}>
          {cells.map((cell, i) => {
            if (!cell) return <View key={`empty-${i}`} style={styles.cell} />;
            const completedHabits = getCompletionsForDate(cell);
            const dateTasks = getTasksForDate(cell);
            const isToday = cell === todayStr;
            const isSelected = cell === selectedDate;
            const hasHabits = completedHabits.length > 0;
            const hasTasks = dateTasks.length > 0;
            const allDone = habits.length > 0 && completedHabits.length === habits.length;
            return (
              <Pressable key={cell} style={[styles.cell, isToday && styles.cellToday, isSelected && styles.cellSelected]} onPress={() => setSelectedDate(cell === selectedDate ? null : cell)}>
                <Text style={[styles.cellText, isToday && styles.cellTextToday, isSelected && styles.cellTextSelected]}>
                  {parseInt(cell.split('-')[2], 10)}
                </Text>
                <View style={styles.dotsRow}>
                  {hasHabits && completedHabits.slice(0, 2).map((h) => (
                    <View key={h.id} style={[styles.dot, { backgroundColor: allDone ? C.success : h.color }]} />
                  ))}
                  {hasTasks && <View style={[styles.dot, { backgroundColor: C.accent }]} />}
                </View>
              </Pressable>
            );
          })}
        </View>

        {selectedDate && (
          <View style={styles.detail}>
            <Text style={styles.detailTitle}>{selectedDate === todayStr ? 'Today' : selectedDate}</Text>

            {selectedTasks.length > 0 && (
              <>
                <View style={styles.detailSectionHeader}>
                  <View style={[styles.detailSectionDot, { backgroundColor: C.accent }]} />
                  <Text style={styles.detailSectionLabel}>TASKS · {selectedTasks.filter((t) => t.completed).length}/{selectedTasks.length} done</Text>
                </View>
                {selectedTasks.map((task) => (
                  <Pressable key={task.id} style={styles.detailRow} onPress={() => dispatch(toggleTask(task.id))}>
                    <View style={[styles.detailCheckbox, task.completed && { backgroundColor: C.success, borderColor: C.success }]}>
                      {task.completed && <Text style={styles.detailCheckMark}>✓</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.detailHabit, task.completed && styles.detailHabitMissed]}>{task.name}</Text>
                      {task.dueTime && <Text style={styles.detailTime}>🕐 {task.dueTime}</Text>}
                    </View>
                  </Pressable>
                ))}
              </>
            )}

            {habits.length > 0 && (
              <>
                <View style={[styles.detailSectionHeader, { marginTop: selectedTasks.length > 0 ? 12 : 0 }]}>
                  <View style={[styles.detailSectionDot, { backgroundColor: C.primary }]} />
                  <Text style={styles.detailSectionLabel}>HABITS · {selectedHabits.length}/{habits.length} completed</Text>
                </View>
                {habits.map((h) => {
                  const done = h.completions.includes(selectedDate);
                  return (
                    <View key={h.id} style={styles.detailRow}>
                      <View style={[styles.detailDot, { backgroundColor: done ? h.color : C.border }]} />
                      <Text style={[styles.detailHabit, !done && styles.detailHabitMissed]}>{h.emoji} {h.name}</Text>
                      <Text style={styles.detailStatus}>{done ? '✓' : '–'}</Text>
                    </View>
                  );
                })}
              </>
            )}

            {selectedTasks.length === 0 && habits.length === 0 && (
              <Text style={styles.detailEmpty}>Nothing scheduled for this day</Text>
            )}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
