import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Habit {
  id: string;
  name: string;
  description: string;
  color: string;
  emoji: string;
  reminderEnabled: boolean;
  reminderTime: string; // "HH:MM"
  createdAt: string;
  completions: string[]; // "YYYY-MM-DD"
}

interface HabitsState {
  habits: Habit[];
  userName: string;
  userAvatar: string;
}

const initialState: HabitsState = {
  habits: [],
  userName: 'User',
  userAvatar: '😊',
};

const habitsSlice = createSlice({
  name: 'habits',
  initialState,
  reducers: {
    addHabit: (state, action: PayloadAction<Omit<Habit, 'createdAt' | 'completions'> & { id?: string }>) => {
      state.habits.push({
        ...action.payload,
        id: action.payload.id ?? Date.now().toString(),
        createdAt: new Date().toISOString(),
        completions: [],
      });
    },
    editHabit: (state, action: PayloadAction<{ id: string } & Partial<Habit>>) => {
      const { id, ...changes } = action.payload;
      const habit = state.habits.find((h) => h.id === id);
      if (habit) Object.assign(habit, changes);
    },
    deleteHabit: (state, action: PayloadAction<string>) => {
      state.habits = state.habits.filter((h) => h.id !== action.payload);
    },
    toggleCompletion: (state, action: PayloadAction<{ habitId: string; date: string }>) => {
      const habit = state.habits.find((h) => h.id === action.payload.habitId);
      if (!habit) return;
      const idx = habit.completions.indexOf(action.payload.date);
      if (idx >= 0) {
        habit.completions.splice(idx, 1);
      } else {
        habit.completions.push(action.payload.date);
      }
    },
    setUserName: (state, action: PayloadAction<string>) => {
      state.userName = action.payload;
    },
    setUserAvatar: (state, action: PayloadAction<string>) => {
      state.userAvatar = action.payload;
    },
    loadState: (_state, action: PayloadAction<HabitsState>) => {
      return action.payload;
    },
  },
});

export const { addHabit, editHabit, deleteHabit, toggleCompletion, setUserName, setUserAvatar, loadState } =
  habitsSlice.actions;

export default habitsSlice.reducer;
