import React, { useState, useEffect } from 'react';
import { sanitizeText } from '@/utils/sanitize';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Switch,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { HABIT_COLORS, HABIT_EMOJIS } from '@/constants/Colors';
import { useColors } from '@/hooks/useColors';
import { Habit } from '@/store/habitsSlice';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (data: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => void;
  initial?: Habit | null;
}

export function AddHabitModal({ visible, onClose, onSave, initial }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [emoji, setEmoji] = useState(HABIT_EMOJIS[0]);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const C = useColors();

  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setDescription(initial.description);
      setColor(initial.color);
      setEmoji(initial.emoji);
      setReminderEnabled(initial.reminderEnabled);
      setReminderTime(initial.reminderTime);
    } else {
      setName('');
      setDescription('');
      setColor(HABIT_COLORS[0]);
      setEmoji(HABIT_EMOJIS[0]);
      setReminderEnabled(false);
      setReminderTime('09:00');
    }
  }, [initial, visible]);

  function handleSave() {
    if (!name.trim()) return;
    onSave({ name: sanitizeText(name, 50), description: sanitizeText(description, 200), color, emoji, reminderEnabled, reminderTime });
    onClose();
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bg },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14, backgroundColor: C.card, borderBottomWidth: 1, borderColor: C.border },
    title: { fontSize: 17, fontWeight: '600', color: C.text },
    cancel: { fontSize: 16, color: C.textSecondary },
    save: { fontSize: 16, fontWeight: '600', color: C.primary },
    saveDisabled: { opacity: 0.4 },
    body: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
    label: { fontSize: 13, fontWeight: '600', color: C.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 16 },
    emojiBtn: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 8, borderWidth: 2, borderColor: 'transparent', backgroundColor: C.card },
    emojiText: { fontSize: 24 },
    colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    colorBtn: { width: 34, height: 34, borderRadius: 17 },
    colorSelected: { borderWidth: 3, borderColor: C.text },
    input: { backgroundColor: C.card, borderRadius: 12, padding: 14, fontSize: 15, color: C.text, borderWidth: 1, borderColor: C.border },
    inputMulti: { minHeight: 80, textAlignVertical: 'top' },
    reminderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
    reminderSub: { fontSize: 12, color: C.textSecondary, marginTop: 2 },
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
        <View style={styles.header}>
          <Pressable onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.title}>{initial ? 'Edit Habit' : 'New Habit'}</Text>
          <Pressable onPress={handleSave}>
            <Text style={[styles.save, !name.trim() && styles.saveDisabled]}>Save</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 60 }}>
          <Text style={styles.label}>Icon</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
            {HABIT_EMOJIS.map((e) => (
              <Pressable key={e} style={[styles.emojiBtn, emoji === e && { backgroundColor: color + '33', borderColor: color }]} onPress={() => setEmoji(e)}>
                <Text style={styles.emojiText}>{e}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.label}>Color</Text>
          <View style={styles.colorRow}>
            {HABIT_COLORS.map((c) => (
              <Pressable key={c} style={[styles.colorBtn, { backgroundColor: c }, color === c && styles.colorSelected]} onPress={() => setColor(c)} />
            ))}
          </View>

          <Text style={styles.label}>Name *</Text>
          <TextInput style={styles.input} placeholder="e.g. Drink water" value={name} onChangeText={setName} maxLength={40} placeholderTextColor={C.textSecondary} returnKeyType="next" />

          <Text style={styles.label}>Description</Text>
          <TextInput style={[styles.input, styles.inputMulti]} placeholder="Optional notes..." value={description} onChangeText={setDescription} multiline maxLength={120} placeholderTextColor={C.textSecondary} />

          <View style={styles.reminderRow}>
            <View>
              <Text style={styles.label}>Daily Reminder</Text>
              <Text style={styles.reminderSub}>Get a push notification each day</Text>
            </View>
            <Switch value={reminderEnabled} onValueChange={setReminderEnabled} trackColor={{ true: C.primary }} thumbColor={Platform.OS === 'android' ? C.card : undefined} />
          </View>

          {reminderEnabled && (
            <>
              <Text style={styles.reminderSub}>Enter time in HH:MM format</Text>
              <TextInput style={[styles.input, { marginTop: 8 }]} placeholder="09:00" value={reminderTime} onChangeText={setReminderTime} keyboardType="numbers-and-punctuation" maxLength={5} returnKeyType="done" placeholderTextColor={C.textSecondary} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
