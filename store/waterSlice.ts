import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WaterLog {
  date: string; // "YYYY-MM-DD"
  amount: number; // ml total for that day
}

interface WaterState {
  logs: WaterLog[];
  dailyGoal: number; // ml
  reminderEnabled: boolean;
  reminderTime: string; // "HH:MM"
}

const initialState: WaterState = {
  logs: [],
  dailyGoal: 2000,
  reminderEnabled: false,
  reminderTime: '10:00',
};

const waterSlice = createSlice({
  name: 'water',
  initialState,
  reducers: {
    addWater: (state, action: PayloadAction<{ date: string; amount: number }>) => {
      const log = state.logs.find((l) => l.date === action.payload.date);
      if (log) {
        log.amount += action.payload.amount;
      } else {
        state.logs.push({ date: action.payload.date, amount: action.payload.amount });
      }
    },
    removeWater: (state, action: PayloadAction<{ date: string; amount: number }>) => {
      const log = state.logs.find((l) => l.date === action.payload.date);
      if (log) {
        log.amount = Math.max(0, log.amount - action.payload.amount);
      }
    },
    setDailyGoal: (state, action: PayloadAction<number>) => {
      state.dailyGoal = action.payload;
    },
    setWaterReminder: (state, action: PayloadAction<boolean>) => {
      state.reminderEnabled = action.payload;
    },
    setWaterReminderTime: (state, action: PayloadAction<string>) => {
      state.reminderTime = action.payload;
    },
    loadWater: (_state, action: PayloadAction<WaterState>) => {
      return action.payload;
    },
  },
});

export const { addWater, removeWater, setDailyGoal, setWaterReminder, setWaterReminderTime, loadWater } = waterSlice.actions;
export default waterSlice.reducer;
