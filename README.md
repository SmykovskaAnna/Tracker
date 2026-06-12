# TrackerApp 

> Build habits, crush tasks, and track your progress- every single day.

A full-featured personal productivity app built with **React Native + Expo**. Track daily habits with streaks, manage tasks, log water intake, and get daily push reminders - all offline-first, with a beautiful dark mode.

- **Core:** `React Native (v0.81)` & `Expo (v54)`
- **Language:** `TypeScript (v5.9)`
- **State:** `Redux Toolkit (v2.x)`
- **QA:** `Jest` (✓ 24 tests passed)

---

## Screenshots

<table>
  <tr>
    <td align="center"><b>Home (Light)</b></td>
    <td align="center"><b>Home</b></td>
    <td align="center"><b>Home</b></td>
    <td align="center"><b>Home (Dark)</b></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/Dashboard (1).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Dashboard (2).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Dashboard (3).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Dashboard (4).PNG" width="180"/></td>
  </tr>
  <tr>
    <td align="center"><b>Habits (Light)</b></td>
    <td align="center"><b>Habits (Dark)</b></td>
    <td align="center"><b>Water Tracker (Light)</b></td>
    <td align="center"><b>Water Tracker (Dark)</b></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/Habits (1).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Habits (2).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Water Tracker (1).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Water Tracker (2).PNG" width="180"/></td>
  </tr>
  <tr>
    <td align="center"><b>Calendar (Light)</b></td>
    <td align="center"><b>Calendar (Dark)</b></td>
    <td align="center"><b>Profile (Light)</b></td>
    <td align="center"><b>Profile (Dark)</b></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/Calendar (1).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Calendar (2).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Profile (1).PNG" width="180"/></td>
    <td><img src="assets/screenshots/Profile (2).PNG" width="180"/></td>
  </tr>
</table>

---

## Features

🏠 **Home** - Today's habits with swipe-to-edit/delete, task list with date filter, water summary, daily quote

💧 **Water Tracker** - Log intake, set daily goal, 7-day chart, configurable reminder

📅 **Calendar** - Monthly view, tap any day to see completed habits and tasks

📊 **Habits** - All habits with 7-day dot history, streaks, swipe-to-delete

👤 **Profile** - XP + level progress, badges, dark/light theme toggle, export data

🔔 **Reminders** - Configure push notification time per habit and for water in one place

---

Full dark mode · Export via Share sheet · XP system · Achievement badges

---

## Tech Stack

**React Native 0.81** - Mobile framework

**Expo ~54** - Managed workflow + native APIs

**Expo Router 4.x** - File-based navigation (tabs + stack)

**Redux Toolkit 2.x** - Global state, 4 slices

**AsyncStorage 2.x** - Offline-first local persistence

**expo-notifications** - Scheduled daily push reminders

**expo-haptics** - Tactile feedback on interactions

**react-native-gesture-handler** - Swipe gestures on list items

**react-native-reanimated 3.x** - Smooth swipe animations

**TypeScript 5.9** - Static typing throughout

---

## Getting Started

**Prerequisites:** Node.js 18+, [Expo Go](https://expo.dev/go) on your phone

```bash
# Clone
git clone <repo-url>
cd TrackerApp-main

# Install
npm install

# Run
npx expo start
```

Scan the QR code with **Expo Go**, or press `a` (Android emulator) / `i` (iOS simulator).

---

## Running Tests

```bash
npm test
```

24 tests across 4 suites- Redux reducers (habits, tasks, water) and date utilities.

---

## Build

```bash
npm install -g eas-cli
eas login
eas build:configure

# Android .apk (preview)
eas build --platform android --profile preview
```

---

## Architecture

```
app/
  (tabs)/           # Home, Water, Calendar, Habits, Profile
  _layout.tsx       # Root: Redux Provider, AsyncStorage init, StatusBar
  onboarding.tsx    # First-launch screen
  notifications.tsx # Reminders configuration screen
components/
  AddHabitModal.tsx # Create / edit habit modal
constants/
  Colors.ts         # LightColors + DarkColors palettes
hooks/
  useColors.ts      # Theme-aware color hook (reads Redux darkMode)
  useAppDispatch.ts # Typed useDispatch + useSelector
store/
  habitsSlice.ts    # Habits, completions, user name
  tasksSlice.ts     # Tasks with date + optional due time
  waterSlice.ts     # Water logs, goal, reminder time
  settingsSlice.ts  # Dark mode preference
utils/
  dateUtils.ts      # Streak calc, date formatting
  notifications.ts  # Schedule / cancel Expo notifications
  sanitize.ts       # Input validation + sanitization
__tests__/          # Jest unit tests
```

**State flow:** Redux store → `store.subscribe()` → AsyncStorage (auto-persist on every change). On launch, AsyncStorage → Redux (hydrate before render). The app works **100% offline**- no backend required.

---

## Native Features

### Push Notifications

Each habit gets a unique daily notification (`habit-{id}` identifier). Permissions are requested on first launch and handled gracefully- denial never crashes the app. Users configure notification times per-habit in the Reminders screen.

### Haptic Feedback

- `ImpactFeedbackStyle.Light` on toggle and pull-to-refresh
- `NotificationFeedbackType.Warning` on delete (stronger signal for destructive action)

### Swipe Gestures

`Swipeable` from `react-native-gesture-handler` with `Animated.interpolate` scale effects. Swipe right = Edit (purple), swipe left = Delete (red). `GestureHandlerRootView` wraps the entire app at root level.

### On-Device Storage

All data persisted via `AsyncStorage` with separate keys per data type. Try/catch on all read/write operations- app continues with in-memory state if storage fails.

---

## Security

- No API keys in source code- the only external call is to a free public API (zenquotes.io, no key required)
- All user inputs sanitized via `utils/sanitize.ts` before being stored (max lengths enforced, control characters stripped)
- Input validation: time format (HH:MM), water amounts (positive integers), habit names (non-empty)
- All external API calls use HTTPS

---

_Built with using React Native + Expo_
