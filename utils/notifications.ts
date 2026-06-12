import * as Notifications from "expo-notifications";

// Required for notifications to appear while the app is in the foreground.
// Without this handler, notifications are silently dropped when the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleHabitReminder(
  habitId: string,
  habitName: string,
  time: string,
): Promise<void> {
  const [hours, minutes] = time.split(":").map(Number);

  // Cancel before rescheduling- calling scheduleNotificationAsync with the same
  // identifier replaces the existing one on iOS, but on Android it may duplicate it.
  await cancelHabitReminder(habitId);

  await Notifications.scheduleNotificationAsync({
    // Stable identifier per habit so we can cancel/update without knowing
    // the system-assigned notification ID.
    identifier: `habit-${habitId}`,
    content: {
      title: "🌟 Habit Reminder",
      body: `Time to complete: ${habitName}`,
      data: { habitId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hours,
      minute: minutes,
    },
  });
}

export async function cancelHabitReminder(habitId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(`habit-${habitId}`);
  } catch {
    // Notification may not exist yet (e.g. first-time setup)- not an error.
  }
}
