import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/Colors';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { setUserName } from '@/store/habitsSlice';

export const ONBOARDING_KEY = 'tracker_onboarding_done';

export default function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');

  async function handleStart() {
    if (!name.trim()) return;
    dispatch(setUserName(name.trim()));
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.hero}>
            <Text style={styles.heroEmoji}>⭐</Text>
            <Text style={styles.heroTitle}>Welcome to Tracker</Text>
            <Text style={styles.heroSub}>
              Build habits, complete tasks, and{'\n'}track your progress every day.
            </Text>
          </View>

          {/* Features */}
          <View style={styles.features}>
            {[
              { emoji: '✅', label: 'Track daily habits & tasks' },
              { emoji: '💧', label: 'Water intake reminder' },
              { emoji: '📊', label: 'Visual stats & streaks' },
              { emoji: '🔔', label: 'Daily push reminders' },
            ].map((f) => (
              <View key={f.label} style={styles.featureRow}>
                <Text style={styles.featureEmoji}>{f.emoji}</Text>
                <Text style={styles.featureLabel}>{f.label}</Text>
              </View>
            ))}
          </View>

          {/* Name input */}
          <Text style={styles.label}>What's your name?</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name..."
            value={name}
            onChangeText={setName}
            maxLength={30}
            autoCapitalize="words"
            returnKeyType="done"
            placeholderTextColor={Colors.textSecondary}
          />

          {/* CTA button */}
          <Pressable
            style={[styles.btn, !name.trim() && styles.btnDisabled]}
            onPress={handleStart}
            disabled={!name.trim()}
          >
            <Text style={styles.btnText}>Get Started</Text>
          </Pressable>

          <Text style={styles.footer}>Free forever · No ads · No subscriptions</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  features: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  featureEmoji: {
    fontSize: 22,
    marginRight: 12,
    width: 30,
    textAlign: 'center',
  },
  featureLabel: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '500',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 4,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 24,
  },
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  btnDisabled: {
    opacity: 0.5,
    shadowOpacity: 0,
  },
  btnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 16,
  },
});
