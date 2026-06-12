import { useAppSelector } from "@/hooks/useAppDispatch";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider } from "react-redux";

import { store } from "@/store";
import { loadState } from "@/store/habitsSlice";
import { loadSettings } from "@/store/settingsSlice";
import { loadTasks } from "@/store/tasksSlice";
import { loadWater } from "@/store/waterSlice";
import { requestPermissions } from "@/utils/notifications";
import { ONBOARDING_KEY } from "./onboarding";

export { ErrorBoundary } from "expo-router";

// Keep the splash screen visible until all AsyncStorage reads are done-
// otherwise the UI flashes with empty state before data is hydrated.
SplashScreen.preventAutoHideAsync();

const HABITS_KEY = "tracker_state";
const TASKS_KEY = "tracker_tasks";
const WATER_KEY = "tracker_water";
const SETTINGS_KEY = "tracker_settings";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        // Load all slices in parallel to minimize startup time.
        const [habitsData, tasksData, waterData, settingsData, onboardingFlag] =
          await Promise.all([
            AsyncStorage.getItem(HABITS_KEY),
            AsyncStorage.getItem(TASKS_KEY),
            AsyncStorage.getItem(WATER_KEY),
            AsyncStorage.getItem(SETTINGS_KEY),
            AsyncStorage.getItem(ONBOARDING_KEY),
          ]);

        if (habitsData) store.dispatch(loadState(JSON.parse(habitsData)));
        if (tasksData) store.dispatch(loadTasks(JSON.parse(tasksData)));
        if (waterData) store.dispatch(loadWater(JSON.parse(waterData)));
        if (settingsData)
          store.dispatch(loadSettings(JSON.parse(settingsData)));

        setOnboardingDone(onboardingFlag === "true");
      } catch (e) {
        // If storage is corrupted, start fresh rather than crashing.
        console.error("Failed to load app data:", e);
        Alert.alert(
          "Could not load your data",
          "There was a problem reading your saved data. The app will start fresh.",
        );
      }

      await requestPermissions();
      SplashScreen.hideAsync();
      setReady(true);
    }
    init();

    // Persist on every Redux state change instead of using middleware,
    // because this approach works with the store instance directly
    // without coupling persistence logic into individual slices.
    const unsubscribe = store.subscribe(async () => {
      try {
        const state = store.getState();
        await Promise.all([
          AsyncStorage.setItem(HABITS_KEY, JSON.stringify(state.habits)),
          AsyncStorage.setItem(TASKS_KEY, JSON.stringify(state.tasks)),
          AsyncStorage.setItem(WATER_KEY, JSON.stringify(state.water)),
          AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)),
        ]);
      } catch (e) {
        console.error("Failed to persist state:", e);
        Alert.alert(
          "Could not save your data",
          "Changes may not be saved. Check your device storage.",
        );
      }
    });
    return unsubscribe;
  }, []);

  if (!ready) return null;

  return (
    // GestureHandlerRootView must wrap the entire tree- placing it lower
    // in the hierarchy causes swipe gestures to silently fail on Android.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <AppShell onboardingDone={onboardingDone} />
      </Provider>
    </GestureHandlerRootView>
  );
}

// AppShell is a separate component so it can call useAppSelector-
// hooks cannot be used in RootLayout because it renders outside the Provider.
function AppShell({ onboardingDone }: { onboardingDone: boolean }) {
  const isDark = useAppSelector((s) => s.settings.darkMode);
  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack initialRouteName={onboardingDone ? "(tabs)" : "onboarding"}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}
